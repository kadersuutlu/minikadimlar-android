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
} from "react-native";
import React from "react";
import { useNavigation } from "@react-navigation/native";

import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Typography } from "../constants/Typography";
import { Colors } from "../constants/Colors";

// PNG/SVG Icons
import Profil from "../../assets/icons/Profil.svg";
import Notification from "../../assets/icons/Notification.svg";
import NotificationEmpty from "../../assets/icons/NotificationEmpty.svg";
import CardBaby from "../../assets/icons/CardBaby.svg";
import Story1 from "../../assets/icons/Story1.png";
import Story2 from "../../assets/icons/Story2.png";
import Story3 from "../../assets/icons/Story3.png"; // Çocuk Hikayeleri için
import FluentEmoji from "../../assets/icons/FluentEmoji.svg";
import ArrowRight from "../../assets/icons/ArrowRight.svg";
import Discount from "../../assets/icons/Discount.png";
import BookmarksFull from "../../assets/icons/BookmarksFull.svg";
import BookmarksEmpty from "../../assets/icons/BookmarksEmpty.svg";
import Img1 from "../../assets/icons/Img1.png"; // İlk Banyo
import Img2 from "../../assets/icons/Img2.png"; // Bebek Bakımı
import Img3 from "../../assets/icons/Img3.png"; // Uyku Rutini
import Img4 from "../../assets/icons/Img4.png"; // Banyoyu Sevdirme
import Img5 from "../../assets/icons/Img5.png"; // Emzirme Hakkında
import SmallHeart from "../../assets/icons/SmallHeart.svg";
import BigHeart from "../../assets/icons/BigHeart.svg";
import HomeRectangle from "../../assets/icons/HomeRectangle.svg";
import MultyStar from "../../assets/icons/MultyStar.svg";
import BabyCardButton from "../../assets/icons/BabyCardButton.svg";

