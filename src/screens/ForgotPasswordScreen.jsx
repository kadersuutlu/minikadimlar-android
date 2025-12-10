// screens/ForgotPasswordScreen.js
import React, { useState } from "react";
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
import AsyncStorage from "@react-native-async-storage/async-storage";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
} from "../utils/responsive";

// Components
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";

// Assets
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Logo from "../../assets/img/logo.svg";

const ForgotPasswordScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Form states
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [touched, setTouched] = useState(false);

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{3,}$/;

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
    if (touched) {
      setError(validateEmail(value));
    }
  };

  // Form validation
  const isFormValid = () => {
    return email.trim() !== "" && emailRegex.test(email);
  };

  // Handle submit
  const handleSubmit = async () => {
    setTouched(true);
    const validationError = validateEmail(email);

    if (validationError) {
      setError(validationError);
      return;
    }

    // Check if email exists in AsyncStorage
    try {
      const usersData = await AsyncStorage.getItem("users");
      const users = usersData ? JSON.parse(usersData) : [];
      const userExists = users.some(
        (user) => user.email.toLowerCase() === email.toLowerCase()
      );

      if (!userExists) {
        setError("Bu e-posta adresiyle kayıtlı bir hesap bulunamadı.");
        return;
      }

      // Email exists, navigate to success screen
      console.log("Şifre sıfırlama e-postası gönderildi:", email);
      navigation.navigate("EmailSentSuccess", { email });
    } catch (err) {
      console.error("Error checking email:", err);
      setError("Bir hata oluştu. Lütfen tekrar deneyin.");
    }
  };

  // Dynamic styles
  const dynamicStyles = {
    logoWidth: isSmallDevice ? moderateScale(40) : moderateScale(60),
    logoHeight: isSmallDevice ? moderateScale(70) : moderateScale(90),
  };

  // Variant belirleme
  const getInputVariant = () => {
    if (error) return "error";
    if (email.length > 0) return "filled";
    return "empty";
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
                <Text style={styles.title}>Şifremi Unuttum</Text>
                <Text style={styles.subtitle}>
                  E-mail adresinizi girin, şifre sıfırlama bağlantısı
                  gönderelim.
                </Text>
              </View>

              {/* Form */}
              <View style={styles.formContainer}>
                <CustomInput
                  variant={getInputVariant()}
                  label="E-Mail"
                  placeholder="E-Mail Adresinizi Girin"
                  value={email}
                  onChangeText={handleEmailChange}
                  keyboardType="email-address"
                  helperText={error}
                />
              </View>

              {/* Button */}
              <View style={styles.bottomButtonContainer}>
                <CustomButton
                  title="Devam Et"
                  variant={isFormValid() ? "active" : "disabled"}
                  onPress={handleSubmit}
                  disabled={!isFormValid()}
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
  // ==================== Container Styles ====================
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
    paddingBottom: verticalScale(40),
  },

  // ==================== Header Styles ====================
  header: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(4),
    paddingBottom: verticalScale(8),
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
    left: scale(16),
    zIndex: 1,
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: verticalScale(-30),
  },

  // ==================== Content Styles ====================
  content: {
    paddingHorizontal: scale(16),
  },
  textContainer: {
    alignItems: "center",
    marginBottom: verticalScale(32),
    marginTop: verticalScale(12),
  },
  title: {
    ...TextStyles.h4SemiBold,
    textAlign: "center",
    marginBottom: verticalScale(8),
    color: palette.gray900,
  },
  subtitle: {
    ...TextStyles.bodyLargeRegular,
    textAlign: "center",
    color: palette.gray400,
    lineHeight: moderateScale(22),
    paddingHorizontal: scale(20),
  },

  // ==================== Form Styles ====================
  formContainer: {},

  // ==================== Button Styles ====================
  bottomButtonContainer: {
    marginTop: verticalScale(40),
  },
  submitButton: {
    width: "100%",
  },
  submitButtonText: {
    ...TextStyles.h5Medium,
    color: palette.white,
    textAlign: "center",
  },
});

export default ForgotPasswordScreen;
