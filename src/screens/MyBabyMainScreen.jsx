// screens/MyBabyMainScreen.js
import React, { useState, useCallback, useEffect } from "react";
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
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Context
import { useAuth } from "../context/AuthContext";

// Components
import BabyModalTwo from "./BabyModalTwo";

// Icons
import Notification from "../../assets/icons/Notification.svg";
import SmallHeart from "../../assets/icons/SmallHeart.svg";
import BigHeart from "../../assets/icons/BigHeart.svg";
import HomeRectangle from "../../assets/icons/HomeRectangle.svg";
import MultyStar from "../../assets/icons/MultyStar.svg";
import BabyCardButton from "../../assets/icons/BabyCardButton.svg";
import DefaultBabyProfil from "../../assets/icons/DefaultBabyProfile.svg";
import Rafiki from "../../assets/icons/Rafiki.svg";
import NutritionTracking from "../../assets/icons/NutritionTracking.svg";
import DiaperTracker from "../../assets/icons/DiaperTracker.svg";
import GrowthTracking from "../../assets/icons/GrowthTracking.svg";
import HealthTracking from "../../assets/icons/HealthTracking.svg";
import ArrowRightSmall from "../../assets/icons/ArrowRightSmall.svg";
import TrackingFirsts from "../../assets/icons/TrackingFirsts.svg";

const MyBabyMainScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const { babies, user, fetchBabies, updateBaby, addBaby } = useAuth();

  const [showBabyModal, setShowBabyModal] = useState(false);
  const [selectedBaby, setSelectedBaby] = useState(null);
  const [currentBabyIndex, setCurrentBabyIndex] = useState(0);
  const [previousBabiesLength, setPreviousBabiesLength] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (user) {
        fetchBabies();
      }
    }, [user, fetchBabies])
  );

  useEffect(() => {
    if (babies.length > 0) {
      if (currentBabyIndex >= babies.length) {
        setCurrentBabyIndex(babies.length - 1);
      }
    } else {
      setCurrentBabyIndex(0);
    }
  }, [babies.length, currentBabyIndex]);

  useEffect(() => {
    if (babies.length > previousBabiesLength && previousBabiesLength > 0) {
      setCurrentBabyIndex(babies.length - 1);
    }
    setPreviousBabiesLength(babies.length);
  }, [babies.length, previousBabiesLength]);

  // Modal Handlers
  const handleEditBaby = useCallback(() => {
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

  const handleAddBaby = useCallback(() => {
    setSelectedBaby(null);
    setShowBabyModal(true);
  }, []);

  const handleModalClose = useCallback(() => {
    setShowBabyModal(false);
    setSelectedBaby(null);
  }, []);

  const handleBabyModalSave = useCallback(
    async (babyData) => {
      try {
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
        } else {
          alert(result.error || "Bebek kaydedilirken bir hata oluştu");
        }
      } catch (error) {
        alert("Beklenmeyen bir hata oluştu");
      }
    },
    [updateBaby, addBaby, fetchBabies, selectedBaby]
  );

  // Helper Functions
  const calculateAge = useCallback((birthDate) => {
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

  const formatMeasurement = useCallback((measurementString) => {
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

  const formatAge = useCallback((ageString) => {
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

  // Activity Cards Data
  const activityCards = [
    {
      id: 1,
      title: "Uyku Takibi",
      icon: Rafiki,
      backgroundColor: "#E9E4E2",
      route: "BabySleepTrackingStartSleep",
    },
    {
      id: 2,
      title: "Beslenme Takibi",
      icon: NutritionTracking,
      backgroundColor: "#ECDCEF",
      route: "NutritionTracking",
    },
    {
      id: 3,
      title: "Bez Takibi",
      icon: DiaperTracker,
      backgroundColor: "#D2DFF9",
      route: "DiaperTracking",
    },
    {
      id: 4,
      title: "Büyüme Takibi",
      icon: GrowthTracking,
      backgroundColor: "#CFD4FC",
      route: "GrowthTracking",
    },
    {
      id: 5,
      title: "Sağlık Takibi",
      icon: HealthTracking,
      backgroundColor: "#DFECE9",
      route: "HealthTracking",
    },
    {
      id: 6,
      title: "İlklerin Takibi",
      icon: TrackingFirsts,
      backgroundColor: "#E9E4E2",
      route: "FirstsTracking",
    },
  ];

  // Render Baby Card
  const renderBabyCard = useCallback(() => {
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
            width={scale(50)}
            height={scale(47)}
            style={[
              styles.decorativeStar,
              {
                position: "absolute",
                top: scale(8),
                left: scale(200),
                opacity: 1,
              },
            ]}
          />
          <SmallHeart
            width={scale(14)}
            height={scale(14)}
            style={[
              styles.decorativeStar,
              {
                position: "absolute",
                top: scale(20),
                right: scale(20),
                opacity: 1,
              },
            ]}
          />
          <BigHeart
            width={scale(41)}
            height={scale(37)}
            style={[
              styles.decorativeStar,
              {
                position: "absolute",
                bottom: scale(20),
                right: scale(70),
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
                  width={scale(60)}
                  height={scale(60)}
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
            style={styles.addButton}
            onPress={handleAddBaby}
            activeOpacity={0.8}
          >
            <BabyCardButton width={scale(32)} height={scale(32)} />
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
  ]);

  // Render Dots
  const renderDots = useCallback(() => {
    if (babies.length <= 1) return null;

    return (
      <View style={styles.dotsContainer}>
        {babies.map((_, index) => (
          <TouchableOpacity
            key={`dot-${index}`}
            style={[styles.dot, index === currentBabyIndex && styles.activeDot]}
            onPress={() => setCurrentBabyIndex(index)}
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
        <HomeRectangle
          width={width + scale(20)}
          height={verticalScale(233)}
          style={styles.waveBackground}
          preserveAspectRatio="none"
        />

        <SafeAreaView edges={["top"]} style={styles.safeAreaTop} />

        {/* User Info */}
        <View style={styles.userInfo}>
          <View style={styles.userSection}>
            <View style={styles.userTextContainer}>
              <Text style={styles.greeting}>Bebeğim</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.notificationContainer}>
            <Notification
              width={scale(32)}
              height={scale(32)}
              style={styles.notificationImage}
            />
            <LinearGradient
              colors={palette.gradients.gradient1 || ["#6781F5", "#54A2FE"]}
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
        {/* Activity Cards */}
        <View style={styles.activityCardContainer}>
          <Text style={styles.cardTitle}>Günlük Aktiviteler ve Semptomlar</Text>
          <View style={styles.cardsGrid}>
            {activityCards.map((card) => {
              const IconComponent = card.icon;
              return (
                <TouchableOpacity
                  key={card.id}
                  style={[
                    styles.card,
                    { backgroundColor: card.backgroundColor },
                  ]}
                  onPress={() => navigation.navigate(card.route)}
                >
                  <Text style={styles.cardsubTitle}>{card.title}</Text>
                  <View style={styles.cardImg}>
                    <IconComponent
                      width={scale(94)}
                      height={scale(70)}
                      style={styles.rafiki}
                    />
                    <ArrowRightSmall
                      width={scale(24)}
                      height={scale(24)}
                      style={styles.arrowrightSmall}
                    />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Baby Modal */}
      <BabyModalTwo
        visible={showBabyModal}
        onClose={handleModalClose}
        onSave={handleBabyModalSave}
        initialData={selectedBaby}
      />

      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
    </View>
  );
};

export default MyBabyMainScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background50 || "#F5F5F5",
  },

  // SafeArea
  safeAreaTop: {
    flex: 0,
  },
  bottomSafeArea: {
    flex: 0,
    backgroundColor: palette.background50 || "#F5F5F5",
  },

  // Scroll
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: verticalScale(4),
  },

  // Header
  waveBackground: {
    position: "absolute",
    top: 0,
    left: scale(-10),
    right: scale(-10),
    height: verticalScale(240),
    zIndex: 0,
  },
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
    justifyContent: "center",
    marginBottom: verticalScale(24),
    zIndex: 1,
  },
  userSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 0,
  },
  userTextContainer: {
    textAlign: "center",
    justifyContent: "center",
    gap: 0,
  },
  greeting: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500 || "#3A3A3A",
    textAlign: "center",
    marginBottom: verticalScale(2),
  },

  // Notification
  notificationContainer: {
    position: "absolute",
    right: 0,
    padding: scale(4),
    justifyContent: "center",
    marginRight: scale(11),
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
    height: moderateScale(160),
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
  decorativeStar: {},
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
    color: "#D7D9DA",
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
  addButton: {
    position: "absolute",
    bottom: scale(20),
    right: scale(20),
    zIndex: 9999,
    elevation: 10,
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

  // Activity Cards
  activityCardContainer: {
    backgroundColor: palette.background50 || "#F5F5F5",
    marginHorizontal: scale(16),
    marginTop: 0,
    marginBottom: verticalScale(-4),
    borderRadius: scale(12),
    paddingHorizontal: scale(-16),
    paddingVertical: verticalScale(13),
  },
  cardTitle: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
    marginTop: verticalScale(16),
    marginBottom: verticalScale(8),
    marginLeft: scale(4),
  },
  cardsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: verticalScale(8),
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
    height: moderateScale(116),
    borderRadius: scale(16),
    paddingHorizontal: scale(10),
    marginBottom: verticalScale(16),
  },
  cardsubTitle: {
    ...TextStyles.bodyMediumSemiBold,
    paddingHorizontal: 0,
    paddingVertical: verticalScale(12),
  },
  cardImg: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rafiki: {
    marginLeft: 0,
  },
  arrowrightSmall: {
    marginRight: scale(16),
    marginBottom: verticalScale(-16),
  },
});
