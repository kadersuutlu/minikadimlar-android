// constants/typography.js
import { fontScale } from "../utils/responsive";

// Font aileleri
export const FontFamily = {
  light: "Montserrat-Light",
  regular: "Montserrat-Regular",
  medium: "Montserrat-Medium",
  semiBold: "Montserrat-SemiBold",
  bold: "Montserrat-Bold",
};

// Font boyutları - tasarımcının verdiği değerler
const baseFontSizes = {
  "2xs": 10,
  xs: 12,
  sm: 14,
  md: 16,
  base: 18,
  lg: 20,
  xl: 24,
  "2xl": 28,
  "3xl": 30,
  "4xl": 34,
};
// Responsive font boyutları
export const FontSize = Object.keys(baseFontSizes).reduce((acc, key) => {
  acc[key] = fontScale(baseFontSizes[key]);
  return acc;
}, {});
// Base stiller
const baseH1 = {
  fontSize: FontSize["4xl"],
  lineHeight: FontSize["4xl"] * 1.2,
  letterSpacing: 0.2,
};
const baseH2 = {
  fontSize: FontSize["3xl"],
  lineHeight: FontSize["3xl"] * 1.3,
  letterSpacing: 0.2,
};
const baseH3 = {
  fontSize: FontSize["2xl"],
  lineHeight: FontSize["2xl"] * 1.3,
  letterSpacing: 0.2,
};
const baseH4 = {
  fontSize: FontSize["xl"],
  lineHeight: FontSize["xl"] * 1.4,
  letterSpacing: 0.2,
};
const baseH5 = {
  fontSize: FontSize.lg,
  lineHeight: FontSize.lg * 1.5,
  letterSpacing: 0.2,
};
const baseH6 = {
  fontSize: FontSize.base,
  lineHeight: FontSize.base * 1.6,
  letterSpacing: 0.2,
};
const baseH7 = {
  fontSize: FontSize.md,
  lineHeight: FontSize.md * 1.5,
  letterSpacing: 0.2,
};
const bodyLarge = {
  fontSize: FontSize.md,
  lineHeight: FontSize.md * 1.5,
  letterSpacing: 0.2,
};
const bodyMedium = {
  fontSize: FontSize.sm,
  lineHeight: FontSize.sm * 1.4,
  letterSpacing: 0.2,
};
const bodySmall = {
  fontSize: FontSize.xs,
  lineHeight: FontSize.xs * 1.4,
  letterSpacing: 0.2,
};
const label = {
  fontSize: FontSize.sm,
  lineHeight: FontSize.sm * 1.4,
  letterSpacing: 0.2,
};
const labelSmall = {
  fontSize: FontSize.xs,
  lineHeight: FontSize.xs * 1.4,
  letterSpacing: 0.2,
};
const labelXSmall = {
  fontSize: FontSize["2xs"],
  lineHeight: FontSize["2xs"] * 1.4,
  letterSpacing: 0.2,
};

