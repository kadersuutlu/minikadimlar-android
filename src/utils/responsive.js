// utils/responsive.js
import { Dimensions, PixelRatio, Platform } from "react-native";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Design reference: iPhone X (375 x 812)
const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

export const BREAKPOINTS = {
  xs: 320,
  small: 360,
  base: 375,
  medium: 390,
  large: 430,
  xlarge: 480,
  tablet: 768,
};

export const deviceSize = (() => {
  if (SCREEN_WIDTH < 360) return "xs";
  if (SCREEN_WIDTH < 400) return "small";
  if (SCREEN_WIDTH < 430) return "medium";
  if (SCREEN_WIDTH < 768) return "large";
  return "tablet";
})();

export const isXSmallDevice = SCREEN_WIDTH < 360;
export const isSmallDevice = SCREEN_WIDTH < 400;
export const isMediumDevice = SCREEN_WIDTH >= 400 && SCREEN_WIDTH < 430;
export const isLargeDevice = SCREEN_WIDTH >= 430 && SCREEN_WIDTH < 768;
export const isTablet = SCREEN_WIDTH >= 768;

const MIN_SCALE = 0.9;
const PHONE_MAX_HORIZONTAL_SCALE = 1.28;
const PHONE_MAX_VERTICAL_SCALE = 1.34;
const TABLET_MAX_HORIZONTAL_SCALE = 1.45;
const TABLET_MAX_VERTICAL_SCALE = 1.55;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const getSafeScale = () => {
  const rawScale = SCREEN_WIDTH / BASE_WIDTH;
  const maxScale = isTablet
    ? TABLET_MAX_HORIZONTAL_SCALE
    : PHONE_MAX_HORIZONTAL_SCALE;

  return clamp(rawScale, MIN_SCALE, maxScale);
};

export const scale = (size) => {
  return size * getSafeScale();
};

export const verticalScale = (size) => {
  const rawScale = SCREEN_HEIGHT / BASE_HEIGHT;
  const maxScale = isTablet ? TABLET_MAX_VERTICAL_SCALE : PHONE_MAX_VERTICAL_SCALE;
  return size * clamp(rawScale, MIN_SCALE, maxScale);
};

export const moderateScale = (size, factor = 0.5) => {
  return size + (scale(size) - size) * factor;
};

export const moderateVerticalScale = (size, factor = 0.5) => {
  return size + (verticalScale(size) - size) * factor;
};

export const fontScale = (size) => {
  const FONT_MIN_SCALE = 0.92;
  const FONT_MAX_SCALE = isTablet ? 1.18 : 1.12;
  const scaleFactor = clamp(getSafeScale(), FONT_MIN_SCALE, FONT_MAX_SCALE);
  const newSize = size * scaleFactor;

  if (Platform.OS === "ios") {
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  }

  return Math.round(newSize);
};

export const spacing = (size) => {
  return moderateScale(size, 0.3);
};

export const getResponsiveSize = (sizes) => {
  if (isXSmallDevice && sizes.xs) return sizes.xs;
  if (isSmallDevice && sizes.small) return sizes.small;
  if (isMediumDevice && sizes.medium) return sizes.medium;
  if (isLargeDevice && sizes.large) return sizes.large;
  if (isTablet && sizes.tablet) return sizes.tablet;
  return sizes.default || sizes.medium;
};

export const SCREEN = {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
};
