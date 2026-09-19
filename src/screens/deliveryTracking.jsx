import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Text,
  TouchableOpacity,
  Animated,
  Easing,
  Linking,
  StatusBar,
} from 'react-native';
import MapView, {
  PROVIDER_GOOGLE,
  Marker,
  MarkerAnimated,
  AnimatedRegion,
  Polyline,
} from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {fetchOrderTracking} from '../redux/orderTrackingSlice';
import {getMapKey} from '../services/MapKeyService';
import ScreenLoader from '../components/ScreenLoader';
import {
  distanceBetween,
  bearingBetween,
  shortestRotation,
  nearestIndexOnRoute,
  segmentDurations,
} from '../utils/routeGeometry';

const {width, height} = Dimensions.get('window');

const GREEN = '#138A36';
const ORANGE = '#F59E0B';
const POLL_INTERVAL = 5000;

// ---- Directions API budget --------------------------------------------------
// The route only needs re-fetching when the rider genuinely leaves it. While
// they follow the road we already know, we animate along the polyline we were
// given and spend nothing. A detour has to exceed OFF_ROUTE_METRES, and even
// then we won't ask more often than ROUTE_MIN_INTERVAL_MS.
const OFF_ROUTE_METRES = 90;
const ROUTE_MIN_INTERVAL_MS = 30000;

// How near the destination counts as "arrived" for stopping route refreshes.
const ARRIVAL_METRES = 40;

// Below this, a "move" is GPS jitter rather than travel. Turning on it would
// swing the marker to whatever bearing two near-identical points imply - and
// for two identical points that bearing is 0, i.e. due north, which is why the
// bike snapped back to facing up whenever the rider stopped.
const MIN_TURN_METRES = 4;

/**
 * Delivery partner details arrive as `delivery_boy_array` - sometimes a JSON
 * string, sometimes already an array. Same shape the order details screen
 * parses; this is where the name and mobile number actually live, rather than
 * as flat fields on the payload.
 */
const parseDeliveryBoy = value => {
  if (!value) {
    return null;
  }
  try {
    const parsed = typeof value === 'string' ? JSON.parse(value) : value;
    return (Array.isArray(parsed) ? parsed[0] : parsed) || null;
  } catch (error) {
    return null;
  }
};

const isUsableCoordinate = point =>
  !!point &&
  Number.isFinite(point.latitude) &&
  Number.isFinite(point.longitude) &&
  point.latitude !== 0 &&
  point.longitude !== 0;

const formatDistance = metres => {
  if (!Number.isFinite(metres)) {
    return null;
  }
  return metres >= 1000
    ? `${(metres / 1000).toFixed(1)} km`
    : `${Math.round(metres)} m`;
};

const formatEta = minutes => {
  if (!Number.isFinite(minutes) || minutes <= 0) {
    return null;
  }
  if (minutes < 60) {
    return `${Math.ceil(minutes)} min`;
  }
  const hours = Math.floor(minutes / 60);
  return `${hours} hr ${Math.ceil(minutes % 60)} min`;
};

/* ================= MARKERS ================= */
// The rider uses the map's native `image` prop rather than a custom React view.
// Android rasterises a custom marker view to a bitmap, and that pipeline kept
// clipping the artwork (and, when view-tracking was left on to avoid the clip,
// blanked the marker instead). Handing the PNG straight to the map skips
// rasterisation altogether, so the bike always renders whole.
//
// Size therefore comes from the asset's own pixel dimensions, not from styles:
// rider_bike.png is 30x62 with @2x and @3x variants, so it draws at 30x62dp on
// every screen density. The artwork is top-down and points north at 0deg, so
// the marker's rotation reads as the direction of travel.

// Built from a plain circle plus a triangle, with no transforms. A rotated
// view combined with elevation rasterises unreliably on Android - it was
// capturing as a blank white shape.
const DestinationPin = React.memo(() => (
  <View style={styles.destinationMarker}>
    <View style={styles.destinationHead}>
      <MaterialCommunityIcons name="home-variant" size={20} color="#fff" />
    </View>
    <View style={styles.destinationTip} />
    <View style={styles.destinationShadow} />
  </View>
));

