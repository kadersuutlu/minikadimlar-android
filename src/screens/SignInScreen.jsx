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
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleSubmit = async () => {
    if (!email.trim()) {
      alert("Lütfen e-mail adresinizi girin");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert("Lütfen geçerli bir e-mail adresi girin");
      return;
    }
    if (!password || password.length < 6) {
      alert("Şifre en az 6 karakter olmalıdır");
      return;
    }
    console.log("Login:", { email, password });
  };

  const isFormValid = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isEmailValid = email.trim() && emailRegex.test(email);
    const isPasswordValid = password.length >= 6;
    return isEmailValid && isPasswordValid;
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

        {/* Header with back button & centered logo */}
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
          contentContainerStyle={{ paddingBottom: 160 }} // sabit buton için boşluk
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
                onChangeText={(text) => {
                  setEmail(text);
                  if (touched.email) {
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!text.trim()) {
                      setErrors((p) => ({ ...p, email: "Bu alan zorunludur" }));
                    } else if (!emailRegex.test(text)) {
                      setErrors((p) => ({
                        ...p,
                        email: "Lütfen geçerli bir e-mail adresi girin",
                      }));
                    } else {
                      setErrors((p) => {
                        const n = { ...p };
                        delete n.email;
                        return n;
                      });
                    }
                  }
                }}
                onBlur={() => {
                  setTouched((p) => ({ ...p, email: true }));
                  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                  if (!email.trim()) {
                    setErrors((p) => ({ ...p, email: "Bu alan zorunludur" }));
                  } else if (!emailRegex.test(email)) {
                    setErrors((p) => ({
                      ...p,
                      email: "Lütfen geçerli bir e-mail adresi girin",
                    }));
                  }
                }}
                keyboardType="email-address"
                errorMessage={touched.email ? errors.email : undefined}
                required
              />

              <CustomInput
                label="Şifre"
                labelStyle={[
                  Typography.styles.labelMedium,
                  { marginBottom: 8 },
                ]}
                style={{ marginBottom: 4 }}
                placeholder="Şifrenizi Belirleyin"
                placeholderTextColor={Colors.neutral[300]}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (touched.password) {
                    if (text.length < 6) {
                      setErrors((p) => ({
                        ...p,
                        password: "Şifrenizi eksik ya da hatalı girdiniz.",
                      }));
                    } else {
                      setErrors((p) => {
                        const n = { ...p };
                        delete n.password;
                        return n;
                      });
                    }
                  }
                }}
                onBlur={() => {
                  setTouched((p) => ({ ...p, password: true }));
                  if (password.length < 6) {
                    setErrors((p) => ({
                      ...p,
                      password: "Şifrenizi eksik ya da hatalı girdiniz.",
                    }));
                  }
                }}
                secureTextEntry
                showPasswordToggle
                errorMessage={touched.password ? errors.password : undefined}
                required
              />
              <TouchableOpacity
                onPress={() => navigation.navigate("ForgotPassword")}
              >
                <Text style={[Typography.fonts.regular, styles.forgotpassword]}>
                  Şifremi unuttum
                </Text>
              </TouchableOpacity>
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
  forgotpassword: {
    textDecorationLine: "underline",
    color: "#5E656D",
    textAlign: "right",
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
    marginTop: 12,
  },
  subText: {
    fontSize: 14,
    color: Colors.neutral[700],
  },
  linkText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: "600",
    marginLeft: 6,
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
  // 👁️ göz ikonu style
  eyeIcon: {
    width: 18,
    height: 13,
    flexShrink: 0,
    aspectRatio: 18 / 13,
    tintColor: Colors.neutral[500], // stroke gibi davranır
  },
});
