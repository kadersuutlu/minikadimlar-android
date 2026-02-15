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
  Alert,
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
import {
  HorizontalSpacing,
  VerticalSpacing,
  ComponentSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";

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
  const [loading, setLoading] = useState(false);

  const getButtonVariant = () => {
    if (currentPassword && newPassword && confirmPassword && !loading) {
      return "active";
    }
    return "disabled";
  };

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

    if (newPassword.length < 6) {
      setErrorMessage("Yeni şifre en az 6 karakter olmalıdır.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Girdiğiniz şifreler eşleşmiyor.");
      return;
    }

    setLoading(true);

    try {
      const result = await changePassword(currentPassword, newPassword);

      if (result.success) {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setErrorMessage("");

        Alert.alert("Başarılı", "Şifreniz başarıyla değiştirildi!", [
          {
            text: "Tamam",
            onPress: () => navigation.goBack(),
          },
        ]);
      } else {
        if (
          result.error?.includes("currentpassword") ||
          result.error?.includes("invalid")
        ) {
          setCurrentPasswordError("Mevcut şifrenizi doğru girmediniz.");
        } else {
          setErrorMessage(
            result.error || "Şifre değiştirilirken bir hata oluştu.",
          );
        }
      }
    } catch (error) {
      console.error("Şifre değiştirme hatası:", error);
      setErrorMessage("Şifre değiştirme sırasında bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleBackPress = () => navigation.goBack();

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="transparent"
        barStyle="dark-content"
        translucent
      />

      {/* Header Gradient */}
      <LinearGradient
        colors={palette.gradients.gradient4 || ["#FDE0FF", "#D6E4FF"]}
        style={[
          styles.gradientContainer,
          { height: moderateScale(140) + (Platform.OS === "ios" ? 44 : 24) },
        ]}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
              <ArrowLeft width={28} height={28} style={styles.arrowLeftIcon} />
            </TouchableOpacity>
            <View>
              <Text
                testID="change_password_title"
                accessibilityLabel="change_password_title"
                style={styles.title}
              >
                Şifremi Değiştir
              </Text>
            </View>
            <View>
              <Notification
                width={32}
                height={32}
                style={styles.notificationIcon}
              />
            </View>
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
              testID="change_password_current_input"
              accessibilityLabel="change_password_current_input"
              variant="clicked"
              label="Mevcut Şifre*"
              value={currentPassword}
              onChangeText={(text) => {
                setCurrentPassword(text);
                setCurrentPasswordError("");
              }}
              secureTextEntry={true}
              helperText={currentPasswordError}
              style={styles.inputSpacing}
              editable={!loading}
            />

            {/* Mevcut şifre hata mesajı */}
            {currentPasswordError ? (
              <Text
                testID="change_password_error_wrong_current"
                accessibilityLabel="change_password_error_wrong_current"
                style={styles.errorText}
              >
                {currentPasswordError}
              </Text>
            ) : null}

            <View style={styles.passwordFooter}>
              <View style={{ flex: 1 }} />
              <TouchableOpacity
                testID="change_password_forgot_password_text"
                accessibilityLabel="change_password_forgot_password_text"
                onPress={() => navigation.navigate("ForgotPassword")}
                style={styles.forgotPasswordButton}
                disabled={loading}
              >
                <Text style={styles.forgotPasswordText}>Şifremi Unuttum</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* New Password */}
          <CustomInput
            testID="change_password_new_input"
            accessibilityLabel="change_password_new_input"
            variant="clicked"
            label="Yeni Şifre*"
            placeholder="En az 6 karakter"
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
            editable={!loading}
          />

          {/* Confirm New Password */}
          <CustomInput
            testID="change_password_confirm_input"
            accessibilityLabel="change_password_confirm_input"
            variant="clicked"
            label="Yeni Şifre (Tekrar)*"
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
            editable={!loading}
          />

          {/* Şifreler eşleşmiyor hata mesajı */}
          {errorMessage && newPassword !== confirmPassword ? (
            <Text
              testID="change_password_error_mismatch"
              accessibilityLabel="change_password_error_mismatch"
              style={styles.errorText}
            >
              Girdiğiniz şifreler eşleşmiyor.
            </Text>
          ) : null}

          {/* Genel hata mesajı (şifre çok kısa vb.) */}
          {errorMessage && newPassword === confirmPassword ? (
            <Text
              testID="change_password_error_too_short"
              accessibilityLabel="change_password_error_too_short"
              style={styles.errorText}
            >
              {errorMessage}
            </Text>
          ) : null}
        </View>
      </ScrollView>

      {/* Bottom Buttons */}
      <SafeAreaView style={styles.bottomContainer} edges={["bottom"]}>
        <View style={styles.bottomButtonsContainer}>
          <CustomButton
            testID="change_password_save_button"
            accessibilityLabel="change_password_save_button"
            title={loading ? "Kaydediliyor..." : "Kaydet"}
            textStyle={styles.saveButtonText}
            variant={getButtonVariant()}
            onPress={handleSubmit}
            disabled={
              loading || !currentPassword || !newPassword || !confirmPassword
            }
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
                testID="change_password_cancel_button"
                accessibilityLabel="change_password_cancel_button"
                title="Vazgeç"
                variant="off"
                onPress={handleBackPress}
                style={styles.gradientBorderButton}
                textStyle={styles.cancelButtonText}
                disabled={loading}
              />
            </LinearGradient>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  gradientContainer: {
    width: "100%",
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: HorizontalSpacing.md,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: VerticalSpacing.lg,
  },

  // Header
  header: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: VerticalSpacing["2xl"],
  },
  title: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
  },
  arrowLeftIcon: {
    fill: palette.gray500,
    borderColor: palette.gray500,
    borderWidth: 1.5,
  },
  notificationIcon: {
    fill: palette.gray500,
  },

  // Form
  formContainer: {
    paddingHorizontal: HorizontalSpacing.md,
    marginTop: VerticalSpacing["4xl"],
    gap: VerticalGap.sm,
  },
  inputContainer: {
    marginBottom: VerticalSpacing.md,
  },
  inputSpacing: {
    marginBottom: VerticalSpacing["2xs"],
  },
  errorText: {
    ...TextStyles.labelSmallRegular,
    color: "#D03E3E",
    marginTop: 4,
  },

  // Password Footer
  passwordFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: VerticalSpacing["2xs"],
  },
  forgotPasswordButton: {
    marginLeft: HorizontalSpacing.xs,
    marginBottom: -VerticalSpacing.md,
  },
  forgotPasswordText: {
    ...TextStyles.labelSmallRegular,
    color: palette.gray400,
    textDecorationLine: "underline",
  },

  // Bottom Buttons
  bottomContainer: {
    backgroundColor: palette.background50 || "#FAFAFA",
    paddingHorizontal: HorizontalSpacing.md,
  },
  bottomButtonsContainer: {
    paddingVertical: VerticalSpacing.md,
    gap: Gap.md,
  },
  submitButton: {
    width: "100%",
  },
  saveButtonText: {
    ...TextStyles.h6Medium,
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
    ...TextStyles.h6Medium,
    color: palette.blue500,
    textAlign: "center",
  },
});

export default ChangePasswordScreen;
