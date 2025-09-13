import { Colors } from "./Colors";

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
      fontFamily: "Montserrat-Medium", // Düzeltildi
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
  },
};
