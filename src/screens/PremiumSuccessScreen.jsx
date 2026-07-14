import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { scale, verticalScale } from "react-native-size-matters";
import MaskedView from "@react-native-masked-view/masked-view";
import { LinearGradient } from "expo-linear-gradient";

const PremiumSuccessScreen = ({ navigation }) => {
  const handleStart = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: "Main" }],
    });
  };

  return (
    <View style={styles.container}>
      {/* Arka plan elipsi */}
      <Image
        source={require("../../assets/Ellipse906-.png")}
        style={styles.ellipse}
      />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>

          {/* Üst Grup - Yıldızlar ve Başlık Yazısı */}
          <View style={styles.upperSection}>
            {/* Merkez - Yıldız ve sparkle'lar */}
            <View style={styles.starSection}>
              {/* Sol üst küçük sparkle (Star 2) */}
              <Image
                source={require("../../assets/Star2-.png")}
                style={styles.sparkleTopLeft}
              />
              {/* Sağ üst orta sparkle (Star 3) */}
              <Image
                source={require("../../assets/Star3-.png")}
                style={styles.sparkleTopRight}
              />
              {/* Sağ alt büyük sparkle (Star 1) */}
              <Image
                source={require("../../assets/Star1-.png")}
                style={styles.sparkleBottomRight}
              />

              {/* Ana frame ikonu */}
              <Image
                source={require("../../assets/Frame-171276335.png")}
                style={styles.premiumIcon}
                resizeMode="contain"
              />
            </View>

            {/* Başlık */}
            <View style={styles.titleSection}>
              {/* "Minik Adımlar" + "Premium'a" - gradyan */}
              <View style={styles.gradientTitleWrapper}>
                <MaskedView
                  style={styles.maskedView}
                  maskElement={
                    <Text style={styles.gradientTitleText}>
                      Minik Adımlar{"\n"}Premium'a
                    </Text>
                  }
                >
                  <LinearGradient
                    colors={["#7C8BF5", "#EA7589"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.gradientBox}
                  />
                </MaskedView>
              </View>

              {/* "Hoşgeldin" - koyu */}
              <Text style={styles.welcomeText}>Hoşgeldin</Text>
            </View>
          </View>

          {/* Alt bilgi alanı */}
          <View style={styles.bottomSection}>
            <Text style={styles.paymentText}>Ödemen Alındı.</Text>
            <Text style={styles.subText}>
              Sınırsız erişimle Minik Adımlar seninle.
            </Text>

            {/* Hadi Başlayalım butonu */}
            <TouchableOpacity
              style={styles.startButton}
              onPress={handleStart}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={["#6781F5", "#54A2FE"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.startButtonGradient}
              >
                <Text style={styles.startButtonText}>Hadi Başlayalım!</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  ellipse: {
    position: "absolute",
    left: scale(-10),
    top: verticalScale(209),
    width: scale(395),
    height: verticalScale(395),
    resizeMode: "contain",
    opacity: 0.85,
    zIndex: 0,
  },
  safeArea: {
    flex: 1,
    zIndex: 1,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(24),
    paddingTop: verticalScale(40),
    paddingBottom: verticalScale(30),
  },

  upperSection: {
    width: "100%",
    alignItems: "center",
    marginTop: verticalScale(20),
  },
  // ---- Yıldız bölümü ----
  starSection: {
    height: verticalScale(210),
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    width: "100%",
    marginBottom: verticalScale(32),
  },
  sparkleTopLeft: {
    position: "absolute",
    left: scale(28),
    top: verticalScale(55),
    width: scale(28),
    height: scale(28),
    resizeMode: "contain",
  },
  sparkleTopRight: {
    position: "absolute",
    right: scale(40),
    top: verticalScale(15),
    width: scale(37),
    height: scale(37),
    resizeMode: "contain",
  },
  sparkleBottomRight: {
    position: "absolute",
    right: scale(14),
    bottom: verticalScale(30),
    width: scale(60),
    height: scale(60),
    resizeMode: "contain",
  },
  premiumIcon: {
    width: scale(141),
    height: verticalScale(132),
  },

  // ---- Başlık bölümü ----
  titleSection: {
    width: scale(254),
    alignItems: "center",
    gap: verticalScale(2),
    marginTop: verticalScale(-30),
    marginBottom: verticalScale(20),
  },
  gradientTitleWrapper: {
    width: scale(254),
    alignItems: "center",
  },
  maskedView: {
    width: scale(254),
    height: scale(88),
    alignItems: "center",
  },
  gradientTitleText: {
    fontSize: scale(32),
    fontFamily: "Montserrat-SemiBold",
    textAlign: "center",
    lineHeight: scale(44),
    letterSpacing: scale(-0.64),
    backgroundColor: "transparent",
  },
  gradientBox: {
    width: scale(254),
    height: scale(88),
  },
  welcomeText: {
    fontSize: scale(32),
    fontFamily: "Montserrat-SemiBold",
    color: "#363F48",
    textAlign: "center",
    lineHeight: scale(44),
    letterSpacing: scale(-0.64),
    marginTop: scale(-4),
  },

  // ---- Alt bölüm ----
  bottomSection: {
    width: "100%",
    alignItems: "center",
    gap: verticalScale(8),
  },
  paymentText: {
    fontSize: scale(13),
    fontFamily: "Montserrat-Medium",
    color: "#8C8C8C",
    textAlign: "center",
  },
  subText: {
    fontSize: scale(13),
    fontFamily: "Montserrat-Medium",
    color: "#8C8C8C",
    textAlign: "center",
    marginBottom: verticalScale(16),
  },
  startButton: {
    width: scale(310),
    height: verticalScale(44),
    borderRadius: scale(22),
    overflow: "hidden",
    alignSelf: "center",
  },
  startButtonGradient: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: scale(22),
  },
  startButtonText: {
    color: "#FFFFFF",
    fontSize: scale(16),
    fontFamily: "Montserrat-SemiBold",
  },
});

export default PremiumSuccessScreen;
