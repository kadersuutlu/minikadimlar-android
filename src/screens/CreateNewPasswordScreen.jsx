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

// Responsive helper functions
const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const CreateNewPasswordScreen = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [touched, setTouched] = useState({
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
      password === confirmPassword
    );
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
    if (password.trim() !== "" || confirmPassword.trim() !== "") {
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
    <View style={styles.container}>
      <SafeAreaView style={styles.topSafeArea} edges={["top"]} />

      {/* Alt SafeArea - transparan (home indicator için) */}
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
              <Text
                style={[
                  Typography.styles.h5Medium,
                  {
                    marginBottom: verticalScale(8),
                    color: Colors.neutral[900],
                  },
                ]}
              >
                Yeni Şifre Oluştur
              </Text>
              <Text
                style={[
                  Typography.styles.body3,
                  {
                    marginBottom: verticalScale(32),
                    color: "#5E656D",
                    paddingRight: moderateScale(20),
                    lineHeight: moderateScale(
                      Typography.styles.body3.lineHeight
                    ),
                  },
                ]}
              >
                Yeni şifrenizi belirleyebilirsiniz.
              </Text>
            </View>

            {/* Form */}
            <View style={styles.formContainer}>
              <CustomInput
                label="Şifreniz"
                labelStyle={{
                  color: Colors.neutral[400],
                  fontSize: moderateScale(14),
                }}
                placeholder="Yeni Şifrenizi Girin"
                placeholderTextColor={Colors.neutral[300]}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);

                  // Confirm password kontrolü - sadece şifre eşleşmesi
                  if (
                    confirmPassword.trim() !== "" &&
                    text !== confirmPassword
                  ) {
                    setConfirmPasswordError("Girdiğiniz şifreler eşleşmiyor.");
                  } else if (
                    text === confirmPassword &&
                    confirmPassword.trim() !== ""
                  ) {
                    setConfirmPasswordError("");
                  }
                }}
                secureTextEntry
                showPasswordToggle
                required={true}
                style={{ marginBottom: 32 }} // 🔹 Inputlar arası boşluk 32px
              />

              <CustomInput
                label="Şifrenizin Tekrarı"
                labelStyle={{
                  color: Colors.neutral[400],
                  fontSize: moderateScale(14),
                }}
                placeholder="Lütfen Şifrenizi Tekrar Girin"
                placeholderTextColor={Colors.neutral[300]}
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);

                  if (touched.confirmPassword) {
                    if (text !== password) {
                      setConfirmPasswordError(
                        "Girdiğiniz şifreler eşleşmiyor."
                      );
                    } else {
                      setConfirmPasswordError("");
                    }
                  }
                }}
                onBlur={() => {
                  setTouched((p) => ({ ...p, confirmPassword: true }));
                  if (confirmPassword !== password) {
                    setConfirmPasswordError("Girdiğiniz şifreler eşleşmiyor.");
                  }
                }}
                secureTextEntry
                showPasswordToggle
                errorMessage={
                  touched.confirmPassword && confirmPasswordError
                    ? confirmPasswordError
                    : ""
                }
                errorTextStyle={[
                  Typography.styles.labelSmallRegular,
                  {
                    marginTop: verticalScale(8),
                    lineHeight: moderateScale(18), // g harfi için
                  },
                ]}
                required={true}
              />

              <View style={styles.buttonWrapper}>
                <CustomButton
                  title={getButtonTitle()}
                  variant={getButtonVariant()}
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
  topSafeArea: {
    flex: 0,
    backgroundColor: "#FFFFFF",
  },
  // Alt SafeArea - transparan (home indicator)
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
    left: moderateScale(16),
    top: verticalScale(24),
    zIndex: 1,
  },
  backIcon: {
    width: moderateScale(24),
    height: moderateScale(24),
    flexShrink: 0,
    tintColor: Colors.neutral[500],
    marginLeft: 0, // marginLeft kaldırıldı
  },

  logoContainer: {
    alignItems: "flex-start",
    justifyContent: "center",
    paddingLeft: moderateScale(16),
    marginTop: verticalScale(-30), // önceki -20 idi, biraz daha yukarı
  },
  logo: {
    width: moderateScale(width < 360 ? 40 : 60),
    height: moderateScale(width < 360 ? 70 : 90),
    flexShrink: 0,
    resizeMode: "contain",
    marginBottom: verticalScale(32), // önceki 42 idi, biraz azaltıldı
  },
  content: {
    paddingHorizontal: moderateScale(16),
    paddingBottom: verticalScale(40),
    marginTop: verticalScale(0), // yeni ekleme, içerikleri biraz yukarı çekiyor
  },

  buttonWrapper: {
    marginTop: verticalScale(68),
  },
});

export default CreateNewPasswordScreen;
