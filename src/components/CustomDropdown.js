// components/CustomDropdown.js
import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  TouchableWithoutFeedback,
} from "react-native";
import {
  CustomDropdownStyles,
  DropdownHelpers,
  DropdownDimensions,
} from "../constants/CustomDropdownStyles";
// SVG ikonları import edin (örnek)
import ChevronDown from "../../assets/icons/ArrowDown.svg";
import ChevronUp from "../../assets/icons/ArrowUp.svg";

const CustomDropdown = ({
  label,
  required = false,
  placeholder = "Seçiniz",
  value,
  onValueChange,
  options = [],
  disabled = false,
  style,
  containerStyle,
  labelStyle,
  ...props
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownLayout, setDropdownLayout] = useState({ y: 0, height: 0 });
  const dropdownRef = useRef(null);

  // Seçili option'ı bul
  const selectedOption = options.find((opt) => opt.value === value);

  // Dropdown'ı aç/kapa
  const toggleDropdown = () => {
    if (!disabled) {
      if (!isOpen) {
        // Dropdown pozisyonunu hesapla
        dropdownRef.current?.measure((x, y, width, height, pageX, pageY) => {
          setDropdownLayout({ y: pageY + height, height });
        });
      }
      setIsOpen(!isOpen);
    }
  };

  // Option seç
  const selectOption = (option) => {
    onValueChange(option.value);
    setIsOpen(false);
  };

  const containerStyles = DropdownHelpers.getContainerStyle(
    isOpen,
    isOpen,
    disabled
  );
  const textStyles = DropdownHelpers.getTextStyle(!!value);

  return (
    <View style={[CustomDropdownStyles.dropdownWrapper, style]}>
      {/* Label */}
      {label && (
        <Text style={[CustomDropdownStyles.label, labelStyle]}>
          {label}
          {required && (
            <Text style={CustomDropdownStyles.requiredAsterisk}> *</Text>
          )}
        </Text>
      )}

      {/* Dropdown Container */}
      <TouchableOpacity
        ref={dropdownRef}
        style={containerStyles}
        onPress={toggleDropdown}
        disabled={disabled}
        activeOpacity={0.7}
        {...props}
      >
        <Text style={textStyles} numberOfLines={1}>
          {selectedOption ? selectedOption.label : placeholder}
        </Text>

        <View style={CustomDropdownStyles.iconContainer}>
          {isOpen ? (
            <ChevronUp
              width={DropdownDimensions.iconSize}
              height={DropdownDimensions.iconSize}
              color={CustomDropdownStyles.iconColor}
            />
          ) : (
            <ChevronDown
              width={DropdownDimensions.iconSize}
              height={DropdownDimensions.iconSize}
              color={CustomDropdownStyles.iconColor}
            />
          )}
        </View>
      </TouchableOpacity>

      {/* Dropdown Menu - Modal */}
      <Modal
        visible={isOpen}
        transparent={true}
        animationType="none"
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsOpen(false)}>
          <View style={{ flex: 1 }}>
            <TouchableWithoutFeedback>
              <View
                style={[
                  CustomDropdownStyles.menuContainer,
                  { top: dropdownLayout.y },
                ]}
              >
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  bounces={false}
                >
                  {options.map((option, index) => (
                    <React.Fragment key={option.value}>
                      <TouchableOpacity
                        style={[
                          CustomDropdownStyles.menuItem,
                          value === option.value &&
                            CustomDropdownStyles.menuItemSelected,
                        ]}
                        onPress={() => selectOption(option)}
                        activeOpacity={0.7}
                      >
                        <Text style={CustomDropdownStyles.menuItemText}>
                          {option.label}
                        </Text>
                      </TouchableOpacity>

                      {/* Separator - son item'da gösterme */}
                      {index < options.length - 1 && (
                        <View style={CustomDropdownStyles.separator} />
                      )}
                    </React.Fragment>
                  ))}
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

export default CustomDropdown;
