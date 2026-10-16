// components/PermissionModal.js
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing } from "../constants/Spacing";
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
} from "../utils/responsive";

// Icons
import PhotoCamera from "../../assets/icons/PhotoCamera.svg";
import Media from "../../assets/icons/Media.svg";
import Notification from "../../assets/icons/Notification.svg";
import CustomButton from "./CustomButton";

const PermissionModal = ({
  visible,
  onClose,
  type = "gallery", // "camera" | "gallery" | "notification"
  title,
  message,
}) => {
  if (!visible) return null;

  const isCamera = type === "camera";
  const isNotification = type === "notification";

  const defaultTitle = isNotification
    ? "Bildirim İzni Gerekli"
    : isCamera
      ? "Kamera İzni Gerekli"
      : "Galeri İzni Gerekli";
  const defaultMessage = isNotification
    ? "Hatırlatıcı, aşı, ilaç ve randevu bildirimlerini alabilmek için bildirim iznine ihtiyaç var. Lütfen uygulama ayarlarından bildirimleri etkinleştirin."
    : isCamera
      ? "Fotoğraf çekebilmek için kamera erişim iznine ihtiyaç var. Lütfen uygulama ayarlarından kamera iznini etkinleştirin."
      : "Fotoğraf seçebilmek için galeri / fotoğraf erişim iznine ihtiyaç var. Lütfen uygulama ayarlarından galeri iznini etkinleştirin.";

  const handleOpenSettings = () => {
    onClose();
    Linking.openSettings();
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.modalCard}>
              {/* İkon Rozeti */}
              <View style={styles.iconWrapper}>
                <LinearGradient
                  colors={["#F7EDF5", "#E8F3FD", "#EAFBF3"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.iconCircle}
                >
                  {isNotification ? (
                    <Notification
                      width={moderateScale(32)}
                      height={moderateScale(32)}
                    />
                  ) : isCamera ? (
                    <PhotoCamera
                      width={moderateScale(32)}
                      height={moderateScale(32)}
                    />
                  ) : (
                    <Media
                      width={moderateScale(32)}
                      height={moderateScale(32)}
                    />
                  )}
                </LinearGradient>
              </View>

              {/* Başlık ve Açıklama */}
              <Text style={styles.title}>{title || defaultTitle}</Text>
              <Text style={styles.message}>{message || defaultMessage}</Text>

              {/* Butonlar */}
              <View style={styles.buttonContainer}>
                <CustomButton
                  title="Ayarları Aç"
                  variant="active"
                  onPress={handleOpenSettings}
                  style={styles.actionButton}
                  textStyle={styles.actionButtonText}
                />

                <TouchableOpacity
                  onPress={onClose}
                  style={styles.cancelButton}
                  activeOpacity={0.7}
                >
                  <Text style={styles.cancelButtonText}>Vazgeç</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: HorizontalSpacing.xl,
  },
  modalCard: {
    width: "100%",
    backgroundColor: palette.white,
    borderRadius: moderateScale(24),
    paddingHorizontal: HorizontalSpacing.xl,
    paddingTop: verticalScale(28),
    paddingBottom: verticalScale(20),
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 10,
  },
  iconWrapper: {
    marginBottom: verticalScale(16),
  },
  iconCircle: {
    width: moderateScale(68),
    height: moderateScale(68),
    borderRadius: moderateScale(34),
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    ...TextStyles.h6Medium,
    color: palette.gray600 || "#2B2D33",
    textAlign: "center",
    marginBottom: verticalScale(8),
  },
  message: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400 || "#7A7E85",
    textAlign: "center",
    lineHeight: verticalScale(20),
    marginBottom: verticalScale(24),
    paddingHorizontal: HorizontalSpacing.xs,
  },
  buttonContainer: {
    width: "100%",
    alignItems: "center",
    gap: verticalScale(8),
  },
  actionButton: {
    width: "100%",
    height: verticalScale(48),
    borderRadius: moderateScale(16),
  },
  actionButtonText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.white,
  },
  cancelButton: {
    width: "100%",
    height: verticalScale(40),
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButtonText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray400 || "#7A7E85",
  },
});

export default PermissionModal;
