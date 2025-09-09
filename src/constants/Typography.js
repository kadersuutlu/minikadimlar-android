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

  // Text Styles (Hazır kombinasyonlar)
  styles: {
    h1Bold: {
      fontFamily: "Montserrat-Bold",
      fontSize: 30,
      lineHeight: 36,
      color: Colors.neutral[900],
    },
    h1Semibold: {
      fontFamily: "Montserrat-SemiBold",
      fontSize: 30,
      lineHeight: 36,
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
      fontFamily: "Montserrat-Semibold",
      fontSize: 24,
      lineHeight: 32,
      color: Colors.neutral[500],
    },
    h5Regular: {
      fontFamily: "Montserrat-Regular",
      fontSize: 18,
      lineHeight: 28,
      color: Colors.neutral[700],
    },
    h5Medium: {
      fontFamily: "Montserrat-Medium",
      fontSize: 18,
      lineHeight: 28,
      color: Colors.neutral[0],
    },
    body1: {
      fontFamily: "Montserrat-Regular",
      fontSize: 16,
      lineHeight: 24,
      color: Colors.neutral[700],
    },
    body2: {
      fontFamily: "Montserrat-Regular",
      fontSize: 14,
      lineHeight: 20,
      color: Colors.neutral[600],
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
  },
};
