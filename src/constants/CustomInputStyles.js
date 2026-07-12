// constants/CustomInputStyles.js
import { scale, verticalScale, fontScale } from "../utils/responsive";
import { FontFamily, FontSize, TextStyles } from "./Typography";

// Base color paleti
const palette = {
  // Primary Colors - Mavi tonları
  blue50: "#DFE9FF",
  blue100: "#BDD4FF",
  blue200: "#99C0FF",
  blue300: "#85B6FF",
  blue400: "#6EACFE",
  blue500: "#54A2FE",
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

  // Status Colors
  red: "#D03E3E",
};

// Input backgrounds
const InputBackground = {
  default: palette.white,
  focused: palette.white,
  disabled: palette.white,
  error: palette.white,
};

// Input border colors
const InputBorder = {
  default: palette.gray100,
  filled: palette.gray100,
  focused: palette.blue500,
  error: palette.red,
  disabled: palette.gray100,
};

// Input varyant stilleri
export const InputVariants = {
  // Variant 1: Empty (Boş input)
  empty: {
    container: {
      backgroundColor: InputBackground.default,
      borderWidth: scale(1),
      borderColor: InputBorder.default,
      borderRadius: scale(8),
      height: verticalScale(48),
      paddingHorizontal: scale(16),
      flexDirection: "row",
      alignItems: "center",
    },
    labelStyle: {
      ...TextStyles.labelMedium,
      color: palette.gray400,
    },
    inputStyle: {
      ...TextStyles.bodyLargeRegular,
      color: palette.gray900,
    },
    placeholderColor: palette.gray300,
    showLeftIcon: true,
    showRightIcon: true,
  },

  // Variant 2: Focused (Tıklanmış input)
  focused: {
    container: {
      backgroundColor: InputBackground.focused,
      borderWidth: scale(1.5),
      borderColor: InputBorder.focused,
      borderRadius: scale(8),
      height: verticalScale(48),
      paddingHorizontal: scale(16),
      flexDirection: "row",
      alignItems: "center",
    },
    labelStyle: {
      ...TextStyles.labelMedium,
      color: palette.blue500,
    },
    inputStyle: {
      ...TextStyles.bodyLargeRegular,
      color: palette.gray900,
    },
    placeholderColor: palette.gray300,
    showLeftIcon: true,
    showRightIcon: true,
  },

  // Variant 3: Filled (Dolu input)
  filled: {
    container: {
      backgroundColor: InputBackground.default,
      borderWidth: scale(1),
      borderColor: InputBorder.filled,
      borderRadius: scale(8),
      height: verticalScale(48),
      paddingHorizontal: scale(16),
      flexDirection: "row",
      alignItems: "center",
    },
    labelStyle: {
      ...TextStyles.labelMedium,
      color: palette.gray400,
    },
    inputStyle: {
      ...TextStyles.bodyLargeRegular,
      color: palette.gray900,
    },
    placeholderColor: palette.gray300,
    placeHolderTextStyle: TextStyles.bodyMediumRegular,
    showLeftIcon: false,
    showRightIcon: false,
  },
  //clicked
  clicked: {
    container: {
      backgroundColor: InputBackground.default,
      borderWidth: scale(1),
      borderColor: InputBorder.filled,
      borderRadius: scale(8),
      height: verticalScale(48),
      paddingHorizontal: scale(16),
      flexDirection: "row",
      alignItems: "center",
    },
    labelStyle: {
      ...TextStyles.labelMedium,
      color: palette.gray400,
    },
    inputStyle: {
      ...TextStyles.bodyLargeRegular,
      color: palette.gray900,
    },
    showLeftIcon: false,
    showRightIcon: false,
  },

  // Variant 4: RightFooter (Sağ alt link - örn: Şifremi Unuttum)
  rightFooter: {
    container: {
      backgroundColor: InputBackground.default,
      borderWidth: scale(1),
      borderColor: InputBorder.filled,
      borderRadius: scale(8),
      height: verticalScale(48),
      paddingHorizontal: scale(16),
      flexDirection: "row",
      alignItems: "center",
    },
    labelStyle: {
      ...TextStyles.labelMedium,
      color: palette.gray400,
    },
    inputStyle: {
      ...TextStyles.bodyLargeRegular,
      color: palette.gray900,
    },
    placeholderColor: palette.gray300,
    showLeftIcon: true,
    showRightIcon: true,
    showFooterLink: true,
    footerLinkStyle: {
      ...TextStyles.labelMedium,
      color: palette.blue500,
    },
    footerLinkText: "Şifremi Unuttum",
  },

  // Variant 5: Error (Hata durumu)
  error: {
    container: {
      backgroundColor: InputBackground.error,
      borderWidth: scale(1),
      borderColor: InputBorder.error,
      borderRadius: scale(8),
      height: verticalScale(48),
      paddingHorizontal: scale(16),
      flexDirection: "row",
      alignItems: "center",
    },
    labelStyle: {
      ...TextStyles.labelMedium,
      color: palette.red,
    },
    inputStyle: {
      ...TextStyles.bodyLargeRegular,
      color: palette.gray900,
    },
    placeholderColor: palette.gray300,
    showLeftIcon: false,
    showRightIcon: false,
    showHelperText: true,
    helperTextStyle: {
      ...TextStyles.labelSmallRegular,
      color: palette.red,
    },
  },

  // Variant 6: Disabled
  disabled: {
    container: {
      backgroundColor: palette.gray50,
      borderWidth: scale(1),
      borderColor: InputBorder.disabled,
      borderRadius: scale(8),
      height: verticalScale(48),
      paddingHorizontal: scale(16),
      flexDirection: "row",
      alignItems: "center",
    },
    labelStyle: {
      ...TextStyles.labelMedium,
      color: palette.gray300,
    },
    inputStyle: {
      ...TextStyles.bodyLargeRegular,
      color: palette.gray300,
    },
    placeholderColor: palette.gray200,
    showLeftIcon: true,
    showRightIcon: true,
    disabled: true,
  },

  // Variant 7: Success (Başarılı doğrulama)
  success: {
    container: {
      backgroundColor: InputBackground.default,
      borderWidth: scale(1),
      borderColor: "#2E7D32", // Yeşil border
      borderRadius: scale(8),
      height: verticalScale(48),
      paddingHorizontal: scale(16),
      flexDirection: "row",
      alignItems: "center",
    },
    labelStyle: {
      ...TextStyles.labelMedium,
      color: palette.gray400,
    },
    inputStyle: {
      ...TextStyles.bodyLargeRegular,
      color: palette.gray900,
    },
    placeholderColor: palette.gray300,
    showLeftIcon: true,
    showRightIcon: true,
    rightIconColor: "#2E7D32",
  },
};

