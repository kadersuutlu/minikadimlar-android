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
    // Confirm password check
    if (confirmPassword.trim() !== "" && text !== confirmPassword) {
      setConfirmPasswordError("Girdiğiniz şifreler eşleşmiyor.");
    } else if (text === confirmPassword && confirmPassword.trim() !== "") {
      setConfirmPasswordError("");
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

  // Handle submit
  const handleSubmit = () => {
    if (isFormValid()) {
      console.log("Yeni şifre oluşturuldu");
      // API call here
    }
  };

  // Dynamic styles
  const dynamicStyles = {
    logoWidth: isSmallDevice ? moderateScale(40) : moderateScale(60),
    logoHeight: isSmallDevice ? moderateScale(70) : moderateScale(90),
  };

  // Variant belirleme
  const getPasswordVariant = () => {
    if (password.length > 0) return "filled";
    return "empty";
  };

  const getConfirmPasswordVariant = () => {
    if (touched.confirmPassword && confirmPasswordError) return "error";
    if (confirmPassword.length > 0) return "filled";
    return "empty";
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
                  variant={getPasswordVariant()}
                  label="Şifreniz"
                  placeholder="Yeni Şifrenizi Girin"
                  value={password}
                  onChangeText={handlePasswordChange}
                  secureTextEntry={true}
                  style={styles.inputSpacing}
                />

                <CustomInput
                  variant={getConfirmPasswordVariant()}
                  label="Şifrenizin Tekrarı"
                  placeholder="Lütfen Şifrenizi Tekrar Girin"
                  value={confirmPassword}
                  onChangeText={handleConfirmPasswordChange}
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
    paddingHorizontal: scale(24),
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(16),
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
    top: verticalScale(24),
    zIndex: 1,
  },
  logoContainer: {
    alignItems: "flex-start",
    justifyContent: "center",
    paddingLeft: scale(16),
    marginTop: verticalScale(-30),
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
    color: palette.gray900,
  },
  subtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    paddingRight: scale(20),
    lineHeight: moderateScale(20),
  },

  // ==================== Form Styles ====================
  formContainer: {},
  inputSpacing: {
    marginBottom: verticalScale(32),
  },

  // ==================== Button Styles ====================
  buttonWrapper: {
    marginTop: verticalScale(68),
  },
  submitButton: {
    width: "100%",
  },
  submitButtonText: {
    ...TextStyles.h5Medium,
    color: palette.white,
    textAlign: "center",
  },
});

export default CreateNewPasswordScreen;
