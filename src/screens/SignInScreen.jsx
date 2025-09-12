import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import ArrowLeft from "../../assets/icons/arrow-left.png";
import Logo from "../../assets/img/Vector.png";
import { useNavigation } from "@react-navigation/native";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";

const SignInScreen = () => {
  const navigation = useNavigation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState({});

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleSubmit = () => {
    if (!password.trim()) {
      setTouched({ password: true });
      return;
    }
    console.log("Login:", { email, password });
    navigation.navigate("AddYourFirstBabyScreen");
  };

  const isFormValid = () => {
    return password.trim().length > 0;
  };

  const getPasswordBorderColor = () => {
    if (touched.password && !password.trim()) {
      return "#D03E3E"; // Kırmızı - şifre boş
    }
    return Colors.neutral?.[200] || "#CCCCCC"; // Normal gri
  };

  return (
    <LinearGradient
      colors={["#FFFFFF", "#FCEDF0"]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleBackPress}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <Image source={ArrowLeft} style={styles.backIcon} />
          </TouchableOpacity>

          <View style={styles.logoContainer}>
            <Image source={Logo} style={styles.logo} />
          </View>
        </View>

        {/* Content */}
        <ScrollView
          style={styles.scrollContainer}
          contentContainerStyle={{ paddingBottom: 160 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <View style={styles.textContainer}>
              <Text style={[Typography.styles.h4Semibold, styles.title]}>
                Giriş Yap
              </Text>
              <Text style={[Typography.styles.body1, styles.subtitle]}>
                Lütfen Üyelik Bilgilerinizi Girin
              </Text>
            </View>

            <View style={styles.formContainer}>
              <CustomInput
                label="E-Mail"
                labelStyle={[Typography.styles.labelMedium]}
                placeholder="E-Mail Adresinizi Girin"
                placeholderTextColor={Colors.neutral[300]}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                inputContainerStyle={{
                  borderColor: Colors.neutral?.[200] || "#CCCCCC", // Email her zaman gri
                }}
              />

              {/* Password input container */}
              <View>
                <CustomInput
                  label="Şifre"
                  labelStyle={[
                    Typography.styles.labelMedium,
                    { marginBottom: 8 },
                  ]}
                  style={{ marginBottom: 4 }}
                  placeholder="Şifrenizi Girin"
                  placeholderTextColor={Colors.neutral[300]}
                  value={password}
                  onChangeText={setPassword}
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, password: true }))
                  }
                  secureTextEntry
                  showPasswordToggle
                  inputContainerStyle={{
                    borderColor: getPasswordBorderColor(), // Sadece şifre için border kontrolü
                  }}
                />

                {/* Hata mesajı ve Forgot Password aynı satırda */}
                <View style={styles.passwordFooter}>
                  <Text
                    style={[
                      Typography.styles.labelSmallRegular,
                      styles.errorText,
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
                        styles.forgotpassword,
                      ]}
                    >
                      Şifremi unuttum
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
            textStyle={[Typography.styles.h5Medium, { color: "white" }]}
          />
          <View style={styles.subContent}>
            <Text style={styles.subText}>Hesabınız Yok Mu?</Text>
            <TouchableOpacity onPress={() => navigation.navigate("SignUp")}>
              <Text
                style={[Typography.styles.bodyLargeSemibold, styles.linkText]}
              >
                Kayıt Ol
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

export default SignInScreen;

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContainer: { flex: 1 },

  // Header
  header: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
    justifyContent: "center",
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    position: "absolute",
    left: 24,
  },
  backIcon: {
    width: 24,
    height: 24,
    tintColor: Colors.neutral[500],
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: -10,
  },
  logo: {
    width: 100,
    height: 120,
    resizeMode: "contain",
  },

  // Content
  content: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  textContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  title: {
    textAlign: "center",
    color: Colors.neutral[800],
    marginBottom: 8,
  },
  subtitle: {
    textAlign: "center",
    color: Colors.neutral[400],
    lineHeight: 22,
  },
  formContainer: {
    gap: 16,
  },

  // Password footer
  passwordFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    minHeight: 20,
  },
  errorText: {
    color: "#D03E3E",
  },
  forgotpassword: {
    color: Colors.neutral[500],
    textDecorationLine: "underline",
    fontSize: 14,
  },

  // Fixed bottom
  buttonWrapper: {
    position: "absolute",
    left: 24,
    right: 24,
    bottom: 40,
    alignItems: "stretch",
  },
  subContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
  },
  subText: {
    fontFamily: "Montserrat-Regular",
    fontSize: 14,
    fontWeight: "400",
    lineHeight: 20,
    letterSpacing: -0.28,
    color: "#4A4849",
  },
  linkText: {
    fontSize: 14,
    textDecorationLine: "underline",
    color: Colors.primary[500],
    fontWeight: "600",
    marginLeft: 6,
  },
  eyeIcon: {
    width: 18,
    height: 13,
    flexShrink: 0,
    aspectRatio: 18 / 13,
    tintColor: Colors.neutral[500],
  },
});
