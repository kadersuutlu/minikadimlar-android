import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  ScrollView,
} from "react-native";
import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useNavigation } from "@react-navigation/native";
import ArrowLeft from "../../assets/icons/arrow-left.png";
import Logo from "../../assets/img/Vector.png";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";

const CreateNewPasswordScreen = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Hata & touched state
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({
    password: false,
    confirmPassword: false,
  });

  const navigation = useNavigation();

  const handleBackPress = () => {
    navigation.goBack();
  };

  // Form validation fonksiyonu
  const isFormValid = () => {
    return (
      password.trim() !== "" &&
      confirmPassword.trim() !== "" &&
      password === confirmPassword &&
      password.length >= 6 // Minimum şifre uzunluğu
    );
  };

  // Şifre uyuşma kontrolü
  const passwordsMatch = () => {
    return password === confirmPassword;
  };

  // Button variant belirleme
  const getButtonVariant = () => {
    if (isFormValid()) {
      return "active"; // Koyu mavi - form valid olduğunda
    }
    return "desible"; // Açık mavi - form invalid olduğunda
  };

  // Button title belirleme
  const getButtonTitle = () => {
    if (password.trim() === "" && confirmPassword.trim() === "") {
      return "Devam Et";
    } else if (isFormValid()) {
      return "Yeni Şifre Oluştur";
    } else {
      return "Devam Et";
    }
  };

  const handleSubmit = () => {
    if (isFormValid()) {
      // Şifre oluşturma işlemi
      console.log("Yeni şifre oluşturuldu");
      // Burada API çağrısı yapılabilir
    }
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
              <Text style={[Typography.styles.h5Medium, styles.title]}>
                Yeni Şifre Oluştur
              </Text>
              <Text style={[Typography.styles.body3, styles.subtitle]}>
                Yeni şifrenizi belirleyebilirsiniz.
              </Text>
            </View>

            {/* Form */}
            <View style={styles.formContainer}>
              <CustomInput
                label="Şifreniz "
                labelStyle={{ color: Colors.neutral[400], fontSize: 14 }}
                placeholder="Yeni Şifrenizi Girin"
                placeholderTextColor={Colors.neutral[300]}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (touched.password) {
                    if (!text.trim()) {
                      setErrors((p) => ({
                        ...p,
                        password: "Bu alan zorunludur",
                      }));
                    } else if (text.length < 6) {
                      setErrors((p) => ({
                        ...p,
                        password: "Şifre en az 6 karakter olmalıdır",
                      }));
                    } else {
                      setErrors((p) => {
                        const n = { ...p };
                        delete n.password;
                        return n;
                      });
                    }
                  }
                  // Confirm password kontrolü
                  if (
                    confirmPassword.trim() !== "" &&
                    text !== confirmPassword
                  ) {
                    setErrors((p) => ({
                      ...p,
                      confirmPassword: "Girdiğiniz şifreler eşleşmiyor.",
                    }));
                  } else if (
                    text === confirmPassword &&
                    confirmPassword.trim() !== ""
                  ) {
                    setErrors((p) => {
                      const n = { ...p };
                      delete n.confirmPassword;
                      return n;
                    });
                  }
                }}
                onBlur={() => {
                  setTouched((p) => ({ ...p, password: true }));
                  if (!password.trim()) {
                    setErrors((p) => ({
                      ...p,
                      password: "Bu alan zorunludur",
                    }));
                  } else if (password.length < 6) {
                    setErrors((p) => ({
                      ...p,
                      password: "Şifre en az 6 karakter olmalıdır",
                    }));
                  }
                }}
                secureTextEntry
                showPasswordToggle
                errorMessage={touched.password ? errors.password : undefined}
                required={true}
                style={{ marginBottom: 32 }}
              />

              <CustomInput
                label="Şifrenizin Tekrarı"
                labelStyle={{ color: Colors.neutral[400], fontSize: 14 }}
                placeholder="Lütfen Şifrenizi Tekrar Girin"
                placeholderTextColor={Colors.neutral[300]}
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (touched.confirmPassword) {
                    if (!text.trim()) {
                      setErrors((p) => ({
                        ...p,
                        confirmPassword: "Bu alan zorunludur",
                      }));
                    } else if (text !== password) {
                      setErrors((p) => ({
                        ...p,
                        confirmPassword: "Girdiğiniz şifreler eşleşmiyor.",
                      }));
                    } else {
                      setErrors((p) => {
                        const n = { ...p };
                        delete n.confirmPassword;
                        return n;
                      });
                    }
                  }
                }}
                onBlur={() => {
                  setTouched((p) => ({ ...p, confirmPassword: true }));
                  if (!confirmPassword.trim()) {
                    setErrors((p) => ({
                      ...p,
                      confirmPassword: "Bu alan zorunludur",
                    }));
                  } else if (confirmPassword !== password) {
                    setErrors((p) => ({
                      ...p,
                      confirmPassword: "Girdiğiniz şifreler eşleşmiyor.",
                    }));
                  }
                }}
                secureTextEntry
                showPasswordToggle
                errorMessage={
                  touched.confirmPassword ? errors.confirmPassword : undefined
                }
                required={true}
                style={{ marginBottom: 78 }}
              />

              <View style={styles.buttonWrapper}>
                <CustomButton
                  title={getButtonTitle()}
                  variant={getButtonVariant()}
                  onPress={handleSubmit}
                  disabled={!isFormValid()}
                  style={{ width: "100%" }}
                  textStyle={[Typography.styles.h5Medium, { color: "white" }]}
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

export default CreateNewPasswordScreen;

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
    flexShrink: 0,
    tintColor: Colors.neutral[700],
    marginLeft: 16,
  },
  logoContainer: { alignItems: "center", justifyContent: "center" },
  logo: {
    width: 80,
    height: 100,
    flexShrink: 0,
    resizeMode: "contain",
    marginBottom: 42,
  },

  // Content
  content: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  textContainer: {
    marginLeft: 16,
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    marginBottom: 32,
    color: "#5E656D",
  },
  formContainer: {
    marginLeft: 16,
  },
  buttonWrapper: {
    marginTop: 24,
  },
});
