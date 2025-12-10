// screens/ChangePasswordScreen.js
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Platform,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Components
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";

// Context
import { useAuth } from "../context/AuthContext";

// Assets
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";

const ChangePasswordScreen = () => {
  const navigation = useNavigation();
  const { user, changePassword } = useAuth();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Form states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [currentPasswordError, setCurrentPasswordError] = useState("");

  // Update button variant based on form state
  const getButtonVariant = () => {
    if (currentPassword && newPassword && confirmPassword) {
      return "variant5";
    }
    return "disabled";
  };

  // Handle submit
  const handleSubmit = async () => {
    setErrorMessage("");
    setCurrentPasswordError("");

    if (
      !currentPassword.trim() ||
      !newPassword.trim() ||
      !confirmPassword.trim()
    ) {
      setErrorMessage("Lütfen tüm alanları doldurun.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Girdiğiniz şifreler eşleşmiyor.");
      return;
    }

    try {
      const result = await changePassword(currentPassword, newPassword);

      if (result.success) {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setErrorMessage("");
        navigation.goBack();
      } else {
        setCurrentPasswordError("Mevcut şifrenizi doğru girmediniz.");
      }
    } catch (error) {
      console.error("Şifre değiştirme hatası:", error);
      setErrorMessage("Şifre değiştirme sırasında bir hata oluştu.");
    }
  };

  // Variant belirleme
  const getCurrentPasswordVariant = () => {
    if (currentPasswordError) return "error";
    if (currentPassword.length > 0) return "filled";
    return "empty";
  };

  const getNewPasswordVariant = () => {
    if (errorMessage && newPassword !== confirmPassword) return "error";
    if (newPassword.length > 0) return "filled";
    return "empty";
  };

  const getConfirmPasswordVariant = () => {
    if (errorMessage && newPassword !== confirmPassword) return "error";
    if (confirmPassword.length > 0) return "filled";
    return "empty";
  };

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="transparent"
        barStyle="dark-content"
        translucent
      />

      {/* Header Gradient */}
      <LinearGradient
        colors={palette.gradients.gradient4}
        style={[
          styles.gradientContainer,
          {
            height:
              moderateScale(150) + (Platform.OS === "ios" ? insets.top : 24),
          },
        ]}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        <SafeAreaView style={styles.headerSafeArea} edges={["top"]}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              activeOpacity={Platform.OS === "ios" ? 0.8 : 0.7}
            >
              <ArrowLeft
                width={scale(24)}
                height={scale(24)}
                style={styles.arrowIcon}
              />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Şifremi Değiştir</Text>
            <Notification
              width={scale(32)}
              height={scale(32)}
              style={styles.notificationIcon}
            />
          </View>
        </SafeAreaView>
      </LinearGradient>

      {/* Content */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formContainer}>
          {/* Current Password */}
          <View style={styles.inputContainer}>
            <CustomInput
              variant={getCurrentPasswordVariant()}
              label="Mevcut Şifre"
              placeholder="Mevcut şifrenizi girin"
              value={currentPassword}
              onChangeText={(text) => {
                setCurrentPassword(text);
                setCurrentPasswordError("");
              }}
              secureTextEntry={true}
              helperText={currentPasswordError}
              style={styles.inputSpacing}
            />

            <View style={styles.passwordFooter}>
              <View style={{ flex: 1 }} />
              <TouchableOpacity
                onPress={() => navigation.navigate("ForgotPassword")}
                style={styles.forgotPasswordButton}
              >
                <Text style={styles.forgotPasswordText}>Şifremi Unuttum</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* New Password */}
          <CustomInput
            variant={getNewPasswordVariant()}
            label="Yeni Şifre"
            placeholder="Yeni şifrenizi girin"
            value={newPassword}
            onChangeText={(text) => {
              setNewPassword(text);
              setErrorMessage("");
            }}
            secureTextEntry={true}
            helperText={
              errorMessage && newPassword !== confirmPassword
                ? "Girdiğiniz şifreler eşleşmiyor."
                : ""
            }
            style={styles.inputSpacing}
          />

          {/* Confirm New Password */}
          <CustomInput
            variant={getConfirmPasswordVariant()}
            label="Yeni Şifre (Tekrar)"
            placeholder="Yeni şifrenizi tekrar girin"
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              setErrorMessage("");
            }}
            secureTextEntry={true}
            helperText={
              errorMessage && newPassword !== confirmPassword
                ? "Girdiğiniz şifreler eşleşmiyor."
                : ""
            }
          />
        </View>
      </ScrollView>

      {/* Bottom Buttons */}
      <SafeAreaView style={styles.bottomContainer} edges={["bottom"]}>
        <View style={styles.bottomButtonsContainer}>
          <CustomButton
            title="Kaydet"
            textStyle={styles.saveButtonText}
            variant={getButtonVariant()}
            onPress={handleSubmit}
            style={styles.submitButton}
          />

          <View style={styles.gradientBorderWrapper}>
            <LinearGradient
              colors={palette.gradients.gradient1}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientBorder}
            >
              <CustomButton
                title="Vazgeç"
                variant="off"
                onPress={() => navigation.goBack()}
                style={styles.gradientBorderButton}
                textStyle={styles.cancelButtonText}
              />
            </LinearGradient>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  // ==================== Container Styles ====================
  container: {
    flex: 1,
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  gradientContainer: {
    width: "100%",
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
  },
  headerSafeArea: {
    flex: 1,
    paddingHorizontal: scale(16),
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: moderateScale(20),
  },

  // ==================== Header Styles ====================
  header: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: scale(16),
    marginTop: moderateScale(-64),
  },
  headerTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
  },
  arrowIcon: {
    color: palette.gray500,
  },
  notificationIcon: {
    color: palette.gray500,
  },

  // ==================== Form Styles ====================
  formContainer: {
    paddingHorizontal: scale(16),
    marginTop: moderateScale(56),
    gap: verticalScale(12),
  },
  inputContainer: {
    marginBottom: moderateScale(16),
  },
  inputSpacing: {
    marginBottom: verticalScale(4),
  },

  // ==================== Password Footer ====================
  passwordFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: verticalScale(4),
  },
  forgotPasswordButton: {
    marginLeft: scale(8),
  },
  forgotPasswordText: {
    ...TextStyles.labelSmallRegular,
    color: palette.gray400,
    textDecorationLine: "underline",
    fontSize: moderateScale(12),
    lineHeight: moderateScale(18),
  },

  // ==================== Bottom Buttons ====================
  bottomContainer: {
    backgroundColor: palette.background50 || "#FAFAFA",
    paddingHorizontal: scale(16),
  },
  bottomButtonsContainer: {
    paddingVertical: moderateScale(16),
    gap: moderateScale(16),
  },
  submitButton: {
    width: "100%",
  },
  saveButtonText: {
    ...TextStyles.h5Medium,
    color: palette.white,
    textAlign: "center",
  },
  gradientBorderWrapper: {
    width: "100%",
  },
  gradientBorder: {
    borderRadius: scale(24),
    padding: scale(0.5),
  },
  gradientBorderButton: {
    backgroundColor: palette.white,
    borderRadius: scale(23.5),
    margin: 0,
    borderWidth: 0,
  },
  cancelButtonText: {
    ...TextStyles.h5Medium,
    color: palette.blue500,
    textAlign: "center",
  },
});

export default ChangePasswordScreen;
