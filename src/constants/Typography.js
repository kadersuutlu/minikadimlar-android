// constants/Typography.js
import { fontScale, deviceSize } from "../utils/responsive";

const isCompactScreen =
  deviceSize === "small" || deviceSize === "xs" || deviceSize === "medium";

// Font aileleri
export const FontFamily = {
  light: "Montserrat-Light",
  regular: "Montserrat-Regular",
  medium: "Montserrat-Medium",
  semiBold: "Montserrat-SemiBold",
  bold: "Montserrat-Bold",
  courgette: "Courgette-Regular",
   // ✅ YENİ: Recap ekranı için
  wittgensteinBold: "Wittgenstein-Bold",
  interSemiBold: "Inter-SemiBold",
  interRegular: "Inter-Regular",
};

// Font boyutları - cihaza göre ayarlanmış (daha belirgin fark)
const baseFontSizes = {
  "3xs": isCompactScreen ? 10 : 12,
  "2xs": isCompactScreen ? 12 : 14,
  xs: isCompactScreen ? 14 : 16,
  sm: isCompactScreen ? 16 : 18,
  md: isCompactScreen ? 18 : 20,
  base: isCompactScreen ? 18 : 20,
  lg: isCompactScreen ? 20 : 22,
  xl: isCompactScreen ? 22 : 24,
  "2xl": isCompactScreen ? 24 : 28,
  "3xl": isCompactScreen ? 26 : 30,
  "4xl": isCompactScreen ? 34 : 38,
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
  letterSpacing: -0.2,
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
  letterSpacing: -0.2,
};
const baseH6 = {
  fontSize: FontSize.base,
  lineHeight: FontSize.base * 1.6,
  letterSpacing: -0.2,
};
const baseH7 = {
  fontSize: FontSize.sm,
  lineHeight: FontSize.sm * 1.5,
  letterSpacing: -0.2,
};
const bodyLarge = {
  fontSize: FontSize.sm,
  lineHeight: FontSize.sm * 1.5,
  letterSpacing: -0.2,
};

const bodyMedium = {
  fontSize: FontSize.xs,
  lineHeight: FontSize.xs * 1.4,
  letterSpacing: -0.2,
};
const bodySmall = {
  fontSize: FontSize["2xs"],
  lineHeight: FontSize["2xs"] * 1.4,
  letterSpacing: -0.2,
};
const label = {
  fontSize: FontSize.xs,
  lineHeight: FontSize.xs * 1.4,
  letterSpacing: -0.2,
};
const labelSmall = {
  fontSize: FontSize["2xs"],
  lineHeight: FontSize["2xs"] * 1.4,
  letterSpacing: 0.2,
};
const labelXSmall = {
  fontSize: FontSize["3xs"],
  lineHeight: FontSize["3xs"] * 1.4,
  letterSpacing: -0.2,
};

// Courgette stil
const courgetteBase = {
  fontSize: fontScale(20),
  lineHeight: fontScale(20),
  letterSpacing: -0.02 * fontScale(20),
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
  h2SemiBold: {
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
  h3SemiBold: {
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
  h4SemiBold: {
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
  h5SemiBold: {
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
  h6SemiBold: {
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
  h7SemiBold: {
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
  bodyLargeSemiBold: {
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
  bodyMediumSemiBold: {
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
  bodySmallSemiBold: {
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
  bodySmallLight: {
    ...bodySmall,
    fontFamily: FontFamily.light,
  },
  // Label ve caption
  labelBold: {
    ...label,
    fontFamily: FontFamily.bold,
  },
  labelSemiBold: {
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
  labelSmallSemiBold: {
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
  labelXSmallSemiBold: {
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
  // Courgette stilleri
  courgetteRegular20: {
    ...courgetteBase,
    fontFamily: FontFamily.courgette,
  },
 
};
 // ✅ YENİ: Recap ekranı stilleri
export const RecapTextStyles = {
  // Slide başlıkları (Azra'nın 3 Aylık Gelişimi)
  slideTitle: {
    fontFamily: FontFamily.wittgensteinBold,
    fontSize: fontScale(34),
    lineHeight: fontScale(40),
    letterSpacing: 0,
  },
  // Slide alt metni (Toplam 45 gün uyuyarak geçirdi)
  slideBody: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: fontScale(26),
    lineHeight: fontScale(32),
    letterSpacing: 0,
    color: "#FFFFFF",
    textAlign: "center",
  },
  // Özet slide başlığı (Azra son 3 ayda;)
  summaryTitle: {
    fontFamily: FontFamily.wittgensteinBold,
    fontSize: fontScale(28),
    lineHeight: fontScale(34),
    letterSpacing: 0,
    color: "#FFFFFF",
  },
  // Özet slide madde metinleri
  summaryItem: {
    fontFamily: FontFamily.interRegular,
    fontSize: fontScale(20),
    lineHeight: fontScale(26),
    letterSpacing: 0,
    color: "#FFFFFF",
  },
}