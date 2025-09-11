import {
  View,
  StyleSheet,
  SafeAreaView,
  Text,
  Image,
  Dimensions,
} from "react-native";
import { StatusBar } from "expo-status-bar";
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

const { width, height } = Dimensions.get("window");

const OnboardingScreen = ({ navigation }) => {
  //Colors değerlerini extract et
  const bgPrimary = Colors.background.primary;
  const textGray = Colors.neutral["600"];
  const whiteColor = Colors.neutral["0"];

  const handleGetStarted = () => {
    navigation.navigate("SignUpSignIn");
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

        {/* Decorative Images */}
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

          {/* Yıldızlar - farklı pozisyonlarda */}
          <Image source={Star} style={[styles.star, styles.star1]} />
          <Image source={Star} style={[styles.star, styles.star2]} />
          <Image source={Star} style={[styles.star, styles.star3]} />
          <Image source={Star} style={[styles.star, styles.star4]} />
          <Image source={Star} style={[styles.star, styles.star5]} />
          <Image source={Star} style={[styles.star, styles.star6]} />
          <Image source={Star} style={[styles.star, styles.star7]} />
          <Image source={Star} style={[styles.star, styles.star8]} />

          {/* Yeni eklenen yıldızlar - resimdeki pozisyonlara göre */}
          <Image source={Star} style={[styles.star, styles.starBottomRight]} />
          <Image source={Star} style={[styles.star, styles.starBottomLeft]} />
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
                <View
                  style={{
                    backgroundColor: "transparent",
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={[
                      Typography.styles.h1Semibold,
                      { color: "black" },
                      { textAlign: "center" },
                      { marginBottom: 16 },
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
                style={{ width: 300, height: 50 }}
              />
            </MaskedView>

            <Text
              style={[
                Typography.styles.h5Regular,
                { textAlign: "center" },
                { color: "#4E4E4E" },
              ]}
            >
              Bebeğiniz büyürken, biz de sizin{"\n"}yol arkadaşınız olalım
            </Text>
          </View>

          {/* Gradient Button */}
          <CustomButton
            title="Devam Et"
            variant="active"
            onPress={handleGetStarted}
            style={{
              marginTop: 24,
              marginBottom: 55,
              width: "100%", // Ekrana daha uyumlu
              alignSelf: "center",
            }}
            textStyle={[
              Typography.styles.h5Medium,
              {
                color: "white",
                textAlign: "center",
                textAlignVertical: "center",
              },
            ]}
          />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  decorativeContainer: {
    position: "absolute",
    width: "100%",
    height: "100%",
    zIndex: 1,
  },
  flower: {
    width: 68,
    height: 70,
    resizeMode: "contain",
  },
  topRightFlower: {
    position: "absolute",
    marginRight: 30,
    top: height * 0.12,
    right: width * 0.08,
  },
  bottomLeftFlower: {
    position: "absolute",
    marginLeft: 32,
    top: height * 0.35,
    left: width * 0.05,
  },
  bottle: {
    width: 63,
    height: 63,
    flexShrink: 0,
    aspectRatio: 1 / 1,
    resizeMode: "contain",
    position: "absolute",
    top: height * 0.42,
    right: width * 0.12,
  },

  // Yıldız base style
  star: {
    width: 20,
    height: 20,
    resizeMode: "contain",
    position: "absolute",
    opacity: 0.7,
  },

  // Yıldız pozisyonları - ekranın her yerine dağıtılmış
  star1: {
    top: height * 0.08,
    left: width * 0.15,
    width: 16,
    height: 16,
  },
  star2: {
    top: height * 0.18,
    right: width * 0.25,
    width: 12,
    height: 12,
  },
  star3: {
    top: height * 0.25,
    left: width * 0.25,
    width: 14,
    height: 14,
  },
  star4: {
    top: height * 0.32,
    right: width * 0.35,
    width: 10,
    height: 10,
  },
  star5: {
    top: height * 0.45,
    left: width * 0.08,
    width: 18,
    height: 18,
  },
  star6: {
    top: height * 0.52,
    right: width * 0.28,
    width: 13,
    height: 13,
  },
  star7: {
    top: height * 0.65,
    left: width * 0.12,
    width: 11,
    height: 11,
  },
  star8: {
    top: height * 0.72,
    right: width * 0.15,
    width: 15,
    height: 15,
  },

  // Yeni eklenen yıldızlar - resimdeki pozisyonlara göre
  starBottomRight: {
    bottom: height * 0.25, // Butonun sağ üstü
    right: width * 0.08,
    width: 16,
    height: 16,
  },
  starBottomLeft: {
    bottom: height * 0.18, // Butonun sol alt yanı
    left: width * 0.05,
    width: 14,
    height: 14,
  },

  content: {
    marginTop: 116,
    flex: 1,
    zIndex: 2,
    paddingHorizontal: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: height * 0.15,
  },
  logo: {
    width: 180,
    height: 235,
    resizeMode: "contain",
  },
  textContainer: {
    alignItems: "center",
    marginBottom: height * 0.1,
  },
  centerMask: {
    justifyContent: "center",
    alignItems: "center",
  },
  titleGradient: {
    width: 260,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default OnboardingScreen;
