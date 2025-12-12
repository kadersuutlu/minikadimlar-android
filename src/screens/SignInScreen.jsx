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
import MaskedView from "@react-native-masked-view/masked-view";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import {
  ButtonVariants,
  ButtonBaseStyles,
  ButtonDimensions,
} from "../constants/CustomButtonStyles";

// Utils
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
  SCREEN,
} from "../utils/responsive";

// Components
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";

// Context
import { useAuth } from "../context/AuthContext";

// Assets
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Logo from "../../assets/img/logo.svg";

const SignInScreen = () => {
  const navigation = useNavigation();
  const { login } = useAuth();
  const { width, height } = useWindowDimensions();

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState({});
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Handlers
  const handleBackPress = () => navigation.goBack();

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = (text) => {
    setEmail(text);
    if (!text.trim()) {
      setEmailError("E-mail boş bırakılamaz.");
    } else if (!isValidEmail(text)) {
      setEmailError("Geçersiz e-mail formatı.");
    } else {
      setEmailError("");
    }
  };

  const handlePasswordChange = (text) => {
    setPassword(text);
    if (!text.trim()) {
      setPasswordError("Şifre boş bırakılamaz.");
    } else {
      setPasswordError("");
    }
  };

  const handleSubmit = async () => {
    let hasError = false;

    if (!email.trim() || !isValidEmail(email)) {
      setTouched((prev) => ({ ...prev, email: true }));
      setEmailError(
        email.trim() ? "Geçersiz e-mail formatı." : "E-mail boş bırakılamaz."
      );
      hasError = true;
    }

    if (!password.trim()) {
      setTouched((prev) => ({ ...prev, password: true }));
      setPasswordError("Şifrenizi eksik ya da hatalı girdiniz.");
      hasError = true;
    }

    if (hasError) return;

    try {
      const result = await login(email, password);

      if (result.success) {
        navigation.navigate("AddYourFirstBaby");
      } else {
        if (result.error === "WRONG_PASSWORD") {
          setPasswordError("Şifrenizi eksik ya da hatalı girdiniz.");
          setTouched((prev) => ({ ...prev, password: true }));
        }
        if (result.error === "USER_NOT_FOUND") {
          setEmailError("Bu e-mail adresi kayıtlı değil.");
          setTouched((prev) => ({ ...prev, email: true }));
        }
      }
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  const isFormValid = () =>
    email.trim().length > 0 &&
    password.trim().length > 0 &&
    !emailError &&
    !passwordError;

  const getEmailBorderColor = () =>
    touched.email && emailError ? palette.error : palette.gray200;

  const getPasswordBorderColor = () =>
    touched.password && passwordError ? palette.error : palette.gray200;

  // Dynamic logo size
  const logoSize = {
    width: isSmallDevice ? moderateScale(40) : moderateScale(60),
    height: isSmallDevice ? moderateScale(70) : moderateScale(90),
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.topSafeArea} edges={["top"]} />
      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
      <StatusBar
        backgroundColor={
          Platform.OS === "android" ? palette.white : "transparent"
        }
        barStyle="dark-content"
      />

      <LinearGradient
        colors={palette.gradients.onboarding || [palette.white, "#FCEDF0"]}
        locations={[0.38, 0.89]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradientContainer}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleBackPress}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <ArrowLeft width={scale(24)} height={scale(24)} />
          </TouchableOpacity>
          <View style={styles.logoContainer}>
            <Logo width={logoSize.width} height={logoSize.height} />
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
                Lütfen Üyelik Bilgilerinizi Girin
              </Text>
            </View>

            {/* Form */}
            <View style={styles.formContainer}>
              {/* Email Input */}

              <CustomInput
                variant="filled"
                label="E-Mail*"
                placeholder="E-Mail Adresinizi Girin"
                value={email}
                onChangeText={handleEmailChange}
                onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                keyboardType="email-address"
                inputContainerStyle={{ borderColor: getEmailBorderColor() }}
                required
              />
              {touched.email && emailError && (
                <Text style={styles.errorText}>{emailError}</Text>
              )}
            </View>

            {/* Password Input */}
            <View>
              <CustomInput
                variant="filled"
                label="Şifre*"
                placeholder="Şifrenizi Girin"
                required
                value={password}
                onChangeText={handlePasswordChange}
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, password: true }))
                }
                secureTextEntry
                showPasswordToggle
                inputContainerStyle={{
                  borderColor: getPasswordBorderColor(),
                }}
              />

              <View style={styles.passwordFooter}>
                {touched.password && passwordError ? (
                  <Text
                    style={[styles.errorText, { flex: 1 }]}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {passwordError}
                  </Text>
                ) : (
                  <View style={{ flex: 1 }} />
                )}

                <TouchableOpacity
                  onPress={() => navigation.navigate("ForgotPassword")}
                  style={styles.forgotPasswordButton}
                >
                  <Text style={styles.forgotPasswordText}>Şifremi Unuttum</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Fixed Bottom Button */}
        <View style={styles.buttonWrapper}>
          <CustomButton
            title="Devam Et"
            variant={isFormValid() ? "active" : "disabled"}
            onPress={handleSubmit}
            disabled={!isFormValid()}
            style={styles.button}
            textStyle={styles.buttonText}
          />

          <View style={styles.subContent}>
            <Text style={styles.noAccountText}>Hesabınız Yok Mu?</Text>

            <TouchableOpacity onPress={() => navigation.navigate("SignUp")}>
              <MaskedView
                maskElement={
                  <Text style={styles.signUpLinkText}>Kayıt Ol</Text>
                }
              >
                <LinearGradient
                  colors={palette.gradients.gradient1}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={[styles.signUpLinkText, { opacity: 0 }]}>
                    Kayıt Ol
                  </Text>
                </LinearGradient>
              </MaskedView>
            </TouchableOpacity>
          </View>
        </View>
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
  },

  // ==================== Header Styles ====================
  header: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(32),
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
    marginTop: verticalScale(-60),
  },

  // ==================== Content Styles ====================
  content: {
    paddingHorizontal: scale(16),
  },
  textContainer: {
    alignItems: "center",
    marginBottom: verticalScale(24),
  },
  title: {
    ...TextStyles.h4SemiBold,
    textAlign: "center",
    marginBottom: verticalScale(8),
    color: palette.gray900,
  },

  // ==================== Form Styles ====================

  subtitle: {
    ...TextStyles.bodyLargeRegular,
    textAlign: "center",
    color: palette.gray400,
  },

  // ==================== Form Styles ====================

  inputWrapper: {},
  inputLabel: {
    ...TextStyles.labelMedium,
  },
  errorText: {
    ...TextStyles.labelSmallRegular,
    color: palette.error || "#D03E3E",
    marginTop: verticalScale(4),
  },
  passwordFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  forgotPasswordButton: {
    marginLeft: scale(8),
  },
  forgotPasswordText: {
    ...TextStyles.labelSmallRegular,
    color: palette.gray400,
    textDecorationLine: "underline",
  },

  // ==================== Button Styles ====================
  buttonWrapper: {
    position: "absolute",
    left: scale(12),
    right: scale(12),
    bottom:
      Platform.OS === "ios"
        ? (SCREEN.safeArea?.bottom || 0) + verticalScale(20)
        : verticalScale(50),
  },
  button: {
    ...ButtonBaseStyles,
  },
  buttonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
    textAlign: "center",
  },
  subContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: verticalScale(32),
  },
  noAccountText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray500,
  },
  signUpLinkText: {
    ...TextStyles.bodyLargeSemiBold,
    textDecorationLine: "underline",
    marginLeft: scale(6),
  },
});

export default SignInScreen;
