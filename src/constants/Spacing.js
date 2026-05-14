// constants/Spacing.js
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
  isMediumDevice,
  isTablet,
  SCREEN,
} from "../utils/responsive";

/**
 * Ekran yüksekliği kontrolleri
 * Galaxy A9 2018 gibi kısa ekranlı cihazlar için
 */
const isShortScreen = SCREEN.height < 850; // Galaxy A9 (798dp) gibi cihazlar
const isTallScreen = SCREEN.height > 900; // Pixel 7 (914dp) gibi cihazlar

/**
 * Kompakt cihaz kontrolü
 * Hem dar hem de kısa ekranları kapsar
 */
const isCompactDevice = isSmallDevice || isShortScreen;

/**
 * Base spacing değerleri (pixel cinsinden)
 * Figma tasarımınızdaki spacing değerlerine göre ayarlayın
 */
const baseSpacing = {
  none: 0,
  "3xs": 2,
  "2xs": 4,
  xs: 8,
  sm: 12,
  md: 16,
  base: 16,
  lg: 20,
  xl: 24,
  "2xl": 32,
  "3xl": 40,
  "4xl": 48,
  "5xl": 56,
  "6xl": 64,
};

/**
 * Yatay spacing - genişlik bazlı ölçekleme
 * Kullanım: margin, padding (horizontal), gap
 */
export const HorizontalSpacing = Object.keys(baseSpacing).reduce((acc, key) => {
  acc[key] = scale(baseSpacing[key]);
  return acc;
}, {});

/**
 * Dikey spacing - yükseklik bazlı ölçekleme
 * Kullanım: margin, padding (vertical), gap
 */
export const VerticalSpacing = Object.keys(baseSpacing).reduce((acc, key) => {
  acc[key] = verticalScale(baseSpacing[key]);
  return acc;
}, {});

/**
 * Moderate spacing - yarı ölçekleme (daha yumuşak geçişler)
 * Kullanım: Hem yatay hem dikey kullanılabilecek yerler
 */
export const ModerateSpacing = Object.keys(baseSpacing).reduce((acc, key) => {
  acc[key] = moderateScale(baseSpacing[key], 0.5);
  return acc;
}, {});

/**
 * Component-specific spacing
 * Belirli componentler için önceden tanımlanmış spacing değerleri
 */
export const ComponentSpacing = {
  // Card spacing
  card: {
    padding: scale(isShortScreen ? 12 : 16),
    paddingSmall: scale(isShortScreen ? 10 : 12),
    paddingLarge: scale(isShortScreen ? 16 : 20),
    borderRadius: scale(12),
    borderRadiusLarge: scale(16),
    gap: verticalScale(isShortScreen ? 8 : 12),
  },

  // Button spacing
  button: {
    paddingHorizontal: scale(24),
    paddingVertical: verticalScale(isShortScreen ? 10 : 12),
    gap: scale(8),
    borderRadius: scale(24),
  },

  // Input spacing
  input: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(isShortScreen ? 12 : 14),
    borderRadius: scale(12),
    gap: verticalScale(4),
  },

  // Screen/Container spacing
  screen: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(isShortScreen ? 12 : 16),
    paddingBottom: verticalScale(isShortScreen ? 16 : 24),
  },

  // Header spacing
  header: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(isShortScreen ? 10 : 12),
    height: verticalScale(isShortScreen ? 48 : 56),
  },

  // List/Item spacing
  list: {
    itemGap: verticalScale(isShortScreen ? 8 : 12),
    itemPadding: scale(16),
    sectionGap: verticalScale(isShortScreen ? 16 : 24),
  },

  // Modal spacing
  modal: {
    padding: scale(20),
    paddingTop: verticalScale(isShortScreen ? 8 : 12),
    paddingBottom: verticalScale(isShortScreen ? 24 : 32),
    borderRadius: scale(24),
    handleWidth: scale(40),
    handleHeight: verticalScale(4),
  },

  // Empty state spacing - 🎯 Galaxy A9 için optimize edildi
  emptyState: {
    paddingVertical: verticalScale(isShortScreen ? 12 : 24),
    paddingHorizontal: scale(16),
    iconSize: scale(isShortScreen ? 48 : 60),
    gap: verticalScale(isShortScreen ? 6 : 12),
    textPaddingHorizontal: scale(isShortScreen ? 8 : 0),
  },

  // Section spacing
  section: {
    marginBottom: verticalScale(isShortScreen ? 16 : 24),
    titleMarginBottom: verticalScale(isShortScreen ? 8 : 12),
    gap: verticalScale(isShortScreen ? 12 : 16),
  },

  // History card/list spacing - 🎯 Uyku geçmişi gibi kartlar için
  historyCard: {
    paddingTop: verticalScale(isShortScreen ? 16 : 24),
    paddingBottom: verticalScale(isShortScreen ? 16 : 24),
    paddingHorizontal: scale(16),
    borderRadius: scale(30),
    titleMarginBottom: verticalScale(isShortScreen ? 12 : 16),
    itemPaddingVertical: verticalScale(isShortScreen ? 8 : 12),
  },
};

