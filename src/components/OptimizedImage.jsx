import React from 'react';
import FastImage from 'react-native-fast-image';

/**
 * Drop-in replacement for the RN <Image> when the source is a remote URI.
 * Backed by react-native-fast-image: images are cached in memory + disk and
 * served at native level, so revisits load instantly with no re-download.
 */
const OptimizedImage = ({
  uri,
  fallback,
  style,
  resizeMode = FastImage.resizeMode.cover,
  priority = FastImage.priority.normal,
  borderRadius,
  ...rest
}) => {
  if (!uri) {
    if (!fallback) {
      return null;
    }
    return (
      <FastImage
        source={fallback}
        style={style}
        resizeMode={resizeMode}
        {...rest}
      />
    );
  }

  return (
    <FastImage
      source={{
        uri,
        priority,
        cache: FastImage.cacheControl.immutable,
      }}
      style={[style, borderRadius ? {borderRadius} : null]}
      resizeMode={resizeMode}
      {...rest}
    />
  );
};

export default OptimizedImage;