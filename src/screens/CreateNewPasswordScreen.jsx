// screens/CreateNewPasswordScreen.js
import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Platform,
  StatusBar,
  useWindowDimensions,
  ActivityIndicator,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, useRoute } from "@react-navigation/native";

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

import { checkTokenStatus } from "../utils/tokenUtils";

const CreateNewPasswordScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { resetPassword } = useAuth();

  // ✅ Token'ı route'dan al
  const token = route.params?.token || "";
  const tokenStatus = checkTokenStatus(token);
  const isExpired = tokenStatus.isExpired || (!token && !route.params?.token);

  // Form states
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [generalError, setGeneralError] = useState("");
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState({
    password: false,
    confirmPassword: false,
  });

  // ✅ Token kontrolü
  useEffect(() => {
    if (!token) {
      console.error("❌ Token bulunamadı!");
      setGeneralError("Geçersiz veya eksik token. Lütfen tekrar deneyin.");
    } else if (tokenStatus.isExpired) {
      console.warn("⚠️ Token süresi dolmuş:", token);
      setGeneralError(
        "Şifre yenileme bağlantısının süresi dolmuş. Lütfen yeni bir bağlantı talep edin."
      );
    } else {
      console.log("✅ Token geçerli");
    }
  }, [token]);

  // Form validation
  const isFormValid = () => {
    return (
      token &&
      !tokenStatus.isExpired &&
      password.trim() !== "" &&
      confirmPassword.trim() !== "" &&
      password === confirmPassword &&
      password.length >= 6
    );
  };

  // Button variant
  const getButtonVariant = () => {
    return isFormValid() && !loading ? "active" : "disabled";
  };

  // Handle password change
  const handlePasswordChange = (text) => {
    setPassword(text);
    setGeneralError("");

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
    setGeneralError("");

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

  // ✅ Backend entegrasyonu
  const handleSubmit = async () => {
    // Tüm alanları touched yap
    setTouched({ password: true, confirmPassword: true });

    // Validasyon kontrolü
    if (!token || tokenStatus.isExpired) {
      setGeneralError(
        "Şifre yenileme bağlantısının süresi dolmuş veya geçersiz. Lütfen yeni bir bağlantı talep edin."
      );
      return;
    }

    if (password.length < 6) {
      setGeneralError("Şifre en az 6 karakter olmalıdır.");
      return;
    }

    if (confirmPassword !== password) {
      setConfirmPasswordError("Girdiğiniz şifreler eşleşmiyor.");
      return;
    }

    if (!isFormValid()) {
      setGeneralError("Lütfen tüm alanları doğru doldurun.");
      return;
    }

    setLoading(true);
    setGeneralError("");
    setConfirmPasswordError("");

    try {
      console.log("🔐 Şifre sıfırlanıyor...");

      const result = await resetPassword(token, password, confirmPassword);

      if (result.success) {
        console.log("✅ Şifre başarıyla sıfırlandı");
        navigation.navigate("SignIn");
      } else {
        console.error("❌ Şifre sıfırlama hatası:", result.error);

        // Hata mesajlarını kullanıcı dostu hale getir
        const err = (result.error || "").toLowerCase();
        if (
          err.includes("expired") ||
          err.includes("süresi") ||
          err.includes("geçersiz") ||
          err.includes("invalid") ||
          err.includes("token")
        ) {
          setGeneralError(
            "Şifre yenileme bağlantısının süresi dolmuş veya geçersiz. Lütfen yeni bir bağlantı talep edin."
          );
        } else {
          setGeneralError(
            result.error || "Bir hata oluştu. Lütfen tekrar deneyin."
          );
        }
      }
    } catch (error) {
      console.error("❌ CreateNewPassword error:", error);
      setGeneralError("Bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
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
              testID="create_new_password_back_button"
              accessibilityLabel="create_new_password_back_button"
              onPress={() => navigation.navigate("SignIn")}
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
                <Text
                  testID="create_new_password_title"
                  accessibilityLabel="create_new_password_title"
                  style={styles.title}
                >
                  {isExpired ? "Bağlantının Süresi Doldu" : "Yeni Şifre Oluştur"}
                </Text>
                <Text
                  testID="create_new_password_subtitle"
                  accessibilityLabel="create_new_password_subtitle"
                  style={styles.subtitle}
                >
                  {isExpired
                    ? "Bu bağlantının süresi dolmuştur. Lütfen yeni bir bağlantı talep edin."
                    : "Yeni şifrenizi belirleyebilirsiniz."}
                </Text>
              </View>

              {/* ✅ Süresi Dolmuş Token Kartı */}
              {isExpired ? (
                <View style={styles.expiredContainer}>
                  <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>
                      ⚠️ Bu şifre yenileme bağlantısının geçerlilik süresi dolmuştur.
                      Güvenliğiniz için lütfen yeni bir şifre sıfırlama bağlantısı talep edin.
                    </Text>
                  </View>

                  <View style={styles.buttonWrapper}>
                    <CustomButton
                      testID="create_new_password_request_new_button"
                      accessibilityLabel="create_new_password_request_new_button"
                      title="Yeni Link Talep Et"
                      variant="active"
                      onPress={() => navigation.navigate("ForgotPassword")}
                      style={styles.submitButton}
                      textStyle={styles.submitButtonText}
                    />

                    <TouchableOpacity
                      onPress={() => navigation.navigate("SignIn")}
                      style={{ alignItems: "center", marginTop: verticalScale(16) }}
                    >
                      <Text style={{ ...TextStyles.bodyMediumMedium, color: palette.gray500 }}>
                        Giriş Yap'a Dön
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <>
                  {/* ✅ Genel hata mesajı */}
                  {generalError ? (
                    <View style={styles.errorContainer}>
                      <Text style={styles.errorText}>{generalError}</Text>
                    </View>
                  ) : null}

                  {/* Form */}
                  <View style={styles.formContainer}>
                    <CustomInput
                      testID="create_new_password_input"
                      accessibilityLabel="create_new_password_input"
                      variant="filled"
                      label="Yeni Şifreniz*"
                      placeholder="Yeni Şifrenizi Girin (Min. 6 karakter)"
                      value={password}
                      onChangeText={handlePasswordChange}
                      secureTextEntry={true}
                      style={styles.inputSpacing}
                      editable={!loading && !!token}
                    />

                    <CustomInput
                      testID="create_new_password_confirm_input"
                      accessibilityLabel="create_new_password_confirm_input"
                      variant="filled"
                      label="Şifrenizin Tekrarı*"
                      placeholder="Lütfen Şifrenizi Tekrar Girin"
                      value={confirmPassword}
                      onChangeText={handleConfirmPasswordChange}
                      onBlur={handleConfirmPasswordBlur}
                      secureTextEntry={true}
                      helperText={
                        touched.confirmPassword &&
                        confirmPasswordError && (
                          <Text
                            testID="create_new_password_error_mismatch"
                            accessibilityLabel="create_new_password_error_mismatch"
                            style={styles.errorText}
                          >
                            {confirmPasswordError}
                          </Text>
                        )
                      }
                      editable={!loading && !!token}
                    />

                    <View style={styles.buttonWrapper}>
                      <CustomButton
                        testID="create_new_password_continue_button"
                        accessibilityLabel="create_new_password_continue_button"
                        title={loading ? "Kaydediliyor..." : "Şifreyi Değiştir"}
                        variant={getButtonVariant()}
                        onPress={handleSubmit}
                        disabled={!isFormValid() || loading}
                        style={styles.submitButton}
                        textStyle={styles.submitButtonText}
                      />
                    </View>
                  </View>
                </>
              )}
            </View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  // Container Styles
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
    paddingBottom: VerticalSpacing["3xl"],
  },

  // Header Styles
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

  // Content Styles
  content: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingBottom: VerticalSpacing["3xl"],
  },
  textContainer: {
    marginBottom: VerticalSpacing["2xl"],
  },
  title: {
    ...TextStyles.h5Medium,
    marginBottom: VerticalSpacing.xs,
    color: palette.gray500,
  },
  subtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
  },

  // Error Container
  errorContainer: {
    backgroundColor: "#FFE5E5",
    borderRadius: scale(8),
    padding: HorizontalSpacing.sm,
    marginBottom: VerticalSpacing.md,
  },
  errorText: {
    ...TextStyles.bodySmallRegular,
    color: "#D32F2F",
    textAlign: "center",
  },

  // Form Styles
  formContainer: {},
  inputSpacing: {
    marginBottom: VerticalSpacing.md,
  },

  // Button Styles
  buttonWrapper: {
    marginTop: VerticalSpacing["2xl"],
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
