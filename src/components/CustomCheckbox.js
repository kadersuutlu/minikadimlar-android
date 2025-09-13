import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, {
  Rect,
  Path,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from "react-native-svg";

const CustomCheckbox = ({
  checked = true,
  onPress,
  label,
  labelComponent,
  disabled = false,
  size = "medium",
  useGradient = true,
  style,
  labelStyle,
  checkboxStyle,
  ...props
}) => {
  const getSizeValue = () => {
    switch (size) {
      case "small":
        return 16;
      case "large":
        return 28;
      default: // medium
        return 20;
    }
  };

  const sizeValue = getSizeValue();

  const renderCheckbox = () => {
    if (checked && useGradient && !disabled) {
      // Checked state with gradient
      return (
        <Svg width={sizeValue} height={sizeValue} viewBox="0 0 20 20">
          <Defs>
            <SvgLinearGradient
              id="checkboxGradient"
              x1="0"
              y1="10"
              x2="20"
              y2="10"
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0%" stopColor="#6481F6" />
              <Stop offset="100%" stopColor="#EA7589" />
            </SvgLinearGradient>
          </Defs>
          <Rect width="20" height="20" rx="6" fill="url(#checkboxGradient)" />
          <Path
            d="M16.5 6L7.875 14L4 10.5"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </Svg>
      );
    } else if (checked && !useGradient) {
      // Checked state without gradient
      return (
        <Svg width={sizeValue} height={sizeValue} viewBox="0 0 20 20">
          <Rect width="20" height="20" rx="6" fill="#6481F6" />
          <Path
            d="M16.5 6L7.875 14L4 10.5"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </Svg>
      );
    } else {
      // Unchecked state
      return (
        <Svg width={sizeValue} height={sizeValue} viewBox="0 0 20 20">
          <Defs>
            <SvgLinearGradient
              id="uncheckedGradient"
              x1="0"
              y1="10"
              x2="20"
              y2="10"
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0%" stopColor="#6481F6" />
              <Stop offset="100%" stopColor="#EA7589" />
            </SvgLinearGradient>
          </Defs>
          <Rect
            x="0.75"
            y="0.75"
            width="18.5"
            height="18.5"
            rx="5.25"
            stroke="url(#uncheckedGradient)"
            strokeWidth="1.5"
            fill="transparent"
          />
        </Svg>
      );
    }
  };

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      {...props}
    >
      <View style={[styles.checkboxContainer, checkboxStyle]}>
        {renderCheckbox()}
      </View>

      {labelComponent ? (
        <View style={styles.labelComponentContainer}>{labelComponent}</View>
      ) : (
        label && (
          <Text
            style={[styles.label, disabled && styles.disabledLabel, labelStyle]}
          >
            {label}
          </Text>
        )
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginVertical: 4,
  },

  checkboxContainer: {
    marginRight: 12,
    marginTop: 2, // Text ile hizalamak için
  },

  label: {
    flex: 1,
    fontSize: 14,
    color: "#5E656D",
    lineHeight: 20,
    fontFamily: "Montserrat-Regular",
  },

  labelComponentContainer: {
    flex: 1,
    justifyContent: "flex-start",
  },

  disabledLabel: {
    color: "#CCCCCC",
    opacity: 0.6,
  },
});

export default CustomCheckbox;
