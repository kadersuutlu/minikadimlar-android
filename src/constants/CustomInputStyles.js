// constants/CustomInputStyles.js
import { scale, verticalScale, fontScale } from "../utils/responsive";
import Colors from "../constants/Colors";
// Input varyant stilleri
export const InputVariants = {
  // Variant 1: Empty (Boş input)
  empty: {
    container: {
      backgroundColor: "#FFFFFF",
      borderWidth: scale(0.5),
      borderColor: palette.gray100,
      borderRadius: scale(8),
      height: verticalScale(48),
      paddingHorizontal: scale(16),
      flexDirection: "row",
      alignItems: "center",
    },
    showLeftIcon: true,
    showRightIcon: true,
  },

  // Variant 2: Dolu (Filled input)
  dolu: {
    container: {
      backgroundColor: "#FFFFFF",
      borderWidth: scale(0.5),
      borderColor: palette.gray200,
      borderRadius: scale(8),
      height: verticalScale(48),
      paddingHorizontal: scale(16),
      flexDirection: "row",
      alignItems: "center",
    },
    showLeftIcon: true,
    showRightIcon: true,
    // Input'ta değer var
  },

  // Variant 3: RightFooter (Sağ alt link)
  rightFooter: {
    container: {
      backgroundColor: "#FFFFFF",
      borderWidth: scale(0.5),
      borderColor: palette.gray200,
      borderRadius: scale(8),
      height: verticalScale(48),
      paddingHorizontal: scale(16),
      flexDirection: "row",
      alignItems: "center",
    },
    showLeftIcon: true,
    showRightIcon: true,
    showFooterLink: true,
    footerLinkText: "Şifremi Unuttum",
  },

  // Variant 4: RightFooter_Filled (Dolu + Sağ alt link)
  rightFooter_filled: {
    container: {
      backgroundColor: "#FFFFFF",
      borderWidth: scale(0.5),
      borderColor: palette.gray200,
      borderRadius: scale(8),
      height: verticalScale(48),
      paddingHorizontal: scale(16),
      flexDirection: "row",
      alignItems: "center",
    },
    showLeftIcon: true,
    showRightIcon: true,
    showFooterLink: true,
    footerLinkText: "Şifremi Unuttum",
    // Input'ta değer var
  },

  // Variant 5: Error (Hata durumu)
  error: {
    container: {
      backgroundColor: "#FFFFFF",
      borderWidth: scale(0.5),
      borderColor: palette.red, // Kırmızı border
      borderRadius: scale(8),
      height: verticalScale(48),
      paddingHorizontal: scale(16),
      flexDirection: "row",
      alignItems: "center",
    },
    showLeftIcon: true,
    showRightIcon: true,
    showHelperText: true,
    helperTextColor: palette.red,
  },

  // Variant 6: Disabled
  variant6: {
    container: {
      backgroundColor: "#FFFFFF", // Gri arka plan
      borderWidth: scale(0.5),
      borderColor: palette.red,
      borderRadius: scale(8),
      height: verticalScale(48),
      paddingHorizontal: scale(16),
      flexDirection: "row",
      alignItems: "center",
    },
    showLeftIcon: true,
    showRightIcon: true,
    disabled: true,
  },
  //diğer üçlü
  clicked: {
    container: {
      backgroundColor: "#FFFFFF",
      borderWidth: scale(0.5),
      borderColor: palette.gray300,
      borderRadius: scale(8),
      height: verticalScale(48),
      paddingHorizontal: scale(16),
      flexDirection: "row",
      alignItems: "center",
    },
    showLeftIcon: false,
    showRightIcon: false,
  },
  filled: {
    container: {
      backgroundColor: "#FFFFFF",
      borderWidth: scale(0.5),
      borderColor: palette.gray300,
      borderRadius: scale(8),
      height: verticalScale(48),
      paddingHorizontal: scale(16),
      flexDirection: "row",
      alignItems: "center",
    },
    showLeftIcon: false,
    showRightIcon: false,
  },
  error2: {
    container: {
      backgroundColor: "#FFFFFF",
      borderWidth: scale(0.5),
      borderColor: palette.red, // Kırmızı border
      borderRadius: scale(8),
      height: verticalScale(48),
      paddingHorizontal: scale(16),
      flexDirection: "row",
      alignItems: "center",
    },
    showLeftIcon: true,
    showRightIcon: false,
    showHelperText: false,
    helperTextColor: palette.red,
  },
};

// Ortak stiller
export const CustomInputStyles = {
  // Form container (mor kesikli çerçeve)
  formContainer: {
    width: scale(343),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(16),
    borderWidth: scale(0.5),
    borderRadius: scale(8),
  },

  // Input wrapper
  inputWrapper: {
    marginBottom: verticalScale(16),
  },

  // Label
  label: {
    fontSize: fontScale(14),
    fontWeight: "medium",
    color: palette.gray400,
    marginBottom: verticalScale(4),
  },

  // Input text stili
  input: {
    flex: 1,
    fontSize: fontScale(16),
    color: palette.gray400,
    paddingVertical: 0,
  },

  inputDisabled: {
    color: palette.gray300,
  },

  // Placeholder
  placeholderColor: palette.gray400,

  // İkonlar
  icon: {
    size: scale(24),
    color: palette.gray500,
  },

  leftIcon: {
    marginRight: scale(16),
  },

  rightIcon: {
    marginLeft: scale(10),
  },

  // Helper text (Lütfen..)
  helperText: {
    fontSize: fontScale(12),
    marginTop: verticalScale(8),
  },

  // Footer link (Şifremi Unuttum)
  footerLink: {
    fontSize: fontScale(14),
    color: palette.gray400,
    textAlign: "right",
    marginTop: verticalScale(8),
  },
};
