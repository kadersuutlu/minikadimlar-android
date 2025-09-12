import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Colors } from "../constants/Colors";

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
  const getBorderColor = (isSelected) => {
    if (errorMessage && errorMessage.trim()) return Colors.status.error;
    if (isSelected) return Colors.primary[500];
    return Colors.neutral[200];
  };

  const getBackgroundColor = (isSelected) => {
    if (disabled) return Colors.neutral[50];
    if (isSelected) return Colors.primary[500];
    return Colors.background.primary;
  };

  const getTextColor = (isSelected) => {
    if (disabled) return Colors.neutral[300];
    if (isSelected) return Colors.background.primary;
    return Colors.neutral[800];
  };

  const handleSelect = (value) => {
    if (!disabled && onSelect) {
      onSelect(value);
    }
  };

  const renderOption = (option, index) => {
    const isSelected = selectedValue === option.value;
    const gradientColors = getGradientColors(option, isSelected);

    const OptionContainer =
      isSelected && gradientColors ? LinearGradient : View;

    const containerProps =
      isSelected && gradientColors
        ? {
            colors: gradientColors,
            start: { x: 0, y: 0 },
            end: { x: 1, y: 0 },
            style: [
              styles.optionContainer,
              {
                borderColor: getBorderColor(isSelected),
              },
              disabled && styles.disabled,
              optionStyle,
            ],
          }
        : {
            style: [
              styles.optionContainer,
              {
                borderColor: getBorderColor(isSelected),
                backgroundColor: getBackgroundColor(isSelected),
              },
              disabled && styles.disabled,
              optionStyle,
            ],
          };

    return (
      <TouchableOpacity
        key={index}
        onPress={() => handleSelect(option.value)}
        activeOpacity={0.7}
        disabled={disabled}
      >
        <OptionContainer {...containerProps}>
          <View style={styles.iconContainer}>
            <Text style={[styles.icon, { color: getTextColor(isSelected) }]}>
              {option.icon}
            </Text>
          </View>
          <Text
            style={[
              styles.optionText,
              { color: getTextColor(isSelected) },
              disabled && styles.disabledText,
            ]}
          >
            {option.label}
          </Text>
        </OptionContainer>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, style]}>
      {label && (
        <Text style={[styles.label, labelStyle]}>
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
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.neutral[400],
    marginBottom: 8,
  },

  required: {
    color: Colors.status.error,
  },

  optionsWrapper: {
    gap: 12,
  },

  horizontal: {
    flexDirection: "row",
  },

  vertical: {
    flexDirection: "column",
  },

  optionContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 50,
    flex: 1,
    justifyContent: "center",
  },

  iconContainer: {
    marginRight: 8,
  },

  icon: {
    fontSize: 18,
  },

  optionText: {
    fontSize: 16,
    fontWeight: "500",
  },

  disabled: {
    opacity: 0.6,
  },

  disabledText: {
    color: Colors.neutral[300],
  },

  errorText: {
    fontSize: 12,
    color: Colors.status.error,
    marginTop: 4,
    marginLeft: 4,
  },
});

export default CustomRadioButton;
