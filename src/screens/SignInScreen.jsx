import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Platform,
  StatusBar,
} from "react-native";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Logo from "../../assets/img/logo.svg";
import { useNavigation } from "@react-navigation/native";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import { useAuth } from "../contex/AuthContext";

// Responsive helper functions
const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const SignInScreen = () => {
  const navigation = useNavigation();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState({});
  const [emailError, setEmailError] = useState("");

  const handleBackPress = () => {
    navigation.goBack();
  };

  // Email validation helper function
  // Daha katı regex - domain extension en az 2 karakter
  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{3,}$/;
    return emailRegex.test(email);
  };
  // Düzeltilmiş email change handler
  const handleEmailChange = (text) => {
    setEmail(text);

    // Gerçek zamanlı email validasyonu
    if (!text.trim()) {
      setEmailError("");
    } else if (!isValidEmail(text)) {
      setEmailError("Bu e-mail adresi kayıtlı değil.");
    } else {
      setEmailError("");
    }
  };
  const handleSubmit = async () => {
    // Sadece boş kontrolü
    if (!password.trim()) {
      setTouched((prev) => ({ ...prev, password: true }));
      return;
    }
    if (!email.trim() || !isValidEmail(email)) {
      setTouched((prev) => ({ ...prev, email: true }));
      return;
    }

    try {
      const result = await login(email, password);

      if (result.success) {
        console.log("Giriş başarılı:", result.user);
        navigation.navigate("AddYourFirstBabyScreen");
      } else {
        alert(result.error || "Giriş sırasında bir hata oluştu.");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("Giriş sırasında bir hata oluştu.");
    }
  };

  // Form validation da güncellensin
  const isFormValid = () => {
    return (
      password.trim().length > 0 && // Sadece boş olmasın, uzunluk kontrolü yok
      email.trim().length > 0 &&
      isValidEmail(email) &&
      !emailError
    );
  };

  // Password border color
  const getPasswordBorderColor = () => {
    if (touched.password && !password.trim()) {
      return "#D03E3E"; // Sadece boşsa kırmızı
    }
    return Colors.neutral?.[200] || "#CCCCCC";
  };

  // Düzeltilmiş border color functions
  const getEmailBorderColor = () => {
    if (emailError && touched.email) {
      return "#D03E3E"; // Kırmızı - validation hatası
    }
    return Colors.neutral?.[200] || "#CCCCCC"; // Normal gri
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.topSafeArea} edges={["top"]} />
      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
      <StatusBar
        backgroundColor={Platform.OS === "android" ? "#FFFFFF" : "transparent"}
        barStyle="dark-content"
      />

      <LinearGradient
        colors={["#FFFFFF", "#FCEDF0"]}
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
            <ArrowLeft width={moderateScale(24)} height={moderateScale(24)} />
          </TouchableOpacity>

          <View style={styles.logoContainer}>
            <Logo
              width={moderateScale(width < 360 ? 40 : 60)}
              height={moderateScale(width < 360 ? 70 : 90)}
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
            <View style={styles.textContainer}>
              <Text
                style={[
                  Typography.styles.h4Semibold,
                  {
                    textAlign: "center",
                    color: Colors.neutral[800],
                    marginBottom: verticalScale(8),
                  },
                ]}
              >
                Giriş Yap
              </Text>
              <Text
                style={[
                  Typography.styles.body1,
                  {
                    textAlign: "center",
                    color: Colors.neutral[400],
                    lineHeight: moderateScale(16),
                    marginBottom: -2,
                    paddingHorizontal: moderateScale(20),
                  },
                ]}
              >
                Lütfen Üyelik Bilgilerinizi Girin
              </Text>
            </View>

            <View style={styles.formContainer}>
              {/* Email input container - Düzeltilmiş */}
              <View
                style={[
                  styles.inputWrapper,
                  {
                    marginBottom:
                      touched.email && emailError
                        ? verticalScale(4)
                        : verticalScale(16),
                  },
                ]}
              >
                <CustomInput
                  label="E-Mail"
                  labelStyle={[
                    Typography.styles.labelMedium,
                    { marginBottom: verticalScale(8) },
                  ]}
                  style={{ marginBottom: verticalScale(4) }}
                  placeholder="E-Mail Adresinizi Girin"
                  placeholderTextColor={Colors.neutral[300]}
                  value={email}
                  onChangeText={handleEmailChange}
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, email: true }))
                  }
                  keyboardType="email-address"
                  inputContainerStyle={{
                    borderColor: getEmailBorderColor(),
                  }}
                  required
                />

                {/* Düzeltilmiş hata mesajı koşulu */}
                {touched.email && emailError && (
                  <View style={styles.emailFooter}>
                    <Text
                      style={[
                        Typography.styles.labelSmallRegular,
                        {
                          color: "#D03E3E",
                          flex: 1,
                          fontSize: moderateScale(12),
                          lineHeight: moderateScale(18),
                        },
                      ]}
                    >
                      {emailError}
                    </Text>
                  </View>
                )}
              </View>

              {/* Password input container */}
              <View>
                <CustomInput
                  label="Şifre"
                  labelStyle={[
                    Typography.styles.labelMedium,
                    { marginBottom: verticalScale(8) },
                  ]}
                  style={{ marginBottom: verticalScale(4) }}
                  placeholder="Şifrenizi Girin"
                  placeholderTextColor={Colors.neutral[300]}
                  required
                  value={password}
                  onChangeText={setPassword}
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, password: true }))
                  }
                  secureTextEntry
                  showPasswordToggle
                  inputContainerStyle={{
                    borderColor: getPasswordBorderColor(),
                  }}
                />

                {/* Hata mesajı ve Forgot Password aynı satırda */}
                <View style={styles.passwordFooter}>
                  <Text
                    style={[
                      Typography.styles.labelSmallRegular,
                      {
                        color: "#D03E3E",
                        flex: 1,
                        fontSize: moderateScale(12),
                        lineHeight: moderateScale(18),
                      },
                    ]}
                  >
                    {touched.password && !password.trim()
                      ? "Şifrenizi eksik ya da hatalı girdiniz."
                      : " "}
                  </Text>
                  <TouchableOpacity
                    onPress={() => navigation.navigate("ForgotPassword")}
                  >
                    <Text
                      style={[
                        Typography.styles.labelSmallRegular,
                        {
                          color: Colors.neutral[400],
                          fontSize: moderateScale(14),
                          fontWeight: "400",
                          textDecorationLine: "underline",
                          textDecorationColor: Colors.neutral[400],
                        },
                      ]}
                    >
                      Şifremi Unuttum
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Fixed Bottom Button + inline link */}
        <View style={styles.buttonWrapper}>
          <CustomButton
            title="Devam Et"
            variant={isFormValid() ? "active" : "desible"}
            onPress={handleSubmit}
            disabled={!isFormValid()}
            style={{ width: "100%" }}
            textStyle={[
              Typography.styles.h5Medium,
              {
                color: "white",
                textAlign: "center",
              },
            ]}
          />
          <View style={styles.subContent}>
            <Text
              style={[
                Typography.styles.bodyMediumRegular,
                {
                  color: "#4A4849",
                  fontSize: moderateScale(14),
                },
              ]}
            >
              Hesabınız Yok Mu?
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate("SignUp")}>
              <Text
                style={[
                  Typography.styles.bodyLargeSemibold,
                  {
                    fontSize: moderateScale(14),
                    textDecorationLine: "underline",
                    color: Colors.primary[500],
                    marginLeft: moderateScale(6),
                  },
                ]}
              >
                Kayıt Ol
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  topSafeArea: {
    flex: 0,
    backgroundColor: "#FFFFFF",
  },
  bottomSafeArea: {
    flex: 0,
    backgroundColor: "transparent",
  },
  gradientContainer: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: verticalScale(160),
  },

  // Header
  header: {
    paddingHorizontal: moderateScale(16),
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(16),
    justifyContent: "center",
  },
  backButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: moderateScale(20),
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    position: "absolute",
    left: moderateScale(16),
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: verticalScale(-30),
  },

  // Content
  content: {
    paddingHorizontal: moderateScale(16),
    paddingBottom: verticalScale(40),
  },
  textContainer: {
    alignItems: "center",
    marginBottom: verticalScale(40),
  },
  formContainer: {
    // gap kaldırıldı, her input kendi margin'ını yönetiyor
  },

  // Input wrapper
  inputWrapper: {
    // dinamik margin bottom email wrapper'ında ayarlanıyor
  },

  // Email footer
  emailFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: verticalScale(8),
    minHeight: moderateScale(20),
  },

  // Password footer
  passwordFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: verticalScale(8),
    minHeight: moderateScale(20),
  },

  // Fixed bottom
  buttonWrapper: {
    position: "absolute",
    left: moderateScale(24),
    right: moderateScale(24),
    bottom: Platform.OS === "ios" ? verticalScale(40) : verticalScale(50),
    alignItems: "stretch",
  },
  subContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: verticalScale(16),
  },
});

export default SignInScreen;
