import {
  StyleSheet,
  Text,
  View,
  Platform,
  ScrollView,
  StatusBar as RNStatusBar,
  Dimensions,
  Image,
  TouchableOpacity,
  ImageBackground,
} from "react-native";
import React from "react";

import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Typography } from "../constants/Typography";
import { Colors } from "../constants/Colors";
import User from "../../assets/icons/User.png";
import Notification from "../../assets/icons/Notification.png";
import HomeBaby from "../../assets/icons/homebaby.png";
import Story1 from "../../assets/icons/story1.png";
import Story2 from "../../assets/icons/story2.png";
import FluentEmoji from "../../assets/icons/fluent-emoji.png";
import ArrowRight from "../../assets/icons/arrow-right.png";
import Premium from "../../assets/icons/Premium.png";
import PremiumIcon from "../../assets/icons/Premium-Icon.png";
import Ellipse from "../../assets/icons/Ellipse.png";
import Save from "../../assets/icons/Save.png";
import EmptySave from "../../assets/icons/EmptySave.png";
import Bathroom from "../../assets/icons/Bathroom.png";
import BabyCare from "../../assets/icons/BabyCare.png";

// Responsive helpers
const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const HomeScreen = () => {
  // Bebek verilerini burada tanımlayın - API'den gelecek
  const babies = [
    {
      id: 1,
      name: "Azra",
      age: "3 Ay 25 Günlük",
      height: "54 cm",
      weight: "6,5 kg",
      image: HomeBaby,
    },
  ];

  const [currentBabyIndex, setCurrentBabyIndex] = React.useState(0);

  const renderBabyCard = () => {
    if (babies.length === 0) {
      return (
        <TouchableOpacity style={styles.addBabyCard}>
          <View style={styles.addBabyContent}>
            <View style={styles.addBabyAvatar}>
              <Text style={styles.addBabyIcon}>👶</Text>
            </View>
            <View style={styles.addBabyText}>
              <Text style={styles.addBabyTitle}>Bebeğinizi Ekleyin</Text>
              <Text style={styles.addBabySubtitle}>
                İlk bebeğinizi ekleyerek başlayın
              </Text>
            </View>
          </View>
          <View style={styles.addButton}>
            <Text style={styles.addButtonText}>+</Text>
          </View>
        </TouchableOpacity>
      );
    }

    const currentBaby = babies[currentBabyIndex];

    return (
      <LinearGradient
        colors={["#FDE0FF", "#D6E4FF"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.5 }}
        style={[styles.babyCard, { padding: 0, overflow: "hidden" }]}
      >
        <LinearGradient
          colors={["#6B75C7", "#394396"]}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            flex: 1,
            borderRadius: moderateScale(16),
            padding: moderateScale(20),
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={styles.babyInfo}>
            <View style={styles.babyAvatar}>
              <Image source={currentBaby.image} style={styles.babyImage} />
            </View>
            <View style={styles.babyDetails}>
              <View style={styles.babyNameContainer}>
                <Text style={styles.babyName}>{currentBaby.name}</Text>
                <View style={styles.starIcon}>
                  <Text style={styles.star}>⭐</Text>
                </View>
              </View>
              <Text style={styles.babyAge}>{currentBaby.age}</Text>
              <View style={styles.babyStats}>
                <Text style={styles.statText}>Boy: {currentBaby.height}</Text>
                <Text style={styles.statText}>Kilo: {currentBaby.weight}</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity style={styles.addButton}>
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </LinearGradient>
      </LinearGradient>
    );
  };

  const renderDots = () => {
    if (babies.length <= 1) return null;

    return (
      <View style={styles.dotsContainer}>
        {babies.map((_, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.dot, index === currentBabyIndex && styles.activeDot]}
            onPress={() => setCurrentBabyIndex(index)}
          />
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <RNStatusBar
        backgroundColor={Platform.OS === "android" ? "#404A9D" : "transparent"}
        barStyle="light-content"
      />

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Section with Gradient */}
        <LinearGradient
          colors={["#E3E3FF", "#EFE2FF"]}
          start={[0.5, 0]}
          end={[0.5, 1]}
          style={styles.headerGradient}
        >
          {/* User Info */}
          <View style={styles.userInfo}>
            <View style={styles.userSection}>
              <View style={styles.userAvatar}>
                <Image source={User} style={styles.userImage} />
              </View>
              <View style={styles.userTextContainer}>
                <Text style={styles.greeting}>Merhaba</Text>
                <Text style={styles.userName}>Zeynep</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.notificationContainer}>
              <Image source={Notification} style={styles.notificationImage} />
            </TouchableOpacity>
          </View>

          {/* Baby Info Card */}
          {renderBabyCard()}

          {/* Dots Indicator */}
          {renderDots()}
        </LinearGradient>

        {/* Günlük Aktiviteler Kartı */}
        <View style={styles.activityCardContainer}>
          <Text style={styles.cardTitle}>Günlük Aktiviteler ve Semptomlar</Text>
          <TouchableOpacity style={styles.activityCard}>
            <View style={styles.activityIcon}>
              <Image source={FluentEmoji} style={styles.emojiImage} />
            </View>
            <Text style={styles.activityText}>Bebeğiniz Bugün Nasıl?</Text>
            <Image source={ArrowRight} style={styles.chevron} />
          </TouchableOpacity>
        </View>

        {/* Birleşik İçerikler Kartı */}
        <View style={styles.contentCardContainer}>
          {/* Bebeğiniz İçin İçerikler - Kaydırılabilir */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Bebeğiniz İçin İçerikler</Text>
            <TouchableOpacity>
              <Text style={[Typography.styles.caption, styles.seeAllText]}>
                Hepsini Gör
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScrollContent}
            style={styles.horizontalScroll}
          >
            <TouchableOpacity style={styles.storyCard}>
              <View style={styles.contentImageContainer}>
                <Image source={Story1} style={styles.storyImage} />
                <View style={styles.bookmarkIcon}>
                  <Image source={Save} />
                </View>
              </View>
              {/* Sadece text alanına renk */}
              <View style={styles.redTextArea}>
                <Text style={styles.contentTitle}>Kırmızı Başlıklı Kız</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.storyCard}>
              <View style={styles.contentImageContainer}>
                <Image source={Story2} style={styles.storyImage} />
                <View style={styles.bookmarkIcon}>
                  <Image source={EmptySave} />
                </View>
              </View>
              {/* Sadece text alanına renk */}
              <View style={styles.purpleTextArea}>
                <Text style={styles.contentTitle}>Rapunzel Masalı</Text>
              </View>
            </TouchableOpacity>
          </ScrollView>

          {/* Sizin İçin İçerikler - Çizgi olmadan */}
          <View style={styles.parentSectionHeader}>
            <Text style={styles.sectionTitle}>Sizin İçin İçerikler</Text>
            <TouchableOpacity>
              <Text style={[Typography.styles.caption, styles.seeAllText]}>
                Hepsini Gör
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScrollContent}
            style={styles.horizontalScroll}
          >
            <TouchableOpacity style={styles.parentContentCard}>
              <ImageBackground
                source={Bathroom}
                style={styles.parentContentImage}
                imageStyle={styles.parentContentImageStyle}
              >
                <View style={styles.parentContentOverlay}>
                  <View style={styles.bookmarkIcon}>
                    <Image source={Save} />
                  </View>
                  <Text style={styles.parentContentTitle}>İlk Banyo</Text>
                </View>
              </ImageBackground>
            </TouchableOpacity>

            <TouchableOpacity style={styles.parentContentCard}>
              <ImageBackground
                source={BabyCare}
                style={styles.parentContentImage}
                imageStyle={styles.parentContentImageStyle}
              >
                <View style={styles.parentContentOverlay}>
                  <Text style={styles.parentContentTitle}>Uyku Düzeni</Text>
                </View>
              </ImageBackground>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* İndirim Kartı */}
        <ImageBackground
          source={Premium}
          style={styles.discountCard}
          imageStyle={styles.discountBackgroundImage}
        >
          <View style={styles.discountOverlay}>
            <View style={styles.discountContent}>
              <Text style={[Typography.styles.h7Bold, styles.discountTitle]}>
                {Platform.OS === "ios" ? "%30 İNDİRİM" : "%30 INDIRIM"}
              </Text>
              <Text
                style={[
                  Typography.styles.labelXSmallMedium,
                  styles.discountSubtitle,
                ]}
              >
                Pişiği Önlemeye Yardımcı
              </Text>
            </View>
          </View>
        </ImageBackground>

        {/* Premium Kartı */}
        <View style={styles.premiumCard}>
          <View style={styles.titleContainer}>
            <ImageBackground
              source={Ellipse}
              style={styles.ellipseTitleBackground}
              imageStyle={styles.ellipseTitleImage}
            >
              <Text
                style={[
                  Typography.styles.gloriaHallelujah,
                  styles.premiumTitle,
                ]}
              >
                Minik adımlar
              </Text>
            </ImageBackground>
          </View>

          <Text
            style={[Typography.styles.labelMedium, styles.premiumDescription]}
          >
            Bebeğinizin gelişim yolculuğu boyunca ayrıcalıklardan yararlanmak
            için Minik Adımlar Premium'u şimdi keşfedin!
          </Text>

          <TouchableOpacity style={styles.premiumButton}>
            <Image source={PremiumIcon} />
            <Text
              style={[Typography.styles.bodyMedium, styles.premiumButtonText]}
            >
              Premium'u Keşfet
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: verticalScale(100),
  },

  // Header Gradient Styles
  headerGradient: {
    paddingHorizontal: moderateScale(20),
    paddingTop: verticalScale(15),
    paddingBottom: verticalScale(25),
    borderBottomLeftRadius: moderateScale(20),
    borderBottomRightRadius: moderateScale(20),
    overflow: "hidden",
  },

  // User Info Styles
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: verticalScale(25),
  },
  userSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  userAvatar: {
    width: moderateScale(52),
    height: moderateScale(52),
    borderRadius: moderateScale(26),
    backgroundColor: "#6B82F6",
    justifyContent: "center",
    alignItems: "center",
    marginRight: moderateScale(12),
  },
  userImage: {
    width: moderateScale(28),
    height: moderateScale(28),
    tintColor: "#FFFFFF",
  },
  userTextContainer: {
    justifyContent: "center",
  },
  greeting: {
    fontSize: moderateScale(14),
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: verticalScale(2),
  },
  userName: {
    fontSize: moderateScale(20),
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  notificationContainer: {
    padding: moderateScale(8),
  },
  notificationImage: {
    width: moderateScale(24),
    height: moderateScale(24),
    tintColor: "#FFFFFF",
  },

  // Baby Card Styles
  babyCard: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderRadius: moderateScale(16),
    marginBottom: verticalScale(15),
  },
  babyInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  babyAvatar: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(40),
    marginRight: moderateScale(16),
    overflow: "hidden",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  babyImage: {
    width: moderateScale(70),
    height: moderateScale(70),
    borderRadius: moderateScale(35),
  },
  babyDetails: {
    flex: 1,
  },
  babyNameContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(4),
  },
  babyName: {
    fontSize: moderateScale(24),
    fontWeight: "bold",
    color: "#FFFFFF",
    marginRight: moderateScale(8),
  },
  starIcon: {
    opacity: 0.8,
  },
  star: {
    fontSize: moderateScale(16),
  },
  babyAge: {
    fontSize: moderateScale(16),
    color: "rgba(255, 255, 255, 0.9)",
    marginBottom: verticalScale(12),
  },
  babyStats: {
    flexDirection: "row",
    gap: moderateScale(20),
  },
  statText: {
    fontSize: moderateScale(14),
    color: "rgba(255, 255, 255, 0.8)",
  },

  // Add Baby Card
  addBabyCard: {
    borderRadius: moderateScale(16),
    marginBottom: verticalScale(15),
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
    borderStyle: "dashed",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: moderateScale(20),
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  addBabyContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  addBabyAvatar: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(40),
    marginRight: moderateScale(16),
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  addBabyIcon: {
    fontSize: moderateScale(32),
  },
  addBabyText: {
    flex: 1,
  },
  addBabyTitle: {
    fontSize: moderateScale(20),
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: verticalScale(4),
  },
  addBabySubtitle: {
    fontSize: moderateScale(14),
    color: "rgba(255, 255, 255, 0.8)",
  },

  // Add Button
  addButton: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(22),
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2,
  },
  addButtonText: {
    fontSize: moderateScale(24),
    color: "#404A9D",
    fontWeight: "300",
  },

  // Dots Indicator
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: moderateScale(8),
  },
  dot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    backgroundColor: "rgba(255, 255, 255, 0.4)",
  },
  activeDot: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
  },

  // Activity Card Container
  activityCardContainer: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: moderateScale(16),
    marginTop: verticalScale(16),
    borderRadius: moderateScale(16),
    padding: moderateScale(16),
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },

  // Content Card Container
  contentCardContainer: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: moderateScale(16),
    marginTop: verticalScale(12),
    borderRadius: moderateScale(16),
    padding: moderateScale(16),
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },

  cardTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: "#2D3748",
    marginBottom: verticalScale(12),
  },

  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: "#2D3748",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(12),
  },
  seeAllText: {
    fontSize: moderateScale(14),
    fontWeight: "500",
  },

  activityCard: {
    backgroundColor: "#FEF6F7",
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },

  activityIcon: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    backgroundColor: "#FEE2E2",
    justifyContent: "center",
    alignItems: "center",
    marginRight: moderateScale(16),
  },
  emojiImage: {
    width: moderateScale(28),
    height: moderateScale(28),
  },
  activityText: {
    flex: 1,
    fontSize: moderateScale(16),
    color: "#4A5568",
    fontWeight: "500",
  },
  chevron: {
    width: moderateScale(16),
    height: moderateScale(16),
    tintColor: "#CBD5E0",
  },

  // Horizontal Scroll Styles
  horizontalScroll: {
    marginTop: verticalScale(8),
  },
  horizontalScrollContent: {
    paddingRight: moderateScale(16),
    gap: moderateScale(12),
  },

  // Story Card Styles
  storyCard: {
    width: moderateScale(200),
    borderRadius: moderateScale(12),
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    overflow: "hidden",
  },
  redTextArea: {
    backgroundColor: "#E6E0DE",
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(16),
  },

  purpleTextArea: {
    backgroundColor: "#E3E2FF",
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(16),
  },
  contentImageContainer: {
    position: "relative",
  },
  storyImage: {
    width: "100%",
    height: verticalScale(120),
    resizeMode: "cover",
  },
  bookmarkIcon: {
    position: "absolute",
    top: moderateScale(12),
    right: moderateScale(12),
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: moderateScale(6),
    padding: moderateScale(4),
  },
  contentTitle: {
    fontSize: moderateScale(14),
    color: "#4A5568",
    textAlign: "center",
    fontWeight: "600",
  },

  // Parent Section Header
  parentSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: verticalScale(24),
    marginBottom: verticalScale(12),
  },

  // Parent Content Card Styles
  parentContentCard: {
    width: moderateScale(200),
    height: verticalScale(118),
    borderRadius: moderateScale(12),
    overflow: "hidden",
  },
  parentContentImage: {
    width: "100%",
    height: "100%",
    justifyContent: "space-between",
    padding: moderateScale(12),
  },
  parentContentImageStyle: {
    borderRadius: moderateScale(12),
    resizeMode: "cover",
  },
  parentContentOverlay: {
    flex: 1,
    justifyContent: "space-between",
  },
  parentContentTitle: {
    fontSize: moderateScale(14),
    color: "#FFFFFF",
    fontWeight: "600",
    textAlign: "left",
    alignSelf: "flex-start",
    marginTop: "auto",
  },

  // Discount Card
  discountCard: {
    marginHorizontal: moderateScale(16),
    marginTop: verticalScale(12),
    borderRadius: moderateScale(16),
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    height: verticalScale(120),
  },
  discountBackgroundImage: {
    borderRadius: moderateScale(16),
  },
  discountOverlay: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    paddingHorizontal: moderateScale(20),
  },
  discountContent: {
    marginTop: -verticalScale(24),
    alignItems: "flex-start",
  },
  discountTitle: {
    fontSize: moderateScale(28),
    marginBottom: verticalScale(4),
  },
  discountSubtitle: {
    fontSize: moderateScale(14),
  },

  // Premium Card
  premiumCard: {
    backgroundColor: "#CEB2E6",
    marginHorizontal: moderateScale(16),
    marginTop: verticalScale(12),
    borderRadius: moderateScale(16),
    padding: moderateScale(20),
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  titleContainer: {
    alignItems: "center",
    marginBottom: verticalScale(12),
  },
  ellipseTitleBackground: {
    paddingHorizontal: moderateScale(20),
    paddingVertical: verticalScale(8),
  },
  ellipseTitleImage: {
    resizeMode: "contain",
  },
  premiumTitle: {
    textAlign: "center",
  },
  premiumDescription: {
    color: "#363F48",
    textAlign: "center",
    marginBottom: verticalScale(20),
  },
  premiumButton: {
    backgroundColor: "#E7D8F3",
    borderRadius: moderateScale(25),
    paddingVertical: verticalScale(12),
    paddingHorizontal: moderateScale(24),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  premiumButtonText: {
    color: "#2B323A",
    textDecorationLine: "none",
  },
});
