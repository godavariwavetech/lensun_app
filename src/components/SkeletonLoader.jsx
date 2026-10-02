import React from 'react';
import {View, StyleSheet, Dimensions} from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';

const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

// Themed skeleton colors: light neutral base with a brighter, faster sweep.
// The old pair was dark and low-contrast, which made the shimmer read as a
// grey block sitting there rather than something actively loading.
const SKELETON_BG = '#EDF1F5';
const SKELETON_HIGHLIGHT = '#FAFCFE';
const SKELETON_SPEED = 850;

const skeletonProps = {
  backgroundColor: SKELETON_BG,
  highlightColor: SKELETON_HIGHLIGHT,
  speed: SKELETON_SPEED,
};

/**
 * Universal Skeleton Loader – use with: loading ? <SkeletonLoader type="..." /> : <RealContent />
 * - Show only when API/data loading (use Redux loading state).
 * - Replace only the content area; keep headers, tabs, and layout structure.
 * - Skeleton dimensions match real components (responsive) to prevent layout shift.
 *
 * @param {string} type - Type of skeleton: 'category', 'subcategory', 'productCard',
 *                        'productList', 'searchItem', 'banner', 'homeBanner', 'sidebarCategory',
 *                        'orderCard', 'couponCard', 'productDetail', 'categoryGrid', 'onboarding',
 *                        'myOrderCard', 'orderDetails', 'wishlistGrid', 'savedList', 'bulkGrid', 'support'
 * @param {number} count - Number of skeleton items to render (default: 3)
 * @param {object} style - Additional styles to apply
 */
