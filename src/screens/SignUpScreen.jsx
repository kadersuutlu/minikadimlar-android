import React, { useState, useEffect, useRef } from "react";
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
  Keyboard,
  KeyboardAvoidingView,
  useWindowDimensions,
  Dimensions,
  Alert,
  Linking,
  ActivityIndicator,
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
import SuccessTick from "../../assets/icons/SuccessTick.svg";

// Tam ekran yüksekliği (navigation bar dahil)
const { height: SCREEN_HEIGHT } = Dimensions.get("screen");

const SignUpScreen = () => {
  const navigation = useNavigation();
  const { register } = useAuth();
  const { width, height } = useWindowDimensions();
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const scrollRef = useRef(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (e) => {
        setKeyboardHeight(e.endCoordinates?.height || verticalScale(260));
      },
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        setKeyboardHeight(0);
      },
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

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

  // Email validation regex - Backend Swagger (RegisterRequest) pattern'i ile birebir uyumlu
  const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.(com|net|org|edu|gov|tr)$/i;

  // Telefon numarası formatla
  const formatPhoneNumber = (value) => {
    if (!value) return "";
    const numbers = value.replace(/\D/g, "");
    let cleanNumbers = numbers;

    if (cleanNumbers.startsWith("90")) {
      cleanNumbers = cleanNumbers.slice(2);
    }
    if (cleanNumbers.startsWith("0")) {
      cleanNumbers = cleanNumbers.slice(1);
    }

    // 5 ile başlamıyorsa girilmesine izin verme
    if (cleanNumbers.length > 0 && !cleanNumbers.startsWith("5")) {
      return "";
    }

    if (cleanNumbers.length === 0) {
      return "";
    }
    if (cleanNumbers.length > 10) {
      const truncated = cleanNumbers.slice(0, 10);
      return `+90 (${truncated.slice(0, 3)}) ${truncated.slice(
        3,
        6,
      )} ${truncated.slice(6, 8)} ${truncated.slice(8, 10)}`;
    }
    if (cleanNumbers.length > 8) {
      return `+90 (${cleanNumbers.slice(0, 3)}) ${cleanNumbers.slice(
        3,
        6,
      )} ${cleanNumbers.slice(6, 8)} ${cleanNumbers.slice(8)}`;
    }
    if (cleanNumbers.length > 6) {
      return `+90 (${cleanNumbers.slice(0, 3)}) ${cleanNumbers.slice(
        3,
        6,
      )} ${cleanNumbers.slice(6)}`;
    }
    if (cleanNumbers.length > 3) {
      return `+90 (${cleanNumbers.slice(0, 3)}) ${cleanNumbers.slice(3)}`;
    }
    return `+90 (${cleanNumbers}`;
  };

  // Field validation
  const validateField = (field, value) => {
    switch (field) {
      case "name":
        if (!value || !value.trim()) return "Ad Soyad zorunludur.";
        if (value.trim().length < 3) return "Ad Soyad en az 3 karakter olmalıdır.";
        if (value.trim().length > 50) return "Ad Soyad en fazla 50 karakter olabilir.";
        return undefined;

      case "email": {
        if (!value || !value.trim()) return "Lütfen e-mail adresinizi girin.";
        const trimmed = value.trim();
        if (trimmed.length > 100)
          return "E-posta adresi en fazla 100 karakter olabilir.";
        if (!emailRegex.test(trimmed))
          return "Lütfen geçerli bir e-posta adresi girin (örn: ornek@mail.com).";
        return undefined;
      }

      case "password":
        if (!value || !value.trim()) return "Şifre zorunludur.";
        if (value.length < 6) return "Şifre en az 6 karakter olmalıdır.";
        if (value.length > 64) return "Şifre en fazla 64 karakter olabilir.";

        // Güçlü şifre kontrolleri
        if (!/[A-Z]/.test(value))
          return "Şifre en az 1 büyük harf içermelidir.";
        if (!/[a-z]/.test(value))
          return "Şifre en az 1 küçük harf içermelidir.";
        if (!/[0-9]/.test(value)) return "Şifre en az 1 rakam içermelidir.";
        if (!/[^A-Za-z0-9]/.test(value))
          return "Şifre en az 1 özel karakter içermelidir.";

        return undefined;

      case "number": {
        if (!value || !value.trim()) {
          return undefined;
        }
        const numbers = value.replace(/\D/g, "");
        let cleanNumbers = numbers;
        if (cleanNumbers.startsWith("90")) {
          cleanNumbers = cleanNumbers.slice(2);
        }
        if (cleanNumbers.startsWith("0")) {
          cleanNumbers = cleanNumbers.slice(1);
        }
        if (cleanNumbers.length === 0) {
          return undefined;
        }
        if (!cleanNumbers.startsWith("5")) {
          return "Telefon numarası 5 ile başlamalıdır.";
        }
        if (cleanNumbers.length < 10)
          return "Telefon numarası eksik veya geçersiz.";
        if (cleanNumbers.length > 10) return "Telefon numarası çok uzun.";
        return undefined;
      }

      default:
        return undefined;
    }
  };

  // Handle input change
  const handleChange = (field, value) => {
    let finalValue = value;

    if (field === "name") {
      // Sadece harfler (Türkçe dahil) ve boşluk karakterine izin ver, rakamları ve özel karakterleri sil
      finalValue = value.replace(/[^a-zA-ZğüşıöçĞÜŞİÖÇ\s]/g, "").slice(0, 50);
      setName(finalValue);
    }
    if (field === "email") {
      finalValue = value.slice(0, 100);
      setEmail(finalValue);
    }
    if (field === "password") {
      finalValue = value.slice(0, 64);
      setPassword(finalValue);
    }
    if (field === "number") setNumber(value);

    if (touched[field]) {
      const error = validateField(field, finalValue);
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
    const nameError = validateField("name", name);
    const emailError = validateField("email", email);
    const passwordError = validateField("password", password);
    const numberError = validateField("number", number);

    return !nameError && !emailError && !passwordError && !numberError;
  };

  // Handle submit
  const handleSubmit = async () => {
    if (isLoading) return;

    setTouched({ name: true, email: true, password: true, number: true });

    const nameError = validateField("name", name);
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
        name: name.trim(),
        email: email.trim(),
        password,
        phone: cleanPhone ? cleanPhone : null,
      });

      if (result.success) {
        console.log("Kayıt isteği başarılı, doğrulama ekranına yönlendiriliyor...");
        setIsLoading(false);
        navigation.navigate("EmailVerification", {
          email: email.trim(),
          name: name.trim(),
          phone: cleanPhone ? cleanPhone : null,
          password,
          pendingAuthData: result.pendingAuthData || null,
        });
      } else {
        setIsLoading(false);
        let errStr = result.error || "Bir hata oluştu. Lütfen tekrar deneyin.";
        setTouched({ name: true, email: true, password: true, number: true });

        // Backend'den alan bazlı hata nesnesi (result.errors) gelmişse
        if (result.errors && typeof result.errors === "object") {
          const newErrors = {};
          Object.keys(result.errors).forEach((key) => {
            const lowerKey = key.toLowerCase();
            const msg = Array.isArray(result.errors[key])
              ? result.errors[key].join(", ")
              : result.errors[key];
            if (
              lowerKey.includes("name") ||
              lowerKey.includes("user") ||
              lowerKey.includes("ad")
            ) {
              newErrors.name = msg;
            } else if (
              lowerKey.includes("email") ||
              lowerKey.includes("mail") ||
              lowerKey.includes("posta")
            ) {
              newErrors.email = msg;
            } else if (
              lowerKey.includes("pass") ||
              lowerKey.includes("şifre") ||
              lowerKey.includes("parola")
            ) {
              newErrors.password = msg;
            } else if (
              lowerKey.includes("phone") ||
              lowerKey.includes("tel") ||
              lowerKey.includes("numara")
            ) {
              newErrors.number = msg;
            }
          });

          if (Object.keys(newErrors).length > 0) {
            setErrors((prev) => ({ ...prev, ...newErrors }));
            return;
          }
        }

        if (typeof errStr === "string") {
          const detailMatch = errStr.match(/"detail"\s*:\s*"([^"]+)"/);
          if (detailMatch && detailMatch[1]) {
            errStr = detailMatch[1];
          } else {
            const titleMatch = errStr.match(/"title"\s*:\s*"([^"]+)"/);
            if (titleMatch && titleMatch[1]) {
              errStr = titleMatch[1];
            }
          }
        }

        const lowerErr = (typeof errStr === "string" ? errStr : "").toLowerCase();
        if (
          lowerErr.includes("telefon") ||
          lowerErr.includes("phone") ||
          (lowerErr.includes("numara") && !lowerErr.includes("posta"))
        ) {
          setErrors((prev) => ({
            ...prev,
            number:
              lowerErr.includes("mevcut") ||
              lowerErr.includes("kullanımda") ||
              lowerErr.includes("zaten")
                ? "Bu telefon numarası zaten kullanımda."
                : errStr,
          }));
        } else if (
          lowerErr.includes("e-mail") ||
          lowerErr.includes("email") ||
          lowerErr.includes("posta") ||
          lowerErr.includes("mevcut") ||
          lowerErr.includes("kullanımda") ||
          lowerErr.includes("zaten")
        ) {
          setErrors((prev) => ({
            ...prev,
            email:
              lowerErr.includes("mevcut") ||
              lowerErr.includes("kullanımda") ||
              lowerErr.includes("zaten")
                ? "Bu e-mail adresi zaten kullanımda."
                : errStr,
          }));
        } else if (
          lowerErr.includes("ad") ||
          lowerErr.includes("soyad") ||
          lowerErr.includes("name") ||
          lowerErr.includes("username")
        ) {
          setErrors((prev) => ({ ...prev, name: errStr }));
        } else if (
          lowerErr.includes("şifre") ||
          lowerErr.includes("password") ||
          lowerErr.includes("parola")
        ) {
          setErrors((prev) => ({ ...prev, password: errStr }));
        } else {
          // Genel doğrulama veya sistem hatası ise kullanıcıya Alert olarak bildir
          Alert.alert("Kayıt Başarısız", errStr);
        }
      }
    } catch (error) {
      console.error("❌ Register error:", error);
      setIsLoading(false);
      setTouched({ name: true, email: true, password: true, number: true });
      Alert.alert(
        "Bağlantı Hatası",
        "Sunucuya bağlanılamadı. Lütfen internet bağlantınızı kontrol edin."
      );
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
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity
                testID="signup_back_button"
                accessibilityLabel="signup_back_button"
                onPress={() => {
                  if (navigation.canGoBack()) {
                    navigation.goBack();
                  } else {
                    navigation.navigate("SignUpSignIn");
                  }
                }}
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
              ref={scrollRef}
              style={styles.scrollContainer}
              contentContainerStyle={[
                styles.scrollContent,
                {
                  paddingBottom:
                    Platform.OS === "android" && keyboardHeight > 0
                      ? verticalScale(140)
                      : bottomPadding,
                },
              ]}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
            >
              <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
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
                      onBlur={() => handleBlur("name")}
                      maxLength={50}
                      helperText={touched.name && errors.name ? errors.name : ""}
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
                      maxLength={100}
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
                      onBlur={() => handleBlur("number")}
                      onFocus={() => {
                        setTimeout(() => {
                          scrollRef.current?.scrollTo({
                            y: verticalScale(60),
                            animated: true,
                          });
                        }, 100);
                      }}
                      maxLength={19}
                      helperText={touched.number && errors.number ? errors.number : ""}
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
                      onFocus={() => {
                        setTimeout(() => {
                          scrollRef.current?.scrollTo({
                            y: verticalScale(140),
                            animated: true,
                          });
                        }, 100);
                      }}
                      maxLength={64}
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
                      disabled={isLoading}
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
              </TouchableWithoutFeedback>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>

      {/* Loading Overlay (Non-Modal View to prevent iOS touch freeze) */}
      {isLoading && (
        <View style={[StyleSheet.absoluteFill, styles.loadingOverlay]}>
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={palette.blue500 || "#54A2FE"} />
            <Text style={styles.loadingText}>Kayıt oluşturuluyor...</Text>
            <Text style={styles.loadingSubtext}>Lütfen bekleyiniz</Text>
          </View>
        </View>
      )}

      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          setShowSuccessModal(false);
          navigation.navigate("AddYourFirstBaby");
        }}
        statusBarTranslucent={true}
      >
        <View style={styles.successModalOverlay}>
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
              Hesabınız başarıyla oluşturuldu!
            </Text>
            <View style={styles.successModalButtons}>
              <TouchableOpacity
                testID="signup_success_confirm_button"
                accessibilityLabel="signup_success_confirm_button"
                style={styles.successButtonFilled}
                onPress={() => {
                  setShowSuccessModal(false);
                  navigation.navigate("AddYourFirstBaby");
                }}
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={["#6781F5", "#54A2FE"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.successButtonGradient}
                >
                  <Text style={styles.successButtonFilledText}>Devam Et</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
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
  loadingOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingBox: {
    backgroundColor: palette.white,
    padding: scale(24),
    borderRadius: scale(16),
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    minWidth: scale(200),
  },
  loadingText: {
    ...TextStyles.bodyMediumSemiBold,
    color: palette.gray900,
    marginTop: scale(16),
    textAlign: "center",
  },
  loadingSubtext: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray400,
    marginTop: scale(4),
    textAlign: "center",
  },
  successModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  successModalContent: {
    backgroundColor: palette.white,
    borderRadius: scale(24),
    padding: scale(20),
    width: "90%",
    alignItems: "center",
  },
  successIconContainer: {
    marginBottom: VerticalSpacing.md,
  },
  successModalTitle: {
    ...TextStyles.bodyLargeMedium,
    color: palette.gray500,
    marginBottom: VerticalSpacing.xs,
    textAlign: "center",
  },
  successModalSubtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    marginBottom: VerticalSpacing.lg,
    textAlign: "center",
  },
  successModalButtons: {
    width: "100%",
  },
  successButtonFilled: {
    width: "100%",
    height: verticalScale(44),
  },
  successButtonGradient: {
    flex: 1,
    borderRadius: scale(12),
    alignItems: "center",
    justifyContent: "center",
  },
  successButtonFilledText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.white,
  },
});

export default SignUpScreen;
