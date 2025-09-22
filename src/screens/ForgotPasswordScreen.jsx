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
import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Logo from "../../assets/img/logo.svg";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";

const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const ForgotPasswordScreen = () => {
  const navigation = useNavigation();

  const [email, setEmail] = useState("");
  // Katı email validation - domain extension kontrolü ile
  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = (text) => {
    setEmail(text);
    // Sadece email değerini set ediyoruz, hata mesajı yok
  };

  const handleSubmit = async () => {
    if (!isValidEmail(email)) {
      return; // Sadece işlemi durdur, hata mesajı gösterme
    }

    try {
      console.log("Şifre sıfırlama e-postası gönderildi:", email);
      navigation.navigate("EmailSentSuccessMessage");
    } catch (error) {
      console.error("Hata:", error);
      alert("Bir hata oluştu, lütfen tekrar deneyin");
    }
  };

  const handleBackPress = () => navigation.goBack();

  const isFormValid = () => {
    return email.trim().length > 0 && isValidEmail(email);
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
            {/* Title */}
            <View style={styles.textContainer}>
              <Text style={[Typography.styles.h5Medium, styles.title]}>
                Şifremi Unuttum
              </Text>
              <Text
                style={[Typography.styles.bodyMediumRegular, styles.subtitle]}
              >
                Şifre yenileme linkini gönderebilmemez için e-{"\n"}mail
                adresinize ihtiyacımız var.
              </Text>
            </View>

            {/* Form */}
            <View style={styles.formContainer}>
              <CustomInput
                label="E-Mail"
                labelStyle={[
                  Typography.styles.labelMedium,
                  { marginBottom: verticalScale(8) },
                ]}
                placeholder="E-Mail Adresinizi Girin"
                placeholderTextColor="#868C91"
                value={email}
                onChangeText={handleEmailChange}
                keyboardType="email-address"
                inputContainerStyle={{
                  borderColor: Colors.neutral?.[200] || "#CCCCCC",
                }}
              />

              <View style={styles.buttonWrapper}>
                <CustomButton
                  title="Link Gönder"
                  variant={isFormValid() ? "active" : "desible"}
                  onPress={handleSubmit}
                  disabled={!isFormValid()}
                  style={{ width: "100%" }}
                  textStyle={[
                    Typography.styles.h5Medium,
                    { color: "white", textAlign: "center" },
                  ]}
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  topSafeArea: { flex: 0, backgroundColor: "#FFFFFF" },
  bottomSafeArea: { flex: 0, backgroundColor: "transparent" },
  gradientContainer: { flex: 1 },
  scrollContainer: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: verticalScale(40) },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: moderateScale(16),
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(16),
    position: "relative",
  },
  backButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: moderateScale(20),
    backgroundColor: "rgba(255,255,255,0.3)",
    position: "absolute",
    left: moderateScale(16),
    zIndex: 1,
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
  textContainer: { marginBottom: verticalScale(32) },
  title: { marginBottom: verticalScale(8), color: Colors.neutral[900] },
  subtitle: { marginBottom: verticalScale(4), lineHeight: moderateScale(20) },

  formContainer: { gap: verticalScale(16) },
  inputWrapper: {
    // Email input wrapper
  },
  errorContainer: {
    marginTop: verticalScale(8),
    minHeight: moderateScale(20),
  },
  errorText: {
    ...Typography.styles.labelSmallRegular,
    color: "#D03E3E",
    fontSize: moderateScale(12),
    lineHeight: moderateScale(18),
  },
  buttonWrapper: { marginTop: verticalScale(24) },
});

export default ForgotPasswordScreen;
