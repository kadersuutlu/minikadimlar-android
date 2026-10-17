// components/AppAlertModal.js
// ============================================================
// Native Alert.alert yerine kullanılan uygulama içi uyarı popup'ı.
// Görünüm, Beslenme Takibi ekranındaki "ÖZEL UYARI / POPUP MODALI" ile aynıdır
// (GROWTH-018/019, HEALTH-013, APPT-005: uyarılar "development uyarısı"
// gibi görünmesin).
// ============================================================

import React from "react";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Modal from "react-native-modal";
import Svg, { Path, Circle } from "react-native-svg";

import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing } from "../constants/Spacing";
import { scale, verticalScale } from "../utils/responsive";

const WarningIcon = ({ size = 48 }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <Circle cx="24" cy="24" r="24" fill="#6781F520" />
    <Circle cx="24" cy="24" r="18" fill="#6781F5" />
    <Path
      d="M24 16V26M24 32V32.01"
      stroke="white"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const SuccessIcon = ({ size = 48, color = "#4CAF50" }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <Circle cx="24" cy="24" r="24" fill={`${color}20`} />
    <Circle cx="24" cy="24" r="18" fill={color} />
    <Path
      d="M16 24L22 30L32 18"
      stroke="white"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/**
 * @param {boolean}  visible
 * @param {string}   title
 * @param {string}   message
 * @param {"warning"|"success"} [variant]
 * @param {Function} onClose     - "Tamam", arka plan veya Android geri tuşu
 * @param {Function} [onModalHide] - Modal tamamen kapandıktan sonra (ör. geri navigasyon)
 * @param {string}   [testIDPrefix]
 */
const AppAlertModal = ({
  visible,
  title,
  message,
  variant = "warning",
  onClose,
  onModalHide,
  testIDPrefix = "app",
}) => (
  <Modal
    isVisible={visible}
    statusBarTranslucent
    onBackdropPress={onClose}
    onBackButtonPress={onClose}
    onModalHide={onModalHide}
    style={styles.centerModal}
    backdropOpacity={0.56}
    animationIn="fadeIn"
    animationOut="fadeOut"
    useNativeDriver
  >
    <View style={styles.content}>
      {variant === "success" ? (
        <SuccessIcon size={scale(48)} />
      ) : (
        <WarningIcon size={scale(48)} />
      )}
      <Text
        testID={`${testIDPrefix}_alert_title`}
        accessibilityLabel={`${testIDPrefix}_alert_title`}
        style={styles.title}
      >
        {title}
      </Text>
      {!!message && (
        <Text
          testID={`${testIDPrefix}_alert_message`}
          accessibilityLabel={`${testIDPrefix}_alert_message`}
          style={styles.message}
        >
          {message}
        </Text>
      )}
      <View style={styles.buttonWrapper}>
        <TouchableOpacity
          testID={`${testIDPrefix}_alert_confirm_button`}
          accessibilityLabel={`${testIDPrefix}_alert_confirm_button`}
          style={styles.button}
          onPress={onClose}
          activeOpacity={0.7}
        >
          <LinearGradient
            colors={palette.gradients.gradient1}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGradient}
          >
            <Text style={styles.buttonText}>Tamam</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  centerModal: {
    justifyContent: "center",
    alignItems: "center",
    margin: HorizontalSpacing.lg,
  },
  content: {
    backgroundColor: palette.white,
    borderRadius: scale(24),
    padding: HorizontalSpacing.xl,
    alignItems: "center",
    width: "100%",
  },
  title: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
    marginTop: VerticalSpacing.md,
    textAlign: "center",
  },
  message: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    marginTop: VerticalSpacing.xs,
    textAlign: "center",
  },
  buttonWrapper: { width: "100%", marginTop: VerticalSpacing.md },
  button: {
    width: "100%",
    height: verticalScale(44),
    borderRadius: scale(100),
    overflow: "hidden",
  },
  buttonGradient: {
    flex: 1,
    paddingVertical: VerticalSpacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { ...TextStyles.h7Medium, color: palette.white },
});

export default AppAlertModal;
