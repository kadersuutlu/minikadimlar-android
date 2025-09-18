import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Dimensions,
  Platform,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import Logo from "../../assets/img/logo.svg";
import Star from "../../assets/img/star.svg";
import StarFull from "../../assets/img/StarFull.svg";
import CustomButton from "../components/CustomButton";

const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const SignUpSignInScreen = ({ navigation }) => {
  const handleSignUp = () => navigation.navigate("SignUp");
  const handleSignIn = () => navigation.navigate("SignIn");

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
        {/* Decorative Elements - Yıldızlar */}
        <View style={styles.decorativeContainer}>
          <View style={styles.starLeftContainer}>
            <Star width={moderateScale(70)} height={moderateScale(68)} />
          </View>

          <View style={styles.starRightContainer}>
            <StarFull width={moderateScale(70)} height={moderateScale(68)} />
          </View>
        </View>

        <View style={styles.content}>
          {/* Logo - SVG prop'ları ile */}
          <View style={styles.logoContainer}>
            <Logo width={moderateScale(200)} height={moderateScale(260)} />
          </View>

          {/* Gradient Title */}
          <View style={styles.textContainer}>
            <MaskedView
              style={styles.maskedViewContainer}
              maskElement={
                <Text style={[Typography.styles.h1Semibold, styles.maskText]}>
                  Hoş Geldiniz
                </Text>
              }
            >
              <LinearGradient
                colors={["#6481F6", "#EA7589"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientFill}
              />
            </MaskedView>

            <Text
              style={[
                Typography.styles.bodyLargeRegular,
                {
                  textAlign: "center",
                  paddingHorizontal: moderateScale(width < 360 ? 16 : 20),
                  color: "#4D4D4D",
                },
              ]}
            >
              Bebeğiniz büyürken, biz de sizin yol arkadaşınız olalım
            </Text>
          </View>

          {/* Buttons */}
          <View style={styles.buttonsContainer}>
            <CustomButton
              title="Kayıt Ol"
              variant="active"
              onPress={handleSignUp}
              style={styles.signUpButton}
              textStyle={[Typography.styles.h5Medium, { color: "white" }]}
            />

            {/* Gradient Border Button */}
            <View style={styles.gradientBorderContainer}>
              <LinearGradient
                colors={["#6781F5", "#54A2FE"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientBorder}
              >
                <TouchableOpacity
                  style={styles.innerButton}
                  onPress={handleSignIn}
                  activeOpacity={0.8}
                >
                  <MaskedView
                    style={styles.maskedViewButton}
                    maskElement={
                      <Text
                        style={[Typography.styles.h5Medium, styles.maskedText]}
                      >
                        Giriş Yap
                      </Text>
                    }
                  >
                    <LinearGradient
                      colors={["#6781F5", "#54A2FE"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.maskedGradient}
                    />
                  </MaskedView>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  topSafeArea: {
    flex: 0,
    backgroundColor: "#FFFFFF",
  },
  bottomSafeArea: {
    flex: 0,
    backgroundColor: "transparent",
  },
  gradientContainer: { flex: 1 },
  decorativeContainer: {
    position: "absolute",
    width: "100%",
    height: "100%",
    zIndex: 1,
  },
  content: {
    flex: 1,
    zIndex: 2,
    justifyContent: "space-between",
    paddingHorizontal: moderateScale(24),
    paddingVertical: verticalScale(40),
  },
  logoContainer: { alignItems: "center" },
  // logo style'ı kaldırıldı - artık gerek yok
  textContainer: { alignItems: "center" },
  maskedViewContainer: {
    width: "100%",
    height: moderateScale(60),
    justifyContent: "center",
    alignItems: "center",
  },
  maskText: {
    color: "#000",
    textAlign: "center",
    backgroundColor: "transparent",
  },
  gradientFill: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  buttonsContainer: { width: "100%", marginBottom: verticalScale(20) },
  signUpButton: { width: "100%", marginBottom: verticalScale(16) },
  gradientBorderContainer: { width: "100%" },
  gradientBorder: { borderRadius: moderateScale(24), padding: 0.5 },
  innerButton: {
    backgroundColor: "#FFF",
    borderRadius: moderateScale(23),
    paddingVertical: 0,
    justifyContent: "center",
    height: moderateScale(48),
  },
  maskedViewButton: {
    flex: 1,
    height: "100%",
    justifyContent: "center",
  },
  maskedText: {
    color: "black",
    textAlign: "center",
    backgroundColor: "transparent",
    lineHeight: moderateScale(40),
  },
  maskedGradient: {
    flex: 1,
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },

  // Yıldız pozisyonları
  starLeftContainer: {
    position: "absolute",
    bottom: verticalScale(200),
    left: scale(30),
    zIndex: 1,
  },
  starRightContainer: {
    position: "absolute",
    top: verticalScale(280),
    right: scale(18),

    zIndex: 1,
  },
});

export default SignUpSignInScreen;
