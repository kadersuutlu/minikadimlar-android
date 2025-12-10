// utils/responsive.js
import { Dimensions, PixelRatio, Platform } from "react-native";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Tasarımcının kullandığı base değerler
const baseWidth = 375;
const baseHeight = 812;

// Ekran boyutu kategorileri - Güncellenmiş
export const isSmallDevice = SCREEN_WIDTH <= 375; // iPhone SE, küçük Android'ler
export const isMediumDevice = SCREEN_WIDTH > 375 && SCREEN_WIDTH < 414;
export const isLargeDevice = SCREEN_WIDTH >= 414; // iPhone Plus/Max serisi
export const isTablet = SCREEN_WIDTH >= 768;

// Ölçeklendirme limitleri - Daha dar aralık
const MIN_SCALE = 0.95; // 360/375 = 0.96 zaten
const MAX_SCALE = 1.12;

// Güvenli ölçeklendirme fonksiyonu
const getSafeScale = () => {
  let scaleFactor = SCREEN_WIDTH / baseWidth;

  // Tablet için özel kontrol
  if (isTablet) {
    scaleFactor = 1.1; // Tabletlerde sabit bir değer kullan
  }

  // Min-max sınırları uygula
  return Math.min(Math.max(scaleFactor, MIN_SCALE), MAX_SCALE);
};

// Ana ölçeklendirme fonksiyonları
export const scale = (size) => {
  const scaleFactor = getSafeScale();
  return size * scaleFactor;
};

export const verticalScale = (size) => {
  let scaleFactor = SCREEN_HEIGHT / baseHeight;

  // Dikey ölçeklendirme için de limit uygula
  scaleFactor = Math.min(Math.max(scaleFactor, MIN_SCALE), MAX_SCALE);

  return size * scaleFactor;
};

export const moderateScale = (size, factor = 0.5) => {
  return size + (scale(size) - size) * factor;
};

export const moderateVerticalScale = (size, factor = 0.5) => {
  return size + (verticalScale(size) - size) * factor;
};

// Font ölçeklendirme - Özel limitlerle
export const fontScale = (size) => {
  let scaleFactor = getSafeScale();

  // Font için daha sıkı limitler
  const FONT_MIN_SCALE = 0.9;
  const FONT_MAX_SCALE = 1.1;

  // Küçük ekranlarda font'u çok küçültme
  if (isSmallDevice) {
    scaleFactor = Math.max(scaleFactor, FONT_MIN_SCALE);
  }

  // Tabletlerde font'u çok büyütme
  if (isTablet) {
    scaleFactor = Math.min(scaleFactor, FONT_MAX_SCALE);
  }

  const newSize = size * scaleFactor;

  // Platform'a göre yuvarlama
  if (Platform.OS === "ios") {
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  }

  return Math.round(newSize);
};

// Özel durumlar için yardımcı fonksiyonlar
export const getResponsiveSize = (sizes) => {
  // Farklı ekran boyutları için farklı değerler
  if (isSmallDevice && sizes.small) return sizes.small;
  if (isTablet && sizes.tablet) return sizes.tablet;
  if (isLargeDevice && sizes.large) return sizes.large;
  return sizes.default || sizes.medium;
};

// Padding ve margin için özel fonksiyon
export const spacing = (size) => {
  // Spacing için daha yumuşak ölçeklendirme
  return moderateScale(size, 0.3);
};
