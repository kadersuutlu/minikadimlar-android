import { Platform } from "react-native";
// Base color paleti - Tasarımcıdan gelen değerler
export const palette = {
  // Primary Colors - Mavi tonları
  blue50: "#DFE9FF",
  blue100: "#BDD4FF",
  blue200: "#99C0FF",
  blue300: "#85B6FF",
  blue400: "#6EACFE",
  blue500: "#54A2FE", // Ana mavi
  blue600: "#457BC0",
  blue700: "#3D69A2",
  blue800: "#2C4669",
  blue900: "#1B2535",

  // Secondary Colors - Pembe/Kırmızı tonları
  pink50: "#FDF1F3",
  pink100: "#FADEE3",
  pink200: "#F6C4CC",
  pink300: "#F2A8B5",
  pink400: "#EE8E9E",
  pink500: "#EA7589",
  pink600: "#C76374",
  pink700: "#A65361",
  pink800: "#85434E",
  pink900: "#69353E",

  // Neutral Colors
  black: "#000000",
  gray900: "#0B0D0E",
  gray800: "#16191D",
  gray700: "#20262B",
  gray600: "#2B323A",
  gray500: "#363F48",
  gray400: "#5E656D",
  gray300: "#868C91",
  gray200: "#AFB2B6",
  gray100: "#D7D9DA",
  gray50: "#F0F0F0",
  white: "#FFFFFF",

  //mybaby colors
  bej: "#E9E4E2",
  pink: "#ECDCEF",
  blue: "#D2DFF9",
  purple: "#CFD4FC",
  green: "#DFECE9",
  darkBej: "#D3C9C5",
  darkPink: "#D9B9DF",
  darkBlue: "#A5BFF3",
  darkPurple: "#9FA9F9",
  darkGreen: "#BFD9D3",
  yellow: "#EEC093",
  //background colors
  background50: "#FAFAFA",
  background100: "#D7D9DA",
  // Gradients
  gradients: {
    gradient1: ["#6781F5", "#54A2FE"], // Gradient/1
    gradientwhilepressingBlue: ["#5370F4", "#3E96FE"],
    gradient4: ["#FDE0FF", "#D6E4FF"],
    gradient3: ["#F7EDF5", "#E8F3FD", "#EAFBF3"],
    gradient2: ["#6481F6", "#EA7589"],
    gradientCard: ["#6B75C7", "#394396"],
    onboarding: ["#FFFFFF", "#FCEDF0"], // ← Bunu ekle
  },
  // Status Colors
  red: "#D03E3E",
};
// Semantic colors - Kullanım amaçlarına göre
export const Colors = {
  // Ana renkler
  primary: palette.blue500,
  // Arka plan renkleri - AYRI NESNE OLARAK
  background: {
    primary: "#FFFFFF",
    secondary: "#F5F5F5",
    tertiary: "#FAFAFA",
  },
  primaryLight: palette.blue300,
  primaryDark: palette.blue700,

  secondary: palette.pink500,
  secondaryLight: palette.pink300,
  secondaryDark: palette.pink700,

  // Metin renkleri
  text: {
    primary: palette.gray900, // Ana metin
    secondary: palette.gray600, // İkincil metin
    tertiary: palette.gray500, // Üçüncül metin
    placeholder: palette.gray400, // Placeholder
    disabled: palette.gray300, // Disabled metin
    inverse: palette.white, // Ters renk metin (koyu bg üzerinde)
    link: palette.blue500, // Linkler
    error: palette.red, // Hata metinleri
    success: palette.green, // Başarı metinleri
  },

  // Modal ve overlay
  overlay: "rgba(0, 0, 0, 0)",
  modalBackground: "rgba(0, 0, 0, 0.56)",

  // Input backgrounds - HEPSİ BEYAZ
  input: "#FFFFFF", // Normal input
  inputFocused: "#FFFFFF", // Focus durumunda da beyaz
  inputDisabled: "#FFFFFF", // Disabled beyaz
};
export default Colors;