// Responsive helpers
const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const HomeScreen = () => {
  const navigation = useNavigation();
  // Bebek verilerini burada tanımlayın - API'den gelecek
  const babies = [
    {
      id: 1,
      name: "Azra",
      age: "3 Ay 25 Günlük",
      height: "54 cm",
      weight: "6,5 kg",
      image: CardBaby,
    },
    {
      id: 2,
      name: "Azra",
      age: "3 Ay 25 Günlük",
      height: "54 cm",
      weight: "6,5 kg",
      image: CardBaby,
    },
  ];
  // Yaş formatı için dinamik fonksiyon
  const formatAge = (ageString) => {
    const words = ageString.split(" ");

    return words.map((word, index) => {
      // Sayı kontrolü (virgüllü sayılar da dahil: 6,5)
      const isNumber = /^[\d,\.]+$/.test(word);

      return (
        <Text key={index} style={isNumber ? styles.ageNumber : styles.ageText}>
          {word}
          {index < words.length - 1 ? " " : ""}
        </Text>
      );
    });
  };

  // Boy-kilo formatı için dinamik fonksiyon
  const formatMeasurement = (measurementString) => {
    const words = measurementString.split(" ");

    return words.map((word, index) => {
      const isNumber = /^[\d,\.]+$/.test(word);

      return (
        <Text
          key={index}
          style={isNumber ? styles.measurementNumber : styles.measurementText} // ✅ Doğru stil isimleri
        >
          {word}
          {index < words.length - 1 ? " " : ""}
        </Text>
      );
    });
  };
  const [currentBabyIndex, setCurrentBabyIndex] = React.useState(0);

  // Bookmark state'leri
  const [bookmarks, setBookmarks] = React.useState({
    story1: true, // Kırmızı Başlıklı Kız başta kayıtlı
    story2: false, // Rapunzel başta kayıtsız
    story3: false, // Çocuk Hikayeleri başta kayıtsız
    img1: true, // İlk Banyo başta kayıtlı
    img2: false, // Bebek Bakımı başta kayıtsız
    img3: false, // Uyku Rutini başta kayıtsız
    img4: false, // Banyoyu Sevdirme başta kayıtsız
    img5: false, // Emzirme Hakkında başta kayıtsız
  });

  const toggleBookmark = (itemId) => {
    setBookmarks((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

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
            <BabyCardButton width={32} height={32} />
          </View>
        </TouchableOpacity>
      );
    }

    const currentBaby = babies[currentBabyIndex];

    return (
      <LinearGradient
        colors={["#6B75C7", "#394396"]}
        locations={[0, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.babyCard}
      >
        <View style={styles.babyCardInner}>
          {/* Dekoratif Elementler */}
          <MultyStar
            width={50}
            height={47}
            style={[
              styles.decorativeStar,
              {
                position: "absolute",
                top: 8,
                left: 200,
                opacity: 1,
              },
            ]}
          />

          <SmallHeart
            width={14}
            height={14}
            style={[
              styles.decorativeStar,
              {
                position: "absolute",
                top: 20,
                right: 20,
                opacity: 1,
              },
            ]}
          />

          <BigHeart
            width={41}
            height={37}
            style={[
              styles.decorativeStar,
              {
                position: "absolute",
                bottom: 20,
                right: 70,
                opacity: 1,
              },
            ]}
          />

          <View style={styles.babyInfo}>
            <View style={styles.babyAvatar}>
              <CardBaby width={60} height={60} style={styles.babyImage} />
            </View>
            <View style={styles.babyDetails}>
              <View style={styles.babyNameContainer}>
                <Text style={styles.babyName}>{currentBaby.name}</Text>
              </View>
              <Text style={styles.babyAge}>{formatAge(currentBaby.age)}</Text>
              <View style={styles.babyStats}>
                <Text style={styles.statContainer}>
                  <Text style={styles.statLabel}>Boy: </Text>
                  {formatMeasurement(currentBaby.height)}
                </Text>
                <Text style={styles.statContainer}>
                  <Text style={styles.statLabel}>Kilo: </Text>
                  {formatMeasurement(currentBaby.weight)}
                </Text>
              </View>
            </View>
          </View>
          <TouchableOpacity style={styles.addButton}>
            <BabyCardButton width={32} height={32} />
          </TouchableOpacity>
        </View>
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
    <View style={styles.container}>
      <RNStatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      {/* Header Section - Sabit */}
      <View style={styles.headerContainer}>
        <HomeRectangle
          width={width + 20}
          height={233}
          style={styles.waveBackground}
          preserveAspectRatio="none"
        />
        <SafeAreaView edges={["top"]} style={styles.safeAreaTop} />

        {/* User Info */}
        <View style={styles.userInfo}>
          <View style={styles.userSection}>
            <TouchableOpacity
              style={styles.userAvatar}
              onPress={() => {
                navigation.navigate("Profile");
              }}
            >
              <Profil width={40} height={40} />
            </TouchableOpacity>

            <View style={styles.userTextContainer}>
              <Text
                style={[Typography.styles.bodyMediumRegular, styles.greeting]}
              >
                Merhaba
              </Text>
              <Text style={[Typography.styles.h7SemiBold, styles.userName]}>
                Zeynep
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.notificationContainer}>
            <Notification
              width={24}
              height={24}
              style={styles.notificationImage}
            />
            <LinearGradient
              colors={["#6781F5", "#54A2FE"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.notificationBadge}
            />
          </TouchableOpacity>
        </View>

        {/* Baby Info Card */}
        {renderBabyCard()}

        {/* Dots Indicator */}
        {renderDots()}
      </View>

      {/* Scrollable Content */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Günlük Aktiviteler Kartı */}
        <View style={styles.activityCardContainer}>
          <Text style={styles.cardTitle}>Günlük Aktiviteler ve Semptomlar</Text>
          <TouchableOpacity style={styles.activityCard}>
            <View style={styles.activityIcon}>
              <FluentEmoji width={24} height={24} style={styles.emojiImage} />
            </View>
            <Text style={[Typography.styles.bodyMedium, styles.activityText]}>
              Bebeğiniz Bugün Nasıl?
            </Text>
            <ArrowRight width={24} height={24} style={styles.chevron} />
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
                <TouchableOpacity
                  style={styles.bookmarkIcon}
                  onPress={() => toggleBookmark("story1")}
                >
                  {bookmarks.story1 ? (
                    <BookmarksFull
                      width={16}
                      height={16}
                      style={styles.bookmarkImage}
                    />
                  ) : (
                    <BookmarksEmpty
                      width={16}
                      height={16}
                      style={styles.bookmarkImage}
                    />
                  )}
                </TouchableOpacity>
              </View>
              <View style={styles.redTextArea}>
                <Text style={styles.contentTitle}>Kırmızı Başlıklı Kız</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.storyCard}>
              <View style={styles.contentImageContainer}>
                <Image source={Story2} style={styles.storyImage} />
                <TouchableOpacity
                  style={styles.bookmarkIcon}
                  onPress={() => toggleBookmark("story2")}
                >
                  {bookmarks.story2 ? (
                    <BookmarksFull
                      width={16}
                      height={16}
                      style={styles.bookmarkImage}
                    />
                  ) : (
                    <BookmarksEmpty
                      width={16}
                      height={16}
                      style={styles.bookmarkImage}
                    />
                  )}
                </TouchableOpacity>
              </View>
              <View style={styles.purpleTextArea}>
                <Text style={styles.contentTitle}>Rapunzel Masalı</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.storyCard}>
              <View style={styles.contentImageContainer}>
                <Image source={Story3} style={styles.storyImage} />
                <TouchableOpacity
                  style={styles.bookmarkIcon}
                  onPress={() => toggleBookmark("story3")}
                >
                  {bookmarks.story3 ? (
                    <BookmarksFull
                      width={16}
                      height={16}
                      style={styles.bookmarkImage}
                    />
                  ) : (
                    <BookmarksEmpty
                      width={16}
                      height={16}
                      style={styles.bookmarkImage}
                    />
                  )}
                </TouchableOpacity>
              </View>
              <View style={styles.blueTextArea}>
                <Text style={styles.contentTitle}>Çocuk Hikayeleri</Text>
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
              <View style={styles.parentContentImageContainer}>
                <Image source={Img1} style={styles.parentContentImage} />
                <TouchableOpacity
                  style={styles.parentBookmarkIcon}
                  onPress={() => toggleBookmark("img1")}
                >
                  {bookmarks.img1 ? (
                    <BookmarksFull
                      width={16}
                      height={16}
                      style={styles.bookmarkImage}
                    />
                  ) : (
                    <BookmarksEmpty
                      width={16}
                      height={16}
                      style={styles.bookmarkImage}
                    />
                  )}
                </TouchableOpacity>
              </View>
              <View style={styles.parentContentTitleContainer}>
                <Text style={styles.parentContentTitle}>İlk Banyo</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.parentContentCard}>
              <View style={styles.parentContentImageContainer}>
                <Image source={Img2} style={styles.parentContentImage} />
                <TouchableOpacity
                  style={styles.parentBookmarkIcon}
                  onPress={() => toggleBookmark("img2")}
                >
                  {bookmarks.img2 ? (
                    <BookmarksFull
                      width={16}
                      height={16}
                      style={styles.bookmarkImage}
                    />
                  ) : (
                    <BookmarksEmpty
                      width={16}
                      height={16}
                      style={styles.bookmarkImage}
                    />
                  )}
                </TouchableOpacity>
              </View>
              <View style={styles.parentContentTitleContainer}>
                <Text style={styles.parentContentTitle}>Bebek Bakımı</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.parentContentCard}>
              <View style={styles.parentContentImageContainer}>
                <Image source={Img3} style={styles.parentContentImage} />
                <TouchableOpacity
                  style={styles.parentBookmarkIcon}
                  onPress={() => toggleBookmark("img3")}
                >
                  {bookmarks.img3 ? (
                    <BookmarksFull
                      width={16}
                      height={16}
                      style={styles.bookmarkImage}
                    />
                  ) : (
                    <BookmarksEmpty
                      width={16}
                      height={16}
                      style={styles.bookmarkImage}
                    />
                  )}
                </TouchableOpacity>
              </View>
              <View style={styles.parentContentTitleContainer}>
                <Text style={styles.parentContentTitle}>Uyku Rutini</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.parentContentCard}>
              <View style={styles.parentContentImageContainer}>
                <Image source={Img4} style={styles.parentContentImage} />
                <TouchableOpacity
                  style={styles.parentBookmarkIcon}
                  onPress={() => toggleBookmark("img4")}
                >
                  {bookmarks.img4 ? (
                    <BookmarksFull
                      width={16}
                      height={16}
                      style={styles.bookmarkImage}
                    />
                  ) : (
                    <BookmarksEmpty
                      width={16}
                      height={16}
                      style={styles.bookmarkImage}
                    />
                  )}
                </TouchableOpacity>
              </View>
              <View style={styles.parentContentTitleContainer}>
                <Text style={styles.parentContentTitle}>Banyoyu Sevdirme</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.parentContentCard}>
              <View style={styles.parentContentImageContainer}>
                <Image source={Img5} style={styles.parentContentImage} />
                <TouchableOpacity
                  style={styles.parentBookmarkIcon}
                  onPress={() => toggleBookmark("img5")}
                >
                  {bookmarks.img5 ? (
                    <BookmarksFull
                      width={16}
                      height={16}
                      style={styles.bookmarkImage}
                    />
                  ) : (
                    <BookmarksEmpty
                      width={16}
                      height={16}
                      style={styles.bookmarkImage}
                    />
                  )}
                </TouchableOpacity>
              </View>
              <View style={styles.parentContentTitleContainer}>
                <Text style={styles.parentContentTitle}>Emzirme Hakkında</Text>
              </View>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* İndirim Kartı */}
        <TouchableOpacity style={styles.discountCard}>
          <Image source={Discount} style={styles.discountBackground} />
          <View style={styles.discountOverlay}>
            <View style={styles.discountContent}>
              <Text style={[Typography.styles.h7Bold, styles.discountTitle]}>
                %30 İNDİRİM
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
        </TouchableOpacity>
      </ScrollView>

      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },

  // SafeArea Styles
  safeAreaTop: {
    flex: 0,
  },

  bottomSafeArea: {
    flex: 0,
    backgroundColor: "#F5F5F5",
  },

  scrollContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 4,
  },

  waveBackground: {
    position: "absolute",
    top: 0,
    left: -10,
    right: -10,
    width: width + 20,
    height: 240,
    zIndex: 0,
  },

  headerContainer: {
    position: "relative",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },

  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    zIndex: 1,
  },
  userSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 0,
  },
  userAvatar: {
    width: 52,
    height: 52,
    marginLeft: 8,
  },
  userTextContainer: {
    justifyContent: "center",
    gap: 0,
  },
  greeting: {
    color: Colors.neutral[300],
    marginBottom: 2,
  },
  userName: {
    color: Colors.neutral[500],
  },

  notificationContainer: {
    padding: 4,
    tintColor: Colors.neutral[500],
    position: "relative",
    justifyContent: "center",
    marginRight: 11, // Sağdan boşluk
  },
  notificationImage: {
    width: 24,
    height: 24,
  },
  notificationBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 12,
    height: 12,
    borderRadius: 6,
    elevation: 4,
  },

  // Baby Card Styles
  babyCard: {
    borderRadius: 12,
    marginBottom: 16, // Screen 10'a göre ayarlandı
    overflow: "hidden",
    height: 135,
    zIndex: 1,
    marginHorizontal: 0, // Yanlarda 16'lık margin
  },

  babyCardInner: {
    borderRadius: 16,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    position: "relative",
    flex: 1,
  },

  babyInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  babyAvatar: {
    marginTop: -32,
  },
  babyDetails: {
    flex: 1,
    marginLeft: 16,
    marginTop: -8,
  },
  babyNameContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  babyName: {
    ...Typography.styles.h5Semibold,
    color: "#FFFFFF",
    marginRight: 8,
  },

  babyAge: {
    marginBottom: 10,
  },

  // 3, 25 sayıları için => H6/SemiBold
  ageNumber: {
    ...Typography.styles.h6SemiBold,
    color: "#FFFFFF",
  },

  // Günlük, Ay kelimeleri için => H7/Medium
  ageText: {
    ...Typography.styles.h7Medium,
    color: "white",
  },

  // Boy, Kilo label'ları için => Label XSmall/Regular
  statLabel: {
    ...Typography.styles.labelXSmallRegular,
    color: "#D7D9DA",
  },

  // 54 cm, 6,5 kg değerleri için => Label Small/Medium
  measurementNumber: {
    ...Typography.styles.labelSmallMedium,
    color: "#FFFFFF",
  },

  // cm, kg birimleri için => Label Small/Medium
  measurementText: {
    ...Typography.styles.labelSmallMedium,
    color: "rgba(255, 255, 255, 0.9)",
  },

  babyStats: {
    flexDirection: "row",
    gap: 20,
  },

  statContainer: {
    flexDirection: "row",
    alignItems: "baseline",
  },

  // Add Baby Card
  addBabyCard: {
    height: 135,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    borderStyle: "dashed",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    marginHorizontal: 16,
  },
  addBabyContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  addBabyAvatar: {
    borderRadius: 40,
    marginRight: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  addBabyIcon: {
    fontSize: 32,
  },
  addBabyText: {
    flex: 1,
  },
  addBabyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  addBabySubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
  },

  // Add Button
  addButton: {
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    marginBottom: -72,
    zIndex: 2,
  },
  addButtonText: {
    fontSize: 24,
    color: "#404A9D",
    fontWeight: "300",
  },

  // Dots Indicator
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    // 8'den 12'ye artırın
    position: "relative", // Pozisyonu sabitlemek için
    zIndex: 2, // Header içinde kalması için
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    marginTop: -36,
  },
  activeDot: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
  },

  // Activity Card Container - yeni padding değerleri
  activityCardContainer: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginTop: 0,
    marginBottom: -4,
    borderRadius: 12,
    paddingHorizontal: 16, // Sol-sağ 16
    paddingVertical: 13, // Üst-alt 13
    shadowColor: "#7B7B7B",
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
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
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
    ...Typography.styles.h7SemiBold,
    color: "#2B323A",
    marginBottom: 8,
  },

  sectionTitle: {
    ...Typography.styles.h7SemiBold,
    marginBottom: -8,
    color: "#2B323A",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  seeAllText: {
    color: "#363F48",
  },

  activityCard: {
    backgroundColor: "#FEF6F7",
    borderWidth: 1,
    borderColor: "#FADEE3",
    borderRadius: 12,
    paddingRight: 16,
    paddingLeft: 8,
    paddingTop: 8,
    paddingBottom: 8,
    height: moderateScale(50),
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },

  activityIcon: {
    width: 48,
    height: 48,
    marginRight: 0,
    justifyContent: "center",
    alignItems: "center",
  },

  activityText: {
    flex: 1,
    color: Colors.neutral[500],
    textDecorationLine: "none",
  },
  chevron: {
    width: 24,
    height: 24,
    color: Colors.neutral[500],
  },

  // Horizontal Scroll Styles
  horizontalScroll: {
    marginTop: 8,
  },
  horizontalScrollContent: {
    paddingRight: 16,
    gap: 12,
  },

  // Story Card Styles
  storyCard: {
    width: 180,
    height: 160,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    overflow: "hidden",
  },
  redTextArea: {
    ...Typography.styles.bodyMedium,
    backgroundColor: "#E6E0DE",
    color: "#363F48",

    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomLeftRadius: 24, // Sol alt köşe
    borderBottomRightRadius: 24,
  },
  purpleTextArea: {
    backgroundColor: "#ECDCEF",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomLeftRadius: 24, // Sol alt köşe
    borderBottomRightRadius: 24,
  },
  blueTextArea: {
    backgroundColor: "#E0F2FE",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomLeftRadius: 24, // Sol alt köşe
    borderBottomRightRadius: 24,
  },
  contentImageContainer: {
    position: "relative",
  },
  storyImage: {
    width: "100%",
    height: 120,
    resizeMode: "cover",
  },

  // Bookmark Icon
  bookmarkIcon: {
    position: "absolute",
    top: moderateScale(12),
    right: moderateScale(12),
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: moderateScale(8),
    padding: moderateScale(6),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
    zIndex: 10,
  },
  bookmarkImage: {
    width: moderateScale(16),
    height: moderateScale(16),
  },
  contentTitle: {
    ...Typography.styles.bodyMedium,
    color: "#363F48",
    textDecorationLine: "none",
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
    position: "relative",
    backgroundColor: "#FFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  parentContentImageContainer: {
    position: "relative",
    flex: 1,
  },
  parentContentImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },

  // Parent için özel bookmark stili
  parentBookmarkIcon: {
    position: "absolute",
    top: moderateScale(12),
    right: moderateScale(12),
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: moderateScale(8),
    padding: moderateScale(6),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
    zIndex: 10,
  },

  // Title container - Beyaz container
  parentContentTitleContainer: {
    position: "absolute",
    bottom: moderateScale(8),
    left: moderateScale(8),
    backgroundColor: "#FFFFFF",

    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(6),
    borderRadius: moderateScale(16),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },

  parentContentTitle: {
    ...Typography.styles.bodySmallSemibold,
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
    position: "relative",
  },
  discountBackground: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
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
    ...Typography.styles.h7Bold,
    marginLeft: verticalScale(30),
    color: "#363F48",
  },
  discountSubtitle: {
    marginLeft: verticalScale(16),
    marginBottom: verticalScale(16),
    color: "#363F48",
  },

  decorativeStar: {
    color: "rgba(255, 255, 255, 0.7)",
    zIndex: 1,
  },
});
