// components/FormContainer.js
import React from "react";
import { View, ScrollView, Text, TouchableOpacity } from "react-native";
import { CustomInputStyles, FormLayout } from "../constants/CustomInputStyles";

const FormContainer = ({
  children,
  showBorder = false,
  style,
  footerLink,
  onFooterLinkPress,
}) => {
  const containerStyle = showBorder
    ? [CustomInputStyles.formContainer, style]
    : [{ padding: FormLayout.containerPadding }, style];

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={containerStyle}>
        {children}

        {/* Footer link (Şifremi Unuttum gibi) */}
        {footerLink && (
          <TouchableOpacity onPress={onFooterLinkPress}>
            <Text style={CustomInputStyles.linkText}>{footerLink}</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

export default FormContainer;
