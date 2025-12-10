// screens/SignInScreen.js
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
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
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

// Context
import { useAuth } from "../context/AuthContext";

// Assets
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Logo from "../../assets/img/logo.svg";

// Error types
const ERROR_TYPES = {
  USER_NOT_FOUND: "USER_NOT_FOUND",
  WRONG_PASSWORD: "WRONG_PASSWORD",
};

const SignInScreen = () => {
  const navigation = useNavigation();
  const { login } = useAuth();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Validation states
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{3,}$/;

  // Field validation
  const validateField = (field, value) => {
    switch (field) {
      case "email":
        if (!value.trim()) return "Lütfen geçerli bir email adresi girin.";
        if (!emailRegex.test(value))
          return "Lütfen geçerli bir email adresi girin.";
        return undefined;
      case "password":
        if (!value.trim()) return "Şifre boş bırakılamaz.";
        return undefined;
      default:
        return undefined;
    }
  };

  // Handle input change
  const handleChange = (field, value) => {
    if (field === "email") setEmail(value);
    if (field === "password") setPassword(value);

    // Clear error when typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  // Form validation
  const isFormValid = () => {
    const emailError = validateField("email", email);
    const passwordError = validateField("password", password);
    return !emailError && !passwordError;
  };

  // Handle submit
  const handleSubmit = async () => {
    setTouched({ email: true, password: true });

    const emailError = validateField("email", email);
    const passwordError = validateField("password", password);

    if (emailError || passwordError) {
      setErrors({ email: emailError, password: passwordError });
      return;
    }

    const result = await login(email, password);

    if (result.success) {
      console.log("Giriş başarılı:", result.user);
      // Navigation handled by AuthContext
    } else {
      // Handle specific error types
      if (result.errorType === ERROR_TYPES.USER_NOT_FOUND) {
        setErrors({
          email: "Bu e-posta adresiyle kayıtlı bir hesap bulunamadı.",
          password: undefined,
        });
      } else if (result.errorType === ERROR_TYPES.WRONG_PASSWORD) {
        setErrors({
          email: undefined,
          password: "Girdiğiniz şifre hatalı.",
        });
      } else {
        setErrors({
          email: undefined,
          password: result.error || "Giriş sırasında bir hata oluştu.",
        });
      }
    }
  };

  // Dynamic styles
  const dynamicStyles = {
    logoWidth: isSmallDevice ? moderateScale(40) : moderateScale(60),
    logoHeight: isSmallDevice ? moderateScale(70) : moderateScale(90),
  };

  // Variant belirleme
  const getInputVariant = (field) => {
    if (errors[field]) return "error";
    const valueMap = { email, password };
    if (valueMap[field] && valueMap[field].length > 0) return "filled";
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
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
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
                <Text style={styles.title}>Giriş Yap</Text>
                <Text style={styles.subtitle}>
                  Hesabınıza giriş yapın ve kaldığınız yerden devam edin!
                </Text>
              </View>

              {/* Form */}
              <View style={styles.formContainer}>
                {/* E-Mail */}
                <CustomInput
                  variant={getInputVariant("email")}
                  label="E-Mail"
                  placeholder="E-Mail Adresinizi Girin"
                  value={email}
                  onChangeText={(t) => handleChange("email", t)}
                  keyboardType="email-address"
                  helperText={errors.email || ""}
                  style={styles.inputSpacing}
                />

                {/* Şifre */}
                <View>
                  <CustomInput
                    variant={getInputVariant("password")}
                    label="Şifre"
                    placeholder="Şifrenizi Girin"
                    value={password}
                    onChangeText={(t) => handleChange("password", t)}
                    secureTextEntry={true}
                    helperText={errors.password || ""}
                  />

                  {/* Şifremi Unuttum - Error mesajı ile aynı satırda */}
                  <View style={styles.passwordFooter}>
                    {errors.password ? (
                      <View style={{ flex: 1 }} />
                    ) : (
                      <View style={{ flex: 1 }} />
                    )}
                    <TouchableOpacity
                      onPress={() => navigation.navigate("ForgotPassword")}
                      style={styles.forgotPasswordButton}
                    >
                      <Text style={styles.forgotPasswordText}>
                        Şifremi Unuttum
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* Button & Footer */}
              <View style={styles.bottomButtonContainer}>
                <CustomButton
                  title="Giriş Yap"
                  variant={isFormValid() ? "active" : "disabled"}
                  onPress={handleSubmit}
                  disabled={!isFormValid()}
                  style={styles.submitButton}
                  textStyle={styles.submitButtonText}
                />

                <View style={styles.subContent}>
                  <Text style={styles.subContentText}>Hesabın Yok Mu?</Text>

                  <TouchableOpacity
                    onPress={() => navigation.navigate("SignUp")}
                  >
                    <MaskedView
                      maskElement={
                        <Text style={styles.signUpLinkMask}>Kayıt Ol</Text>
                      }
                    >
                      <LinearGradient
                        colors={palette.gradients.gradient1}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <Text style={[styles.signUpLinkMask, { opacity: 0 }]}>
                          Kayıt Ol
                        </Text>
                      </LinearGradient>
                    </MaskedView>
                  </TouchableOpacity>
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
    paddingBottom: verticalScale(20),
  },

  // ==================== Header Styles ====================
  header: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(4),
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
    marginTop: verticalScale(-30),
  },

  // ==================== Content Styles ====================
  content: {
    paddingHorizontal: scale(16),
  },
  textContainer: {
    alignItems: "center",
    marginBottom: verticalScale(24),
    marginTop: verticalScale(12),
  },
  title: {
    ...TextStyles.h4SemiBold,
    textAlign: "center",
    marginBottom: verticalScale(8),
    color: palette.gray900,
  },
  subtitle: {
    ...TextStyles.bodyLargeRegular,
    textAlign: "center",
    color: palette.gray400,
    lineHeight: moderateScale(22),
    paddingHorizontal: scale(20),
  },

  // ==================== Form Styles ====================
  formContainer: {},
  inputSpacing: {
    marginBottom: verticalScale(16),
  },
  passwordFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: verticalScale(4),
  },
  forgotPasswordButton: {
    paddingVertical: verticalScale(4),
  },
  forgotPasswordText: {
    ...TextStyles.labelSmallRegular,
    color: palette.gray400,
    textDecorationLine: "underline",
    fontSize: moderateScale(12),
  },

  // ==================== Button Styles ====================
  bottomButtonContainer: {
    marginTop: verticalScale(40),
  },
  submitButton: {
    width: "100%",
  },
  submitButtonText: {
    ...TextStyles.h5Medium,
    color: palette.white,
    textAlign: "center",
  },
  subContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: verticalScale(16),
    marginBottom: verticalScale(40),
  },
  subContentText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray500,
    fontSize: moderateScale(14),
  },
  signUpLinkMask: {
    ...TextStyles.bodyLargeSemibold,
    fontSize: moderateScale(14),
    textDecorationLine: "underline",
    marginLeft: scale(6),
  },
});

export default SignInScreen;