const SkeletonLoader = ({type = 'productCard', count = 3, style}) => {
  const renderSkeleton = () => {
    switch (type) {
      case 'orderCard':
        return (
          <View style={[styles.orderCardContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={14} {...skeletonProps}>
                <View style={styles.orderCard}>
                  <View style={styles.orderCardImage} />
                  <View style={styles.orderCardContent}>
                    <View style={styles.orderCardLabel} />
                    <View style={styles.orderCardId} />
                    <View style={styles.orderCardStatus} />
                    <View style={styles.orderCardMetaRow}>
                      <View style={styles.orderCardMeta} />
                      <View style={styles.orderCardMeta} />
                    </View>
                    <View style={styles.orderCardButtonRow}>
                      <View style={styles.orderCardBtn} />
                      <View style={styles.orderCardBtn} />
                    </View>
                  </View>
                </View>
              </SkeletonPlaceholder>
            ))}
          </View>
        );

      case 'myOrderCard':
        return (
          <View style={[styles.myOrderContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={12} {...skeletonProps}>
                <View style={styles.myOrderCard}>
                  <View style={styles.myOrderTopRow}>
                    <View style={styles.myOrderImage} />
                    <View style={styles.myOrderTopRight}>
                      <View style={styles.myOrderLabel} />
                      <View style={styles.myOrderId} />
                      <View style={styles.myOrderStatus} />
                    </View>
                  </View>
                  <View style={styles.myOrderInfoRow}>
                    <View style={styles.myOrderInfoBlock}>
                      <View style={styles.myOrderInfoLabel} />
                      <View style={styles.myOrderInfoValue} />
                    </View>
                    <View style={styles.myOrderInfoBlockRight}>
                      <View style={styles.myOrderInfoLabel} />
                      <View style={styles.myOrderInfoValueShort} />
                    </View>
                  </View>
                  <View style={styles.myOrderButtonRow}>
                    <View style={styles.myOrderButton} />
                    <View style={styles.myOrderButtonIcon} />
                  </View>
                </View>
              </SkeletonPlaceholder>
            ))}
          </View>
        );

      case 'orderDetails':
        return (
          <View style={[styles.orderDetailsContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={16} {...skeletonProps}>
                <View style={styles.orderDetailsCard}>
                  <View style={styles.orderDetailsTopRow}>
                    <View style={styles.orderDetailsLeft}>
                      <View style={styles.orderDetailsTitleLine1} />
                      <View style={styles.orderDetailsTitleLine2} />
                      <View style={styles.orderDetailsPriceRow}>
                        <View style={styles.orderDetailsGreenPrice} />
                        <View style={styles.orderDetailsStrikePrice} />
                      </View>
                    </View>
                    <View style={styles.orderDetailsImage} />
                  </View>
                  <View style={styles.orderDetailsRatingRow}>
                    <View style={styles.orderDetailsStars} />
                  </View>
                  <View style={styles.orderDetailsSubmitRow}>
                    <View style={styles.orderDetailsSubmitText} />
                  </View>
                </View>
              </SkeletonPlaceholder>
            ))}
          </View>
        );

      case 'couponCard':
        return (
          <View style={[styles.couponCardContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={12} {...skeletonProps}>
                <View style={styles.couponCard}>
                  <View style={styles.couponCardIcon} />
                  <View style={styles.couponCardContent}>
                    <View style={styles.couponCardLine1} />
                    <View style={styles.couponCardLine2} />
                    <View style={styles.couponCardLine3} />
                  </View>
                  <View style={styles.couponCardButton} />
                </View>
              </SkeletonPlaceholder>
            ))}
          </View>
        );

      case 'productDetail':
        return (
          <View style={[styles.productDetailContainer, style]}>
            <SkeletonPlaceholder borderRadius={0} {...skeletonProps}>
              <View style={styles.productDetailImage} />
              <View style={styles.productDetailTitle} />
              <View style={styles.productDetailMetaRow}>
                <View style={styles.productDetailMeta} />
                <View style={styles.productDetailMeta} />
              </View>
              <View style={styles.productDetailPriceRow}>
                <View style={styles.productDetailPrice} />
                <View style={styles.productDetailMrp} />
              </View>
              <View style={styles.productDetailDesc} />
              <View style={styles.productDetailDesc} />
              <View style={styles.productDetailDescShort} />
            </SkeletonPlaceholder>
          </View>
        );

      case 'wishlistGrid': {
        const rows = [];
        for (let r = 0; r < count; r += 2) {
          const rowItems = [r, r + 1].filter(i => i < count);
          rows.push(
            <View key={r} style={styles.wishlistRow}>
              {rowItems.map(index => (
                <View key={index} style={styles.wishlistCardWrap}>
                  <SkeletonPlaceholder borderRadius={18} {...skeletonProps}>
                    <View style={styles.wishlistCard}>
                      <View style={styles.wishlistImageWrapper}>
                        <View style={styles.wishlistImage} />
                        <View style={styles.wishlistHeartBtn} />
                      </View>
                      <View style={styles.wishlistMeta}>
                        <View style={styles.wishlistWeightRow}>
                          <View style={styles.wishlistVegDot} />
                          <View style={styles.wishlistWeightBadge} />
                        </View>
                        <View style={styles.wishlistTitleLine1} />
                        <View style={styles.wishlistTitleLine2} />
                        <View style={styles.wishlistRatingRow}>
                          <View style={styles.wishlistStars} />
                          <View style={styles.wishlistReviewText} />
                        </View>
                        <View style={styles.wishlistPriceRow}>
                          <View style={styles.wishlistPrice} />
                          <View style={styles.wishlistMrp} />
                        </View>
                      </View>
                    </View>
                  </SkeletonPlaceholder>
                </View>
              ))}
            </View>,
          );
        }
        return <View style={[styles.wishlistContainer, style]}>{rows}</View>;
      }

      case 'savedList':
        return (
          <View style={[styles.savedListContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={14} {...skeletonProps}>
                <View style={styles.savedListCard}>
                  <View style={styles.savedListHeader}>
                    <View style={styles.savedListItemsText} />
                    <View style={styles.savedListRemoveText} />
                  </View>

                  {[1, 2].map(i => (
                    <View key={i} style={styles.savedListProductCard}>
                      <View style={styles.savedListProductLeft}>
                        <View style={styles.savedListProductTitle} />
                        <View style={styles.savedListWeightRow}>
                          <View style={styles.savedListVegDot} />
                          <View style={styles.savedListWeightBadge} />
                        </View>
                        <View style={styles.savedListPriceRow}>
                          <View style={styles.savedListPrice} />
                          <View style={styles.savedListOldPrice} />
                        </View>
                        <View style={styles.savedListRatingRow}>
                          <View style={styles.savedListRating} />
                        </View>
                      </View>
                      <View style={styles.savedListImageWrap}>
                        <View style={styles.savedListImage} />
                        <View style={styles.savedListTrashBtn} />
                      </View>
                    </View>
                  ))}

                  <View style={styles.savedListAddBtn} />
                </View>
              </SkeletonPlaceholder>
            ))}
          </View>
        );

      case 'categoryGrid':
        // One SkeletonPlaceholder around the whole screen, so a single shimmer
        // sweeps across everything instead of every card flashing on its own.
        // Shapes mirror HomeScreen's real layout (header, search box, and the
        // 48%-wide / 250-tall category cards) so nothing jumps when data lands.
        return (
          <View style={[styles.categoryGridContainer, style]}>
            <SkeletonPlaceholder borderRadius={8} {...skeletonProps}>
              <View>
                {/* Header: address lines + logo */}
                <View style={styles.categoryGridHeader}>
                  <View>
                    <View style={styles.categoryGridDeliverTo} />
                    <View style={styles.categoryGridAddress} />
                  </View>
                  <View style={styles.categoryGridLogo} />
                </View>

                {/* Search box */}
                <View style={styles.categoryGridSearch} />

                {/* Category cards */}
                <View style={styles.categoryGridRow}>
                  {Array.from({length: count}).map((_, index) => (
                    <View key={index} style={styles.categoryGridCard}>
                      <View style={styles.categoryGridBanner} />
                      <View style={styles.categoryGridTitle} />
                      <View style={styles.categoryGridSubtitle} />
                      <View style={styles.categoryGridImage} />
                    </View>
                  ))}
                </View>
              </View>
            </SkeletonPlaceholder>
          </View>
        );

      case 'cart':
        return (
          <View style={[styles.cartContainer, style]}>
            <SkeletonPlaceholder borderRadius={12} {...skeletonProps}>
              <View style={styles.cartAddressBlock} />
            </SkeletonPlaceholder>
            <View style={{paddingHorizontal: 16, marginTop: 12}}>
              {Array.from({length: Math.min(count, 4)}).map((_, index) => (
                <SkeletonPlaceholder key={index} borderRadius={14} {...skeletonProps}>
                  <View style={styles.cartItemRow}>
                    <View style={styles.cartItemImage} />
                    <View style={styles.cartItemContent}>
                      <View style={styles.cartItemTitle} />
                      <View style={styles.cartItemPrice} />
                      <View style={styles.cartItemQty} />
                    </View>
                  </View>
                </SkeletonPlaceholder>
              ))}
            </View>
          </View>
        );

      case 'addressList':
        return (
          <View style={[styles.addressListContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={14} {...skeletonProps}>
                <View style={styles.addressListCard}>
                  <View style={styles.addressListIcon} />
                  <View style={styles.addressListContent}>
                    <View style={styles.addressListTitle} />
                    <View style={styles.addressListLine} />
                    <View style={styles.addressListLineShort} />
                  </View>
                </View>
              </SkeletonPlaceholder>
            ))}
          </View>
        );

      case 'category':
        return (
          <View style={[styles.categoryContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={12} {...skeletonProps}>
                <View style={styles.categoryItem}>
                  <View style={styles.categoryIcon} />
                  <View style={styles.categoryLabel} />
                </View>
              </SkeletonPlaceholder>
            ))}
          </View>
        );

      case 'subcategory':
        return (
          <View style={[styles.subcategoryContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={16} {...skeletonProps}>
                <View style={styles.subcategoryCard}>
                  <View style={styles.subcategoryImage} />
                  <View style={styles.subcategoryText} />
                </View>
              </SkeletonPlaceholder>
            ))}
          </View>
        );

      case 'productCard':
        return (
          <View style={[styles.productCardContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={18} {...skeletonProps}>
                <View style={styles.productCard}>
                  <View style={styles.discountBadge} />
                  <View style={styles.productImage} />
                  <View style={styles.productName} />
                  <View style={styles.productRating} />
                  <View style={styles.productPriceRow}>
                    <View style={styles.productPrice} />
                    <View style={styles.productMrp} />
                  </View>
                </View>
              </SkeletonPlaceholder>
            ))}
          </View>
        );

      case 'bulkGrid': {
        const rows = [];
        for (let r = 0; r < count; r += 2) {
          const rowItems = [r, r + 1].filter(i => i < count);
          rows.push(
            <View key={r} style={styles.bulkRow}>
              {rowItems.map(index => (
                <View key={index} style={styles.bulkCardWrap}>
                  <SkeletonPlaceholder borderRadius={12} {...skeletonProps}>
                    <View style={styles.bulkCard}>
                      <View style={styles.bulkImageWrapper}>
                        <View style={styles.bulkImage} />
                        <View style={styles.bulkHeartBtn} />
                        <View style={styles.bulkAddBtn} />
                      </View>
                      <View style={styles.bulkWeightRow}>
                        <View style={styles.bulkWeightDot} />
                        <View style={styles.bulkWeightBadge} />
                      </View>
                      <View style={styles.bulkBrand} />
                      <View style={styles.bulkNameLine1} />
                      <View style={styles.bulkNameLine2} />
                      <View style={styles.bulkPriceRow}>
                        <View style={styles.bulkPrice} />
                        <View style={styles.bulkMrp} />
                      </View>
                    </View>
                  </SkeletonPlaceholder>
                </View>
              ))}
            </View>,
          );
        }
        return <View style={[styles.bulkContainer, style]}>{rows}</View>;
      }

      case 'productList': {
        const rows = [];
        for (let r = 0; r < count; r += 2) {
          const rowItems = [r, r + 1].filter(i => i < count);
          rows.push(
            <View key={r} style={styles.productListRow}>
              {rowItems.map(index => (
                <View key={index} style={styles.productListCardWrap}>
                  <SkeletonPlaceholder borderRadius={16} {...skeletonProps}>
                    <View style={styles.productListItem}>
                      <View style={styles.productListImage} />
                      <View style={styles.productListContent}>
                        <View style={styles.productListName} />
                        <View style={styles.productListPrice} />
                        <View style={styles.productListButton} />
                      </View>
                    </View>
                  </SkeletonPlaceholder>
                </View>
              ))}
            </View>
          );
        }
        return (
          <View style={[styles.productListContainer, style]}>
            {rows}
          </View>
        );
      }

      case 'searchItem':
        return (
          <View style={[styles.searchContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={16} {...skeletonProps}>
                <View style={styles.searchCard}>
                  <View style={styles.searchImage} />
                  <View style={styles.searchContent}>
                    <View style={styles.searchTitle} />
                    <View style={styles.searchSubtitle} />
                    <View style={styles.searchBadgeRow}>
                      <View style={styles.searchBadge} />
                      <View style={styles.searchTagline} />
                    </View>
                  </View>
                </View>
              </SkeletonPlaceholder>
            ))}
          </View>
        );

      case 'support':
        return (
          <View style={[styles.supportContainer, style]}>
            <SkeletonPlaceholder borderRadius={18} {...skeletonProps}>
              <View style={styles.supportHeading} />
              <View style={styles.supportSubHeading} />
              <View style={styles.supportCard}>
                {[1, 2, 3].map(i => (
                  <View key={i} style={styles.supportButton}>
                    <View style={styles.supportIcon} />
                    <View style={styles.supportTextBlock}>
                      <View style={styles.supportLabel} />
                      <View style={styles.supportValue} />
                    </View>
                  </View>
                ))}
              </View>
            </SkeletonPlaceholder>
          </View>
        );

      case 'banner':
        return (
          <SkeletonPlaceholder borderRadius={12} {...skeletonProps}>
            <View style={[styles.banner, style]}>
              <View style={styles.bannerLeft}>
                <View style={styles.bannerText1} />
                <View style={styles.bannerText2} />
                <View style={styles.bannerText3} />
                <View style={styles.bannerText4} />
                <View style={styles.bannerText5} />
              </View>
              <View style={styles.bannerImage} />
              <View style={styles.bannerRight}>
                <View style={styles.bannerOff} />
                <View style={styles.bannerOffText} />
                <View style={styles.bannerButton} />
              </View>
            </View>
          </SkeletonPlaceholder>
        );

      case 'homeBanner':
        return (
          <View style={[styles.homeBannerWrapper, style]}>
            <SkeletonPlaceholder borderRadius={0} {...skeletonProps}>
              <View style={styles.homeBannerDeliver} />
              <View style={styles.homeBannerImageBlock} />
              <View style={styles.homeBannerCategoryBar}>
                {[1, 2, 3, 4].map(i => (
                  <View key={i} style={styles.homeBannerCategoryBtn}>
                    <View style={styles.homeBannerCategoryIcon} />
                    <View style={styles.homeBannerCategoryLabel} />
                  </View>
                ))}
              </View>
            </SkeletonPlaceholder>
          </View>
        );

      case 'sidebarCategory':
        return (
          <View style={[styles.sidebarContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={14} {...skeletonProps}>
                <View style={styles.sidebarItem}>
                  <View style={styles.sidebarIcon} />
                  <View style={styles.sidebarText} />
                </View>
              </SkeletonPlaceholder>
            ))}
          </View>
        );

      case 'onboarding':
        return (
          <View style={[styles.onboardingContainer, style]}>
            <SkeletonPlaceholder borderRadius={0} {...skeletonProps}>
              <View style={styles.onboardingHeader}>
                <View style={styles.onboardingSkipBtn} />
              </View>
              <View style={styles.onboardingImageBlock} />
              <View style={styles.onboardingContent}>
                <View style={styles.onboardingTitle} />
                <View style={styles.onboardingSubtitle1} />
                <View style={styles.onboardingSubtitle2} />
                <View style={styles.onboardingSubtitle3} />
              </View>
              <View style={styles.onboardingFooter}>
                <View style={styles.onboardingDots} />
                <View style={styles.onboardingNextBtn} />
              </View>
            </SkeletonPlaceholder>
          </View>
        );

      default:
        return (
          <View style={[styles.defaultContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={8} {...skeletonProps}>
                <View style={styles.defaultItem} />
              </SkeletonPlaceholder>
            ))}
          </View>
        );
    }
  };

  return renderSkeleton();
};

