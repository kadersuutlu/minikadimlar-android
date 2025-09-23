import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import Man from "../../assets/icons/Man.svg";
import ManWhite from "../../assets/icons/ManWhite.svg";
import Women from "../../assets/icons/Woman.svg";
import WomenWhite from "../../assets/icons/WomanWhite.svg";

// Responsive helpers
const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const CustomRadioButton = ({
  label,
  options = [],
  selectedValue,
  onSelect,
  required = false,
  errorMessage,
  style,
  labelStyle,
  optionStyle,
  disabled = false,
  horizontal = true,
  ...props
}) => {
  const getGradientColors = (value) => {
    // Hem eski hem yeni değerleri destekle
    if (value === "kiz" || value === "female") {
      return ["#6481F6", "#EA7589"]; // Kız için gradient
    }
    if (value === "erkek" || value === "male") {
      return ["#6781F5", "#54A2FE"]; // Erkek için gradient
    }
    return ["#CCCCCC", "#AAAAAA"];
  };

  const getBackgroundColors = (value, isSelected) => {
    if (!isSelected) return ["#FFFFFF", "#FFFFFF"]; // Seçilmediğinde beyaz
    // Seçildiğinde aynı gradient'leri kullan
    return getGradientColors(value);
  };

  const handleSelect = (value) => {
    if (!disabled && onSelect) onSelect(value);
  };

  const renderOption = (option, index) => {
    const isSelected = selectedValue === option.value;

    // Icon seçimi - hem eski hem yeni değerleri destekle
    let IconComponent;
    if (option.value === "kiz" || option.value === "female") {
      IconComponent = isSelected ? WomenWhite : Women;
    } else if (option.value === "erkek" || option.value === "male") {
      IconComponent = isSelected ? ManWhite : Man;
    } else {
      IconComponent = null;
    }

    // Text rengi
    const textColor = isSelected ? "#FFFFFF" : "#363F48";

    return (
      <TouchableOpacity
        key={index}
        onPress={() => handleSelect(option.value)}
        activeOpacity={0.75}
        style={{ flex: 1 }}
        disabled={disabled}
      >
        {/* gradient border */}
        <LinearGradient
          colors={getGradientColors(option.value)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.borderWrapper}
        >
          {/* inner background */}
          <LinearGradient
            colors={getBackgroundColors(option.value, isSelected)}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[
              styles.optionContainer,
              disabled && styles.disabled,
              optionStyle,
            ]}
          >
            {/* Icon */}
            {IconComponent && (
              <View style={styles.iconContainer}>
                <IconComponent width={24} height={24} />
              </View>
            )}

            {/* Label */}
            <Text
              style={[
                styles.optionText,
                disabled && styles.disabledText,
                option.labelStyle,
                { color: textColor },
              ]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {option.label}
            </Text>
          </LinearGradient>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, style]}>
      {label && (
        <Text
          style={[styles.label, labelStyle, { marginBottom: verticalScale(4) }]}
        >
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      )}

      <View
        style={[
          styles.optionsWrapper,
          horizontal ? styles.horizontal : styles.vertical,
        ]}
      >
        {options.map(renderOption)}
      </View>

      {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 0,
    zIndex: 1, // Z-index ekledik
  },

  label: {
    fontSize: moderateScale(16),
    fontWeight: "500",
    color: "#5E656D",
    marginBottom: verticalScale(8),
  },

  required: { color: Colors.neutral?.[400] || "#999" },

  optionsWrapper: {
    gap: moderateScale(12),
    flex: 1,
    zIndex: 1, // Z-index ekledik
  },
  horizontal: { flexDirection: "row" },
  vertical: { flexDirection: "column" },

  borderWrapper: {
    borderRadius: moderateScale(12),
    padding: 2, // Border kalınlığını 1.5'den 2'ye çıkardık
    marginVertical: verticalScale(2), // Margin'i azalttık
    overflow: "visible", // Overflow visible yaptık
  },

  optionContainer: {
    justifyContent: "center",
    alignItems: "center",
    borderRadius: moderateScale(10), // İç border radius'u biraz azalttık
    paddingHorizontal: moderateScale(16),
    paddingVertical: verticalScale(12),
    flex: 1,
    position: "relative",
    backgroundColor: "transparent",
    minHeight: verticalScale(40),
    overflow: "visible", // Overflow visible yaptık
  },

  iconContainer: {
    position: "absolute",
    left: moderateScale(16),
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2, // Z-index ekledik
  },

  optionText: {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    ...Typography.styles.h7Regular,
    zIndex: 2, // Z-index ekledik
  },

  disabled: { opacity: 0.6 },

  disabledText: {
    color: Colors.neutral?.[400] || "#999",
  },

  errorText: {
    fontSize: moderateScale(12),
    color: Colors.status?.error || "#D03E3E",
    marginTop: verticalScale(4),
    marginLeft: moderateScale(4),
  },
});

export default CustomRadioButton;
