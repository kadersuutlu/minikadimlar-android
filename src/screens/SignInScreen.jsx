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
import MaskedView from "@react-native-masked-view/masked-view";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Logo from "../../assets/img/logo.svg";
import { useNavigation } from "@react-navigation/native";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import { useAuth } from "../context/AuthContext";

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
  const [passwordError, setPasswordError] = useState("");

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
      setEmailError(""); // format doğru ise hata temizle
    }
  };

  const handlePasswordChange = (text) => {
    setPassword(text);
    if (!text.trim()) {
      setPasswordError("Şifre boş bırakılamaz.");
    } else {
      setPasswordError(""); // dolu ise hata temizle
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
        navigation.navigate("AddYourFirstBabyScreen");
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
    touched.email && emailError
      ? "#D03E3E"
      : Colors.neutral?.[200] || "#CCCCCC";
  const getPasswordBorderColor = () =>
    touched.password && passwordError
      ? "#D03E3E"
      : Colors.neutral?.[200] || "#CCCCCC";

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
              {/* Email input */}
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
                  placeholder="E-Mail Adresinizi Girin"
                  placeholderTextColor={Colors.neutral[300]}
                  value={email}
                  onChangeText={handleEmailChange}
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, email: true }))
                  }
                  keyboardType="email-address"
                  inputContainerStyle={{ borderColor: getEmailBorderColor() }}
                  required
                />
                {touched.email && emailError && (
                  <Text
                    style={[
                      Typography.styles.labelSmallRegular,
                      {
                        color: "#D03E3E",
                        fontSize: moderateScale(12),
                        lineHeight: moderateScale(18),
                        marginTop: verticalScale(4),
                      },
                    ]}
                  >
                    {emailError}
                  </Text>
                )}
              </View>
              {/* Password input */}
              <View>
                <CustomInput
                  label="Şifre"
                  labelStyle={[
                    Typography.styles.labelMedium,
                    { marginBottom: verticalScale(8) },
                  ]}
                  placeholder="Şifrenizi Girin"
                  placeholderTextColor={Colors.neutral[300]}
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

                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: verticalScale(4),
                  }}
                >
                  {touched.password && passwordError ? (
                    <Text
                      style={[
                        Typography.styles.labelSmallRegular,
                        {
                          color: "#D03E3E",
                          fontSize: moderateScale(12),
                          lineHeight: moderateScale(18),
                          flex: 1,
                        },
                      ]}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {passwordError}
                    </Text>
                  ) : (
                    <View style={{ flex: 1 }} /> // boşluk bırak, link sağda kalır
                  )}

                  <TouchableOpacity
                    onPress={() => navigation.navigate("ForgotPassword")}
                    style={{ marginLeft: moderateScale(8) }}
                  >
                    <Text
                      style={{
                        ...Typography.styles.labelSmallRegular,
                        color: "#5E656D",
                        textDecorationLine: "underline",
                        fontSize: moderateScale(12),
                        lineHeight: moderateScale(18),
                      }}
                    >
                      Şifremi Unuttum
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
        {/* Fixed Bottom Button */}
        <View style={styles.buttonWrapper}>
          <CustomButton
            title="Devam Et"
            variant={isFormValid() ? "active" : "desible"}
            onPress={handleSubmit}
            disabled={!isFormValid()}
            style={{ width: "100%" }}
            textStyle={[
              Typography.styles.h5Medium,
              { color: "white", textAlign: "center" },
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
              <MaskedView
                maskElement={
                  <Text
                    style={[
                      Typography.styles.bodyLargeSemibold,
                      {
                        fontSize: moderateScale(14),
                        textDecorationLine: "underline",
                        marginLeft: moderateScale(6),
                      },
                    ]}
                  >
                    Kayıt Ol
                  </Text>
                }
              >
                <LinearGradient
                  colors={["#6781F5", "#54A2FE"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text
                    style={[
                      Typography.styles.bodyLargeSemibold,
                      {
                        fontSize: moderateScale(14),
                        opacity: 0, // görünmez, sadece mask
                        textDecorationLine: "underline",
                        marginLeft: moderateScale(6),
                      },
                    ]}
                  >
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
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  topSafeArea: { flex: 0, backgroundColor: "#FFFFFF" },
  bottomSafeArea: { flex: 0, backgroundColor: "transparent" },
  gradientContainer: { flex: 1 },
  scrollContainer: { flex: 1 },
  scrollContent: { paddingBottom: verticalScale(160) },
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
  content: {
    paddingHorizontal: moderateScale(16),
    paddingBottom: verticalScale(40),
  },
  textContainer: { alignItems: "center", marginBottom: verticalScale(40) },
  formContainer: {},
  inputWrapper: {},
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
