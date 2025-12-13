// screens/CreateNewPasswordScreen.js
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Platform,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
} from "../utils/responsive";

// Components
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";

// Assets
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Logo from "../../assets/img/logo.svg";

const CreateNewPasswordScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Form states
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [touched, setTouched] = useState({
    password: false,
    confirmPassword: false,
  });

  // Form validation
  const isFormValid = () => {
    return (
      password.trim() !== "" &&
      confirmPassword.trim() !== "" &&
      password === confirmPassword
    );
  };

  // Button variant
  const getButtonVariant = () => {
    return isFormValid() ? "active" : "disabled";
  };

  // Button title
  const getButtonTitle = () => {
    if (password.trim() !== "" || confirmPassword.trim() !== "") {
      return "Yeni Şifre Oluştur";
    }
    return "Devam Et";
  };

  // Handle password change
  const handlePasswordChange = (text) => {
    setPassword(text);
    // Eğer confirm password touched ise ve eşleşmiyorsa error göster
    if (touched.confirmPassword && confirmPassword.trim() !== "") {
      if (text !== confirmPassword) {
        setConfirmPasswordError("Girdiğiniz şifreler eşleşmiyor.");
      } else {
        setConfirmPasswordError("");
      }
    }
  };

  // Handle confirm password change
  const handleConfirmPasswordChange = (text) => {
    setConfirmPassword(text);
    if (touched.confirmPassword) {
      if (text !== password) {
        setConfirmPasswordError("Girdiğiniz şifreler eşleşmiyor.");
      } else {
        setConfirmPasswordError("");
      }
    }
  };

  // Handle confirm password blur
  const handleConfirmPasswordBlur = () => {
    setTouched((prev) => ({ ...prev, confirmPassword: true }));
    if (confirmPassword.trim() !== "" && confirmPassword !== password) {
      setConfirmPasswordError("Girdiğiniz şifreler eşleşmiyor.");
    } else {
      setConfirmPasswordError("");
    }
  };

  // Handle submit
  const handleSubmit = () => {
    // Tüm alanları touched yap
    setTouched({ password: true, confirmPassword: true });

    // Validasyon kontrolü
    if (confirmPassword !== password) {
      setConfirmPasswordError("Girdiğiniz şifreler eşleşmiyor.");
      return;
    }

    if (isFormValid()) {
      console.log("Yeni şifre oluşturuldu");
      // API call here
    }
  };

  // Dynamic styles
  const dynamicStyles = {
    logoWidth: isSmallDevice ? moderateScale(60) : moderateScale(70),
    logoHeight: isSmallDevice ? moderateScale(80) : moderateScale(90),
  };

  return (
    <View style={styles.container}>
      {/* StatusBar */}
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent={Platform.OS === "android"}
      />

      <LinearGradient
        colors={palette.gradients.onboarding || [palette.white, "#FCEDF0"]}
        locations={[0.38, 0.89]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradientContainer}
      >
        <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
              activeOpacity={Platform.OS === "ios" ? 0.8 : 0.7}
            >
              <ArrowLeft width={moderateScale(24)} height={moderateScale(24)} />
            </TouchableOpacity>

            <View style={styles.logoContainer}>
              <Logo
                width={dynamicStyles.logoWidth}
                height={dynamicStyles.logoHeight}
              />
            </View>
          </View>

          {/* Content */}
          <ScrollView
            style={styles.scrollContainer}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.content}>
              {/* Title */}
              <View style={styles.textContainer}>
                <Text style={styles.title}>Yeni Şifre Oluştur</Text>
                <Text style={styles.subtitle}>
                  Yeni şifrenizi belirleyebilirsiniz.
                </Text>
              </View>

              {/* Form */}
              <View style={styles.formContainer}>
                <CustomInput
                  variant="filled"
                  label="Şifreniz*"
                  placeholder="Yeni Şifrenizi Girin"
                  value={password}
                  onChangeText={handlePasswordChange}
                  secureTextEntry={true}
                  style={styles.inputSpacing}
                />

                <CustomInput
                  variant="filled"
                  label="Şifrenizin Tekrarı*"
                  placeholder="Lütfen Şifrenizi Tekrar Girin"
                  value={confirmPassword}
                  onChangeText={handleConfirmPasswordChange}
                  onBlur={handleConfirmPasswordBlur}
                  secureTextEntry={true}
                  helperText={
                    touched.confirmPassword && confirmPasswordError
                      ? confirmPasswordError
                      : ""
                  }
                />

                <View style={styles.buttonWrapper}>
                  <CustomButton
                    title={getButtonTitle()}
                    variant={getButtonVariant()}
                    onPress={handleSubmit}
                    disabled={!isFormValid()}
                    style={styles.submitButton}
                    textStyle={styles.submitButtonText}
                  />
                </View>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  // ==================== Container Styles ====================
  container: {
    flex: 1,
    backgroundColor: palette.white,
  },
  gradientContainer: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: verticalScale(40),
  },

  // ==================== Header Styles ====================
  header: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(8),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  backButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: moderateScale(20),
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    position: "absolute",
    left: scale(16),
    zIndex: 1,
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
  },

  // ==================== Content Styles ====================
  content: {
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(40),
  },
  textContainer: {
    marginBottom: verticalScale(32),
  },
  title: {
    ...TextStyles.h5Medium,
    marginBottom: verticalScale(8),
    color: palette.gray500,
  },
  subtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
  },

  // ==================== Form Styles ====================
  formContainer: {},
  inputSpacing: {
    marginBottom: verticalScale(16),
  },

  // ==================== Button Styles ====================
  buttonWrapper: {
    marginTop: verticalScale(68),
  },
  submitButton: {
    width: "100%",
  },
  submitButtonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
    textAlign: "center",
  },
});

export default CreateNewPasswordScreen;
