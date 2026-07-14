import React from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Dimensions,
  Platform,
  StatusBar,
  ImageBackground,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import Svg, { Path } from "react-native-svg";
import { scale, verticalScale } from "../utils/responsive";
import { palette } from "../constants/Colors";
import { useAuth } from "../context/AuthContext";
import Notification from "../../assets/icons/Notification.svg";

const { width } = Dimensions.get("window");

// Sol yön oku
const ChevronLeftIcon = () => (
  <Svg width={scale(24)} height={scale(24)} viewBox="0 0 24 24" fill="none">
    <Path
      d="M15 19L8 12L15 5"
      stroke="#363F48"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// Mavi Onay İkonu
const CheckIcon = () => (
  <Svg width={scale(18)} height={scale(18)} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20 6L9 17L4 12"
      stroke="#4D80F5"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// Beyaz Parıltı İkonu
const SparkleIcon = () => (
  <Svg width={scale(16)} height={scale(16)} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 2L14.85 9.15L22 12L14.85 14.85L12 22L9.15 14.85L2 12L9.15 9.15L12 2Z"
      fill="#FFFFFF"
    />
  </Svg>
);

const PremiumScreen = ({ navigation }) => {
  const { getUnreadNotificationCount } = useAuth();
  const handleNotificationPress = () => navigation.navigate("Notifications");

  return (
    <View style={styles.container}>
      {/* Arka Plan Elipsi (Ellipse 906) */}
      <Image
        source={require("../../assets/Ellipse-906.png")}
        style={styles.backgroundImage}
      />
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <ChevronLeftIcon />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Üyeliğim</Text>
          <TouchableOpacity
            onPress={handleNotificationPress}
            activeOpacity={0.7}
            style={styles.notificationButton}
          >
            <View style={{ position: "relative" }}>
              <Notification width={scale(32)} height={scale(32)} />
              {getUnreadNotificationCount() > 0 && (
                <LinearGradient
                  colors={palette.gradients.gradient1 || ["#6481F6", "#EA7589"]}
                  style={styles.notificationBadge}
                />
              )}
            </View>
          </TouchableOpacity>
        </View>

        {/* İçerik */}
        <View style={styles.content}>
          
          {/* Sparkles Arka Planı ve Başlık Grubu */}
          <View style={styles.titleContainer}>
            {/* Sol yıldız görseli */}
            <Image
              source={require("../../assets/Star-1.png")}
              style={styles.sparkleLeft}
            />
            {/* Sağ yıldız görseli */}
            <Image
              source={require("../../assets/Star-2.png")}
              style={styles.sparkleRight}
            />

            <Text style={styles.titleTop}>Premium üyelikle</Text>
            
            <View style={styles.maskedTitleWrapper}>
              <MaskedView
                style={styles.maskedView}
                maskElement={
                  <Text style={styles.titleGradient}>Minik Adımlar’a</Text>
                }
              >
                <LinearGradient
                  colors={["#7C8BF5", "#EA7589"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{ flex: 1 }}
                />
              </MaskedView>
            </View>

            <Text style={styles.titleBottom}>Sınırsız Erişim</Text>
          </View>

          {/* Vurgulu Pembe Metin Bandı */}
          <ImageBackground
            source={require("../../assets/Vector-365.png")}
            style={styles.promoBrushContainer}
            resizeMode="stretch"
          >
            <Text style={styles.promoText}>
              Bebeğinizin gelişim yolculuğu boyunca{"\n"}ayrıcalıklardan yararlanmak için{"\n"}şimdi Minik Adımlar Premium'u keşfedin!
            </Text>
          </ImageBackground>

          {/* Özellikler Listesi */}
          <View style={styles.featuresList}>
            {/* Özellik 1 */}
            <View style={styles.featureItem}>
              <View style={styles.checkWrapper}>
                <CheckIcon />
              </View>
              <View style={styles.featureTextWrapper}>
                <Text style={styles.featureTitle}>Sınırsız Soru hakkı</Text>
                <Text style={styles.featureDesc}>
                  Ayda 15 soru hakkı yerine sınırsız konuşun
                </Text>
              </View>
            </View>

            {/* Özellik 2 */}
            <View style={styles.featureItem}>
              <View style={styles.checkWrapper}>
                <CheckIcon />
              </View>
              <View style={styles.featureTextWrapper}>
                <Text style={styles.featureTitle}>Haftalık AI özeti</Text>
                <Text style={styles.featureDesc}>
                  Haftalık bebeğinin gelişim özetini al
                </Text>
              </View>
            </View>

            {/* Özellik 3 */}
            <View style={styles.featureItem}>
              <View style={styles.checkWrapper}>
                <CheckIcon />
              </View>
              <View style={styles.featureTextWrapper}>
                <Text style={styles.featureTitle}>Günlük AI uyarıları</Text>
                <Text style={styles.featureDesc}>
                  Kişiselleştirilmiş öneriler al
                </Text>
              </View>
            </View>
          </View>

          {/* Plan Kartı Alanı */}
          <View style={styles.planCard}>
            
            {/* Abonelik Kutu Seçeneği */}
            <View style={styles.subscriptionBox}>
              <LinearGradient
                colors={["#7C8BF5", "#EA7589"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.planBadge}
              >
                <Text style={styles.planBadgeText}>Premium Plan</Text>
              </LinearGradient>
              <Text style={styles.subscriptionName}>Aylık Abonelik</Text>
              <Text style={styles.subscriptionPrice}>₺ 60,00</Text>
            </View>

            {/* Premium'a Geç Siyah Buton */}
            <TouchableOpacity
              style={styles.premiumButton}
              activeOpacity={0.9}
              onPress={() => navigation.navigate("PremiumSuccess")}
            >
              <View style={styles.buttonSparkleContainer}>
                <Image
                  source={require("../../assets/Star_1.png")}
                  style={styles.buttonSparkleImage}
                />
              </View>
              <Text style={styles.premiumButtonText}>Premium'a Geç</Text>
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
  backgroundImage: {
    position: "absolute",
    left: scale(10),
    top: verticalScale(30),
    width: scale(380),
    height: verticalScale(380),
    resizeMode: "contain",
    opacity: 0.9,
    zIndex: 0,
  },
  safeArea: {
    flex: 1,
    zIndex: 1,
  },
  header: {
    width: "100%",
    height: verticalScale(50),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(20),
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  backButton: {
    padding: scale(4),
  },
  headerTitle: {
    fontSize: scale(20),
    fontFamily: "Montserrat-SemiBold",
    color: "#363F48",
    lineHeight: scale(30),
    textAlign: "center",
  },
  notificationBadge: {
    position: "absolute",
    top: scale(4),
    right: scale(3),
    width: scale(12),
    height: scale(12),
    borderRadius: scale(6),
    elevation: 4,
  },
  notificationButton: {
    padding: scale(4),
  },
  content: {
    flex: 1,
    paddingHorizontal: scale(24),
    paddingTop: verticalScale(10),
    alignItems: "center",
  },
  titleContainer: {
    alignItems: "center",
    position: "relative",
    width: "100%",
    paddingVertical: verticalScale(20),
  },
  sparkleLeft: {
    position: "absolute",
    left: scale(8),
    top: verticalScale(90),
    width: scale(28),
    height: scale(28),
    resizeMode: "contain",
  },
  sparkleRight: {
    position: "absolute",
    right: scale(8),
    top: verticalScale(130),
    width: scale(44),
    height: scale(44),
    resizeMode: "contain",
  },
  titleTop: {
    fontSize: scale(32),
    fontFamily: "Montserrat-SemiBold",
    color: "#363F48",
    lineHeight: scale(44),
    letterSpacing: scale(-0.64),
  },
  maskedTitleWrapper: {
    height: verticalScale(48),
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  maskedView: {
    height: "100%",
    width: "100%",
  },
  titleGradient: {
    fontSize: scale(32),
    fontFamily: "Montserrat-SemiBold",
    textAlign: "center",
    backgroundColor: "transparent",
    lineHeight: scale(44),
    letterSpacing: scale(-0.64),
  },
  titleBottom: {
    fontSize: scale(32),
    fontFamily: "Montserrat-SemiBold",
    color: "#363F48",
    lineHeight: scale(44),
    letterSpacing: scale(-0.64),
  },
  promoBrushContainer: {
    width: scale(340),
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(20),
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginVertical: verticalScale(14),
  },
  promoText: {
    fontSize: scale(13),
    fontFamily: "Montserrat-Medium",
    color: "#363F48",
    textAlign: "center",
    lineHeight: scale(20),
  },
  featuresList: {
    width: "100%",
    gap: verticalScale(16),
    marginVertical: verticalScale(16),
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: scale(12),
  },
  checkWrapper: {
    marginTop: verticalScale(2),
  },
  featureTextWrapper: {
    flex: 1,
  },
  featureTitle: {
    fontSize: scale(14),
    fontFamily: "Montserrat-SemiBold",
    color: "#363F48",
    lineHeight: scale(18),
  },
  featureDesc: {
    fontSize: scale(12),
    fontFamily: "Montserrat-Regular",
    color: "#8C8C8C",
    marginTop: verticalScale(2),
    lineHeight: scale(16),
  },
  planCard: {
    width: "100%",
    backgroundColor: "#DDDBFF",
    borderRadius: scale(20),
    padding: scale(16),
    gap: verticalScale(16),
    marginTop: "auto",
    marginBottom: verticalScale(20),
    shadowColor: "#4D80F5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  subscriptionBox: {
    width: "100%",
    backgroundColor: "#ECEBFF",
    borderRadius: scale(14),
    paddingVertical: verticalScale(16),
    alignItems: "center",
    position: "relative",
    borderWidth: 1.0,
    borderColor: "#C5C2FF",
  },
  planBadge: {
    position: "absolute",
    left: scale(12),
    top: verticalScale(-10),
    width: scale(88),
    height: verticalScale(21),
    borderRadius: scale(12),
    justifyContent: "center",
    alignItems: "center",
  },
  planBadgeText: {
    color: "#FFFFFF",
    fontSize: scale(9.5),
    fontFamily: "Montserrat-SemiBold",
    textAlign: "center",
  },
  subscriptionName: {
    fontSize: scale(15),
    fontFamily: "Montserrat-SemiBold",
    color: "#363F48",
    marginTop: verticalScale(4),
  },
  subscriptionPrice: {
    fontSize: scale(16),
    fontFamily: "Montserrat-Bold",
    color: "#363F48",
    marginTop: verticalScale(4),
  },
  premiumButton: {
    backgroundColor: "#1F222B",
    borderRadius: scale(25),
    height: verticalScale(42),
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  buttonSparkleContainer: {
    width: scale(26),
    height: scale(26),
    borderRadius: scale(8),
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(10),
  },
  buttonSparkleImage: {
    width: scale(16),
    height: scale(16),
    resizeMode: "contain",
  },
  premiumButtonText: {
    color: "#FFFFFF",
    fontSize: scale(14),
    fontFamily: "Montserrat-SemiBold",
  },
});

export default PremiumScreen;
