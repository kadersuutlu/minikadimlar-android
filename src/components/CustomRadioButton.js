import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Colors } from "../constants/Colors";

// Tek RadioButton Component
const CustomRadioButton = ({
  selected = false,
  onPress,
  label,
  disabled = false,
  size = "medium",
  useGradient = true,
  style,
  labelStyle,
  radioStyle,
  ...props
}) => {
  const getSizeStyles = () => {
    switch (size) {
      case "small":
        return {
          outer: { width: 16, height: 16 },
          inner: { width: 6, height: 6 },
        };
      case "large":
        return {
          outer: { width: 28, height: 28 },
          inner: { width: 12, height: 12 },
        };
      default: // medium
        return {
          outer: { width: 20, height: 20 },
          inner: { width: 8, height: 8 },
        };
    }
  };

  const sizeStyles = getSizeStyles();

  const getContainerStyle = () => {
    const baseStyle = [styles.radioButton, sizeStyles.outer, radioStyle];

    if (disabled) {
      return [...baseStyle, styles.disabledRadio];
    }

    if (selected) {
      return [...baseStyle, styles.selectedRadio];
    }

    return [...baseStyle, styles.unselectedRadio];
  };

  const renderInnerCircle = () => {
    if (!selected) return null;

    if (useGradient && !disabled) {
      return (
        <LinearGradient
          colors={Colors.gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.innerCircle, sizeStyles.inner]}
        />
      );
    }

    return (
      <View
        style={[styles.innerCircle, sizeStyles.inner, styles.solidInnerCircle]}
      />
    );
  };

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      {...props}
    >
      <View style={getContainerStyle()}>{renderInnerCircle()}</View>

      {label && (
        <Text
          style={[styles.label, disabled && styles.disabledLabel, labelStyle]}
        >
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
};

// RadioButton Group Component
const CustomRadioGroup = ({
  options = [],
  selectedValue,
  onValueChange,
  disabled = false,
  size = "medium",
  useGradient = true,
  direction = "vertical", // 'vertical' | 'horizontal'
  style,
  optionStyle,
  labelStyle,
  ...props
}) => {
  const containerStyle =
    direction === "horizontal"
      ? [styles.groupContainer, styles.horizontalGroup]
      : [styles.groupContainer, styles.verticalGroup];

  return (
    <View style={[containerStyle, style]} {...props}>
      {options.map((option, index) => {
        const isSelected = selectedValue === option.value;

        return (
          <CustomRadioButton
            key={option.value || index}
            selected={isSelected}
            onPress={() => !disabled && onValueChange(option.value)}
            label={option.label}
            disabled={disabled || option.disabled}
            size={size}
            useGradient={useGradient}
            style={[
              direction === "horizontal" && styles.horizontalOption,
              optionStyle,
            ]}
            labelStyle={labelStyle}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 4,
  },

  radioButton: {
    borderWidth: 2,
    borderRadius: 50, // Tam yuvarlak
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  unselectedRadio: {
    borderColor: Colors.neutral[300],
    backgroundColor: Colors.background.primary,
  },

  selectedRadio: {
    borderColor: Colors.primary[500],
    backgroundColor: Colors.background.primary,
  },

  disabledRadio: {
    borderColor: Colors.neutral[200],
    backgroundColor: Colors.neutral[100],
    opacity: 0.6,
  },

  innerCircle: {
    borderRadius: 50,
  },

  solidInnerCircle: {
    backgroundColor: Colors.primary[500],
  },

  label: {
    flex: 1,
    fontSize: 14,
    color: Colors.neutral[700],
    lineHeight: 20,
  },

  disabledLabel: {
    color: Colors.neutral[400],
  },

  // Group Styles
  groupContainer: {
    marginVertical: 8,
  },

  verticalGroup: {
    flexDirection: "column",
  },

  horizontalGroup: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  horizontalOption: {
    marginRight: 20,
    marginBottom: 8,
  },
});

// Export both components
export { CustomRadioButton, CustomRadioGroup };
export default CustomRadioButton;