/** The "live" pulse, moved off the map so it costs nothing to animate. */
const LivePulseDot = React.memo(() => {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 700,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 700,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        styles.liveDot,
        {
          opacity: pulse.interpolate({
            inputRange: [0, 1],
            outputRange: [0.45, 1],
          }),
          transform: [
            {
              scale: pulse.interpolate({
                inputRange: [0, 1],
                outputRange: [0.8, 1.15],
              }),
            },
          ],
        },
      ]}
    />
  );
});

const DeliveryTracking = ({route}) => {
  const orderId = route?.params?.orderId;

  const dispatch = useDispatch();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const mapRef = useRef(null);

  const {trackingData, loading, error} = useSelector(
    state => state.orderTracking,
  );

  // The order list already holds the assigned partner, which is what the order
  // details screen shows - reuse it instead of waiting on the tracking payload.
  const orders = useSelector(state => state?.orderList?.orders);

  const [mapKey, setMapKey] = useState(null);
  const [routeInfo, setRouteInfo] = useState(null);
  const [routeError, setRouteError] = useState(null);
  const [following, setFollowing] = useState(true);
  const [routeOrigin, setRouteOrigin] = useState(null);
  const [routeCoords, setRouteCoords] = useState([]);
  // Android rasterises a custom marker view to a bitmap. With
  // tracksViewChanges={false} set from the very first render that capture never
  // happens and the marker shows as a bare dot, so we leave it on briefly and
  // switch it off once the views have been captured.
  const [tracksMarkerViews, setTracksMarkerViews] = useState(true);
  const [travelledIndex, setTravelledIndex] = useState(0);
  const hasFittedRef = useRef(false);
  const lastRouteRequestRef = useRef(0);

  useEffect(() => {
    let active = true;
    getMapKey().then(key => {
      if (active) {
        // Without a key there is no route at all, so make its absence loud.
        console.log('[tracking] map key:', key ? 'loaded' : 'MISSING');
        setMapKey(key);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Let the markers rasterise, then stop tracking view changes. This has to be
  // switched off: the heading animation updates the marker every frame, and
  // with tracking left on Android re-captures the bitmap continuously and the
  // marker ends up blank.
  useEffect(() => {
    const timer = setTimeout(() => setTracksMarkerViews(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  /* ================= POLLING ================= */
  // Bound to focus: the old version kept polling every 5s behind other screens.
  useFocusEffect(
    useCallback(() => {
      if (!orderId) {
        return undefined;
      }

      dispatch(fetchOrderTracking(orderId));
      const interval = setInterval(
        () => dispatch(fetchOrderTracking(orderId)),
        POLL_INTERVAL,
      );

      return () => clearInterval(interval);
    }, [orderId, dispatch]),
  );

  /* ================= LOCATIONS ================= */

  const tracking = trackingData?.data?.[0];

  // Temporary: prints the field names the tracking API actually returns, so
  // the rider-coordinate keys can be confirmed. Remove once verified.
  const loggedKeysRef = useRef(false);
  useEffect(() => {
    if (tracking && !loggedKeysRef.current) {
      loggedKeysRef.current = true;
      console.log('[tracking] fields:', Object.keys(tracking).join(', '));
      console.log('[tracking] payload:', JSON.stringify(tracking));
    }
  }, [tracking]);

  const riderLocation = useMemo(() => {
    // The tracking payload has been seen using more than one spelling for
    // these, so try the known variants before giving up.
    const latitude = Number(
      tracking?.delivery_boy_latitude ??
        tracking?.deliveryboy_latitude ??
        tracking?.delivery_boy_lat ??
        tracking?.rider_latitude,
    );
    const longitude = Number(
      tracking?.delivery_boy_longitude ??
        tracking?.deliveryboy_longitude ??
        tracking?.delivery_boy_long ??
        tracking?.rider_longitude,
    );

    const point = {latitude, longitude};

    // No invented fallback coordinate: showing the rider at a hardcoded
    // location when the API has none is worse than showing no rider at all.
    return isUsableCoordinate(point) ? point : null;
  }, [tracking]);

  const customerLocation = useMemo(() => {
    const point = {
      latitude: Number(tracking?.order_latitude),
      longitude: Number(tracking?.order_longitude),
    };
    return isUsableCoordinate(point) ? point : null;
  }, [tracking?.order_latitude, tracking?.order_longitude]);

  const hasValidRoute = !!riderLocation && !!customerLocation && !!mapKey;

  /* ================= SMOOTH RIDER MOVEMENT ================= */
  // A fix arrives every few seconds. Interpolating straight between two fixes
  // cuts across buildings and corners, so instead we snap the fix onto the
  // route polyline and walk the marker through every vertex in between - that
  // is what makes it follow the road's curves. Per-segment durations are
  // proportional to segment length, so the speed stays even.
  const animatedRider = useRef(
    new AnimatedRegion({
      latitude: riderLocation?.latitude || 0,
      longitude: riderLocation?.longitude || 0,
      latitudeDelta: 0,
      longitudeDelta: 0,
    }),
  ).current;

  const heading = useRef(new Animated.Value(0)).current;
  const headingValue = useRef(0);
  const routeIndexRef = useRef(0);
  const runningAnimation = useRef(null);
  const placedRef = useRef(false);

  // Turn the marker to face the direction of travel, taking the short way
  // round (350deg -> 10deg must be +20, not -340).
  const turnTo = useCallback(
    (bearing, duration) => {
      const target = shortestRotation(headingValue.current, bearing);
      headingValue.current = target;
      Animated.timing(heading, {
        toValue: target,
        duration,
        easing: Easing.out(Easing.quad),
        // Feeds the marker's native `rotation` prop, which the native driver
        // can't take; it's one value per frame on a single marker.
        useNativeDriver: false,
      }).start();
    },
    [heading],
  );

  useEffect(() => {
    if (!riderLocation) {
      return;
    }

    // First fix: drop the marker there rather than gliding in from (0, 0).
    if (!placedRef.current) {
      placedRef.current = true;
      animatedRider.setValue({
        ...riderLocation,
        latitudeDelta: 0,
        longitudeDelta: 0,
      });
      return;
    }

    runningAnimation.current?.stop();

    const travelTime = POLL_INTERVAL - 400;
    const previous = {
      latitude: animatedRider.latitude.__getValue(),
      longitude: animatedRider.longitude.__getValue(),
    };

    // A jump this large is a GPS glitch or a long gap, not travel. Snap.
    if (distanceBetween(previous, riderLocation) > 2000) {
      animatedRider.setValue({
        ...riderLocation,
        latitudeDelta: 0,
        longitudeDelta: 0,
      });
      return;
    }

    // A jitter-sized difference isn't travel: leave the marker where it is,
    // facing the way it already was.
    if (distanceBetween(previous, riderLocation) < MIN_TURN_METRES) {
      return;
    }

    // Vertices of the route between where the marker is and the new fix.
    let legPoints = [previous, riderLocation];

    if (routeCoords.length > 1) {
      const {index: targetIndex, distance: offRoute} = nearestIndexOnRoute(
        routeCoords,
        riderLocation,
        routeIndexRef.current,
      );

      if (offRoute < OFF_ROUTE_METRES && targetIndex >= routeIndexRef.current) {
        legPoints = [
          previous,
          ...routeCoords.slice(routeIndexRef.current + 1, targetIndex + 1),
          riderLocation,
        ];
        routeIndexRef.current = targetIndex;
        setTravelledIndex(targetIndex);
      }
    }

    const durations = segmentDurations(legPoints, travelTime);

    const steps = durations.map((duration, index) => {
      const from = legPoints[index];
      const to = legPoints[index + 1];
      // null means "keep the current heading" - see MIN_TURN_METRES.
      const bearing =
        distanceBetween(from, to) >= MIN_TURN_METRES
          ? bearingBetween(from, to)
          : null;
      return {to, duration, bearing};
    });

    // Face the first real segment before setting off.
    const firstBearing = steps.find(step => step.bearing !== null)?.bearing;
    if (firstBearing != null) {
      turnTo(firstBearing, 250);
    }

    const sequence = Animated.sequence(
      steps.map(({to, duration, bearing}) => {
        const move = animatedRider.timing({
          latitude: to.latitude,
          longitude: to.longitude,
          duration,
          useNativeDriver: false,
        });
        // Rotate into each segment as the marker enters it.
        return {
          start: callback => {
            if (bearing != null) {
              turnTo(bearing, Math.min(duration, 400));
            }
            move.start(callback);
          },
          stop: () => move.stop(),
        };
      }),
    );

    runningAnimation.current = sequence;
    sequence.start();

    return () => sequence.stop();
  }, [riderLocation, routeCoords, animatedRider, turnTo]);

  /* ================= ROUTE REFRESH (API BUDGET) ================= */
  // Only ask Google for a new route when the rider has actually left the one
  // we have - not on every position update.
  useEffect(() => {
    if (!riderLocation || !customerLocation) {
      return;
    }

    // Practically arrived: the remaining line is short and accurate enough.
    if (distanceBetween(riderLocation, customerLocation) < ARRIVAL_METRES) {
      return;
    }

    const now = Date.now();

    if (!routeCoords.length) {
      if (!routeOrigin) {
        lastRouteRequestRef.current = now;
        setRouteOrigin(riderLocation);
      }
      return;
    }

    if (now - lastRouteRequestRef.current < ROUTE_MIN_INTERVAL_MS) {
      return;
    }

    const {distance: offRoute} = nearestIndexOnRoute(
      routeCoords,
      riderLocation,
      routeIndexRef.current,
    );

    if (offRoute > OFF_ROUTE_METRES) {
      lastRouteRequestRef.current = now;
      routeIndexRef.current = 0;
      setTravelledIndex(0);
      setRouteOrigin(riderLocation);
    }
  }, [riderLocation, customerLocation, routeCoords, routeOrigin]);

  /* ================= CAMERA ================= */

  const fitBoth = useCallback(() => {
    if (!mapRef.current || !riderLocation || !customerLocation) {
      return;
    }
    mapRef.current.fitToCoordinates([riderLocation, customerLocation], {
      edgePadding: {top: 120, right: 70, bottom: 260, left: 70},
      animated: true,
    });
  }, [riderLocation, customerLocation]);

  // First time we have both points, frame them together so the user sees the
  // whole journey rather than a close-up of the rider.
  useEffect(() => {
    if (!hasFittedRef.current && riderLocation && customerLocation) {
      hasFittedRef.current = true;
      setTimeout(fitBoth, 600);
    }
  }, [riderLocation, customerLocation, fitBoth]);

  // Follow the rider, but stop the moment the user pans the map themselves -
  // the old version yanked the camera back every 5 seconds.
  useEffect(() => {
    if (!following || !hasFittedRef.current || !riderLocation) {
      return;
    }
    mapRef.current?.animateCamera({center: riderLocation}, {duration: 900});
  }, [riderLocation, following]);

  const recenter = () => {
    setFollowing(true);
    fitBoth();
  };

  const callRider = () => {
    const phone =
      tracking?.delivery_boy_mobile_number || tracking?.delivery_boy_mobile;
    if (phone) {
      Linking.openURL(`tel:${phone}`);
    }
  };

  const orderRecord = useMemo(
    () =>
      (orders || []).find(item => String(item?.id) === String(orderId)) || null,
    [orders, orderId],
  );

  // Prefer the tracking payload, fall back to the order record - whichever
  // carries the assigned partner.
  const deliveryBoy = useMemo(
    () =>
      parseDeliveryBoy(tracking?.delivery_boy_array) ||
      parseDeliveryBoy(orderRecord?.delivery_boy_array) ||
      {},
    [tracking, orderRecord],
  );

  const riderName =
    deliveryBoy?.delivery_boy_name ||
    tracking?.delivery_boy_name ||
    tracking?.delivery_boy ||
    null;

  const riderPhone =
    deliveryBoy?.delivery_boy_mobile_number ||
    tracking?.delivery_boy_mobile_number ||
    tracking?.delivery_boy_mobile ||
    null;
  // Everything from the rider's current position onwards.
  const remainingRoute = useMemo(
    () => (routeCoords.length ? routeCoords.slice(travelledIndex) : []),
    [routeCoords, travelledIndex],
  );

  const etaText = formatEta(routeInfo?.duration);
  const distanceText = formatDistance(
    routeInfo?.distance ? routeInfo.distance * 1000 : undefined,
  );

  /* ================= STATES ================= */

  if (loading && !trackingData) {
    return <ScreenLoader message="Loading your order..." />;
  }

  if (!tracking) {
    return (
      <View style={styles.emptyState}>
        <View style={styles.emptyIcon}>
          <Ionicons name="navigate-outline" size={34} color={GREEN} />
        </View>
        <Text style={styles.emptyTitle}>Tracking Not Available Yet</Text>
        <Text style={styles.emptyMessage}>
          {error?.message ||
            "We'll show your rider on the map as soon as your order is picked up."}
        </Text>
        <TouchableOpacity
          style={styles.emptyBtn}
          onPress={() => navigation.goBack()}>
          <Text style={styles.emptyBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  /* ================= MAP ================= */

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />

      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        onPanDrag={() => setFollowing(false)}
        showsMyLocationButton={false}
        toolbarEnabled={false}
        initialRegion={{
          latitude: (riderLocation || customerLocation)?.latitude || 16.9891,
          longitude: (riderLocation || customerLocation)?.longitude || 82.2475,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}>
        {/* Route */}
        {/* Invisible: it fetches the route, we draw it ourselves below so the
            travelled part can be trimmed away behind the rider. */}
        {hasValidRoute && (
          <MapViewDirections
            origin={routeOrigin || riderLocation}
            destination={customerLocation}
            apikey={mapKey}
            strokeWidth={0}
            strokeColor="transparent"
            optimizeWaypoints
            onReady={result => {
              setRouteError(null);
              setRouteInfo({
                distance: result.distance,
                duration: result.duration,
              });
              routeIndexRef.current = 0;
              setTravelledIndex(0);
              setRouteCoords(result.coordinates || []);
            }}
            onError={errorMessage => {
              // Was swallowed silently, so a rejected key or a Directions API
              // that isn't enabled looked identical to "no route yet".
              console.log('[tracking] directions failed:', errorMessage);
              setRouteError(String(errorMessage || 'Route unavailable'));
              setRouteInfo(null);
              setRouteCoords([]);
            }}
          />
        )}

        {/* Road already covered - faded, so progress is visible */}
        {travelledIndex > 1 && (
          <Polyline
            coordinates={routeCoords.slice(0, travelledIndex + 1)}
            strokeWidth={5}
            strokeColor="#CBD5D1"
            lineCap="round"
            lineJoin="round"
          />
        )}

        {/* Road still to go */}
        {remainingRoute.length > 1 && (
          <Polyline
            coordinates={remainingRoute}
            strokeWidth={5}
            strokeColor={GREEN}
            lineCap="round"
            lineJoin="round"
          />
        )}

        {/* No road route available (Directions failed, or still loading):
            at least connect the two points so the map isn't bare. */}
        {!remainingRoute.length && !!riderLocation && !!customerLocation && (
          <Polyline
            coordinates={[riderLocation, customerLocation]}
            strokeWidth={3}
            strokeColor="#9CA3AF"
            lineDashPattern={[8, 8]}
          />
        )}

        {/* Rider: the artwork is top-down, so rotating the marker points the
            vehicle along the direction of travel */}
        {!!riderLocation && (
          <MarkerAnimated
            coordinate={animatedRider}
            image={require('../assets/rider_bike.png')}
            anchor={{x: 0.5, y: 0.5}}
            centerOffset={{x: 0, y: 0}}
            rotation={heading}
            flat
            zIndex={2}
          />
        )}

        {/* Destination */}
        {!!customerLocation && (
          <Marker
            coordinate={customerLocation}
            anchor={{x: 0.5, y: 1}}
            tracksViewChanges={tracksMarkerViews}>
            <DestinationPin />
          </Marker>
        )}
      </MapView>

      {/* Header */}
      <View style={[styles.header, {top: insets.top + 12}]}>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#111" />
        </TouchableOpacity>
        <View style={styles.headerPill}>
          <LivePulseDot />
          <Text style={styles.headerPillText}>Live tracking</Text>
        </View>
        <View style={styles.iconBtnPlaceholder} />
      </View>

      {/* Recenter */}
      <TouchableOpacity style={styles.recenterBtn} onPress={recenter}>
        <Ionicons
          name={following ? 'locate' : 'locate-outline'}
          size={20}
          color={following ? GREEN : '#374151'}
        />
      </TouchableOpacity>

      {/* Bottom card */}
      <View style={styles.card}>
        <View style={styles.cardHandle} />

        <View style={styles.etaRow}>
          <View style={styles.etaIcon}>
            <Ionicons
              name={riderLocation ? 'time-outline' : 'hourglass-outline'}
              size={20}
              color={GREEN}
            />
          </View>
          <View style={{flex: 1}}>
            <Text style={styles.etaLabel}>
              {!riderLocation
                ? 'Waiting for rider'
                : etaText
                ? 'Arriving in'
                : 'On the way'}
            </Text>
            <Text style={styles.etaValue}>
              {!riderLocation
                ? 'Not started yet'
                : etaText || (routeError ? 'Route unavailable' : 'Calculating route...')}
            </Text>
            {!!routeError && !etaText && (
              <Text style={styles.routeErrorText} numberOfLines={2}>
                {routeError}
              </Text>
            )}
          </View>
          {!!distanceText && (
            <View style={styles.distancePill}>
              <Text style={styles.distanceText}>{distanceText} away</Text>
            </View>
          )}
        </View>

        <View style={styles.divider} />

        <View style={styles.riderRow}>
          <View style={styles.riderAvatar}>
            <Ionicons name="person" size={18} color={ORANGE} />
          </View>
          <View style={{flex: 1}}>
            <Text style={styles.riderName} numberOfLines={1}>
              {riderName || 'Your delivery partner'}
            </Text>
            <Text style={styles.riderRole}>
              {riderName
                ? 'Delivery partner'
                : 'Details will appear once assigned'}
            </Text>
          </View>

          {!!riderPhone && (
            <TouchableOpacity style={styles.callBtn} onPress={callRider}>
              <Ionicons name="call" size={18} color="#fff" />
              <Text style={styles.callText}>Call</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

export default DeliveryTracking;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  map: {
    width,
    height,
  },

  /* ---------- markers ---------- */

  destinationMarker: {
    alignItems: 'center',
  },

  destinationHead: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: '#fff',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: {width: 0, height: 2},
  },

  destinationTip: {
    width: 0,
    height: 0,
    marginTop: -3,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: GREEN,
  },

  destinationShadow: {
    width: 14,
    height: 4,
    borderRadius: 7,
    backgroundColor: '#000',
    opacity: 0.2,
    marginTop: 3,
  },

  /* ---------- header ---------- */

  header: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: {width: 0, height: 2},
  },

  iconBtnPlaceholder: {
    width: 40,
  },

  headerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: {width: 0, height: 2},
  },

  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: GREEN,
    marginRight: 8,
  },

  headerPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },

  recenterBtn: {
    position: 'absolute',
    right: 16,
    bottom: 230,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: {width: 0, height: 3},
  },

  /* ---------- bottom card ---------- */

  card: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 26,
    elevation: 14,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: {width: 0, height: -4},
  },

  cardHandle: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5E7EB',
    marginBottom: 16,
  },

  etaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  etaIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8F7EE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  etaLabel: {
    fontSize: 12,
    color: '#6B7280',
  },

  routeErrorText: {
    fontSize: 11,
    color: '#B91C1C',
    marginTop: 2,
  },

  etaValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginTop: 1,
  },

  distancePill: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },

  distanceText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },

  divider: {
    height: 1,
    backgroundColor: '#F1F2F4',
    marginVertical: 16,
  },

  riderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  riderAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEF5E6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  riderName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },

  riderRole: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 1,
  },

  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GREEN,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
  },

  callText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
    marginLeft: 6,
  },

  /* ---------- empty state ---------- */

  emptyState: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
  },

  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#E8F7EE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },

  emptyMessage: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 8,
  },

  emptyBtn: {
    marginTop: 22,
    backgroundColor: GREEN,
    paddingHorizontal: 26,
    paddingVertical: 12,
    borderRadius: 14,
  },

  emptyBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
});