const styles = StyleSheet.create({
  // Category (Top Tabs)
  categoryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  categoryItem: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  categoryIcon: {
    width: Math.max(22, SCREEN_WIDTH * 0.055),
    height: Math.max(22, SCREEN_WIDTH * 0.055),
    borderRadius: Math.max(11, SCREEN_WIDTH * 0.028),
    marginBottom: 4,
  },
  categoryLabel: {
    width: 50,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
  },

  // Subcategory (Grid) – match Home subcategory card
  subcategoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    padding: 10,
  },
  subcategoryCard: {
    width: '31%',
    backgroundColor: '#FFF5EA',
    borderRadius: 16,
    alignItems: 'center',
    padding: SCREEN_WIDTH * 0.02,
    marginBottom: 12,
  },
  subcategoryImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 6,
  },
  subcategoryText: {
    width: 60,
    height: 12,
    borderRadius: 6,
    marginTop: 6,
  },

  // Product Card (Horizontal Scroll) – match Home trendingCard
  productCardContainer: {
    flexDirection: 'row',
    paddingHorizontal: 0,
  },
  productCard: {
    width: Math.max(150, SCREEN_WIDTH * 0.45),
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 12,
    marginLeft: 16,
    marginBottom: 16,
    elevation: 5,
  },
  discountBadge: {
    width: 50,
    height: 20,
    borderRadius: 8,
    marginBottom: 8,
  },
  productImage: {
    width: '100%',
    height: SCREEN_WIDTH * 0.42,
    borderRadius: 8,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 8,
  },
  productName: {
    width: '80%',
    height: 14,
    borderRadius: 7,
    marginBottom: 4,
  },
  productRating: {
    width: 40,
    height: 12,
    borderRadius: 6,
    marginBottom: 6,
  },
  productPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productPrice: {
    width: 50,
    height: 16,
    borderRadius: 8,
  },
  productMrp: {
    width: 40,
    height: 12,
    borderRadius: 6,
    marginLeft: 8,
  },

  // Product List (Grid) – 2 columns per row, match ProductsScreen FlatList numColumns={2}
  productListContainer: {
    flex: 1,
    paddingHorizontal: 6,
    paddingBottom: 20,
  },
  productListRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  productListCardWrap: {
    width: '48%',
  },
  productListItem: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 15,
    flexDirection: 'column',
    elevation: 4,
  },
  productListImage: {
    width: 132,
    height: 140,
    borderRadius: 12,
    marginLeft: -12,
    marginTop: -15,
    alignSelf: 'flex-start',
  },
  productListContent: {
    flex: 1,
    justifyContent: 'space-between',
    marginTop: 10,
  },
  productListName: {
    width: '80%',
    height: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  productListPrice: {
    width: 60,
    height: 14,
    borderRadius: 7,
    marginBottom: 8,
  },
  productListButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
  },

  // Search Item
  searchContainer: {
    padding: 14,
  },
  searchCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
    elevation: 3,
  },
  searchImage: {
    width: 70,
    height: 70,
    borderRadius: 12,
    marginRight: 12,
  },
  searchContent: {
    flex: 1,
    justifyContent: 'center',
  },
  searchTitle: {
    width: '70%',
    height: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  searchSubtitle: {
    width: '50%',
    height: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  searchBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchBadge: {
    width: 50,
    height: 20,
    borderRadius: 8,
    marginRight: 8,
  },
  searchTagline: {
    width: 100,
    height: 12,
    borderRadius: 6,
  },

  // Banner – match Home banner area (full width, image ~400x300 feel)
  banner: {
    width: SCREEN_WIDTH,
    minHeight: Math.min(300, SCREEN_HEIGHT * 0.28),
    backgroundColor: '#e78412',
    padding: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 40,
  },
  bannerLeft: {
    flex: 1,
  },
  bannerText1: {
    width: 120,
    height: 16,
    borderRadius: 8,
    marginBottom: 4,
  },
  bannerText2: {
    width: 150,
    height: 12,
    borderRadius: 6,
    marginBottom: 10,
  },
  bannerText3: {
    width: 100,
    height: 14,
    borderRadius: 7,
    marginBottom: 4,
  },
  bannerText4: {
    width: 120,
    height: 32,
    borderRadius: 16,
    marginBottom: 4,
  },
  bannerText5: {
    width: 140,
    height: 12,
    borderRadius: 6,
  },
  bannerImage: {
    width: Math.min(120, SCREEN_WIDTH * 0.28),
    height: Math.min(180, SCREEN_HEIGHT * 0.22),
    borderRadius: 8,
    marginHorizontal: 10,
  },
  bannerRight: {
    alignItems: 'center',
  },
  bannerOff: {
    width: 50,
    height: 40,
    borderRadius: 8,
    marginBottom: 4,
  },
  bannerOffText: {
    width: 30,
    height: 12,
    borderRadius: 6,
    marginBottom: 6,
  },
  bannerButton: {
    width: 80,
    height: 30,
    borderRadius: 20,
  },

  // Home banner – exact match to Home.jsx (deliver + image + category bar)
  homeBannerWrapper: {
    width: SCREEN_WIDTH,
    overflow: 'hidden',
  },
  homeBannerDeliver: {
    width: SCREEN_WIDTH,
    paddingHorizontal: SCREEN_WIDTH * 0.05,
    paddingTop: SCREEN_HEIGHT * 0.01,
    paddingBottom: 8,
    height: 52,
  },
  homeBannerImageBlock: {
    width: SCREEN_WIDTH,
    height: 300,
    borderRadius: 12,
    marginHorizontal: 0,
  },
  homeBannerCategoryBar: {
    flexDirection: 'row',
    width: SCREEN_WIDTH,
    paddingVertical: 10,
    paddingHorizontal: 0,
    justifyContent: 'space-between',
  },
  homeBannerCategoryBtn: {
    flex: 1,
    minWidth: SCREEN_WIDTH * 0.25,
    alignItems: 'center',
    paddingVertical: 10,
  },
  homeBannerCategoryIcon: {
    width: Math.max(22, SCREEN_WIDTH * 0.055),
    height: Math.max(22, SCREEN_WIDTH * 0.055),
    borderRadius: Math.max(11, SCREEN_WIDTH * 0.028),
    marginBottom: 4,
  },
  homeBannerCategoryLabel: {
    width: 50,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
  },

  // Sidebar Category – match ProductsScreen sidebar 90px, icon 46x46
  sidebarContainer: {
    width: 90,
    marginRight: 10,
  },
  sidebarItem: {
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 10,
    backgroundColor: '#F5F5F5',
  },
  sidebarIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    marginBottom: 6,
  },
  sidebarText: {
    width: 60,
    height: 12,
    borderRadius: 6,
  },

  // Order Card (My Orders)
  orderCardContainer: {
    padding: 16,
    paddingTop: 8,
  },
  orderCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
    elevation: 3,
  },
  orderCardImage: {
    width: 90,
    height: 90,
    borderRadius: 10,
    marginRight: 12,
  },
  orderCardContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  orderCardLabel: {
    width: 50,
    height: 10,
    borderRadius: 5,
    marginBottom: 4,
  },
  orderCardId: {
    width: 80,
    height: 14,
    borderRadius: 7,
    marginBottom: 8,
  },
  orderCardStatus: {
    width: 70,
    height: 22,
    borderRadius: 11,
    marginBottom: 8,
  },
  orderCardMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  orderCardMeta: {
    width: 60,
    height: 12,
    borderRadius: 6,
  },
  orderCardButtonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  orderCardBtn: {
    width: 70,
    height: 20,
    borderRadius: 6,
  },

  // My Orders List (MyOrderScreen.jsx) – exact match to card/image/button sizing
  myOrderContainer: {
    padding: 14,
  },
  myOrderCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  myOrderTopRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  myOrderImage: {
    width: 75,
    height: 75,
    borderRadius: 8,
  },
  myOrderTopRight: {
    marginLeft: 12,
    justifyContent: 'center',
    flex: 1,
  },
  myOrderLabel: {
    width: 55,
    height: 12,
    borderRadius: 6,
    marginBottom: 6,
  },
  myOrderId: {
    width: 110,
    height: 14,
    borderRadius: 7,
    marginBottom: 10,
  },
  myOrderStatus: {
    width: 90,
    height: 24,
    borderRadius: 12,
  },
  myOrderInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  myOrderInfoBlock: {
    width: '55%',
  },
  myOrderInfoBlockRight: {
    width: '40%',
    alignItems: 'flex-end',
  },
  myOrderInfoLabel: {
    width: 75,
    height: 12,
    borderRadius: 6,
    marginBottom: 6,
  },
  myOrderInfoValue: {
    width: '85%',
    height: 14,
    borderRadius: 7,
  },
  myOrderInfoValueShort: {
    width: 90,
    height: 14,
    borderRadius: 7,
  },
  myOrderButtonRow: {
    height: 44,
    borderRadius: 10,
    backgroundColor: '#f4f4f4',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  myOrderButton: {
    width: 90,
    height: 14,
    borderRadius: 7,
  },
  myOrderButtonIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },

  // Order Details (OrderDetails.jsx) – match productCard + image 70x70 + submit row
  orderDetailsContainer: {
    paddingTop: 10,
    paddingBottom: 20,
  },
  orderDetailsCard: {
    backgroundColor: '#EFEFEF',
    marginHorizontal: 16,
    marginBottom: 14,
    padding: 14,
    borderRadius: 16,
  },
  orderDetailsTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  orderDetailsLeft: {
    flex: 1,
    paddingRight: 12,
  },
  orderDetailsTitleLine1: {
    width: '85%',
    height: 14,
    borderRadius: 7,
    marginBottom: 6,
  },
  orderDetailsTitleLine2: {
    width: '70%',
    height: 14,
    borderRadius: 7,
  },
  orderDetailsPriceRow: {
    flexDirection: 'row',
    marginTop: 8,
    alignItems: 'center',
  },
  orderDetailsGreenPrice: {
    width: 60,
    height: 14,
    borderRadius: 7,
    marginRight: 8,
  },
  orderDetailsStrikePrice: {
    width: 50,
    height: 12,
    borderRadius: 6,
  },
  orderDetailsImage: {
    width: 70,
    height: 70,
    borderRadius: 12,
  },
  orderDetailsRatingRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  orderDetailsStars: {
    width: 90,
    height: 16,
    borderRadius: 8,
  },
  orderDetailsSubmitRow: {
    marginTop: 8,
    alignItems: 'center',
  },
  orderDetailsSubmitText: {
    width: 160,
    height: 14,
    borderRadius: 7,
  },

  // Coupon Card
  couponCardContainer: {
    padding: 16,
  },
  couponCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
  },
  couponCardIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 12,
  },
  couponCardContent: {
    flex: 1,
  },
  couponCardLine1: {
    width: '75%',
    height: 14,
    borderRadius: 7,
    marginBottom: 8,
  },
  couponCardLine2: {
    width: '90%',
    height: 12,
    borderRadius: 6,
    marginBottom: 6,
  },
  couponCardLine3: {
    width: 100,
    height: 10,
    borderRadius: 5,
  },
  couponCardButton: {
    width: 56,
    height: 32,
    borderRadius: 8,
    marginLeft: 10,
  },

  // Wishlist Grid (Wishlist.jsx) – exact match: 2 columns, image height 180, borderRadius 18
  wishlistContainer: {
    paddingTop: 10,
    paddingBottom: 20,
    paddingHorizontal: 16,
  },
  wishlistRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  wishlistCardWrap: {
    width: '48%',
  },
  wishlistCard: {
    width: '100%',
  },
  wishlistImageWrapper: {
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  wishlistImage: {
    width: '100%',
    height: 180,
    borderRadius: 18,
  },
  wishlistHeartBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  wishlistMeta: {
    paddingHorizontal: 4,
  },
  wishlistWeightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  wishlistVegDot: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 6,
  },
  wishlistWeightBadge: {
    width: 70,
    height: 20,
    borderRadius: 8,
  },
  wishlistTitleLine1: {
    width: '90%',
    height: 14,
    borderRadius: 7,
    marginTop: 8,
  },
  wishlistTitleLine2: {
    width: '75%',
    height: 14,
    borderRadius: 7,
    marginTop: 6,
  },
  wishlistRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  wishlistStars: {
    width: 80,
    height: 14,
    borderRadius: 7,
  },
  wishlistReviewText: {
    width: 40,
    height: 12,
    borderRadius: 6,
    marginLeft: 6,
  },
  wishlistPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  wishlistPrice: {
    width: 60,
    height: 18,
    borderRadius: 9,
    marginRight: 8,
  },
  wishlistMrp: {
    width: 50,
    height: 13,
    borderRadius: 6,
  },

  // Saved List (SavedListScreen.jsx)
  savedListContainer: {
    paddingBottom: 20,
  },
  savedListCard: {
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 14,
    padding: 14,
    elevation: 3,
  },
  savedListHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  savedListItemsText: {
    width: 90,
    height: 16,
    borderRadius: 8,
  },
  savedListRemoveText: {
    width: 80,
    height: 14,
    borderRadius: 7,
  },
  savedListProductCard: {
    flexDirection: 'row',
    backgroundColor: '#fafafa',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  savedListProductLeft: {
    flex: 1,
  },
  savedListProductTitle: {
    width: '85%',
    height: 14,
    borderRadius: 7,
    marginBottom: 8,
  },
  savedListWeightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  savedListVegDot: {
    width: 14,
    height: 14,
    borderRadius: 3,
    marginRight: 6,
  },
  savedListWeightBadge: {
    width: 70,
    height: 18,
    borderRadius: 4,
  },
  savedListPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  savedListPrice: {
    width: 60,
    height: 16,
    borderRadius: 8,
  },
  savedListOldPrice: {
    width: 50,
    height: 12,
    borderRadius: 6,
    marginLeft: 8,
  },
  savedListRatingRow: {
    marginTop: 2,
  },
  savedListRating: {
    width: 90,
    height: 14,
    borderRadius: 7,
  },
  savedListImageWrap: {
    width: 90,
    height: 90,
    marginLeft: 10,
  },
  savedListImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  savedListTrashBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  savedListAddBtn: {
    height: 48,
    borderRadius: 12,
    marginTop: 10,
  },

  // Product Detail – match ProductDetails imageContainer height 300
  productDetailContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  productDetailImage: {
    width: '100%',
    height: 300,
    borderRadius: 0,
  },
  productDetailTitle: {
    width: '85%',
    height: 22,
    borderRadius: 11,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 12,
  },
  productDetailMetaRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 12,
    gap: 24,
  },
  productDetailMeta: {
    width: 70,
    height: 18,
    borderRadius: 9,
  },
  productDetailPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  productDetailPrice: {
    width: 80,
    height: 24,
    borderRadius: 12,
  },
  productDetailMrp: {
    width: 50,
    height: 16,
    borderRadius: 8,
  },
  productDetailDesc: {
    width: '92%',
    height: 12,
    borderRadius: 6,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  productDetailDescShort: {
    width: '60%',
    height: 12,
    borderRadius: 6,
    marginHorizontal: 16,
    marginBottom: 24,
  },

  // Bulk Orders Grid (BulkOrders.jsx) – exact match: 2 columns, image height 150, borderRadius 12
  bulkContainer: {
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 20,
  },
  bulkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  bulkCardWrap: {
    width: '48%',
  },
  bulkCard: {
    width: '100%',
  },
  bulkImageWrapper: {
    position: 'relative',
  },
  bulkImage: {
    width: '100%',
    height: 150,
    borderRadius: 12,
  },
  bulkHeartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  bulkAddBtn: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 64,
    height: 28,
    borderRadius: 12,
  },
  bulkWeightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 10,
  },
  bulkWeightDot: {
    width: 18,
    height: 18,
    borderRadius: 4,
  },
  bulkWeightBadge: {
    width: 70,
    height: 18,
    borderRadius: 6,
  },
  bulkBrand: {
    width: 90,
    height: 22,
    borderRadius: 6,
    marginTop: 6,
  },
  bulkNameLine1: {
    width: '90%',
    height: 14,
    borderRadius: 7,
    marginTop: 6,
  },
  bulkNameLine2: {
    width: '70%',
    height: 14,
    borderRadius: 7,
    marginTop: 6,
  },
  bulkPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  bulkPrice: {
    width: 60,
    height: 16,
    borderRadius: 8,
    marginRight: 6,
  },
  bulkMrp: {
    width: 60,
    height: 12,
    borderRadius: 6,
  },

  // Category Grid – match HomeScreen 47%, card height 160
  // HomeScreen already applies its own horizontal padding, so this container
  // adds none - the old padding made the cards narrower than the real ones and
  // the grid visibly jumped when the categories arrived.
  categoryGridContainer: {
    flex: 1,
  },
  categoryGridHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  categoryGridDeliverTo: {
    width: 120,
    height: 13,
    borderRadius: 7,
  },
  categoryGridAddress: {
    width: 180,
    height: 11,
    borderRadius: 6,
    marginTop: 6,
  },
  categoryGridLogo: {
    width: 90,
    height: 40,
    borderRadius: 8,
  },
  categoryGridSearch: {
    height: 50,
    borderRadius: 14,
    marginBottom: 20,
  },
  categoryGridRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  // Matches HomeScreen's card: 48% wide, 250 tall, 22 radius, 18 bottom gap
  categoryGridCard: {
    width: '48%',
    height: 250,
    marginBottom: 18,
  },
  categoryGridBanner: {
    width: '100%',
    height: 120,
    borderRadius: 22,
  },
  categoryGridTitle: {
    width: '70%',
    height: 14,
    borderRadius: 7,
    marginTop: 12,
    marginLeft: 4,
  },
  categoryGridSubtitle: {
    width: '45%',
    height: 10,
    borderRadius: 5,
    marginTop: 6,
    marginLeft: 4,
  },
  categoryGridImage: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignSelf: 'flex-end',
    marginTop: 8,
    marginRight: 4,
  },

  // Cart – match CartScreen image (SCREEN_WIDTH * 0.18) and rowBox
  cartContainer: {
    flex: 1,
    paddingTop: 12,
  },
  cartAddressBlock: {
    marginHorizontal: 16,
    padding: 14,
    minHeight: 50,
    borderRadius: 12,
  },
  cartItemRow: {
    flexDirection: 'row',
    padding: SCREEN_WIDTH * 0.03,
    marginBottom: 10,
    backgroundColor: '#fff',
    borderRadius: 16,
    alignItems: 'center',
  },
  cartItemImage: {
    width: Math.max(70, SCREEN_WIDTH * 0.18),
    height: Math.max(70, SCREEN_WIDTH * 0.18),
    borderRadius: 12,
    marginRight: 12,
  },
  cartItemContent: {
    flex: 1,
    justifyContent: 'center',
  },
  cartItemTitle: {
    width: '70%',
    height: 14,
    borderRadius: 7,
    marginBottom: 8,
  },
  cartItemPrice: {
    width: 60,
    height: 16,
    borderRadius: 8,
    marginBottom: 6,
  },
  cartItemQty: {
    width: Math.max(90, SCREEN_WIDTH * 0.23),
    height: 30,
    borderRadius: 8,
  },

  // Address List
  addressListContainer: {
    padding: 16,
  },
  addressListCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 12,
    backgroundColor: '#fff',
    borderRadius: 14,
    elevation: 2,
  },
  addressListIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  addressListContent: {
    flex: 1,
  },
  addressListTitle: {
    width: 100,
    height: 14,
    borderRadius: 7,
    marginBottom: 8,
  },
  addressListLine: {
    width: '90%',
    height: 12,
    borderRadius: 6,
    marginBottom: 6,
  },
  addressListLineShort: {
    width: '60%',
    height: 10,
    borderRadius: 5,
  },

  // Support Screen (Support.jsx) – match card + 3 rows
  supportContainer: {
    padding: 25,
    justifyContent: 'center',
    flex: 1,
  },
  supportHeading: {
    width: '70%',
    height: 26,
    borderRadius: 10,
    alignSelf: 'center',
    marginBottom: 8,
  },
  supportSubHeading: {
    width: '55%',
    height: 15,
    borderRadius: 7,
    alignSelf: 'center',
    marginBottom: 30,
  },
  supportCard: {
    borderRadius: 25,
    paddingVertical: 20,
    paddingHorizontal: 15,
  },
  supportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 10,
    marginBottom: 15,
    borderRadius: 18,
  },
  supportIcon: {
    width: 50,
    height: 50,
    borderRadius: 15,
    marginRight: 15,
  },
  supportTextBlock: {
    flex: 1,
  },
  supportLabel: {
    width: 70,
    height: 14,
    borderRadius: 7,
  },
  supportValue: {
    width: '60%',
    height: 17,
    borderRadius: 8,
    marginTop: 8,
  },

  // Onboarding – full-screen image + bottom content + footer (match page.jsx / Page2.jsx)
  onboardingContainer: {
    flex: 1,
    width: SCREEN_WIDTH,
    minHeight: SCREEN_HEIGHT,
    backgroundColor: '#fff',
  },
  onboardingHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 96,
    paddingHorizontal: 20,
    alignItems: 'flex-end',
    zIndex: 1,
  },
  onboardingSkipBtn: {
    width: 90,
    height: 38,
    borderRadius: 18,
  },
  onboardingImageBlock: {
    width: '100%',
    height: SCREEN_HEIGHT * 0.55,
    borderRadius: 0,
  },
  onboardingContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
  },
  onboardingTitle: {
    width: '85%',
    height: 40,
    borderRadius: 8,
    marginBottom: 16,
  },
  onboardingSubtitle1: {
    width: '100%',
    height: 18,
    borderRadius: 6,
    marginBottom: 10,
  },
  onboardingSubtitle2: {
    width: '92%',
    height: 18,
    borderRadius: 6,
    marginBottom: 10,
  },
  onboardingSubtitle3: {
    width: '70%',
    height: 18,
    borderRadius: 6,
  },
  onboardingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
    paddingBottom: 30,
  },
  onboardingDots: {
    width: 52,
    height: 8,
    borderRadius: 4,
  },
  onboardingNextBtn: {
    width: 100,
    height: 44,
    borderRadius: 16,
  },

  // Default
  defaultContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  defaultItem: {
    width: 100,
    height: 100,
    borderRadius: 8,
    margin: 8,
  },
});

export default SkeletonLoader;
