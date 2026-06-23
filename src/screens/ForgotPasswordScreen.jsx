// screens/ForgotPasswordScreen.js
import React, { useRef, useState } from "react";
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
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing, Gap } from "../constants/Spacing";

// Utils
import { scale, moderateScale, isSmallDevice } from "../utils/responsive";
import { normalizeEmail } from "../utils/authValidation";

// Components
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";

// Context
import { useAuth } from "../context/AuthContext"; // ✅ EKLE

// Assets
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Logo from "../../assets/img/logo.svg";

const ForgotPasswordScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { forgotPassword } = useAuth(); // ✅ EKLE

  // Form states
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false); // ✅ EKLE
  const submitLockRef = useRef(false);

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

  // Validate email
  const validateEmail = (value) => {
    if (!value.trim()) return "Lütfen e-mail adresinizi girin.";
    if (!emailRegex.test(value))
      return "Lütfen geçerli bir e-mail adresi girin.";
    return "";
  };

  // Handle email change
  const handleEmailChange = (value) => {
    setEmail(value);
    setError("");
    if (touched) {
      setError(validateEmail(normalizeEmail(value)));
    }
  };

  // Form validation
  const isFormValid = () => {
    const normalizedEmail = normalizeEmail(email);
    return normalizedEmail !== "" && emailRegex.test(normalizedEmail);
  };

  // ✅ YENİ: Backend entegrasyonu
  const handleSubmit = async () => {
    if (submitLockRef.current) return;

    const normalizedEmail = normalizeEmail(email);
    setTouched(true);
    const validationError = validateEmail(normalizedEmail);

    if (validationError) {
      setError(validationError);
      return;
    }

    submitLockRef.current = true;
    setLoading(true);
    setError("");

    try {
      const result = await forgotPassword(normalizedEmail);

      if (result.success) {
        console.log("✅ Şifre sıfırlama isteği tamamlandı:", normalizedEmail);
        navigation.navigate("EmailSentSuccessMessage", {
          email: normalizedEmail,
        });
      } else {
        if (result.isNetworkError) {
          setError("İnternet bağlantınızı kontrol edip tekrar deneyin.");
        } else if (result.status >= 500) {
          setError(
            "Şu anda şifre yenileme e-postası gönderilemiyor. Lütfen kısa bir süre sonra tekrar deneyin.",
          );
        } else {
          setError("İşlem tamamlanamadı. Lütfen tekrar deneyin.");
        }
      }
    } catch (error) {
      console.error("❌ ForgotPassword error:", error);
      setError("İşlem tamamlanamadı. Lütfen tekrar deneyin.");
    } finally {
      submitLockRef.current = false;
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
              testID="forgot_password_back_button"
              accessibilityLabel="forgot_password_back_button"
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
                <Text
                  testID="forgot_password_title"
                  accessibilityLabel="forgot_password_title"
                  style={styles.title}
                >
                  Şifremi Unuttum
                </Text>
                <Text
                  testID="forgot_password_subtitle"
                  accessibilityLabel="forgot_password_subtitle"
                  style={styles.subtitle}
                >
                  Şifre yenileme linkini gönderebilmemez için e-mail adresinize
                  ihtiyacımız var.
                </Text>
              </View>

              {/* Form */}
              <View style={styles.formContainer}>
                <CustomInput
                  testID="forgot_password_email_input"
                  accessibilityLabel="forgot_password_email_input"
                  variant="filled"
                  label="E-Mail*"
                  placeholder="E-Mail Adresinizi Girin"
                  value={email}
                  onChangeText={handleEmailChange}
                  keyboardType="email-address"
                  helperText={error}
                  editable={!loading}
                />
              </View>

              {/* Button */}
              <View style={styles.bottomButtonContainer}>
                <CustomButton
                  testID="forgot_password_send_link_button"
                  accessibilityLabel="forgot_password_send_link_button"
                  title={loading ? "Gönderiliyor..." : "Link Gönder"}
                  variant={isFormValid() && !loading ? "active" : "disabled"}
                  onPress={handleSubmit}
                  disabled={!isFormValid() || loading}
                  style={styles.submitButton}
                  textStyle={styles.submitButtonText}
                />
              </View>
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
  },
  textContainer: {
    marginBottom: VerticalSpacing["2xl"],
    marginTop: VerticalSpacing.sm,
  },
  title: {
    ...TextStyles.h5Medium,
    marginBottom: VerticalSpacing.xs,
    color: palette.gray900,
  },
  subtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
  },

  // Form Styles
  formContainer: {},

  // Button Styles
  bottomButtonContainer: {
    marginTop: VerticalSpacing.lg,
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

export default ForgotPasswordScreen;
