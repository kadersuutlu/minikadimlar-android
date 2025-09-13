import React from "react";
import {
  View,
  StyleSheet,
  Text,
  Image,
  Dimensions,
  Platform,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import Logo from "../../assets/img/Vector.png";
import Flower1 from "../../assets/img/Flower1.png";
import Flower2 from "../../assets/img/Flower2.png";
import Bottle from "../../assets/img/streamline-cyber-color_baby-milk-bottle.png";
import Star from "../../assets/img/Star.png";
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
        {/* Simplified Decorative Elements */}
        <View style={styles.decorativeContainer}>
          <Image
            source={Flower2}
            style={[styles.flower, styles.topRightFlower]}
          />
          <Image
            source={Flower1}
            style={[styles.flower, styles.bottomLeftFlower]}
          />
          <Image source={Bottle} style={[styles.bottle, styles.rightBottle]} />

          {/* Reduced stars for cleaner look */}
          <Image source={Star} style={[styles.star, styles.star1]} />
          <Image source={Star} style={[styles.star, styles.star2]} />
          <Image source={Star} style={[styles.star, styles.star3]} />
          <Image source={Star} style={[styles.star, styles.star4]} />
        </View>

        {/* Main Content */}
        <View style={styles.content}>
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Image source={Logo} style={styles.logo} />
          </View>

          {/* Text Content */}
          <View style={styles.textContainer}>
            {/* Gradient Title with MaskedView */}
            <MaskedView
              maskElement={
                <View style={styles.maskContainer}>
                  <Text
                    style={[
                      Typography.styles.h1Semibold,
                      { color: "black" },
                      { textAlign: "center" },
                    ]}
                  >
                    Minik Adımlar
                  </Text>
                </View>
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
  decorativeContainer: {
    position: "absolute",
    width: "100%",
    height: "100%",
    zIndex: 1,
  },
  flower: {
    width: moderateScale(68),
    height: moderateScale(70),
    resizeMode: "contain",
  },
  topRightFlower: {
    position: "absolute",
    top: verticalScale(80),
    right: scale(30),
  },
  bottomLeftFlower: {
    position: "absolute",
    top: verticalScale(280),
    left: scale(20),
  },
  bottle: {
    width: moderateScale(63),
    height: moderateScale(63),
    resizeMode: "contain",
    position: "absolute",
    top: verticalScale(width < 360 ? 320 : 340),
    right: scale(45),
  },

  // Simplified star positioning
  star: {
    width: moderateScale(16),
    height: moderateScale(16),
    resizeMode: "contain",
    position: "absolute",
    opacity: 0.6,
  },
  star1: {
    top: verticalScale(60),
    left: scale(60),
    width: moderateScale(14),
    height: moderateScale(14),
  },
  star2: {
    top: verticalScale(140),
    right: scale(100),
    width: moderateScale(12),
    height: moderateScale(12),
  },
  star3: {
    top: verticalScale(500),
    left: scale(40),
    width: moderateScale(16),
    height: moderateScale(16),
  },
  star4: {
    bottom: verticalScale(200),
    right: scale(30),
    width: moderateScale(14),
    height: moderateScale(14),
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
  logo: {
    width: moderateScale(160),
    height: moderateScale(210),
    resizeMode: "contain",
  },
  textContainer: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    marginTop: verticalScale(-60),
  },
  maskContainer: {
    backgroundColor: "transparent",
    alignItems: "center",
  },
  titleMask: {
    fontSize: moderateScale(28),
    fontWeight: "700",
    textAlign: "center",
    color: "black",
  },
  titleGradient: {
    width: moderateScale(280),
    height: moderateScale(50),
    justifyContent: "center",
    alignItems: "center",
  },
  subtitle: {
    fontSize: moderateScale(16),
    fontWeight: "400",
    textAlign: "center",
    color: "#4E4E4E",
    lineHeight: moderateScale(24),
    marginTop: verticalScale(16),
    paddingHorizontal: moderateScale(20),
  },
  buttonContainer: {
    width: "100%",
    paddingBottom:
      Platform.OS === "ios" ? verticalScale(20) : verticalScale(30),
  },
  button: {
    width: "100%",
    alignSelf: "center",
  },
});

export default OnboardingScreen;