/**
 * Layout spacing - Ekran düzeni için
 */
export const LayoutSpacing = {
  // Safe area padding
  safeAreaTop: verticalScale(8),
  safeAreaBottom: verticalScale(isShortScreen ? 12 : 16),

  // Content margins
  contentMarginHorizontal: scale(16),
  contentMarginVertical: verticalScale(isShortScreen ? 12 : 16),

  // Section gaps
  sectionGapSmall: verticalScale(isShortScreen ? 12 : 16),
  sectionGapMedium: verticalScale(isShortScreen ? 16 : 24),
  sectionGapLarge: verticalScale(isShortScreen ? 24 : 32),

  // Tab bar
  tabBarHeight: verticalScale(isShortScreen ? 52 : 64),
  tabBarPadding: verticalScale(isShortScreen ? 6 : 8),
};

/**
 * Gap değerleri - Flexbox gap için
 */
export const Gap = {
  none: 0,
  xs: scale(4),
  sm: scale(8),
  md: scale(12),
  lg: scale(16),
  xl: scale(24),
};

export const VerticalGap = {
  none: 0,
  xs: verticalScale(isShortScreen ? 2 : 4),
  sm: verticalScale(isShortScreen ? 6 : 8),
  md: verticalScale(isShortScreen ? 8 : 12),
  lg: verticalScale(isShortScreen ? 12 : 16),
  xl: verticalScale(isShortScreen ? 16 : 24),
};

/**
 * Helper function - Cihaz boyutuna göre spacing seç
 * @param {Object} options - { small, medium, large, tablet, shortScreen }
 * @returns {number} Uygun spacing değeri
 */
export const getResponsiveSpacing = (options) => {
  const { small, medium, large, tablet, shortScreen } = options;

  // Önce kısa ekran kontrolü
  if (isShortScreen && shortScreen !== undefined) return shortScreen;
  if (isTablet && tablet !== undefined) return tablet;
  if (isSmallDevice && small !== undefined) return small;
  if (isMediumDevice && medium !== undefined) return medium;
  if (large !== undefined) return large;

  return medium || small || 0;
};

/**
 * Ekran bilgisi export
 */
export const ScreenInfo = {
  isShortScreen,
  isTallScreen,
  isCompactDevice,
  height: SCREEN.height,
  width: SCREEN.width,
};

/**
 * Margin helper - Kısa yoldan margin oluştur
 * @param {number} top
 * @param {number} right
 * @param {number} bottom
 * @param {number} left
 */
export const createMargin = (top = 0, right = 0, bottom = 0, left = 0) => ({
  marginTop: verticalScale(top),
  marginRight: scale(right),
  marginBottom: verticalScale(bottom),
  marginLeft: scale(left),
});

/**
 * Padding helper - Kısa yoldan padding oluştur
 * @param {number} top
 * @param {number} right
 * @param {number} bottom
 * @param {number} left
 */
export const createPadding = (top = 0, right = 0, bottom = 0, left = 0) => ({
  paddingTop: verticalScale(top),
  paddingRight: scale(right),
  paddingBottom: verticalScale(bottom),
  paddingLeft: scale(left),
});

// Default export
export default {
  HorizontalSpacing,
  VerticalSpacing,
  ModerateSpacing,
  ComponentSpacing,
  LayoutSpacing,
  Gap,
  VerticalGap,
  ScreenInfo,
  getResponsiveSpacing,
  createMargin,
  createPadding,
};
