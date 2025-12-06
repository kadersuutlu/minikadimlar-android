// utils/responsive.js
import { Dimensions, PixelRatio } from "react-native";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Tasarımcının kullandığı base değerler
const baseWidth = 375;
const baseHeight = 812; // iPhone X boyutu

// Ölçeklendirme fonksiyonları
export const scale = (size) => (SCREEN_WIDTH / baseWidth) * size;
export const verticalScale = (size) => (SCREEN_HEIGHT / baseHeight) * size;
export const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;
export const moderateVerticalScale = (size, factor = 0.5) =>
  size + (verticalScale(size) - size) * factor;

// Font ölçeklendirme - PixelRatio ile daha hassas
export const fontScale = (size) => {
  const newSize = moderateScale(size, 0.3); // 0.3 factor ile daha az agresif ölçeklendirme
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};
