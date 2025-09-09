import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Colors } from "../constants/Colors";

const CustomCheckbox = ({
  checked = false,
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
  const getSizeStyles = () => {
    switch (size) {
      case "small":
        return { width: 16, height: 16, borderRadius: 4 };
      case "large":
        return { width: 28, height: 28, borderRadius: 8 };
      default: // medium
        return { width: 20, height: 20, borderRadius: 6 };
    }
  };

  const getCheckmarkSize = () => {
    switch (size) {
      case "small":
        return 10;
      case "large":
        return 18;
      default:
        return 14;
    }
  };

  const getContainerStyle = () => {
    const sizeStyles = getSizeStyles();
    const baseStyle = [styles.checkbox, sizeStyles, checkboxStyle];

    if (disabled) {
      return [...baseStyle, styles.disabledCheckbox];
    }

    if (checked) {
      return [...baseStyle, styles.checkedCheckbox];
    }

    return [...baseStyle, styles.uncheckedCheckbox];
  };

  const CheckboxContent = () => (
    <View style={[getSizeStyles(), styles.checkboxInner]}>
      {checked && (
        <Text style={[styles.checkmark, { fontSize: getCheckmarkSize() }]}>
          ✓
        </Text>
      )}
    </View>
  );

  const renderCheckbox = () => {
    if (checked && useGradient && !disabled) {
      return (
        <LinearGradient
          colors={Colors.gradients.secondary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[getSizeStyles(), styles.gradientCheckbox]}
        >
          <CheckboxContent />
        </LinearGradient>
      );
    }

    return (
      <View style={getContainerStyle()}>
        <CheckboxContent />
      </View>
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
      {renderCheckbox()}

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
    alignItems: "center",
    marginVertical: 4,
  },

  checkbox: {
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  checkboxInner: {
    alignItems: "center",
    justifyContent: "center",
  },

  gradientCheckbox: {
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  uncheckedCheckbox: {
    borderColor: Colors.neutral[300],
    backgroundColor: Colors.background.primary,
  },

  checkedCheckbox: {
    borderColor: Colors.primary[500],
    backgroundColor: Colors.primary[500],
  },

  disabledCheckbox: {
    borderColor: Colors.neutral[200],
    backgroundColor: Colors.neutral[100],
    opacity: 0.6,
  },

  checkmark: {
    color: Colors.neutral[0],
    fontWeight: "bold",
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
});

export default CustomCheckbox;
