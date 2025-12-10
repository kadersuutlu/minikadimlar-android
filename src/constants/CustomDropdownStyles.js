// constants/CustomDropdownStyles.js
import { scale, verticalScale, fontScale } from "../utils/responsive";
import { palette } from "./Colors";
import { TextStyles } from "./Typography";

// Dropdown boyutları
export const DropdownDimensions = {
  // Ana dropdown container
  container: {
    width: scale(343),
    height: verticalScale(44),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(8),
    borderRadius: scale(8),
    gap: scale(8),
    borderWidth: scale(0.5),
  },

  // Dropdown menu item
  menuItem: {
    width: scale(343),
    height: verticalScale(40),
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(10),
  },

  // İkon boyutu
  iconSize: scale(24),

  // Label spacing
  labelSpacing: verticalScale(4),

  // Separator (ayırıcı çizgi)
  separatorHeight: scale(0.5),
};

// Dropdown stilleri
export const CustomDropdownStyles = {
  // Label stili
  label: {
    ...TextStyles.labelMedium,
    color: palette.gray400,
    marginBottom: DropdownDimensions.labelSpacing,
  },

  // Ana container (kapalı durum)
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: palette.white,
    borderWidth: DropdownDimensions.container.borderWidth,
    borderColor: palette.gray200,
    borderRadius: DropdownDimensions.container.borderRadius,
    width: DropdownDimensions.container.width,
    height: DropdownDimensions.container.height,
    paddingHorizontal: DropdownDimensions.container.paddingHorizontal,
    paddingVertical: DropdownDimensions.container.paddingVertical,
  },

  // Seçili değer text stili
  selectedText: {
    ...TextStyles.bodyLargeRegular,
    color: palette.gray400,
    flex: 1,
  },
  //sorun var mı bak
  // Placeholder text stili
  placeholderText: {
    ...TextStyles.bodyLargeRegular,
    color: palette.gray300,
    flex: 1,
  },

  // İkon container
  iconContainer: {
    width: DropdownDimensions.iconSize,
    height: DropdownDimensions.iconSize,
    justifyContent: "center",
    alignItems: "center",
  },

  // İkon rengi
  iconColor: palette.gray500,

  // Dropdown menu container
  menuContainer: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    backgroundColor: palette.white,
    borderWidth: DropdownDimensions.container.borderWidth,
    borderColor: palette.gray200,
    borderRadius: DropdownDimensions.container.borderRadius,
    marginTop: verticalScale(4),
    zIndex: 1000,
    elevation: 5, // Android için
    shadowColor: "#000", // iOS için
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },

  // Menu item
  menuItem: {
    width: DropdownDimensions.menuItem.width,
    height: DropdownDimensions.menuItem.height,
    paddingHorizontal: DropdownDimensions.menuItem.paddingHorizontal,
    paddingVertical: DropdownDimensions.menuItem.paddingVertical,
    justifyContent: "center",
  },

  // Menu item text
  menuItemText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
  },
  //aşağıdaki yok ama yinede tasarımda sorun olmazsa bak
  // Selected menu item
  menuItemSelected: {
    backgroundColor: palette.gray50, // Hafif vurgu için
  },

  // Menu item separator (ayırıcı çizgi)
  separator: {
    height: DropdownDimensions.separatorHeight,
    backgroundColor: palette.gray100,
    width: "100%",
  },

  // Dropdown wrapper (label ile birlikte)
  dropdownWrapper: {
    marginBottom: verticalScale(16),
    zIndex: 1,
  },

  // Required asterisk
  requiredAsterisk: {
    color: "#FF5252",
  },

  // Disabled state
  containerDisabled: {
    opacity: 0.5,
    backgroundColor: palette.gray50,
  },
//Dikkat et buraya
  // Focus/Active state
  containerFocused: {
    borderColor: palette.blue500,
    borderWidth: scale(1),
  },
};

// Yardımcı fonksiyonlar
export const DropdownHelpers = {
  getContainerStyle: (isOpen, isFocused, disabled) => {
    const styles = [CustomDropdownStyles.container];

    if (disabled) {
      styles.push(CustomDropdownStyles.containerDisabled);
    }

    if (isFocused || isOpen) {
      styles.push(CustomDropdownStyles.containerFocused);
    }

    return styles;
  },

  getTextStyle: (hasValue) => {
    return hasValue
      ? CustomDropdownStyles.selectedText
      : CustomDropdownStyles.placeholderText;
  },
};
