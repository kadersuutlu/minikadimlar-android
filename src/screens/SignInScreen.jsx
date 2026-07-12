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
  Alert,
  useWindowDimensions,
  KeyboardAvoidingView,
  Dimensions,
} from "react-native";
import MaskedView from "@react-native-masked-view/masked-view";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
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

// Tam ekran yüksekliği
const { height: SCREEN_HEIGHT } = Dimensions.get("screen");

const SignInScreen = () => {
  const navigation = useNavigation();
  const { login, checkHasBabies } = useAuth();
  const { width, height } = useWindowDimensions();
  const [isLoading, setIsLoading] = useState(false);

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState({});
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // StatusBar yüksekliği
  const statusBarHeight = StatusBar.currentHeight || verticalScale(44);

  // Bottom padding
  const bottomPadding =
    Platform.OS === "android" ? verticalScale(48) : VerticalSpacing.xl;

  // Handlers
  const handleBackPress = () => navigation.goBack();

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = (text) => {
    setEmail(text);
    if (touched.email) {
      if (!text.trim()) {
        setEmailError("Lütfen e-mail adresinizi girin.");
      } else if (!isValidEmail(text)) {
        setEmailError("Geçersiz e-mail adresi.");
      } else {
        setEmailError("");
      }
    }
  };

  const handlePasswordChange = (text) => {
    setPassword(text);
    if (touched.password) {
      if (!text.trim()) {
        setPasswordError("Lütfen şifrenizi girin.");
      } else {
        setPasswordError("");
      }
    }
  };

  const handleEmailBlur = () => {
    setTouched((prev) => ({ ...prev, email: true }));
    if (!email.trim()) {
      setEmailError("Lütfen e-mail adresinizi girin.");
    } else if (!isValidEmail(email)) {
      setEmailError("Geçersiz e-mail adresi.");
    } else {
      setEmailError("");
    }
  };

  const handlePasswordBlur = () => {
    setTouched((prev) => ({ ...prev, password: true }));
    if (!password.trim()) {
      setPasswordError("Lütfen şifrenizi girin.");
    } else {
      setPasswordError("");
    }
  };

  const handleSubmit = async () => {
    if (isLoading) return;

    let hasError = false;
    setTouched({ email: true, password: true });

    if (!email.trim()) {
      setEmailError("Lütfen e-mail adresinizi girin.");
      hasError = true;
    } else if (!isValidEmail(email)) {
      setEmailError("Geçersiz e-mail adresi.");
      hasError = true;
    }

    if (!password.trim()) {
      setPasswordError("Lütfen şifrenizi girin.");
      hasError = true;
    }

    if (hasError) return;

    setIsLoading(true);
    try {
      const result = await login(email, password);

      if (result.success) {
        console.log("✅ Giriş başarılı");
        const hasBabies = await checkHasBabies();
        if (hasBabies) {
          navigation.reset({
            index: 0,
            routes: [{ name: "Main", params: { screen: "Home" } }],
          });
        } else {
          navigation.navigate("AddYourFirstBaby");
        }
      } else {
        const errorStr = (result.error || "").toLowerCase();
        console.log("🔴 Login error:", result.error);
        
        if (
          errorStr.includes("email_not_registered") ||
          errorStr.includes("not registered") ||
          errorStr.includes("user_not_found") ||
          errorStr.includes("user not found") ||
          errorStr.includes("kayıtlı değil")
        ) {
          // E-mail kayıtlı değil — inline hata göster
          setEmailError("Bu e-mail adresi kayıtlı değil.");
          setTouched((prev) => ({ ...prev, email: true }));
        } else if (
          errorStr.includes("wrong_password") ||
          errorStr.includes("wrong password") ||
          errorStr.includes("invalid password") ||
          errorStr.includes("bad credentials") ||
          errorStr.includes("invalid credentials") ||
          errorStr.includes("password") ||
          errorStr.includes("şifre")
        ) {
          // Şifre hatalı — inline hata göster
          setPasswordError("Şifrenizi eksik ya da hatalı girdiniz.");
          setTouched((prev) => ({ ...prev, password: true }));
        } else {
          Alert.alert(
            "Giriş Başarısız",
            result.error || "Bir hata oluştu. Lütfen tekrar deneyin.",
            [{ text: "Tamam" }],
          );
        }
      }
    } catch (error) {
      console.error("❌ Login error:", error);
      Alert.alert(
        "Bağlantı Hatası",
        "Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin.",
        [{ text: "Tamam" }],
      );
    } finally {
      setIsLoading(false);
    }
  };
  const isFormValid = () =>
    email.trim().length > 0 &&
    password.trim().length > 0 &&
    !emailError &&
    !passwordError;

  // Dynamic logo size
  const logoSize = {
    width: isSmallDevice ? moderateScale(60) : moderateScale(70),
    height: isSmallDevice ? moderateScale(80) : moderateScale(90),
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent={true}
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
              testID="signin_back_button"
              accessibilityLabel="signin_back_button"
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
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: bottomPadding },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.content}>
              {/* Title */}
              <View style={styles.textContainer}>
                <Text
                  testID="signin_title"
                  accessibilityLabel="signin_title"
                  style={styles.title}
                >
                  Giriş Yap
                </Text>
                <Text
                  testID="signin_subtitle"
                  accessibilityLabel="signin_subtitle"
                  style={styles.subtitle}
                >
                  Lütfen Üyelik Bilgilerinizi Girin
                </Text>
              </View>

              {/* Form */}
              <View style={styles.formContainer}>
                {/* Email Input */}
                <CustomInput
                  testID="signin_email_input"
                  accessibilityLabel="signin_email_input"
                  variant="filled"
                  label="E-Mail*"
                  placeholder="E-Mail Adresinizi Girin"
                  value={email}
                  onChangeText={handleEmailChange}
                  onBlur={handleEmailBlur}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  helperText={touched.email && emailError ? emailError : ""}
                  required
                />

                {/* Password Input */}
                <View>
                  <CustomInput
                    testID="signin_password_input"
                    accessibilityLabel="signin_password_input"
                    variant="filled"
                    label="Şifre*"
                    placeholder="Şifrenizi Girin"
                    required
                    value={password}
                    onChangeText={handlePasswordChange}
                    onBlur={handlePasswordBlur}
                    secureTextEntry
                    showPasswordToggle
                    helperText={
                      touched.password && passwordError ? passwordError : ""
                    }
                  />

                  <View style={styles.passwordFooter}>
                    <View style={{ flex: 1 }} />
                    <TouchableOpacity
                      onPress={() => navigation.navigate("ForgotPassword")}
                      style={styles.forgotPasswordButton}
                    >
                      <Text
                        testID="signin_forgot_password_text"
                        accessibilityLabel="signin_forgot_password_text"
                        style={styles.forgotPasswordText}
                      >
                        Şifremi Unuttum
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* Button & Footer - ScrollView içinde, sabit değil */}
              <View style={styles.buttonWrapper}>
                <CustomButton
                  testID="signin_continue_button"
                  accessibilityLabel="signin_continue_button"
                  title="Devam Et"
                  variant={isFormValid() && !isLoading ? "active" : "disabled"}
                  onPress={handleSubmit}
                  disabled={!isFormValid() || isLoading}
                  loading={isLoading}
                  style={styles.button}
                  textStyle={styles.buttonText}
                />

                <View style={styles.subContent}>
                  <Text style={styles.noAccountText}>Hesabınız Yok Mu?</Text>

                  <TouchableOpacity
                    testID="signin_go_to_signup_button"
                    accessibilityLabel="signin_go_to_signup_button"
                    onPress={() => navigation.navigate("SignUp")}
                  >
                    <MaskedView
                      maskElement={
                        <Text
                          testID="signin_go_to_signup_text"
                          accessibilityLabel="signin_go_to_signup_text"
                          style={styles.signUpLinkText}
                        >
                          Kayıt Ol
                        </Text>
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
  },
  gradientContainer: {
    flex: 1,
    minHeight: SCREEN_HEIGHT,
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
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.xs,
    paddingBottom: VerticalSpacing.xs,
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
    left: HorizontalSpacing.md,
    zIndex: 1,
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
  },

  // ==================== Content Styles ====================
  content: {
    flex: 1,
    paddingHorizontal: HorizontalSpacing.md,
    justifyContent: "space-between",
  },
  textContainer: {
    alignItems: "center",
    marginBottom: VerticalSpacing.xl,
  },
  title: {
    ...TextStyles.h4SemiBold,
    textAlign: "center",
    marginBottom: VerticalSpacing.xs,
    color: palette.gray900,
  },
  subtitle: {
    ...TextStyles.bodyLargeRegular,
    textAlign: "center",
    color: palette.gray400,
  },

  // ==================== Form Styles ====================
  formContainer: {
    gap: VerticalGap.md,
  },
  passwordFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: VerticalSpacing["2xs"],
  },
  forgotPasswordButton: {},
  forgotPasswordText: {
    ...TextStyles.labelSmallRegular,
    color: palette.gray400,
    textDecorationLine: "underline",
  },

  // ==================== Button Styles ====================
  buttonWrapper: {
    marginTop: "auto",
    paddingTop: VerticalSpacing["2xl"],
  },
  button: {
    width: "100%",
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
    marginTop: VerticalSpacing.md,
  },
  noAccountText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray500,
  },
  signUpLinkText: {
    ...TextStyles.bodyLargeSemiBold,
    textDecorationLine: "underline",
    marginLeft: HorizontalSpacing.xs,
  },
});

export default SignInScreen;
