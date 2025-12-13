// screens/HomeScreen.js
import {
  StyleSheet,
  Text,
  View,
  Platform,
  ScrollView,
  StatusBar as RNStatusBar,
  Image,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import React from "react";
import { useNavigation } from "@react-navigation/native";

import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Components
import BabyModal from "./BabyModal";

// Context
import { useAuth } from "../context/AuthContext";
import { useFocusEffect } from "@react-navigation/native";

// PNG/SVG Icons
import Profil from "../../assets/icons/Profil.svg";
import Notification from "../../assets/icons/Notification.svg";
import Story1 from "../../assets/icons/Story1.png";
import Story2 from "../../assets/icons/Story2.png";
import Story3 from "../../assets/icons/Story3.png";
import FluentEmoji from "../../assets/icons/FluentEmoji.svg";
import ArrowRight from "../../assets/icons/ArrowRight.svg";
import Discount from "../../assets/icons/Discount.png";
import BookmarksFull from "../../assets/icons/BookmarksFull.svg";
import BookmarksEmpty from "../../assets/icons/BookmarksEmpty.svg";
import Img1 from "../../assets/icons/Img1.png";
import Img2 from "../../assets/icons/Img2.png";
import Img3 from "../../assets/icons/Img3.png";
import Img4 from "../../assets/icons/Img4.png";
import Img5 from "../../assets/icons/Img5.png";
import SmallHeart from "../../assets/icons/SmallHeart.svg";
import BigHeart from "../../assets/icons/BigHeart.svg";
import HomeRectangle from "../../assets/icons/HomeRectangle.svg";
import MultyStar from "../../assets/icons/MultyStar.svg";
import BabyCardButton from "../../assets/icons/BabyCardButton.svg";
import DefaultBabyProfil from "../../assets/icons/DefaultBabyProfile.svg";

const HomeScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { babies, user, fetchBabies, updateBaby, addBaby } = useAuth();

  // State hooks
  const [showBabyModal, setShowBabyModal] = React.useState(false);
  const [selectedBaby, setSelectedBaby] = React.useState(null);
  const [currentBabyIndex, setCurrentBabyIndex] = React.useState(0);
  const [bookmarks, setBookmarks] = React.useState({
    story1: true,
    story2: false,
    story3: false,
    img1: true,
    img2: false,
    img3: false,
    img4: false,
    img5: false,
  });

  // Fetch babies on focus
  useFocusEffect(
    React.useCallback(() => {
      if (user) {
        fetchBabies();
      }
    }, [user, fetchBabies])
  );

  // Baby index validation
  React.useEffect(() => {
    if (babies.length > 0) {
      if (currentBabyIndex >= babies.length) {
        setCurrentBabyIndex(babies.length - 1);
      }
    } else {
      setCurrentBabyIndex(0);
    }
  }, [babies.length, currentBabyIndex]);

  // Track new baby additions
  const [previousBabiesLength, setPreviousBabiesLength] = React.useState(0);

  React.useEffect(() => {
    if (babies.length > previousBabiesLength && previousBabiesLength > 0) {
      setCurrentBabyIndex(babies.length - 1);
    }
    setPreviousBabiesLength(babies.length);
  }, [babies.length, previousBabiesLength]);

  // Modal handlers
  const handleEditBaby = React.useCallback(() => {
    const safeIndex = Math.min(
      Math.max(0, currentBabyIndex),
      babies.length - 1
    );
    const currentBaby = babies[safeIndex];

    if (currentBaby) {
      setSelectedBaby(currentBaby);
      setShowBabyModal(true);
    }
  }, [babies, currentBabyIndex]);

  const handleAddBaby = React.useCallback(() => {
    setSelectedBaby(null);
    setShowBabyModal(true);
  }, []);

  const handleModalClose = React.useCallback(() => {
    setShowBabyModal(false);
    setSelectedBaby(null);
  }, []);

  const handleBabyModalSave = React.useCallback(
    async (babyData) => {
      try {
        console.log("Bebek kaydedildi:", babyData);

        let result;
        if (babyData.id && selectedBaby) {
          result = await updateBaby(babyData);
        } else {
          result = await addBaby(babyData);
        }

        if (result.success) {
          await fetchBabies();
          setShowBabyModal(false);
          setSelectedBaby(null);
          console.log("Baby saved successfully!");
        } else {
          console.error("Baby save failed:", result.error);
          alert(result.error || "Bebek kaydedilirken bir hata oluştu");
        }
      } catch (error) {
        console.error("Baby save error:", error);
        alert("Beklenmeyen bir hata oluştu");
      }
    },
    [updateBaby, addBaby, fetchBabies, selectedBaby]
  );

  // Helper functions
  const calculateAge = React.useCallback((birthDate) => {
    if (!birthDate) return "Yaş bilinmiyor";

    const birth = new Date(birthDate);
    const now = new Date();

    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    let days = now.getDate() - birth.getDate();

    if (days < 0) {
      months--;
      const daysInPreviousMonth = new Date(
        now.getFullYear(),
        now.getMonth(),
        0
      ).getDate();
      days += daysInPreviousMonth;
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    if (years > 0) {
      return `${years} Yıl ${months} Ay ${days} Günlük`;
    } else if (months > 0) {
      return `${months} Ay ${days} Günlük`;
    } else {
      return `${days} Günlük`;
    }
  }, []);

  const formatMeasurement = React.useCallback((measurementString) => {
    const words = measurementString.split(" ");

    return words.map((word, index) => {
      const isNumber = /^[\d,\.]+$/.test(word);

      return (
        <Text
          key={index}
          style={isNumber ? styles.measurementNumber : styles.measurementText}
        >
          {word}
          {index < words.length - 1 ? " " : ""}
        </Text>
      );
    });
  }, []);

  const formatAge = React.useCallback((ageString) => {
    const words = ageString.split(" ");

    return words.map((word, index) => {
      const isNumber = /^[\d,\.]+$/.test(word);
      return (
        <Text key={index} style={isNumber ? styles.ageNumber : styles.ageText}>
          {word}
          {index < words.length - 1 ? " " : ""}
        </Text>
      );
    });
  }, []);

  const toggleBookmark = React.useCallback((itemId) => {
    setBookmarks((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  }, []);

  // Render baby card
  const renderBabyCard = React.useCallback(() => {
    if (babies.length === 0) {
      return (
        <TouchableOpacity style={styles.addBabyCard} onPress={handleAddBaby}>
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
        </TouchableOpacity>
      );
    }

    const safeIndex = Math.min(
      Math.max(0, currentBabyIndex),
      babies.length - 1
    );
    const currentBaby = babies[safeIndex];

    if (!currentBaby) {
      return (
        <View style={styles.babyCard}>
          <Text style={styles.babyName}>Bebek bilgisi yükleniyor...</Text>
        </View>
      );
    }

    return (
      <LinearGradient
        colors={["#6B75C7", "#394396"]}
        locations={[0, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.babyCard}
      >
        <View style={styles.babyCardInner}>
          {/* Decorative Elements */}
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
              {currentBaby.photo ? (
                <Image
                  source={{ uri: currentBaby.photo }}
                  style={styles.babyImage}
                />
              ) : (
                <DefaultBabyProfil
                  width={60}
                  height={60}
                  style={styles.babyImage}
                />
              )}
            </View>
            <View style={styles.babyDetails}>
              <Text style={styles.babyName}>{currentBaby.name}</Text>
              <Text style={styles.babyAge}>
                {formatAge(calculateAge(currentBaby.birthDate))}
              </Text>
              {(currentBaby.height || currentBaby.weight) && (
                <View style={styles.babyStats}>
                  {currentBaby.height && (
                    <Text style={styles.statContainer}>
                      <Text style={styles.statLabel}>Boy: </Text>
                      {formatMeasurement(currentBaby.height)}
                    </Text>
                  )}
                  {currentBaby.weight && (
                    <Text style={styles.statContainer}>
                      <Text style={styles.statLabel}>Kilo: </Text>
                      {formatMeasurement(currentBaby.weight)}
                    </Text>
                  )}
                </View>
              )}
            </View>
          </View>

          <TouchableOpacity
            style={styles.babyCardButton}
            onPress={handleEditBaby}
            activeOpacity={0.8}
          >
            <BabyCardButton width={36} height={36} />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }, [
    babies,
    currentBabyIndex,
    calculateAge,
    formatAge,
    formatMeasurement,
    handleAddBaby,
    handleEditBaby,
  ]);

  // Render dots
  const renderDots = React.useCallback(() => {
    if (babies.length <= 1) return null;

    return (
      <View style={styles.dotsContainer}>
        {babies.map((_, index) => (
          <TouchableOpacity
            key={`dot-${index}`}
            style={[styles.dot, index === currentBabyIndex && styles.activeDot]}
            onPress={() => {
              console.log(`Dot ${index} tıklandı`);
              setCurrentBabyIndex(index);
            }}
            activeOpacity={0.7}
          />
        ))}
      </View>
    );
  }, [babies.length, currentBabyIndex]);

  return (
    <View style={styles.container}>
      <RNStatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      {/* Header Section */}
      <View style={styles.headerContainer}>
        {/* <HomeRectangle
          width={width + 20}
          height={233}
          style={styles.waveBackground}
          preserveAspectRatio="none"
        /> */}
        <SafeAreaView edges={["top"]} style={styles.safeAreaTop} />

        {/* User Info */}
        <View style={styles.userInfo}>
          <View style={styles.userSection}>
            <TouchableOpacity
              style={styles.userAvatar}
              onPress={() => navigation.navigate("Profile")}
            >
              <Profil width={40} height={40} />
            </TouchableOpacity>

            <View style={styles.userTextContainer}>
              <Text style={styles.greeting}>Merhaba</Text>
              <Text style={styles.userName}>{user?.name || "Kullanıcı"}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.notificationContainer}>
            <Notification
              width={32}
              height={32}
              style={styles.notificationImage}
            />
            <LinearGradient
              colors={palette.gradients.gradient1}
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
              <FluentEmoji width={28} height={28} style={styles.emojiImage} />
            </View>
            <Text style={styles.activityText}>Bebeğiniz Bugün Nasıl?</Text>
            <ArrowRight width={24} height={24} style={styles.chevron} />
          </TouchableOpacity>
        </View>

        {/* Birleşik İçerikler Kartı */}
        <View style={styles.contentCardContainer}>
          {/* Bebeğiniz İçin İçerikler */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Bebeğiniz İçin İçerikler</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>Hepsini Gör</Text>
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
                    <BookmarksFull width={24} height={24} />
                  ) : (
                    <BookmarksEmpty width={24} height={24} />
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
                    <BookmarksFull width={24} height={24} />
                  ) : (
                    <BookmarksEmpty width={24} height={24} />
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
                    <BookmarksFull width={24} height={24} />
                  ) : (
                    <BookmarksEmpty width={24} height={24} />
                  )}
                </TouchableOpacity>
              </View>
              <View style={styles.blueTextArea}>
                <Text style={styles.contentTitle}>Çocuk Hikayeleri</Text>
              </View>
            </TouchableOpacity>
          </ScrollView>

          {/* Sizin İçin İçerikler */}
          <View style={styles.parentSectionHeader}>
            <Text style={styles.sectionTitle}>Sizin İçin İçerikler</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>Hepsini Gör</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScrollContent}
            style={styles.horizontalScroll}
          >
            {[
              { source: Img1, key: "img1", title: "İlk Banyo" },
              { source: Img2, key: "img2", title: "Bebek Bakımı" },
              { source: Img3, key: "img3", title: "Uyku Rutini" },
              { source: Img4, key: "img4", title: "Banyoyu Sevdirme" },
              { source: Img5, key: "img5", title: "Emzirme Hakkında" },
            ].map((item) => (
              <TouchableOpacity key={item.key} style={styles.parentContentCard}>
                <View style={styles.parentContentImageContainer}>
                  <Image
                    source={item.source}
                    style={styles.parentContentImage}
                  />
                  <TouchableOpacity
                    style={styles.parentBookmarkIcon}
                    onPress={() => toggleBookmark(item.key)}
                  >
                    {bookmarks[item.key] ? (
                      <BookmarksFull width={24} height={24} />
                    ) : (
                      <BookmarksEmpty width={24} height={24} />
                    )}
                  </TouchableOpacity>
                </View>
                <View style={styles.parentContentTitleContainer}>
                  <Text style={styles.parentContentTitle}>{item.title}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* İndirim Kartı */}
        <TouchableOpacity style={styles.discountCard}>
          <Image source={Discount} style={styles.discountBackground} />
          <View style={styles.discountOverlay}>
            <View style={styles.discountContent}>
              <Text style={styles.discountTitle}>%30 İNDİRİM</Text>
              <Text style={styles.discountSubtitle}>
                Pişiği Önlemeye Yardımcı
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </ScrollView>

      <BabyModal
        visible={showBabyModal}
        onClose={handleModalClose}
        onSave={handleBabyModalSave}
        initialData={selectedBaby}
      />

      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background50 || "#F5F5F5",
  },
  safeAreaTop: {
    flex: 0,
  },
  bottomSafeArea: {
    flex: 0,
    backgroundColor: palette.background50 || "#F5F5F5",
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 4,
  },
  // waveBackground: {
  //   position: "absolute",
  //   top: 0,
  //   left: -10,
  //   right: -10,
  //   height: 240,
  //   zIndex: 0,
  // },
  headerContainer: {
    position: "relative",
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(12),
  },

  // User Info
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: verticalScale(10),
    zIndex: 1,
  },
  userSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  userAvatar: {
    width: scale(52),
    height: scale(40),
  },
  userTextContainer: {
    justifyContent: "center",
    gap: 0,
  },
  greeting: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray300,
    marginBottom: verticalScale(2),
  },
  userName: {
    ...TextStyles.h7SemiBold,
    color: palette.gray500,
  },
  notificationContainer: {
    padding: scale(4),
    position: "relative",
    justifyContent: "center",
  },
  notificationImage: {
    width: scale(24),
    height: scale(24),
  },
  notificationBadge: {
    position: "absolute",
    top: scale(6),
    right: scale(6),
    width: scale(12),
    height: scale(12),
    borderRadius: scale(6),
    elevation: 4,
  },

  // Baby Card
  babyCard: {
    borderRadius: scale(12),
    marginBottom: verticalScale(16),
    overflow: "hidden",
    height: verticalScale(135),
    zIndex: 1,
    marginHorizontal: 0,
  },
  babyImage: {
    width: scale(60),
    height: scale(60),
    borderRadius: scale(30),
  },
  babyCardInner: {
    borderRadius: scale(16),
    padding: scale(20),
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
    marginTop: verticalScale(-32),
  },
  babyDetails: {
    flex: 1,
    marginLeft: scale(16),
    marginTop: verticalScale(-8),
  },
  babyName: {
    ...TextStyles.h5SemiBold,
    color: palette.white,
    marginRight: scale(8),
  },
  babyAge: {
    marginBottom: verticalScale(10),
  },
  ageNumber: {
    ...TextStyles.h6SemiBold,
    color: palette.white,
  },
  ageText: {
    ...TextStyles.h7Medium,
    color: palette.white,
  },
  statLabel: {
    ...TextStyles.labelXSmallRegular,
    color: palette.gray100,
  },
  measurementNumber: {
    ...TextStyles.labelSmallMedium,
    color: palette.white,
  },
  measurementText: {
    ...TextStyles.labelSmallMedium,
    color: "rgba(255, 255, 255, 0.9)",
  },
  babyStats: {
    flexDirection: "row",
    gap: scale(20),
  },
  statContainer: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  babyCardButton: {
    marginBottom: verticalScale(-72),
  },

  // Add Baby Card
  addBabyCard: {
    height: verticalScale(135),
    borderRadius: scale(16),
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    borderStyle: "dashed",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: scale(20),
    marginHorizontal: 0,
  },
  addBabyContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  addBabyAvatar: {
    borderRadius: scale(40),
    marginRight: scale(16),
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
    color: palette.white,
  },
  addBabySubtitle: {
    fontSize: moderateScale(14),
    color: "rgba(255, 255, 255, 0.8)",
  },

  // Dots
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: scale(8),
    position: "relative",
    zIndex: 2,
  },
  dot: {
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    marginTop: verticalScale(-36),
  },
  activeDot: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
  },

  // Activity Card
  activityCardContainer: {
    backgroundColor: palette.white,
    marginHorizontal: scale(16),
    marginTop: 0,
    marginBottom: verticalScale(-4),
    borderRadius: scale(8),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(13),
    borderColor: palette.gray50,
    borderWidth: 1,
    // shadowColor: "#7B7B7B",
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.1,
    // shadowRadius: 8,
    // elevation: 3,
  },
  cardTitle: {
    ...TextStyles.h7SemiBold,
    color: palette.gray600,
    marginBottom: verticalScale(8),
  },
  activityCard: {
    backgroundColor: "#FEF6F7",
    borderWidth: 1,
    borderColor: "#FADEE3",
    borderRadius: scale(8),
    paddingRight: scale(16),
    paddingLeft: scale(8),
    paddingVertical: verticalScale(8),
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
    width: scale(48),
    height: scale(48),
    marginRight: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  activityText: {
    ...TextStyles.bodyMediumMedium,
    flex: 1,
    color: palette.gray500,
    textDecorationLine: "none",
  },
  chevron: {
    width: scale(24),
    height: scale(24),
    color: palette.gray500,
  },

  // Content Card
  contentCardContainer: {
    backgroundColor: palette.white,
    marginHorizontal: scale(16),
    marginTop: verticalScale(16),
    borderRadius: scale(16),
    padding: scale(16),
    borderColor: palette.gray50,
    borderWidth: 1,
    // shadowColor: "#000",
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.1,
    // shadowRadius: 8,
    // elevation: 3,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(12),
  },
  sectionTitle: {
    ...TextStyles.h7SemiBold,
    marginBottom: verticalScale(-8),
    color: palette.gray600,
  },
  seeAllText: {
    ...TextStyles.labelSmallRegular,
    color: palette.gray500,
  },

  // Horizontal Scroll
  horizontalScroll: {
    marginTop: verticalScale(8),
  },
  horizontalScrollContent: {
    paddingRight: scale(16),
    gap: scale(12),
  },

  // Story Card
  storyCard: {
    width: scale(180),
    height: verticalScale(160),
    borderRadius: scale(12),
    backgroundColor: palette.white,
    // shadowColor: "#000",
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.05,
    // shadowRadius: 8,
    // elevation: 2,
    overflow: "hidden",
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
    borderRadius: moderateScale(8),
    padding: moderateScale(6),
    // shadowColor: "#000",
    // shadowOffset: { width: 0, height: 1 },
    // shadowOpacity: 0.2,
    // shadowRadius: 2,
    // elevation: 3,
    zIndex: 10,
  },
  redTextArea: {
    backgroundColor: "#E6E0DE",
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(12),
    borderBottomLeftRadius: scale(12),
    borderBottomRightRadius: scale(12),
  },
  purpleTextArea: {
    backgroundColor: "#ECDCEF",
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(12),
    borderBottomLeftRadius: scale(12),
    borderBottomRightRadius: scale(12),
  },
  blueTextArea: {
    backgroundColor: "#E0F2FE",
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(12),
    borderBottomLeftRadius: scale(24),
    borderBottomRightRadius: scale(24),
  },
  contentTitle: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray500,
    textDecorationLine: "none",
  },

  // Parent Section
  parentSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: verticalScale(24),
    marginBottom: verticalScale(12),
  },
  parentContentCard: {
    width: moderateScale(200),
    height: verticalScale(118),
    borderRadius: moderateScale(12),
    overflow: "hidden",
    position: "relative",
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.gray50,
    // shadowColor: "#000",
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.05,
    // shadowRadius: 8,
    // elevation: 2,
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
  parentBookmarkIcon: {
    position: "absolute",
    top: moderateScale(6),
    right: moderateScale(4),
    borderRadius: moderateScale(8),
    padding: moderateScale(6),
    // shadowColor: "#000",
    // shadowOffset: { width: 0, height: 1 },
    // shadowOpacity: 0.2,
    // shadowRadius: 2,
    // elevation: 3,
    zIndex: 10,
  },
  parentContentTitleContainer: {
    position: "absolute",
    bottom: moderateScale(8),
    left: moderateScale(8),
    backgroundColor: palette.white,
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(4),
    borderRadius: moderateScale(16),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  parentContentTitle: {
    ...TextStyles.bodySmallSemiBold,
    color: palette.gray500,
  },

  // Discount Card
  discountCard: {
    marginHorizontal: moderateScale(16),
    marginTop: verticalScale(12),
    borderRadius: moderateScale(16),
    overflow: "hidden",
    //
    borderColor: palette.gray50,
    borderWith: 1,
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
    marginTop: verticalScale(-24),
    alignItems: "flex-start",
  },
  discountTitle: {
    ...TextStyles.h7Bold,
    marginLeft: verticalScale(30),
    color: palette.gray500,
  },
  discountSubtitle: {
    ...TextStyles.labelXSmallMedium,
    marginLeft: verticalScale(16),
    marginBottom: verticalScale(16),
    color: palette.gray500,
  },
  decorativeStar: {
    color: "rgba(255, 255, 255, 0.7)",
    zIndex: 1,
  },
});
