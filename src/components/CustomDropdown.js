import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Modal,
  Image,
} from "react-native";
import { Colors } from "../constants/Colors";
import ChevronDownIcon from "../../assets/icons/ChevronDown.png"; // Dropdown ok ikonu
import ChevronUpIcon from "../../assets/icons/ChevronUp.png"; // Yukarı ok ikonu

const CustomDropdown = ({
  label,
  placeholder = "Seçiniz...",
  value,
  onSelect,
  options = [],
  required = false,
  errorMessage,
  style,
  dropdownStyle,
  labelStyle,
  disabled = false,
  maxHeight = 200,
  ...props
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const getBorderColor = () => {
    if (errorMessage && errorMessage.trim()) return Colors.status.error;
    if (isOpen) return Colors.primary[500];
    return Colors.neutral[200];
  };

  const getBackgroundColor = () => {
    if (disabled) return Colors.neutral[50];
    return Colors.background.primary;
  };

  const handleSelect = (item) => {
    onSelect && onSelect(item);
    setIsOpen(false);
  };

  const toggleDropdown = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
    }
  };

  const renderOption = ({ item }) => (
    <TouchableOpacity
      style={styles.option}
      onPress={() => handleSelect(item)}
      activeOpacity={0.7}
    >
      <Text style={styles.optionText}>{item.label || item}</Text>
    </TouchableOpacity>
  );

  const displayValue = value
    ? typeof value === "object"
      ? value.label
      : value
    : placeholder;

  return (
    <View style={[styles.container, style]}>
      {label && (
        <Text style={[styles.label, labelStyle]}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      )}

      <TouchableOpacity
        style={[
          styles.dropdownContainer,
          {
            borderColor: getBorderColor(),
            backgroundColor: getBackgroundColor(),
          },
          disabled && styles.disabled,
        ]}
        onPress={toggleDropdown}
        activeOpacity={0.7}
        disabled={disabled}
      >
        <Text
          style={[
            styles.dropdownText,
            !value && styles.placeholderText,
            disabled && styles.disabledText,
          ]}
        >
          {displayValue}
        </Text>

        <Image
          source={isOpen ? ChevronUpIcon : ChevronDownIcon}
          style={[styles.chevronIcon, disabled && styles.disabledIcon]}
        />
      </TouchableOpacity>

      {isOpen && (
        <View style={[styles.optionsContainer, dropdownStyle, { maxHeight }]}>
          <FlatList
            data={options}
            renderItem={renderOption}
            keyExtractor={(item, index) =>
              (typeof item === "object"
                ? item.value?.toString()
                : item?.toString()) || index.toString()
            }
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled={true}
          />
        </View>
      )}

      {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 0,
    zIndex: 1000,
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

  dropdownContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    minHeight: 50,
    paddingVertical: 12,
  },

  dropdownText: {
    flex: 1,
    fontSize: 16,
    color: Colors.neutral[800],
  },

  placeholderText: {
    color: Colors.neutral[400],
  },

  disabledText: {
    color: Colors.neutral[300],
  },

  chevronIcon: {
    width: 20,
    height: 20,
    tintColor: Colors.neutral[400],
    resizeMode: "contain",
  },

  disabledIcon: {
    tintColor: Colors.neutral[300],
  },

  disabled: {
    opacity: 0.6,
  },

  optionsContainer: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    backgroundColor: Colors.background.primary,
    borderWidth: 1,
    borderColor: Colors.neutral[200],
    borderRadius: 12,
    marginTop: 4,
    zIndex: 1000,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },

  option: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[100],
  },

  lastOption: {
    borderBottomWidth: 0, // Son seçenek için alt border'ı kaldır
  },

  optionText: {
    fontSize: 16,
    color: Colors.neutral[800],
  },

  errorText: {
    fontSize: 12,
    color: Colors.status.error,
    marginTop: 4,
    marginLeft: 4,
  },
});

export default CustomDropdown;
