// utils/responsive.js
import { Dimensions, PixelRatio, Platform } from "react-native";
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// 🔍 DEBUG - Sadece bir kere logla
console.log("📱 DEVICE INFO:", {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
  pixelRatio: PixelRatio.get(),
  platform: Platform.OS,
  physicalWidth: SCREEN_WIDTH * PixelRatio.get(), // Gerçek pixel genişliği
});
// // DEBUG - Bu satırı ekle
// console.log("RESPONSIVE - SCREEN_WIDTH:", SCREEN_WIDTH);
// 🎯 Tasarım referansı: iPhone X (375 × 812)
const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

// 🎯 Modern breakpoints
export const BREAKPOINTS = {
  xs: 320,
  small: 360,
  base: 375,
  medium: 390,
  large: 430,
  xlarge: 480,
  tablet: 768,
};

// 🎯 Cihaz kategorisi string olarak
export const deviceSize = (() => {
  if (SCREEN_WIDTH < 360) return "xs"; // Çok küçük telefonlar
  if (SCREEN_WIDTH < 400) return "small"; // Pixel 4a (393), iPhone SE, vb.
  if (SCREEN_WIDTH < 430) return "medium"; // iPhone 14, Pixel 7, vb.
  if (SCREEN_WIDTH < 768) return "large"; // Büyük telefonlar
  return "tablet";
})();
// 🎯 Cihaz kategorileri - Güncellenmiş
export const isXSmallDevice = SCREEN_WIDTH < 360;
export const isSmallDevice = SCREEN_WIDTH < 400; // 414'ten 400'e düşür
export const isMediumDevice = SCREEN_WIDTH >= 400 && SCREEN_WIDTH < 430;
export const isLargeDevice = SCREEN_WIDTH >= 430 && SCREEN_WIDTH < 768;
export const isTablet = SCREEN_WIDTH >= 768;

// 🎯 Ölçeklendirme limitleri
const MIN_SCALE = 0.92;
const MAX_SCALE = 1.15;

// Güvenli ölçeklendirme fonksiyonu
const getSafeScale = () => {
  let scaleFactor = SCREEN_WIDTH / BASE_WIDTH;

  if (isTablet) {
    scaleFactor = 1.1;
  }

  return Math.min(Math.max(scaleFactor, MIN_SCALE), MAX_SCALE);
};

// 📌 Yatay scale - kontrollü
export const scale = (size) => {
  const scaleFactor = getSafeScale();
  return size * scaleFactor;
};

// 📌 Dikey scale
export const verticalScale = (size) => {
  let scaleFactor = SCREEN_HEIGHT / BASE_HEIGHT;
  scaleFactor = Math.min(Math.max(scaleFactor, MIN_SCALE), MAX_SCALE);
  return size * scaleFactor;
};

// 📌 Moderate scale - yarı etki
export const moderateScale = (size, factor = 0.5) => {
  return size + (scale(size) - size) * factor;
};

// 📌 Moderate vertical scale
export const moderateVerticalScale = (size, factor = 0.5) => {
  return size + (verticalScale(size) - size) * factor;
};

// 📌 Font scale - dengeli ve stabil
export const fontScale = (size) => {
  let scaleFactor = getSafeScale();

  const FONT_MIN_SCALE = 0.92;
  const FONT_MAX_SCALE = 1.08;

  scaleFactor = Math.min(Math.max(scaleFactor, FONT_MIN_SCALE), FONT_MAX_SCALE);

  const newSize = size * scaleFactor;

  if (Platform.OS === "ios") {
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  }

  return Math.round(newSize);
};

// 📌 Spacing için yumuşak ölçekleme
export const spacing = (size) => {
  return moderateScale(size, 0.3);
};

// 📌 Farklı ekran boyutları için farklı değerler
export const getResponsiveSize = (sizes) => {
  if (isXSmallDevice && sizes.xs) return sizes.xs;
  if (isSmallDevice && sizes.small) return sizes.small;
  if (isMediumDevice && sizes.medium) return sizes.medium;
  if (isLargeDevice && sizes.large) return sizes.large;
  if (isTablet && sizes.tablet) return sizes.tablet;
  return sizes.default || sizes.medium;
};

// 📌 Ekran boyutları (debug için)
export const SCREEN = {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
};
