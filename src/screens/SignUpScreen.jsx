import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import ArrowLeft from "../../assets/icons/arrow-left.png";
import Logo from "../../assets/img/Vector.png";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import CustomInput from "../components/CustomInput";
import CustomCheckbox from "../components/CustomCheckbox";
import CustomButton from "../components/CustomButton";

const SignUpScreen = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [kvkkAccepted, setKvkkAccepted] = useState(true); // İlk checkbox işaretli başlıyor
  const [userAgreement, setUserAgreement] = useState(false);
  const [privacyPolicy, setPrivacyPolicy] = useState(false);

  // Hata & touched state
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    number: false,
  });

  const navigation = useNavigation();

  const handleBackPress = () => {
    navigation.goBack();
  };

  // Validation rules
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validateField = (field, value) => {
    switch (field) {
      case "name":
        return undefined;
      case "email":
        if (!emailRegex.test(value))
          return "Lütfen geçerli bir e-mail adresi giriniz";
        return undefined;
      case "password":
        return undefined;
      default:
        return undefined;
    }
  };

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

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const value =
      field === "name"
        ? name
        : field === "email"
        ? email
        : field === "password"
        ? password
        : number;

    const error = validateField(field, value);
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const isFormValid = () => {
    const isNameValid = !validateField("name", name);
    const isEmailValid = !validateField("email", email);
    const isPasswordValid = !validateField("password", password);
    const areTermsAccepted = kvkkAccepted && userAgreement && privacyPolicy;
    return isNameValid && isEmailValid && isPasswordValid && areTermsAccepted;
  };

  const handleSubmit = () => {
    if (!isFormValid()) {
      alert("Lütfen formdaki hataları düzeltin.");
      return;
    }

    const userData = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: password,
      phone: number.trim(),
      acceptedTerms: {
        kvkk: kvkkAccepted,
        userAgreement: userAgreement,
        privacyPolicy: privacyPolicy,
      },
    };

    console.log("Kayıt verisi:", userData);
    navigation.navigate("Dashboard");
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
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {/* Title */}
            <View style={styles.textContainer}>
              <Text style={[Typography.styles.h4Semibold, styles.title]}>
                Kayıt Ol
              </Text>
              <Text style={[Typography.styles.body1, styles.subtitle]}>
                Hesabınızı oluşturun ve hemen başlayın!
              </Text>
            </View>

            {/* Form */}
            <View style={styles.formContainer}>
              <CustomInput
                label="Ad Soyad"
                value={name}
                onChangeText={(t) => handleChange("name", t)}
                onBlur={() => handleBlur("name")}
                errorMessage={touched.name ? errors.name : undefined}
                required
                labelStyle={[Typography.styles.labelMedium]}
              />

              <CustomInput
                label="E-Mail"
                placeholder="E-Mail Adresinizi Girin"
                placeholderTextColor={Colors.neutral[300]}
                value={email}
                onChangeText={(t) => handleChange("email", t)}
                onBlur={() => handleBlur("email")}
                keyboardType="email-address"
                errorMessage={touched.email ? errors.email : undefined}
                required
                labelStyle={[Typography.styles.labelMedium]}
              />

              <CustomInput
                label="Telefon Numarası"
                placeholder="+90 (5__) ___ __ __"
                placeholderTextColor={Colors.neutral[300]}
                value={number}
                onChangeText={(t) => handleChange("number", t)}
                keyboardType="phone-pad"
                labelStyle={[Typography.styles.labelMedium]}
              />

              <CustomInput
                label="Şifre"
                placeholder="Şifrenizi Belirleyin"
                value={password}
                onChangeText={(t) => handleChange("password", t)}
                onBlur={() => handleBlur("password")}
                secureTextEntry
                showPasswordToggle
                errorMessage={touched.password ? errors.password : undefined}
                required
                labelStyle={[Typography.styles.labelMedium]}
                placeholderTextColor={Colors.neutral[300]}
                eyeIconStyle={styles.eyeIcon}
              />

              {/* Checkboxlar */}
              <View style={styles.checkboxContainer}>
                <CustomCheckbox
                  checked={kvkkAccepted}
                  onPress={() => setKvkkAccepted(!kvkkAccepted)}
                  labelComponent={
                    <Text style={styles.agreementText}>
                      <Text style={styles.kvkkUnderlined}>KVKK</Text> metnini
                      okudum, onaylıyorum.*
                    </Text>
                  }
                  useGradient
                />

                <CustomCheckbox
                  checked={userAgreement}
                  onPress={() => setUserAgreement(!userAgreement)}
                  labelComponent={
                    <Text style={styles.agreementText}>
                      <Text style={styles.kvkkUnderlined}>
                        Kullanıcı Sözleşmesi
                      </Text>
                      'ni okudum, onaylıyorum.*
                    </Text>
                  }
                  useGradient
                />

                <CustomCheckbox
                  checked={privacyPolicy}
                  onPress={() => setPrivacyPolicy(!privacyPolicy)}
                  labelComponent={
                    <Text style={styles.agreementText}>
                      <Text style={styles.kvkkUnderlined}>
                        Gizlilik Sözleşmesi
                      </Text>
                      'ni okudum, onaylıyorum.*
                    </Text>
                  }
                  useGradient
                />
              </View>
            </View>

            {/* Button & footer */}
            <View style={styles.bottomButtonContainer}>
              <CustomButton
                title="Devam Et"
                variant={isFormValid() ? "active" : "desible"}
                onPress={handleSubmit}
                disabled={!isFormValid()}
                style={styles.submitButton}
                textStyle={[
                  Typography.styles.h5Medium,
                  {
                    color: "white",
                    textAlign: "center",
                    textAlignVertical: "center",
                  },
                ]}
              />

              <View style={styles.subContent}>
                <Text style={styles.subText}>Zaten Hesabın Var Mı?</Text>
                <TouchableOpacity onPress={() => navigation.navigate("SignIn")}>
                  <Text
                    style={[
                      Typography.styles.bodyLargeSemibold,
                      styles.linkText,
                    ]}
                  >
                    Giriş Yap
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

export default SignUpScreen;

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContainer: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 40 },

  header: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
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
    zIndex: 1,
  },
  backIcon: {
    width: 24,
    height: 24,
    tintColor: Colors.neutral[500],
  },
  logoContainer: { alignItems: "center", justifyContent: "center" },
  logo: { width: 80, height: 100, resizeMode: "contain" },

  content: { paddingHorizontal: 24 },

  textContainer: {
    alignItems: "center",
    marginBottom: 24,
    marginTop: 16,
  },
  title: { marginBottom: 8 },

  formContainer: { gap: 6 }, // 12'den 6'ya düşürüldü - sıkışık spacing

  checkboxContainer: {
    gap: 12, // 8'den 12'ye çıkarıldı - checkbox'lar arası biraz daha açık
    marginTop: 16, // 8'den 16'ya çıkarıldı - form ile checkbox'lar arası daha açık
  },
  agreementText: {
    flex: 1,
    fontSize: 14,
    color: "#868C91", // Figma'daki Neutral/300 rengi
    lineHeight: 20,
    fontFamily: "Montserrat-Regular",
    fontWeight: "400",
  },
  kvkkUnderlined: {
    textDecorationLine: "underline",
    textDecorationColor: "#5E656D",
    fontWeight: "400", // 600'den 400'e düştü
    color: "#5E656D", // Aynı renk tutarlılığı için
  },

  bottomButtonContainer: { marginTop: 24 }, // 28'den 24'e düştü
  submitButton: { width: "100%" },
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
