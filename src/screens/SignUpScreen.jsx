// screens/SignUpScreen.js
import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Platform,
  StatusBar,
  Modal,
  TouchableWithoutFeedback,
  useWindowDimensions,
  Dimensions,
  Alert,
  Linking,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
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
  deviceSize,
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
} from "../utils/responsive";

// Components
import CustomInput from "../components/CustomInput";
import CustomCheckbox from "../components/CustomCheckbox";
import CustomButton from "../components/CustomButton";

// Context
import { useAuth } from "../context/AuthContext";

// Assets
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Logo from "../../assets/img/logo.svg";

// Tam ekran yüksekliği (navigation bar dahil)
const { height: SCREEN_HEIGHT } = Dimensions.get("screen");

const SignUpScreen = () => {
  const navigation = useNavigation();
  const { register } = useAuth();
  const { width, height } = useWindowDimensions();
  const [isLoading, setIsLoading] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [number, setNumber] = useState("");

  // Validation states
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    number: false,
  });

  // StatusBar yüksekliği
  const statusBarHeight = StatusBar.currentHeight || verticalScale(44);

  // Bottom padding (navigation bar için)
  const bottomPadding =
    Platform.OS === "android" ? verticalScale(24) : VerticalSpacing.lg;

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{3,}$/;

  // Telefon numarası formatla
  const formatPhoneNumber = (value) => {
    const numbers = value.replace(/\D/g, "");
    const cleanNumbers = numbers.startsWith("90") ? numbers.slice(2) : numbers;

    if (cleanNumbers.length >= 10) {
      return `+90 (${cleanNumbers.slice(0, 3)}) ${cleanNumbers.slice(
        3,
        6,
      )} ${cleanNumbers.slice(6, 8)} ${cleanNumbers.slice(8, 10)}`;
    } else if (cleanNumbers.length >= 6) {
      return `+90 (${cleanNumbers.slice(0, 3)}) ${cleanNumbers.slice(
        3,
        6,
      )} ${cleanNumbers.slice(6)}`;
    } else if (cleanNumbers.length >= 3) {
      return `+90 (${cleanNumbers.slice(0, 3)}) ${cleanNumbers.slice(3)}`;
    } else if (cleanNumbers.length > 0) {
      return `+90 (${cleanNumbers}`;
    }
    return "";
  };

  // Field validation
  const validateField = (field, value) => {
    switch (field) {
      case "email":
        if (!value.trim()) return "Lütfen geçerli bir email adresi girin.";
        if (!emailRegex.test(value))
          return "Lütfen geçerli bir email adresi girin.";
        return undefined;

      case "password":
        if (!value.trim()) return "Şifre zorunludur.";
        if (value.length < 6) return "Şifre en az 6 karakter olmalıdır.";
        if (value.length > 64) return "Şifre en fazla 64 karakter olabilir.";

        // Güçlü şifre kontrolleri
        if (!/[A-Z]/.test(value))
          return "Şifre en az 1 büyük harf içermelidir.";
        if (!/[a-z]/.test(value))
          return "Şifre en az 1 küçük harf içermelidir.";
        if (!/[0-9]/.test(value)) return "Şifre en az 1 rakam içermelidir.";

        return undefined;

      case "number":
        if (value && value.trim()) {
          const numbers = value.replace(/\D/g, "");
          const cleanNumbers = numbers.startsWith("90")
            ? numbers.slice(2)
            : numbers;
          if (cleanNumbers.length < 10)
            return "Telefon numarası 10 haneli olmalıdır.";
          if (cleanNumbers.length > 15) return "Telefon numarası çok uzun.";
        }
        return undefined;

      default:
        return undefined;
    }
  };

  // Handle input change
  const handleChange = (field, value) => {
    if (field === "name") setName(value);
    if (field === "email") setEmail(value);
    if (field === "password") setPassword(value);
    if (field === "number") setNumber(value);

    if (touched[field]) {
      const error = validateField(field, value);
      setErrors((prev) => ({ ...prev, [field]: error }));
    }
  };

  // Handle phone change
  const handlePhoneChange = (value) => {
    const formatted = formatPhoneNumber(value);
    handleChange("number", formatted);
  };

  // Handle blur
  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const valueMap = { name, email, password, number };
    const error = validateField(field, valueMap[field] || "");
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  // Form validation
  const isFormValid = () => {
    const emailError = validateField("email", email);
    const hasPassword = password.trim().length > 0;

    return !emailError && hasPassword;
  };

  // Handle submit
  const handleSubmit = async () => {
    if (isLoading) return;

    setTouched({ name: true, email: true, password: true, number: true });

    const nameError = name.trim() ? undefined : "Ad Soyad zorunludur.";
    const emailError = validateField("email", email);
    const passwordError = validateField("password", password);
    const numberError = validateField("number", number);

    setErrors({
      name: nameError,
      email: emailError,
      password: passwordError,
      number: numberError,
    });

    if (nameError || emailError || passwordError || numberError) return;

    const cleanPhone = number.replace(/[\s()+\-]/g, "");

    setIsLoading(true);
    try {
      const result = await register({
        name,
        email,
        password,
        phone: cleanPhone || "",
      });

      if (result.success) {
        console.log("Kayıt başarılı");
        navigation.navigate("AddYourFirstBaby");
      } else {
        Alert.alert(
          "Kayıt Başarısız",
          result.error || "Bir hata oluştu. Lütfen tekrar deneyin.",
          [{ text: "Tamam" }],
        );
      }
    } catch (error) {
      console.error("❌ Register error:", error);
      Alert.alert(
        "Bağlantı Hatası",
        "Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin.",
        [{ text: "Tamam" }],
      );
    } finally {
      setIsLoading(false);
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
              testID="signup_back_button"
              accessibilityLabel="signup_back_button"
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
                  testID="signup_title"
                  accessibilityLabel="signup_title"
                  style={styles.title}
                >
                  Kayıt Ol
                </Text>
                <Text
                  testID="signup_subtitle"
                  accessibilityLabel="signup_subtitle"
                  style={styles.subTitle}
                >
                  Hesabınızı oluşturun ve hemen başlayın!
                </Text>
              </View>

              {/* Form */}
              <View style={styles.formContainer}>
                {/* Ad Soyad */}
                <CustomInput
                  testID="signup_name_input"
                  accessibilityLabel="signup_name_input"
                  variant="filled"
                  label="Ad Soyad*"
                  placeholder="Ad ve Soyadınızı Girin"
                  value={name}
                  onChangeText={(t) => handleChange("name", t)}
                  style={styles.inputSpacing}
                />

                {/* E-Mail */}
                <CustomInput
                  testID="signup_email_input"
                  accessibilityLabel="signup_email_input"
                  variant="filled"
                  label="E-Mail*"
                  placeholder="E-Mail Adresinizi Girin"
                  value={email}
                  onChangeText={(t) => handleChange("email", t)}
                  onBlur={() => handleBlur("email")}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  helperText={touched.email && errors.email ? errors.email : ""}
                  style={styles.inputSpacing}
                />

                {/* Telefon Numarası */}
                <CustomInput
                  testID="signup_phone_input"
                  accessibilityLabel="signup_phone_input"
                  variant="filled"
                  label="Telefon Numarası"
                  placeholder="+90 (5__) ___ __ __"
                  value={number}
                  onChangeText={handlePhoneChange}
                  keyboardType="numeric"
                  style={styles.inputSpacing}
                />

                {/* Şifre */}
                <CustomInput
                  testID="signup_password_input"
                  accessibilityLabel="signup_password_input"
                  variant="filled"
                  label="Şifre*"
                  placeholder="Şifrenizi Belirleyin"
                  value={password}
                  onChangeText={(t) => handleChange("password", t)}
                  onBlur={() => handleBlur("password")}
                  secureTextEntry={true}
                  helperText={
                    touched.password && errors.password ? errors.password : ""
                  }
                  style={styles.inputSpacing}
                />

                {/* Kullanım koşulları bilgi metni */}
                <View style={styles.termsContainer}>
                  <Text style={styles.termsText}>
                    {"Devam ederek "}
                    <Text
                      style={styles.termsLink}
                      onPress={() =>
                        Linking.openURL(
                          "https://minikadimlar.site/kullanim-kosullari",
                        )
                      }
                    >
                      Kullanım Koşulları
                    </Text>
                    {" ve "}
                    <Text
                      style={styles.termsLink}
                      onPress={() =>
                        Linking.openURL(
                          "https://minikadimlar.site/gizlilik-politikasi.html",
                        )
                      }
                    >
                      Gizlilik Politikası
                    </Text>
                    {"'nı kabul etmiş olursunuz."}
                  </Text>
                </View>
              </View>

              {/* Button & Footer */}
              <View style={styles.bottomButtonContainer}>
                <CustomButton
                  testID="signup_continue_button"
                  accessibilityLabel="signup_continue_button"
                  title="Devam Et"
                  variant={isFormValid() && !isLoading ? "active" : "disabled"}
                  onPress={handleSubmit}
                  disabled={!isFormValid() || isLoading}
                  loading={isLoading}
                  style={styles.submitButton}
                  textStyle={styles.submitButtonText}
                />

                <View style={styles.subContent}>
                  <Text style={styles.subContentText}>
                    Zaten Hesabın Var Mı?
                  </Text>

                  <TouchableOpacity
                    testID="signup_go_to_signin_button"
                    accessibilityLabel="signup_go_to_signin_button"
                    onPress={() => navigation.navigate("SignIn")}
                  >
                    <MaskedView
                      maskElement={
                        <Text style={styles.signInLinkMask}>Giriş Yap</Text>
                      }
                    >
                      <LinearGradient
                        colors={palette.gradients.gradient1}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <Text style={[styles.signInLinkMask, { opacity: 0 }]}>
                          Giriş Yap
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
    paddingHorizontal: HorizontalSpacing.md,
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
  subTitle: {
    ...TextStyles.bodyLargeRegular,
    textAlign: "center",
    color: palette.gray400,
  },

  // ==================== Form Styles ====================
  formContainer: {
    gap: VerticalGap.sm,
  },
  inputSpacing: {
    // Input componentinin kendi spacing'i var
  },

  // ==================== Button Styles ====================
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
  subContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: VerticalSpacing.md,
    marginBottom: VerticalSpacing["3xl"],
  },
  subContentText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray500,
  },
  signInLinkMask: {
    ...TextStyles.bodyLargeSemiBold,
    textDecorationLine: "underline",
    marginLeft: HorizontalSpacing.xs,
  },
  termsContainer: {
    marginTop: VerticalSpacing.md,
    paddingHorizontal: HorizontalSpacing.xs,
  },
  termsText: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray400,
    textAlign: "left",
    lineHeight: 20,
  },
  termsLink: {
    ...TextStyles.bodySmallMedium,
    color: palette.blue600,
    textDecorationLine: "underline",
  },
});

export default SignUpScreen;
