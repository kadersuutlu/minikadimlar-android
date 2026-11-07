// screens/SignInScreen.js
import React, { useState, useEffect, useRef } from "react";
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
  Modal,
} from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import AsyncStorage from "@react-native-async-storage/async-storage";
import MaskedView from "@react-native-masked-view/masked-view";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles, FontFamily } from "../constants/Typography";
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

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_SECONDS = 60; // 60 saniye geçici kilit
const getLockoutKey = (emailStr) =>
  `login_lockout_${(emailStr || "").toLowerCase().trim()}`;

const SignInScreen = () => {
  const navigation = useNavigation();
  const { login, checkHasBabies, resendVerificationCode } = useAuth();
  const { width, height } = useWindowDimensions();
  const [isLoading, setIsLoading] = useState(false);

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState({});
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [showLockoutModal, setShowLockoutModal] = useState(false);
  const timerRef = useRef(null);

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

  // Kilit durumunu kontrol et
  const checkLockout = async (targetEmail) => {
    if (!targetEmail || !isValidEmail(targetEmail)) {
      setLockoutSeconds(0);
      return 0;
    }
    try {
      const dataStr = await AsyncStorage.getItem(getLockoutKey(targetEmail));
      if (dataStr) {
        const data = JSON.parse(dataStr);
        if (data.lockedUntil && data.lockedUntil > Date.now()) {
          const remaining = Math.ceil((data.lockedUntil - Date.now()) / 1000);
          setLockoutSeconds(remaining);
          setPasswordError(
            `Çok fazla hatalı giriş yapıldı. Lütfen ${remaining} sn bekleyin.`
          );
          return remaining;
        } else if (data.lockedUntil && data.lockedUntil <= Date.now()) {
          await AsyncStorage.removeItem(getLockoutKey(targetEmail));
          setLockoutSeconds(0);
          setPasswordError("");
        }
      }
    } catch (e) {
      console.log("Kilit kontrol hatası:", e);
    }
    return 0;
  };

  // Kilit geri sayım sayacı
  useEffect(() => {
    if (lockoutSeconds > 0) {
      timerRef.current = setInterval(() => {
        setLockoutSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setPasswordError("");
            return 0;
          }
          const next = prev - 1;
          setPasswordError(
            `Çok fazla hatalı giriş yapıldı. Lütfen ${next} sn bekleyin.`
          );
          return next;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [lockoutSeconds > 0]);

  const handleEmailChange = (text) => {
    setEmail(text);
    checkLockout(text);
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
    if (lockoutSeconds > 0) return;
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
    if (lockoutSeconds > 0) return;
    if (!password.trim()) {
      setPasswordError("Lütfen şifrenizi girin.");
    } else {
      setPasswordError("");
    }
  };

  const handleSubmit = async () => {
    if (isLoading) return;

    // Kilit kontrolü
    const remainingTime = await checkLockout(email);
    if (remainingTime > 0 || lockoutSeconds > 0) {
      setShowLockoutModal(true);
      return;
    }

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
        // Başarılı girişte kilit sayacını sıfırla
        await AsyncStorage.removeItem(getLockoutKey(email));
        setLockoutSeconds(0);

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
          errorStr.includes("doğrulanmamış") ||
          errorStr.includes("not verified") ||
          errorStr.includes("doğrulayın") ||
          errorStr.includes("verify")
        ) {
          await resendVerificationCode(email.trim());
          navigation.navigate("EmailVerification", {
            email: email.trim(),
            password,
            fromSignIn: true,
          });
          return;
        }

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
          // Şifre hatalı — deneme sayısını artır
          const key = getLockoutKey(email);
          let failedAttempts = 0;
          try {
            const dataStr = await AsyncStorage.getItem(key);
            if (dataStr) {
              const data = JSON.parse(dataStr);
              failedAttempts = data.failedAttempts || 0;
            }
          } catch (e) {}

          const newAttempts = failedAttempts + 1;
          setTouched((prev) => ({ ...prev, password: true }));

          if (newAttempts >= MAX_FAILED_ATTEMPTS) {
            const lockedUntil = Date.now() + LOCKOUT_DURATION_SECONDS * 1000;
            await AsyncStorage.setItem(
              key,
              JSON.stringify({ failedAttempts: newAttempts, lockedUntil })
            );
            setLockoutSeconds(LOCKOUT_DURATION_SECONDS);
            setPasswordError(
              `Çok fazla hatalı giriş yapıldı. Lütfen ${LOCKOUT_DURATION_SECONDS} sn bekleyin.`
            );
            setShowLockoutModal(true);
          } else {
            await AsyncStorage.setItem(
              key,
              JSON.stringify({ failedAttempts: newAttempts, lockedUntil: null })
            );
            const remaining = MAX_FAILED_ATTEMPTS - newAttempts;
            setPasswordError(
              `Şifrenizi eksik ya da hatalı girdiniz. (Kalan deneme hakkı: ${remaining})`
            );
          }
        } else {
          Alert.alert(
            "Giriş Başarısız",
            result.error || "Bir hata oluştu. Lütfen tekrar deneyin.",
            [{ text: "Tamam" }]
          );
        }
      }
    } catch (error) {
      console.error("❌ Login error:", error);
      Alert.alert(
        "Bağlantı Hatası",
        "Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin.",
        [{ text: "Tamam" }]
      );
    } finally {
      setIsLoading(false);
    }
  };
  const isFormValid = () =>
    email.trim().length > 0 &&
    password.trim().length > 0 &&
    !emailError &&
    !passwordError &&
    lockoutSeconds === 0;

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
                    editable={lockoutSeconds === 0}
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
                  title={
                    lockoutSeconds > 0
                      ? `Lütfen Bekleyin (${lockoutSeconds}s)`
                      : "Devam Et"
                  }
                  variant={
                    isFormValid() && !isLoading && lockoutSeconds === 0
                      ? "active"
                      : "disabled"
                  }
                  onPress={handleSubmit}
                  disabled={!isFormValid() || isLoading || lockoutSeconds > 0}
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

      {/* Hesap Geçici Olarak Kilitlendi Modalı */}
      <Modal
        visible={showLockoutModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLockoutModal(false)}
        statusBarTranslucent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Kırmızı Daire Üzerinde Beyaz Ünlem İkonu */}
            <View style={styles.warningIconContainer}>
              <Svg width={scale(56)} height={scale(56)} viewBox="0 0 56 56" fill="none">
                <Circle cx="28" cy="28" r="28" fill="#FF4D4F" />
                {/* Ünlemin dikey çubuğu */}
                <Path
                  d="M28 16V30"
                  stroke="#FFFFFF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                {/* Ünlemin alt noktası */}
                <Circle cx="28" cy="38" r="2.2" fill="#FFFFFF" />
              </Svg>
            </View>

            {/* Başlık */}
            <Text
              testID="signin_lockout_modal_title"
              accessibilityLabel="signin_lockout_modal_title"
              style={styles.modalTitle}
            >
              Hesap Geçici Olarak Kilitlendi
            </Text>

            {/* Açıklama Metni */}
            <Text
              testID="signin_lockout_modal_message"
              accessibilityLabel="signin_lockout_modal_message"
              style={styles.modalSubtitle}
            >
              Art arda 5 kez hatalı şifre girdiniz. Güvenliğiniz için hesabınız 1 dakika süreyle kilitlenmiştir. Lütfen süre bitiminde tekrar deneyin veya ‘Şifremi Unuttum’ adımını kullanarak şifrenizi sıfırlayın.
            </Text>

            {/* Tamam Butonu */}
            <TouchableOpacity
              testID="signin_lockout_modal_confirm_button"
              accessibilityLabel="signin_lockout_modal_confirm_button"
              style={styles.modalButton}
              onPress={() => setShowLockoutModal(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.modalButtonText}>Tamam</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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

  // ==================== Lockout Modal Styles ====================
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: HorizontalSpacing.xl,
  },
  modalContent: {
    width: "100%",
    backgroundColor: palette.white,
    borderRadius: scale(28),
    paddingTop: scale(28),
    paddingBottom: scale(24),
    paddingHorizontal: scale(24),
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  warningIconContainer: {
    marginBottom: scale(18),
  },
  modalTitle: {
    fontSize: scale(18),
    fontFamily: FontFamily?.semiBold || "Montserrat-SemiBold",
    fontWeight: "600",
    color: "#2D3142",
    textAlign: "center",
    marginBottom: scale(12),
  },
  modalSubtitle: {
    fontSize: scale(13.5),
    fontFamily: FontFamily?.regular || "Montserrat-Regular",
    color: "#7E8597",
    textAlign: "center",
    lineHeight: scale(20),
    marginBottom: scale(26),
    paddingHorizontal: scale(4),
  },
  modalButton: {
    width: "100%",
    height: scale(48),
    backgroundColor: "#5488FE",
    borderRadius: scale(14),
    justifyContent: "center",
    alignItems: "center",
  },
  modalButtonText: {
    fontSize: scale(15),
    fontFamily: FontFamily?.medium || "Montserrat-Medium",
    fontWeight: "500",
    color: palette.white,
  },
});

export default SignInScreen;