// Ortak stiller
export const CustomInputStyles = {
  // Form container
  formContainer: {
    width: "100%",
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(16),
  },

  // Input wrapper
  inputWrapper: {
    marginBottom: verticalScale(4),
  },

  // Label stilleri
  label: {
    ...TextStyles.labelMedium,
    color: palette.gray400,
    marginBottom: verticalScale(6),
  },

  labelFocused: {
    ...TextStyles.labelMedium,
    color: palette.blue500,
    marginBottom: verticalScale(6),
  },

  labelError: {
    ...TextStyles.labelMedium,
    color: palette.red,
    marginBottom: verticalScale(6),
  },

  labelDisabled: {
    ...TextStyles.labelMedium,
    color: palette.gray300,
    marginBottom: verticalScale(6),
  },

  // Input text stilleri
  input: {
    flex: 1,
    ...TextStyles.bodyLargeRegular,
    lineHeight: undefined,
    color: palette.gray900,
    paddingVertical: 0,
    paddingLeft: scale(4),
  },

  inputFilled: {
    flex: 1,
    ...TextStyles.bodyLargeRegular,
    lineHeight: undefined,
    color: palette.gray900,
    paddingVertical: 0,
  },

  inputDisabled: {
    flex: 1,
    ...TextStyles.bodyLargeRegular,
    lineHeight: undefined,
    color: palette.gray300,
    paddingVertical: 0,
  },

  inputError: {
    flex: 1,
    ...TextStyles.bodyLargeRegular,
    lineHeight: undefined,
    color: palette.gray900,
    paddingVertical: 0,
  },

  // Placeholder renkleri
  placeholder: {
    default: palette.gray300,
    focused: palette.gray300,
    disabled: palette.gray200,
  },
  placeHolderTextStyle: {
    filled: TextStyles.bodyMediumRegular,
  },
  // İkon stilleri
  icon: {
    size: scale(20),
    color: palette.gray400,
  },

  iconFocused: {
    size: scale(20),
    color: palette.blue500,
  },

  iconError: {
    size: scale(20),
    color: palette.red,
  },

  iconDisabled: {
    size: scale(20),
    color: palette.gray300,
  },

  iconSuccess: {
    size: scale(20),
    color: "#2E7D32",
  },

  leftIcon: {
    marginRight: scale(12),
  },

  rightIcon: {
    marginLeft: scale(12),
  },

  // Helper text (Hata mesajları)
  helperText: {
    ...TextStyles.labelSmallRegular,
    color: palette.gray400,
    marginTop: verticalScale(6),
  },

  helperTextError: {
    ...TextStyles.labelSmallRegular,
    color: palette.red,
    marginTop: verticalScale(6),
  },

  helperTextSuccess: {
    ...TextStyles.labelSmallRegular,
    color: "#2E7D32",
    marginTop: verticalScale(6),
  },

  // Footer link (Şifremi Unuttum vb.)
  footerLink: {
    ...TextStyles.labelMedium,
    color: palette.blue500,
    textAlign: "right",
    marginTop: verticalScale(8),
  },

  footerLinkContainer: {
    alignSelf: "flex-end",
    marginTop: verticalScale(8),
  },

  // Karakter sayacı
  characterCount: {
    ...TextStyles.labelSmallRegular,
    color: palette.gray300,
    textAlign: "right",
    marginTop: verticalScale(4),
  },

  characterCountError: {
    ...TextStyles.labelSmallRegular,
    color: palette.red,
    textAlign: "right",
    marginTop: verticalScale(4),
  },

  // Şifre görünürlük toggle butonu
  passwordToggle: {
    padding: scale(4),
  },

  // Temizle butonu
  clearButton: {
    padding: scale(4),
  },
};

// Input durumlarına göre dinamik stil döndüren yardımcı fonksiyon
export const getInputStyle = (state = "empty", hasValue = false) => {
  const states = {
    empty: InputVariants.empty,
    focused: InputVariants.focused,
    filled: InputVariants.filled,
    error: InputVariants.error,
    disabled: InputVariants.disabled,
    success: InputVariants.success,
  };

  // Eğer boş durumda ama değer varsa, filled'a geç
  if (state === "empty" && hasValue) {
    return states.filled;
  }

  return states[state] || states.empty;
};

// Renk paleti export
export { palette, InputBackground, InputBorder };
