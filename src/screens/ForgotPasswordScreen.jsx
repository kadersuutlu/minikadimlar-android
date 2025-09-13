import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  ScrollView,
  Dimensions,
  Platform,
  StatusBar,
} from "react-native";
import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import ArrowLeft from "../../assets/icons/arrow-left.png";
import Logo from "../../assets/img/Vector.png";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";

// Responsive helper functions
const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const ForgotPasswordScreen = () => {
  const navigation = useNavigation();

  const handleBackPress = () => {
    navigation.goBack();
  };

  const [email, setEmail] = useState("");
  const [isEmailValid, setIsEmailValid] = useState(false);

  const handleEmailChange = (text) => {
    setEmail(text);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    setIsEmailValid(emailRegex.test(text));
  };

  const handleSubmit = async () => {
    if (!isEmailValid) return;

    try {
      console.log("Şifre sıfırlama e-postası gönderildi:", email);
      navigation.navigate("EmailSentSuccessMessage");
    } catch (error) {
      console.error("Hata:", error);
      alert("Bir hata oluştu, lütfen tekrar deneyin");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        backgroundColor={Platform.OS === "android" ? "#FFFFFF" : "transparent"}
        barStyle="dark-content"
      />

      <LinearGradient
        colors={["#FFFFFF", "#FCEDF0"]}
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
              <Text
                style={[
                  Typography.styles.h5Medium,
                  {
                    marginBottom: verticalScale(8),
                    color: Colors.neutral[900],
                  },
                ]}
              >
                Şifremi Unuttum
              </Text>
              <Text
                style={[
                  Typography.styles.bodyMediumRegular,
                  {
                    marginBottom: verticalScale(32),
                    paddingRight: moderateScale(20),
                    lineHeight: moderateScale(20),
                  },
                ]}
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
                placeholder="E-Mail adresinizi girin"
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
                  variant={isEmailValid ? "active" : "desible"}
                  onPress={handleSubmit}
                  disabled={!isEmailValid}
                  style={{ width: "100%" }}
                  textStyle={[
                    Typography.styles.h5Medium,
                    {
                      color: "white",
                      textAlign: "center",
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  gradientContainer: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: verticalScale(40),
  },

  header: {
    paddingHorizontal: moderateScale(24),
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(16),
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
    left: moderateScale(24),
    zIndex: 1,
  },
  backIcon: {
    width: moderateScale(24),
    height: moderateScale(24),
    flexShrink: 0,
    tintColor: Colors.neutral[500],
    marginLeft: moderateScale(16),
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: moderateScale(width < 360 ? 70 : 80),
    height: moderateScale(width < 360 ? 90 : 100),
    flexShrink: 0,
    resizeMode: "contain",
    marginBottom: verticalScale(42),
  },

  // Content
  content: {
    paddingHorizontal: moderateScale(24),
    paddingBottom: verticalScale(40),
  },
  textContainer: {
    marginLeft: moderateScale(16),
  },
  formContainer: {
    marginLeft: moderateScale(16),
  },
  buttonWrapper: {
    marginTop: verticalScale(24),
  },
});

export default ForgotPasswordScreen;
