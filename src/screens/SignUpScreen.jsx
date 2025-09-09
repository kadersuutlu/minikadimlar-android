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
  const [kvkkAccepted, setKvkkAccepted] = useState(false);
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
        if (!value.trim()) return "Bu alan zorunludur";
        return undefined;
      case "email":
        if (!value.trim()) return "Bu alan zorunludur";
        if (!emailRegex.test(value))
          return "Lütfen geçerli bir e-mail adresi giriniz";
        return undefined;
      case "password":
        if (!value.trim()) return "Bu alan zorunludur";
        if (value.length < 6) return "Şifre en az 6 karakter olmalıdır";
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
              <Text style={[Typography.styles.h1Bold, styles.title]}>
                Kayıt Ol
              </Text>
              <Text style={[Typography.styles.body1, styles.subtitle]}>
                Hesabınızı oluşturun ve hemen başlayın!
              </Text>
            </View>

            {/* Form */}
            <View style={styles.formContainer}>
              <CustomInput
                label="Ad-Soyad"
                value={name}
                onChangeText={(t) => handleChange("name", t)}
                onBlur={() => handleBlur("name")}
                errorMessage={touched.name ? errors.name : undefined}
                required
              />

              <CustomInput
                label="E-Mail"
                placeholder="Mail Adresinizi Girin"
                value={email}
                onChangeText={(t) => handleChange("email", t)}
                onBlur={() => handleBlur("email")}
                keyboardType="email-address"
                errorMessage={touched.email ? errors.email : undefined}
                required
              />

              <CustomInput
                label="Telefon numarası"
                placeholder="+90 (5__) ___ __ __"
                value={number}
                onChangeText={(t) => handleChange("number", t)}
                keyboardType="phone-pad"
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
                      'ni okudum, onaylıyorum.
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
                      'ni okudum, onaylıyorum.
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
                variant={isFormValid() ? "gradient1" : "primary"}
                onPress={handleSubmit}
                disabled={!isFormValid()}
                style={styles.submitButton}
              />

              <View style={styles.subContent}>
                <Text style={styles.subText}>Hesabınız Var Mı?</Text>
                <TouchableOpacity onPress={() => navigation.navigate("SignIn")}>
                  <Text style={styles.linkText}>Giriş Yap!</Text>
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
    tintColor: Colors.neutral[700],
  },
  logoContainer: { alignItems: "center", justifyContent: "center" },
  logo: { width: 80, height: 100, resizeMode: "contain" },

  content: { paddingHorizontal: 24 },

  textContainer: {
    alignItems: "center",
    marginBottom: 32,
    marginTop: 16,
  },
  title: { textAlign: "center", color: Colors.neutral[800], marginBottom: 8 },
  subtitle: { textAlign: "center", color: Colors.neutral[600], lineHeight: 22 },

  formContainer: { gap: 20 },

  checkboxContainer: { gap: 16, marginTop: 8 },
  agreementText: {
    flex: 1,
    fontSize: 14,
    color: Colors.neutral[600],
    lineHeight: 20,
  },
  kvkkUnderlined: {
    textDecorationLine: "underline",
    textDecorationColor: Colors.neutral[800],
    fontWeight: "600",
    color: Colors.neutral[800],
  },

  bottomButtonContainer: { marginTop: 32 },
  submitButton: { width: "100%" },
  subContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
  },
  subText: { fontSize: 14, color: Colors.neutral[700] },
  linkText: {
    fontSize: 14,
    color: Colors.primary[500],
    fontWeight: "600",
    marginLeft: 6,
  },
});
