import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Platform,
  StatusBar,
  TextInput,
  TouchableWithoutFeedback,
  Keyboard,
  KeyboardAvoidingView,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles, FontFamily } from "../constants/Typography";
import {
  HorizontalSpacing,
  VerticalSpacing,
  Gap,
} from "../constants/Spacing";

// Utils
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
} from "../utils/responsive";

// Components
import CustomButton from "../components/CustomButton";

// Context
import { useAuth } from "../context/AuthContext";

// Assets
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Logo from "../../assets/img/logo.svg";
import SuccessTick from "../../assets/icons/SuccessTick.svg";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

const EmailVerificationScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { verifyEmail, resendVerificationCode, checkHasBabies } = useAuth();

  const {
    email = "",
    name = "",
    phone = null,
    password = "",
    pendingAuthData = null,
    fromSignIn = false,
  } = route.params || {};

  const [code, setCode] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(RESEND_COOLDOWN_SECONDS);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const hiddenInputRef = useRef(null);

  useEffect(() => {
    const focusTimer = setTimeout(() => {
      hiddenInputRef.current?.focus();
    }, 350);
    return () => clearTimeout(focusTimer);
  }, []);

  useEffect(() => {
    if (countdown <= 0) return;
    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [countdown > 0]);

  const formatCountdown = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const handleCodeChange = (text) => {
    const digitsOnly = (text || "").replace(/[^0-9]/g, "").slice(0, CODE_LENGTH);
    setCode(digitsOnly);
    if (errorMsg) setErrorMsg("");
    if (infoMsg) setInfoMsg("");
  };

  const handleVerify = async () => {
    if (isLoading) return;
    const cleanCode = code.replace(/[^0-9]/g, "");

    if (cleanCode.length !== CODE_LENGTH) {
      setErrorMsg("Lütfen e-posta adresinize gönderilen 6 haneli kodu eksiksiz girin.");
      return;
    }

    Keyboard.dismiss();
    setIsLoading(true);
    setErrorMsg("");
    setInfoMsg("");

    try {
      const result = await verifyEmail(
        email,
        cleanCode,
        { name, email, phone, password },
        pendingAuthData,
      );

      setIsLoading(false);

      if (result && result.success) {
        setShowSuccessModal(true);
      } else {
        setErrorMsg(
          result?.error || "Doğrulama kodu geçersiz veya süresi dolmuş.",
        );
      }
    } catch (error) {
      setIsLoading(false);
      setErrorMsg("Sunucuya bağlanılamadı. Lütfen tekrar deneyin.");
    }
  };

  const handleResendCode = async () => {
    if (isResending || countdown > 0 || !email) return;

    setIsResending(true);
    setErrorMsg("");
    setInfoMsg("");

    try {
      const result = await resendVerificationCode(email);
      setIsResending(false);

      if (result && result.success) {
        setCode("");
        setCountdown(RESEND_COOLDOWN_SECONDS);
        setInfoMsg("Yeni doğrulama kodu e-posta adresinize gönderildi.");
        setTimeout(() => {
          hiddenInputRef.current?.focus();
        }, 200);
      } else {
        setErrorMsg(
          result?.error || "Kod tekrar gönderilemedi. Lütfen tekrar deneyin.",
        );
      }
    } catch (error) {
      setIsResending(false);
      setErrorMsg("Sunucuya bağlanılamadı. Lütfen tekrar deneyin.");
    }
  };

  const handleContinueAfterSuccess = async () => {
    setShowSuccessModal(false);
    if (fromSignIn) {
      const hasBabies = await checkHasBabies();
      if (hasBabies) {
        navigation.reset({
          index: 0,
          routes: [{ name: "Main", params: { screen: "Home" } }],
        });
        return;
      }
    }
    navigation.reset({
      index: 0,
      routes: [{ name: "AddYourFirstBaby" }],
    });
  };

  const dynamicStyles = {
    logoWidth: isSmallDevice ? moderateScale(60) : moderateScale(70),
    logoHeight: isSmallDevice ? moderateScale(80) : moderateScale(90),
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
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity
                testID="verify_email_back_button"
                accessibilityLabel="verify_email_back_button"
                onPress={() => {
                  if (navigation.canGoBack()) {
                    navigation.goBack();
                  } else {
                    navigation.navigate("SignUp");
                  }
                }}
                style={styles.backButton}
                activeOpacity={0.7}
              >
                <ArrowLeft width={scale(24)} height={scale(24)} />
              </TouchableOpacity>
              <View style={styles.logoContainer}>
                <Logo
                  width={dynamicStyles.logoWidth}
                  height={dynamicStyles.logoHeight}
                />
              </View>
            </View>

            <ScrollView
              style={styles.scrollContainer}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={styles.content}>
                  {/* Title & Subtitle */}
                  <View style={styles.textContainer}>
                    <Text
                      testID="verify_email_title"
                      accessibilityLabel="verify_email_title"
                      style={styles.title}
                    >
                      E-Posta Doğrulama
                    </Text>
                    <Text
                      testID="verify_email_subtitle"
                      accessibilityLabel="verify_email_subtitle"
                      style={styles.subtitle}
                    >
                      <Text style={styles.emailHighlight}>{email}</Text> adresine
                      gönderilen 6 haneli doğrulama kodunu girin.
                    </Text>
                  </View>

                  {/* 6-Digit OTP Input Boxes */}
                  <View style={styles.otpSection}>
                    <TouchableOpacity
                      activeOpacity={0.9}
                      onPress={() => hiddenInputRef.current?.focus()}
                      style={styles.otpBoxesRow}
                    >
                      {Array.from({ length: CODE_LENGTH }).map((_, index) => {
                        const digit = code[index] || "";
                        const isFocused =
                          code.length === index ||
                          (code.length === CODE_LENGTH && index === CODE_LENGTH - 1);
                        return (
                          <View
                            key={index}
                            style={[
                              styles.otpBox,
                              digit ? styles.otpBoxFilled : null,
                              isFocused ? styles.otpBoxActive : null,
                              errorMsg ? styles.otpBoxError : null,
                            ]}
                          >
                            <Text style={styles.otpDigitText}>{digit}</Text>
                          </View>
                        );
                      })}
                    </TouchableOpacity>

                    <TextInput
                      ref={hiddenInputRef}
                      testID="verify_email_code_input"
                      accessibilityLabel="verify_email_code_input"
                      value={code}
                      onChangeText={handleCodeChange}
                      keyboardType="number-pad"
                      textContentType="oneTimeCode"
                      autoComplete="sms-otp"
                      maxLength={CODE_LENGTH}
                      style={styles.hiddenInput}
                      caretHidden={true}
                    />

                    {errorMsg ? (
                      <Text
                        testID="verify_email_error_text"
                        accessibilityLabel="verify_email_error_text"
                        style={styles.errorText}
                      >
                        {errorMsg}
                      </Text>
                    ) : null}

                    {infoMsg ? (
                      <Text
                        testID="verify_email_info_text"
                        accessibilityLabel="verify_email_info_text"
                        style={styles.infoText}
                      >
                        {infoMsg}
                      </Text>
                    ) : null}
                  </View>

                  {/* Countdown & Resend Code */}
                  <View style={styles.resendContainer}>
                    {countdown > 0 ? (
                      <Text style={styles.countdownText}>
                        Yeni kod göndermek için kalan süre:{" "}
                        <Text style={styles.countdownHighlight}>
                          {formatCountdown(countdown)}
                        </Text>
                      </Text>
                    ) : (
                      <Text style={styles.countdownText}>
                        Doğrulama kodu ulaşmadı mı?
                      </Text>
                    )}

                    <TouchableOpacity
                      testID="verify_email_resend_button"
                      accessibilityLabel="verify_email_resend_button"
                      onPress={handleResendCode}
                      disabled={countdown > 0 || isResending}
                      style={[
                        styles.resendButton,
                        (countdown > 0 || isResending) &&
                          styles.resendButtonDisabled,
                      ]}
                      activeOpacity={0.7}
                    >
                      {isResending ? (
                        <ActivityIndicator
                          size="small"
                          color={palette.blue500 || "#54A2FE"}
                        />
                      ) : countdown > 0 ? (
                        <Text style={styles.resendDisabledText}>
                          Kodu Tekrar Gönder
                        </Text>
                      ) : (
                        <MaskedView
                          maskElement={
                            <Text style={styles.resendActiveText}>
                              Kodu Tekrar Gönder
                            </Text>
                          }
                        >
                          <LinearGradient
                            colors={
                              palette.gradients.gradient1 || [
                                "#6781F5",
                                "#54A2FE",
                              ]
                            }
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                          >
                            <Text
                              style={[styles.resendActiveText, { opacity: 0 }]}
                            >
                              Kodu Tekrar Gönder
                            </Text>
                          </LinearGradient>
                        </MaskedView>
                      )}
                    </TouchableOpacity>
                  </View>

                  {/* Submit Button */}
                  <View style={styles.buttonWrapper}>
                    <CustomButton
                      testID="verify_email_submit_button"
                      accessibilityLabel="verify_email_submit_button"
                      title={isLoading ? "Doğrulanıyor..." : "Doğrula"}
                      variant={
                        code.length === CODE_LENGTH && !isLoading
                          ? "active"
                          : "disabled"
                      }
                      onPress={handleVerify}
                      disabled={code.length !== CODE_LENGTH || isLoading}
                      style={styles.button}
                      textStyle={styles.buttonText}
                    />
                  </View>
                </View>
              </TouchableWithoutFeedback>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>

      {/* Loading Overlay (Non-Modal View to prevent iOS touch freeze) */}
      {isLoading && (
        <View style={[StyleSheet.absoluteFill, styles.loadingOverlay]}>
          <View style={styles.loadingBox}>
            <ActivityIndicator
              size="large"
              color={palette.blue500 || "#54A2FE"}
            />
            <Text style={styles.loadingText}>Kod doğrulanıyor...</Text>
            <Text style={styles.loadingSubtext}>Lütfen bekleyiniz</Text>
          </View>
        </View>
      )}

      {/* Success Overlay */}
      {showSuccessModal && (
        <View style={[StyleSheet.absoluteFill, styles.successModalOverlay]}>
          <View style={styles.successModalContent}>
            <View style={styles.successIconContainer}>
              <SuccessTick width={scale(44)} height={scale(44)} />
            </View>
            <Text
              testID="signup_success_title"
              accessibilityLabel="signup_success_title"
              style={styles.successModalTitle}
            >
              Kayıt Başarılı
            </Text>
            <Text style={styles.successModalSubtitle}>
              E-posta adresiniz doğrulandı ve hesabınız başarıyla oluşturuldu!
            </Text>
            <View style={styles.successModalButtons}>
              <TouchableOpacity
                testID="signup_success_confirm_button"
                accessibilityLabel="signup_success_confirm_button"
                style={styles.successButtonFilled}
                onPress={handleContinueAfterSuccess}
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={["#6781F5", "#54A2FE"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.successButtonGradient}
                >
                  <Text style={styles.successButtonText}>Devam Et</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FCEDF0",
  },
  gradientContainer: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    height: verticalScale(100),
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    paddingHorizontal: HorizontalSpacing.md,
  },
  backButton: {
    position: "absolute",
    left: HorizontalSpacing.md,
    top: "50%",
    transform: [{ translateY: -scale(12) }],
    zIndex: 1,
    padding: scale(4),
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.md,
    paddingBottom: verticalScale(40),
  },
  content: {
    flex: 1,
    width: "100%",
  },
  textContainer: {
    alignItems: "center",
    marginBottom: verticalScale(28),
  },
  title: {
    ...TextStyles.display2,
    textAlign: "center",
    color: palette.gray900,
    marginBottom: verticalScale(10),
  },
  subtitle: {
    ...TextStyles.body2,
    fontWeight: "400",
    color: palette.gray600 || "#676C75",
    textAlign: "center",
    lineHeight: moderateScale(22),
    paddingHorizontal: HorizontalSpacing.sm,
  },
  emailHighlight: {
    fontWeight: "700",
    color: palette.gray900 || "#22252A",
  },
  otpSection: {
    alignItems: "center",
    marginBottom: verticalScale(24),
  },
  otpBoxesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    maxWidth: scale(330),
    gap: scale(8),
  },
  otpBox: {
    flex: 1,
    height: verticalScale(56),
    borderRadius: moderateScale(14),
    backgroundColor: palette.white || "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E2E5EA",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  otpBoxFilled: {
    borderColor: "#6781F5",
    backgroundColor: "#F6F8FF",
  },
  otpBoxActive: {
    borderColor: "#54A2FE",
    borderWidth: 2,
  },
  otpBoxError: {
    borderColor: "#FF4D4F",
    backgroundColor: "#FFF5F5",
  },
  otpDigitText: {
    fontFamily: FontFamily?.bold || undefined,
    fontSize: moderateScale(22),
    fontWeight: "700",
    color: palette.gray900 || "#22252A",
  },
  hiddenInput: {
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0,
  },
  errorText: {
    marginTop: verticalScale(12),
    color: "#FF4D4F",
    fontSize: moderateScale(13),
    fontWeight: "500",
    textAlign: "center",
    paddingHorizontal: HorizontalSpacing.sm,
  },
  infoText: {
    marginTop: verticalScale(12),
    color: "#2E7D32",
    fontSize: moderateScale(13),
    fontWeight: "500",
    textAlign: "center",
    paddingHorizontal: HorizontalSpacing.sm,
  },
  resendContainer: {
    alignItems: "center",
    marginBottom: verticalScale(32),
    gap: verticalScale(8),
  },
  countdownText: {
    ...TextStyles.body3,
    color: palette.gray600 || "#676C75",
    fontSize: moderateScale(13),
    textAlign: "center",
  },
  countdownHighlight: {
    fontWeight: "700",
    color: "#6781F5",
  },
  resendButton: {
    paddingVertical: verticalScale(6),
    paddingHorizontal: HorizontalSpacing.md,
  },
  resendButtonDisabled: {
    opacity: 0.5,
  },
  resendDisabledText: {
    ...TextStyles.body2,
    fontSize: moderateScale(14),
    fontWeight: "600",
    color: "#9AA0A6",
  },
  resendActiveText: {
    ...TextStyles.body2,
    fontSize: moderateScale(14),
    fontWeight: "700",
  },
  buttonWrapper: {
    width: "100%",
    alignItems: "center",
  },
  button: {
    width: "100%",
    height: verticalScale(52),
    borderRadius: moderateScale(25),
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  buttonText: {
    ...TextStyles.label1,
    lineHeight: verticalScale(20),
    textAlignVertical: "center",
    includeFontPadding: false,
  },
  loadingOverlay: {
    backgroundColor: "rgba(0, 0, 0, 0.35)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
  loadingBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: moderateScale(20),
    paddingVertical: verticalScale(24),
    paddingHorizontal: HorizontalSpacing.xl,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    minWidth: scale(220),
  },
  loadingText: {
    ...TextStyles.body1,
    fontWeight: "600",
    color: palette.gray900 || "#22252A",
    marginTop: verticalScale(12),
  },
  loadingSubtext: {
    ...TextStyles.body3,
    color: palette.gray500 || "#858C95",
    marginTop: verticalScale(4),
  },
  successModalOverlay: {
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: HorizontalSpacing.lg,
    zIndex: 1000,
  },
  successModalContent: {
    width: "100%",
    maxWidth: scale(340),
    backgroundColor: palette.white || "#FFFFFF",
    borderRadius: moderateScale(24),
    paddingVertical: verticalScale(28),
    paddingHorizontal: HorizontalSpacing.lg,
    alignItems: "center",
  },
  successIconContainer: {
    marginBottom: verticalScale(16),
  },
  successModalTitle: {
    ...TextStyles.h3,
    fontWeight: "700",
    color: palette.gray900 || "#22252A",
    textAlign: "center",
    marginBottom: verticalScale(8),
  },
  successModalSubtitle: {
    ...TextStyles.body2,
    color: palette.gray600 || "#676C75",
    textAlign: "center",
    marginBottom: verticalScale(24),
  },
  successModalButtons: {
    width: "100%",
  },
  successButtonFilled: {
    width: "100%",
    borderRadius: moderateScale(25),
    overflow: "hidden",
  },
  successButtonGradient: {
    height: verticalScale(48),
    justifyContent: "center",
    alignItems: "center",
  },
  successButtonText: {
    ...TextStyles.label1,
    color: "#FFFFFF",
    fontWeight: "600",
  },
});

export default EmailVerificationScreen;

