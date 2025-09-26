import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Dimensions,
  Platform,
  StatusBar,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import Notification from "../../assets/icons/Notification.svg";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import { useAuth } from "../context/AuthContext";

// Responsive helper functions
const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const scale = (size) => (screenWidth / 375) * size;
const verticalScale = (size) => (screenHeight / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const ChangePasswordScreen = () => {
  const navigation = useNavigation();
  const { user, updateUser, changePassword } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [touched, setTouched] = useState({});

  // Mevcut şifre doğrulama - gerçek uygulamada API'den kontrol edilecek
  const isCurrentPasswordCorrect = () => {
    // Şimdilik basit bir kontrol - gerçek uygulamada API call yapılacak
    return currentPassword === user?.password;
  };

  const getCurrentPasswordBorderColor = () => {
    if (
      touched.currentPassword &&
      (!currentPassword.trim() || !isCurrentPasswordCorrect())
    ) {
      return "#D03E3E"; // Hata rengi - errorText ile aynı
    }
    return Colors.neutral?.[200] || "#CCCCCC"; // Normal gri
  };

  const getNewPasswordBorderColor = () => {
    // Şifre eşleşmeme kontrolü
    if (
      touched.confirmPassword &&
      newPassword &&
      confirmPassword &&
      newPassword !== confirmPassword
    ) {
      return "#D03E3E"; // Hata rengi - errorText ile aynı
    }
    return Colors.neutral?.[200] || "#CCCCCC"; // Normal gri
  };

  const getConfirmPasswordBorderColor = () => {
    // Şifre eşleşmeme kontrolü
    if (
      touched.confirmPassword &&
      newPassword &&
      confirmPassword &&
      newPassword !== confirmPassword
    ) {
      return "#D03E3E"; // Hata rengi - errorText ile aynı
    }
    return Colors.neutral?.[200] || "#CCCCCC"; // Normal gri
  };

  const getCurrentPasswordError = () => {
    if (touched.currentPassword && !currentPassword.trim()) {
      return "Mevcut şifrenizi doğru girmediniz.";
    }
    if (
      touched.currentPassword &&
      currentPassword.trim() &&
      !isCurrentPasswordCorrect()
    ) {
      return "Mevcut şifrenizi doğru girmediniz.";
    }
    return "";
  };

  const getNewPasswordError = () => {
    // Şifre eşleşmeme kontrolü
    if (
      touched.confirmPassword &&
      newPassword &&
      confirmPassword &&
      newPassword !== confirmPassword
    ) {
      return "Girdiğiniz şifreler eşleşmiyor.";
    }
    return "";
  };

  const getConfirmPasswordError = () => {
    if (
      touched.confirmPassword &&
      newPassword &&
      confirmPassword &&
      newPassword !== confirmPassword
    ) {
      return "Girdiğiniz şifreler eşleşmiyor.";
    }
    return "";
  };

  // Buton variant'ını belirle
  const getButtonVariant = () => {
    const isCurrentCorrect =
      currentPassword.trim() && isCurrentPasswordCorrect();
    const isNewPasswordValid = newPassword.trim();
    const isPasswordsMatch =
      newPassword && confirmPassword && newPassword === confirmPassword;

    // Tüm bilgiler doğru (resim 1)
    if (isCurrentCorrect && isNewPasswordValid && isPasswordsMatch) {
      return "variant5";
    }

    // Mevcut şifre yanlış ama yeni şifreler doğru (resim 2)
    if (!isCurrentCorrect && isNewPasswordValid && isPasswordsMatch) {
      return "active";
    }

    // Diğer durumlar (resim 3)
    return "desible";
  };
  const isFormValid = () => {
    return (
      currentPassword.trim() &&
      newPassword.trim() &&
      confirmPassword.trim() &&
      newPassword === confirmPassword
    );
  };

  const handleSubmit = async () => {
    if (!isFormValid()) {
      setTouched({
        currentPassword: true,
        newPassword: true,
        confirmPassword: true,
      });
      alert("Lütfen formdaki hataları düzeltin.");
      return;
    }

    try {
      const result = await changePassword(currentPassword, newPassword);

      if (result.success) {
        alert("Şifreniz başarıyla değiştirildi!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setTouched({});
        navigation.goBack();
      } else {
        alert(result.error);
      }
    } catch (error) {
      console.error("Şifre değiştirme hatası:", error);
      alert("Şifre değiştirilirken bir hata oluştu.");
    }
  };

  const handleBackPress = () => navigation.goBack();

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FDE0FF", "#D6E4FF"]}
        style={styles.gradientContainer}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
              <ArrowLeft width={24} height={24} style={styles.arrowleftIcon} />
            </TouchableOpacity>
            <View>
              <Text style={[Typography.styles.h5Semibold, styles.title]}>
                Şifremi Değiştir
              </Text>
            </View>
            <View>
              <Notification
                width={32}
                height={32}
                style={styles.notificationfillIcon}
              />
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formContainer}>
          <View style={styles.inputContainer}>
            <CustomInput
              label="Mevcut Şifre"
              labelStyle={[
                Typography.styles.labelMedium,
                { marginBottom: verticalScale(8) },
              ]}
              style={{ marginBottom: verticalScale(4) }}
              required
              value={currentPassword}
              onChangeText={setCurrentPassword}
              onBlur={() =>
                setTouched((prev) => ({ ...prev, currentPassword: true }))
              }
              secureTextEntry
              showPasswordToggle
              inputContainerStyle={{
                borderColor: getCurrentPasswordBorderColor(),
              }}
              textStyle={{
                color: currentPassword ? "#5E656D" : "#000", // Text rengi
              }}
              focusedBorderColor={getCurrentPasswordBorderColor()} // Focus'ta border rengi aynı kalır
            />

            {/* Hata mesajı ve Forgot Password aynı satırda */}
            <View style={styles.passwordFooter}>
              <Text
                style={[
                  Typography.styles.labelSmallRegular,
                  {
                    color: "#D03E3E",
                    flex: 1,
                    fontSize: moderateScale(12),
                    lineHeight: moderateScale(18),
                  },
                ]}
              >
                {getCurrentPasswordError() || " "}
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate("ForgotPassword")}
              >
                <Text
                  style={[
                    Typography.styles.labelSmallRegular,
                    {
                      color: Colors.neutral[400],
                      fontSize: moderateScale(12),
                      fontWeight: "400",
                      textDecorationLine: "underline",
                      textDecorationColor: Colors.neutral[400],
                    },
                  ]}
                >
                  Şifremi Unuttum
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputContainer}>
            <CustomInput
              label="Yeni Şifre"
              labelStyle={[
                Typography.styles.labelMedium,
                { marginBottom: verticalScale(8) },
              ]}
              style={{ marginBottom: verticalScale(4) }}
              required
              value={newPassword}
              onChangeText={setNewPassword}
              onBlur={() =>
                setTouched((prev) => ({ ...prev, newPassword: true }))
              }
              secureTextEntry
              showPasswordToggle
              inputContainerStyle={{
                borderColor: getNewPasswordBorderColor(),
              }}
              textStyle={{
                color: newPassword ? "#5E656D" : "#000", // Text rengi
              }}
              focusedBorderColor={getNewPasswordBorderColor()} // Focus'ta border rengi aynı kalır
            />

            {getNewPasswordError() && (
              <Text
                style={[
                  Typography.styles.labelSmallRegular,
                  {
                    color: "#D03E3E",
                    fontSize: moderateScale(12),
                    lineHeight: moderateScale(18),
                    marginTop: verticalScale(4),
                  },
                ]}
              >
                {getNewPasswordError()}
              </Text>
            )}
          </View>

          <View style={styles.inputContainer}>
            <CustomInput
              label="Yeni Şifre (Tekrar)"
              labelStyle={[
                Typography.styles.labelMedium,
                { marginBottom: verticalScale(8) },
              ]}
              style={{ marginBottom: verticalScale(4) }}
              required
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              onBlur={() =>
                setTouched((prev) => ({ ...prev, confirmPassword: true }))
              }
              secureTextEntry
              showPasswordToggle
              inputContainerStyle={{
                borderColor: getConfirmPasswordBorderColor(),
              }}
              textStyle={{
                color: confirmPassword ? "#5E656D" : "#000", // Text rengi
              }}
              focusedBorderColor={getConfirmPasswordBorderColor()} // Focus'ta border rengi aynı kalır
            />

            {getConfirmPasswordError() && (
              <Text
                style={[
                  Typography.styles.labelSmallRegular,
                  {
                    color: "#D03E3E",
                    fontSize: moderateScale(12),
                    lineHeight: moderateScale(18),
                    marginTop: verticalScale(4),
                  },
                ]}
              >
                {getConfirmPasswordError()}
              </Text>
            )}
          </View>
        </View>
      </ScrollView>

      <SafeAreaView style={styles.bottomContainer} edges={["bottom"]}>
        <View style={styles.bottomButtonsContainer}>
          <CustomButton
            title="Kaydet"
            variant={getButtonVariant()}
            onPress={handleSubmit}
            style={styles.submitButton}
            textStyle={styles.buttonText}
          />

          <View style={styles.gradientBorderWrapper}>
            <LinearGradient
              colors={["#6781F5", "#54A2FE"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientBorder}
            >
              <CustomButton
                title="Vazgeç"
                variant="off"
                onPress={handleBackPress}
                style={styles.gradientBorderButton}
                textStyle={[styles.buttonText, { color: "#469bfcff" }]}
              />
            </LinearGradient>
          </View>
        </View>
      </SafeAreaView>

      <StatusBar
        backgroundColor="transparent"
        barStyle="dark-content"
        translucent
      />
    </View>
  );
};

