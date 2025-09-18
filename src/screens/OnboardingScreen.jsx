import {
  View,
  StyleSheet,
  Text,
  Dimensions,
  Platform,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import Logo from "../../assets/img/logo.svg";
import Flower1 from "../../assets/img/flower1.svg";
import Flower2 from "../../assets/img/flower2.svg";
import Bottle from "../../assets/img/streamline-cyber-color_baby-milk-bottle.svg";
import Star from "../../assets/img/star.svg";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import CustomButton from "../components/CustomButton";

// Responsive helper functions
const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

// Platform-specific safe area calculations
const getTopSafeArea = () => {
  if (Platform.OS === "android") {
    return StatusBar.currentHeight || 0;
  }
  return 0; // SafeAreaView handles iOS
};

const OnboardingScreen = ({ navigation }) => {
  const handleGetStarted = () => {
    navigation.navigate("SignUpSignIn");
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.topSafeArea} edges={["top"]} />
      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
      <StatusBar backgroundColor="transparent" barStyle="dark-content" />

      <LinearGradient
        colors={["#FFFFFF", "#FCEDF0"]}
        locations={[0.38, 0.89]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradientContainer}
      >
        {/* Decorative Elements */}
        <View style={styles.decorativeContainer}>
          {/* SVG'ler için width/height prop'ları + position style'ları */}
          <View style={styles.topRightFlowerContainer}>
            <Flower2 width={moderateScale(68)} height={moderateScale(70)} />
          </View>

          <View style={styles.bottomLeftFlowerContainer}>
            <Flower1 width={moderateScale(68)} height={moderateScale(70)} />
          </View>

          <View style={styles.rightBottleContainer}>
            <Bottle width={moderateScale(63)} height={moderateScale(63)} />
          </View>

          {/* Stars */}
          <View style={styles.starLeftContainer}>
            <Star width={moderateScale(70)} height={moderateScale(68)} />
          </View>

          <View style={styles.starRightContainer}>
            <Star width={moderateScale(70)} height={moderateScale(68)} />
          </View>
        </View>

        {/* Main Content */}
        <View style={styles.content}>
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Logo width={moderateScale(160)} height={moderateScale(210)} />
          </View>

          {/* Text Content */}
          <View style={styles.textContainer}>
            {/* Gradient Title with MaskedView */}
            <MaskedView
              maskElement={
                <Text
                  style={[
                    Typography.styles.h1Semibold,
                    { color: "black" },
                    { textAlign: "center" },
                  ]}
                >
                  Minik Adımlar
                </Text>
              }
            >
              <LinearGradient
                colors={["#6481F6", "#EA7589"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.titleGradient}
              />
            </MaskedView>

            <Text
              style={[
                Typography.styles.h5Regular,
                {
                  textAlign: "center",
                  marginTop: verticalScale(16),
                  paddingHorizontal: moderateScale(width < 360 ? 16 : 20),
                  color: "#4E4E4E",
                  lineHeight: moderateScale(
                    Typography.styles.h5Regular.lineHeight
                  ),
                },
              ]}
            >
              {width < 360
                ? "Bebeğiniz büyürken, biz de sizin\nyol arkadaşınız olalım"
                : "Bebeğiniz büyürken, biz de sizin\nyol arkadaşınız olalım"}
            </Text>
          </View>

          {/* Button */}
          <View style={styles.buttonContainer}>
            <CustomButton
              title="Devam Et"
              variant="active"
              onPress={handleGetStarted}
              style={styles.button}
              textStyle={[
                Typography.styles.h5Medium,
                {
                  textAlign: "center",
                  color: "#ffff",
                },
              ]}
            />
          </View>
        </View>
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
  bottomSafeArea: {
    flex: 0,
    backgroundColor: "transparent",
  },
  gradientContainer: {
    flex: 1,
  },
  decorativeContainer: {
    position: "absolute",
    width: "100%",
    height: "100%",
    zIndex: 1,
  },

  // SVG container'ları için position style'ları
  topRightFlowerContainer: {
    position: "absolute",
    top: verticalScale(18),
    right: scale(30),
  },
  bottomLeftFlowerContainer: {
    position: "absolute",
    top: verticalScale(268),
    left: scale(33),
  },
  rightBottleContainer: {
    position: "absolute",
    top: verticalScale(280),
    right: scale(56),
  },
  starLeftContainer: {
    position: "absolute",
    top: verticalScale(560), // Figma'daki Y değeri
    left: scale(6), // Figma'daki X değeri
  },
  starRightContainer: {
    position: "absolute",
    top: verticalScale(380), // Bu değeri ayarlaman gerekebilir
    right: scale(12),
  },

  content: {
    flex: 1,
    zIndex: 2,
    paddingHorizontal: moderateScale(24),
    paddingTop: verticalScale(60),
    justifyContent: "space-between",
    alignItems: "center",
  },
  logoContainer: {
    alignItems: "center",
    marginTop: verticalScale(width < 360 ? 20 : 40),
  },
  textContainer: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  titleGradient: {
    width: moderateScale(280),
    height: moderateScale(Typography.styles.h1Semibold.lineHeight),
    justifyContent: "center",
    alignItems: "center",
  },
  buttonContainer: {
    width: "100%",
    paddingBottom: verticalScale(20),
    marginBottom: 34,
  },
  button: {
    width: "100%",
    alignSelf: "center",
  },
});

export default OnboardingScreen;