// Hazır text stilleri
export const TextStyles = {
  // Başlıklar
  h1Bold: {
    ...baseH1,
    fontFamily: FontFamily.bold,
  },
  h1SemiBold: {
    ...baseH1,
    fontFamily: FontFamily.semiBold,
  },
  h1Medium: {
    ...baseH1,
    fontFamily: FontFamily.medium,
  },
  h1Regular: {
    ...baseH1,
    fontFamily: FontFamily.regular,
  },
  h1Light: {
    ...baseH1,
    fontFamily: FontFamily.light,
  },
  h2Bold: {
    ...baseH2,
    fontFamily: FontFamily.bold,
  },
  h2Semibold: {
    ...baseH2,
    fontFamily: FontFamily.semiBold,
  },
  h2Medium: {
    ...baseH2,
    fontFamily: FontFamily.medium,
  },
  h2Regular: {
    ...baseH2,
    fontFamily: FontFamily.regular,
  },
  h2Light: {
    ...baseH2,
    fontFamily: FontFamily.light,
  },
  h3Bold: {
    ...baseH3,
    fontFamily: FontFamily.bold,
  },
  h3Semibold: {
    ...baseH3,
    fontFamily: FontFamily.semiBold,
  },
  h3Medium: {
    ...baseH3,
    fontFamily: FontFamily.medium,
  },
  h3Regular: {
    ...baseH3,
    fontFamily: FontFamily.regular,
  },
  h3Light: {
    ...baseH3,
    fontFamily: FontFamily.light,
  },
  h4Bold: {
    ...baseH4,
    fontFamily: FontFamily.bold,
  },
  h4Semibold: {
    ...baseH4,
    fontFamily: FontFamily.semiBold,
  },
  h4Medium: {
    ...baseH4,
    fontFamily: FontFamily.medium,
  },
  h4Regular: {
    ...baseH4,
    fontFamily: FontFamily.regular,
  },
  h4Light: {
    ...baseH4,
    fontFamily: FontFamily.light,
  },
  h5Bold: {
    ...baseH5,
    fontFamily: FontFamily.bold,
  },
  h5Semibold: {
    ...baseH5,
    fontFamily: FontFamily.semiBold,
  },
  h5Medium: {
    ...baseH5,
    fontFamily: FontFamily.medium,
  },
  h5Regular: {
    ...baseH5,
    fontFamily: FontFamily.regular,
  },
  h5Light: {
    ...baseH5,
    fontFamily: FontFamily.light,
  },
  h6Bold: {
    ...baseH6,
    fontFamily: FontFamily.bold,
  },
  h6Semibold: {
    ...baseH6,
    fontFamily: FontFamily.semiBold,
  },
  h6Medium: {
    ...baseH6,
    fontFamily: FontFamily.medium,
  },
  h6Regular: {
    ...baseH6,
    fontFamily: FontFamily.regular,
  },
  h6Light: {
    ...baseH6,
    fontFamily: FontFamily.light,
  },
  h7Bold: {
    ...baseH7,
    fontFamily: FontFamily.bold,
  },
  h7Semibold: {
    ...baseH7,
    fontFamily: FontFamily.semiBold,
  },
  h7Medium: {
    ...baseH7,
    fontFamily: FontFamily.medium,
  },
  h7Regular: {
    ...baseH7,
    fontFamily: FontFamily.regular,
  },
  h7Light: {
    ...baseH7,
    fontFamily: FontFamily.light,
  },
  // Body metinler
  bodyLargeBold: {
    ...bodyLarge,
    fontFamily: FontFamily.bold,
  },
  bodyLargeSemibold: {
    ...bodyLarge,
    fontFamily: FontFamily.semiBold,
  },
  bodyLargeMedium: {
    ...bodyLarge,
    fontFamily: FontFamily.medium,
  },
  bodyLargeRegular: {
    ...bodyLarge,
    fontFamily: FontFamily.regular,
  },
  bodyLargeLight: {
    ...bodyLarge,
    fontFamily: FontFamily.light,
  },
  bodyMediumBold: {
    ...bodyMedium,
    fontFamily: FontFamily.bold,
  },
  bodyMediumSemibold: {
    ...bodyMedium,
    fontFamily: FontFamily.semiBold,
  },
  bodyMediumMedium: {
    ...bodyMedium,
    fontFamily: FontFamily.medium,
  },
  bodyMediumRegular: {
    ...bodyMedium,
    fontFamily: FontFamily.regular,
  },
  bodyMediumLight: {
    ...bodyMedium,
    fontFamily: FontFamily.light,
  },

  bodySmallBold: {
    ...bodySmall,
    fontFamily: FontFamily.bold,
  },
  bodySmallSemibold: {
    ...bodySmall,
    fontFamily: FontFamily.semiBold,
  },
  bodySmallMedium: {
    ...bodySmall,
    fontFamily: FontFamily.medium,
  },
  bodySmallRegular: {
    ...bodySmall,
    fontFamily: FontFamily.regular,
  },
  bodySmallBoldLight: {
    ...bodySmall,
    fontFamily: FontFamily.light,
  },

  // Label ve caption
  labelBold: {
    ...label,
    fontFamily: FontFamily.bold,
  },
  labelSemibold: {
    ...label,
    fontFamily: FontFamily.semiBold,
  },
  labelMedium: {
    ...label,
    fontFamily: FontFamily.medium,
  },
  labelRegular: {
    ...label,
    fontFamily: FontFamily.regular,
  },
  labelLight: {
    ...label,
    fontFamily: FontFamily.light,
  },
  labelSmallBold: {
    ...labelSmall,
    fontFamily: FontFamily.bold,
  },
  labelSmallSemibold: {
    ...labelSmall,
    fontFamily: FontFamily.semiBold,
  },
  labelSmallMedium: {
    ...labelSmall,
    fontFamily: FontFamily.medium,
  },
  labelSmallRegular: {
    ...labelSmall,
    fontFamily: FontFamily.regular,
  },
  labelSmallLight: {
    ...labelSmall,
    fontFamily: FontFamily.light,
  },
  labelXSmallBold: {
    ...labelXSmall,
    fontFamily: FontFamily.bold,
  },
  labelXSmallSemibold: {
    ...labelXSmall,
    fontFamily: FontFamily.semiBold,
  },
  labelXSmallMedium: {
    ...labelXSmall,
    fontFamily: FontFamily.medium,
  },
  labelXSmallRegular: {
    ...labelXSmall,
    fontFamily: FontFamily.regular,
  },
  labelXSmallLight: {
    ...labelXSmall,
    fontFamily: FontFamily.light,
  },
  caption: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    lineHeight: FontSize.xs * 1.3,
  },
};