export default ChangePasswordScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  gradientContainer: {
    width: screenWidth,
    height: moderateScale(150) + (Platform.OS === "ios" ? 44 : 24),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 16,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: moderateScale(20),
  },
  header: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: moderateScale(16),
    marginTop: moderateScale(-24),
  },
  title: {
    color: "#3A3A3A",
  },
  arrowleftIcon: {
    fill: Colors.neutral?.[500] || "#666",
  },
  notificationfillIcon: {
    fill: Colors.neutral?.[500] || "#666",
  },
  formContainer: {
    paddingHorizontal: 16,
    marginTop: moderateScale(56),
  },
  inputContainer: {
    marginBottom: moderateScale(16),
  },
  passwordFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginTop: verticalScale(4),
    gap: moderateScale(8),
  },
  defaultInputBorder: {
    borderColor: "#AFB2B6",
    borderWidth: 0.5,
    borderRadius: 8,
    backgroundColor: "white",
  },
  bottomContainer: {
    backgroundColor: "#FAFAFA",
    paddingHorizontal: 16,
  },
  bottomButtonsContainer: {
    paddingVertical: moderateScale(16),
    gap: moderateScale(16),
  },
  submitButton: {
    width: "100%",
  },
  buttonText: {
    ...Typography.styles.h5Medium,
    color: "white",
    textAlign: "center",
  },
  gradientBorderWrapper: {
    width: "100%",
  },
  gradientBorder: {
    borderRadius: 24,
    padding: 0.5,
  },
  gradientBorderButton: {
    backgroundColor: "white",
    borderRadius: 23.5,
    margin: 0,
    borderWidth: 0,
  },
});
