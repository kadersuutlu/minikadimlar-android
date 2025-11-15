import { Colors } from "./Colors";
import { StyleSheet, Dimensions } from "react-native";

const { width } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
export const Typography = {
  fonts: {
    regular: "Montserrat-Regular",
    medium: "Montserrat-Medium",
    semibold: "Montserrat-SemiBold",
    bold: "Montserrat-Bold",
    italic: "Montserrat-Italic",
  },

  // Font Sizes
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    "2xl": 24,
    "3xl": 30,
    "4xl": 36,
    "5xl": 48,
    "6xl": 60,
  },

  // Line Heights
  lineHeights: {
    xs: 16,
    sm: 20,
    base: 24,
    lg: 28,
    xl: 28,
    "2xl": 32,
    "3xl": 36,
    "4xl": 40,
    "5xl": 48,
    "6xl": 60,
  },

  // Font Weights
  weights: {
    light: "300",
    normal: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
  },

  // Text Styles (Düzeltilmiş kombinasyonlar)
  styles: {
    h1Bold: {
      fontFamily: "Montserrat-Bold",
      fontSize: 30,
      lineHeight: 36,
      color: Colors.neutral[900],
    },
    h1Semibold: {
      fontFamily: "Montserrat-SemiBold",
      fontSize: 34,
      lineHeight: 42,
      letterSpacing: -0.68,
      color: Colors.neutral[900],
    },
    h2: {
      fontFamily: "Montserrat-SemiBold",
      fontSize: 24,
      lineHeight: 32,
      color: Colors.neutral[900],
    },
    h3: {
      fontFamily: "Montserrat-SemiBold",
      fontSize: 20,
      lineHeight: 28,
      color: Colors.neutral[900],
    },
    h4: {
      fontFamily: "Montserrat-Medium",
      fontSize: 18,
      lineHeight: 28,
      color: Colors.neutral[900],
    },
    h4Semibold: {
      fontFamily: "Montserrat-SemiBold",
      fontWeight: "600",
      fontSize: 24,
      lineHeight: 32,
      letterSpacing: -0.48,
      color: Colors.neutral[500],
    },
    h5Regular: {
      fontFamily: "Montserrat-Regular",
      fontSize: 20,
      lineHeight: 30,
      letterSpacing: -0.4,
      color: Colors.neutral[400],
    },
    h5Medium: {
      fontFamily: "Montserrat-Medium",
      fontSize: 20,
      lineHeight: 30,
      letterSpacing: -0.4,
      color: Colors.neutral[500],
    },
    body1: {
      fontFamily: "Montserrat-Regular",
      fontSize: 16,
      lineHeight: 24,
      letterSpacing: -0.32,
      color: Colors.neutral[400],
    },
    body2: {
      fontFamily: "Montserrat-Regular",
      fontSize: 14,
      lineHeight: 20,
      color: Colors.neutral[600],
    },
    body3: {
      fontFamily: "Montserrat-Regular",
      fontSize: 14,
      lineHeight: 20,
      letterSpacing: -0.28,
      color: Colors.neutral[400],
    },
    caption: {
      fontFamily: "Montserrat-Regular",
      fontSize: 12,
      fontStyle: "normal",
      fontWeight: "400",
      letterSpacing: -0.24,
      lineHeight: 16,
      color: Colors.neutral[500],
    },
    button: {
      fontFamily: "Montserrat-SemiBold",
      fontSize: 16,
      lineHeight: 24,
      color: Colors.neutral[0],
    },
    labelMedium: {
      fontFamily: "Montserrat-Medium",
      fontWeight: "500", // Düzeltildi
      fontSize: 14,
      lineHeight: 20,
      letterSpacing: -0.28,
      color: Colors.neutral[400],
    },
    bodyLargeSemibold: {
      fontFamily: "Montserrat-SemiBold",
      fontSize: 16,
      lineHeight: 24,
      letterSpacing: -0.32,
      textDecorationLine: "underline",
      textDecorationStyle: "solid",
    },
    bodyMedium: {
      color: "#5E656D", // var(--Neutral-400, #5E656D)
      fontFamily: "Montserrat-Medium", // font-family: Montserrat + font-weight: 500
      fontSize: 14, // font-size: 14px
      fontWeight: "500", // font-weight: 500
      lineHeight: 20, // line-height: 20px
      letterSpacing: -0.28, // letter-spacing: -0.28px
      textDecorationLine: "underline", // text-decoration-line: underline
      textDecorationStyle: "solid", // text-decoration-style: solid (varsayılan)
      textDecorationColor: "#5E656D",
    },
    bodyMediumRegular: {
      fontFamily: "Montserrat-Regular",
      fontSize: 14,
      fontStyle: "normal",
      fontWeight: "400",
      lineHeight: 20,
      letterSpacing: -0.28,
      color: "#868C91", // Neutral-300
    },
    labelSmallRegular: {
      fontFamily: "Montserrat-Regular",
      fontSize: 12,
      fontStyle: "normal",
      fontWeight: "400",
      lineHeight: 16,
      letterSpacing: -0.24,
      color: "#D03E3E", // Error rengi
    },
    bodyLargeRegular: {
      fontFamily: "Montserrat-Regular",
      fontSize: 16,
      fontWeight: "400",
      lineHeight: 24, // 150%
      letterSpacing: -0.32,
      color: Colors.neutral[400], // #5E656D
    },
    h6SemiBold: {
      fontFamily: "Montserrat-SemiBold",
      fontSize: 18,
      fontWeight: "600",
      lineHeight: 28, // 155.556%
      letterSpacing: -0.36,
      color: Colors.neutral[500], // #363F48
    },
    bodyMediumRegular: {
      fontFamily: "Montserrat-Regular",
      fontSize: 14,
      fontWeight: "400",
      lineHeight: 20, // 142.857%
      letterSpacing: -0.28,
      color: Colors.neutral[300], // #868C91
    },
    errorText: {
      fontFamily: "Montserrat",
      fontSize: 12,
      fontWeight: "400",
      lineHeight: 16, // 133.333%
      letterSpacing: -0.24,
      color: "#D03E3E", // Error rengi
    },
    h7SemiBold: {
      color: "#2B323A",
      fontFamily: "Montserrat-SemiBold", // React Native'de font weight ayrı font dosyası olarak tanımlanır
      fontSize: 16,
      fontWeight: "600",
      lineHeight: 24,
      letterSpacing: -0.32,
    },
    gloriaHallelujah: {
      color: "#2B323A", // var(--Neutral-600, #2B323A)
      fontFamily: "Gloria Hallelujah", // Font yüklü olmalı
      fontSize: scale(24), // Responsive font size
      fontWeight: "400", // normal
      lineHeight: scale(24 * 1.16), // 116% of font size = 27.84px
      fontStyle: "normal",
    },
    h7Bold: {
      color: "#3C3C3C",
      fontFamily: "Montserrat-Bold", // React Native'de font weight ayrı dosya olarak
      fontSize: 16,
      fontWeight: "700",
      lineHeight: 24, // 150%
      letterSpacing: -0.32,
      textAlign: "center",
      fontStyle: "normal",
    },
    labelXSmallMedium: {
      color: "#3C3C3C",
      fontFamily: "Montserrat-Medium", // React Native'de font weight ayrı dosya olarak
      fontSize: 10,
      fontWeight: "500",
      lineHeight: 14, // 140%
      letterSpacing: -0.2,
      textAlign: "center",
      fontStyle: "normal",
    },
    h7Regular: {
      fontFamily: "Montserrat-Regular",
      fontSize: 16,
      fontWeight: "400",
      lineHeight: 24,
      letterSpacing: -0.32,
      color: "#363F48",
    },

    h5Semibold: {
      fontFamily: "Montserrat-SemiBold",
      fontSize: 20,
      fontStyle: "normal",
      fontWeight: "600",
      lineHeight: 30 /* 150% */,
      letterSpacing: -0.4,
      color: Colors.neutral[500],
    },
    h6Medium: {
      fontFamily: "Montserrat-Medium",
      fontSize: 18,
      fontStyle: "normal",
      fontWeight: "500",
      lineHeight: 28 /* 155.556% */,
      letterSpacing: -0.36,
      color: "#464646",
    },
    h7Medium: {
      fontFamily: "Montserrat-Medium",
      fontSize: 16,
      fontStyle: "normal",
      fontWeight: "500",
      lineHeight: 24 /* 150% */,
      letterSpacing: -0.32,
      color: "#D03E3E",
    },
    labelSmallMedium: {
      /* Label Small/Medium */
      fontFamily: "Montserrat-Medium",
      fontSize: 12,
      fontStyle: "normal",
      fontWeight: "500",
      lineHeight: 16 /* 133.333% */,
      letterSpacing: -0.24,
    },
    labelXSmallRegular: {
      fontFamily: "Montserrat-Regular",
      fontSize: 10,
      fontStyle: "normal",
      fontWeight: "400",
      lineHeight: 14 /* 140% */,
      letterSpacing: -0.2,
      color: "#D7D9DA",
    },
    bodySmallSemibold: {
      fontFamily: "Montserrat-SemiBold",
      fontSize: 12,
      fontStyle: "normal",
      fontWeight: "600",
      lineHeight: 16,
      letterSpacing: -0.24,
      color: "#20262B",
    },

    bodySmallRegular: {
      fontFamily: "Montserrat-Regular",
      fontSize: 12,
      fontStyle: "normal",
      fontWeight: "400",
      lineHeight: 16 /* 133.333% */,
      letterSpacing: -0.24,
      color: "#464646",
    },
    bodyLargeMedium: {
      fontFamily: "Montserrat-Medium",
      fontWeight: "500", // Medium weight
      fontSize: 16,
      lineHeight: 24,
      letterSpacing: -0.32, // -2% letter spacing (16 * -0.02 = -0.32)
    },
    bodyMediumSemibold: {
      fontFamily: "Montserrat-SemiBold",
      fontWeight: "600",
      fontSize: 14,
      lineHeight: 20,
      letterSpacing: -0.28, // 14 * -0.02 = -0.28
      color: "#363F48",
    },
    h3Medium: {
      fontFamily: "Montserrat-Medium",
      fontSize: 28,
      lineHeight: 36,
      letterSpacing: -0.56, // 28 * -0.02 = -0.56
      color: "#FFFFFF", // veya dinamik olarak ayarlayabilirsiniz
    },
    h1Medium: {
      fontFamily: "Montserrat-Medium",
      fontSize: 34,
      fontWeight: "500",
      lineHeight: 42,
      letterSpacing: -0.68, // fontSize * -0.02
    },
    h4Regular: {
      fontFamily: "Montserrat-Regular",
      fontSize: 24, // Font size
      lineHeight: 32, // Line height
      letterSpacing: -0.48, // Letter spacing (-2% of 24)
      color: "#363F48", // Default color (Neutral/500)
    },
    bodyMediumMedium: {
      fontFamily: "Montserrat-Medium", // Expo Fonts ile yüklüyse
      fontSize: 14,
      lineHeight: 20,
      letterSpacing: -0.28, // -2%
    },
    courgetteRegular20: {
      fontFamily: "Courgette-Regular",
      fontSize: 20,
      lineHeight: 20,
      letterSpacing: -0.4,
    },
    h2Medium: {
      fontFamily: "Montserrat-Medium",
      fontSize: 30,
      lineHeight: 40,
      fontWeight: "500",
    },
  },
};
