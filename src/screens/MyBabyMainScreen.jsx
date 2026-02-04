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
  Dimensions,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import {
  HorizontalSpacing,
  VerticalSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";

// Utils
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
  deviceSize,
} from "../utils/responsive";

// Context
import { useAuth } from "../context/AuthContext";

// Components
import BabyModal from "./BabyModal";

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

// Ekran boyutları
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Responsive değerler
const isCompact = deviceSize === "xs" || deviceSize === "small";
const isMedium = deviceSize === "medium";

// Kart boyutları
const HORIZONTAL_PADDING = HorizontalSpacing.md;
const CARD_GAP = HorizontalSpacing.sm;
const AVAILABLE_WIDTH = SCREEN_WIDTH - HORIZONTAL_PADDING * 2 - CARD_GAP;
const CARD_WIDTH = AVAILABLE_WIDTH / 2;
const CARD_HEIGHT = isCompact
  ? moderateScale(95)
  : isMedium
    ? moderateScale(124)
    : moderateScale(135);

const BABY_CARD_HEIGHT = isCompact
  ? moderateScale(125)
  : isMedium
    ? moderateScale(140)
    : moderateScale(160);

const HEADER_HEIGHT = isCompact ? verticalScale(195) : verticalScale(233);
const ACTIVITY_ICON_SIZE = isCompact ? scale(65) : scale(94);
const ACTIVITY_ICON_HEIGHT = isCompact ? scale(48) : scale(70);

const MyBabyMainScreen = () => {
  const navigation = useNavigation();
  const {
    babies,
    user,
    fetchBabies,
    updateBaby,
    addBaby,
    getHeightMeasurements,
    getWeightMeasurements,
  } = useAuth();

  const [showBabyModal, setShowBabyModal] = useState(false);
  const [selectedBaby, setSelectedBaby] = useState(null);
  const [currentBabyIndex, setCurrentBabyIndex] = useState(0);
  const [previousBabiesLength, setPreviousBabiesLength] = useState(0);

  // ✅ Growth records state'leri
  const [growthData, setGrowthData] = useState({});

  // ====================================
  // BACKEND FONKSİYONLARI
  // ====================================

  // MyBabyMainScreen.js - fetchBabyGrowthData fonksiyonu

  // ✅ fetchBabyGrowthData fonksiyonunu BUL ve TAMAMEN DEĞİŞTİR

  const fetchBabyGrowthData = async (babyId) => {
    if (!babyId) return;

    console.log("📏 MyBabyMainScreen - Growth data çekiliyor:", babyId);

    // ✅ Height
    const heightResult = await getHeightMeasurements(babyId);
    let lastHeight = undefined;

    if (heightResult.success && heightResult.records?.length > 0) {
      console.log(
        "📦 Height RAW:",
        JSON.stringify(heightResult.records, null, 2),
      );

      // ✅ YENİ: Backend format kontrolü
      let heightRecords = [];

      if (
        heightResult.records[0]?.data &&
        Array.isArray(heightResult.records[0].data)
      ) {
        // Format: [{ babyId, data: [...] }]
        heightRecords = heightResult.records[0].data;
      } else if (Array.isArray(heightResult.records)) {
        // Format: [...]
        heightRecords = heightResult.records;
      }

      if (heightRecords.length > 0) {
        const lastRecord = heightRecords[heightRecords.length - 1];
        if (lastRecord.height != null) {
          lastHeight = lastRecord.height;
          console.log("✅ Last height:", lastHeight, "cm");
        }
      }
    }

    // ✅ Weight
    const weightResult = await getWeightMeasurements(babyId);
    let lastWeightKg = undefined;

    if (weightResult.success && weightResult.records?.length > 0) {
      console.log(
        "📦 Weight RAW:",
        JSON.stringify(weightResult.records, null, 2),
      );

      // ✅ YENİ: Backend format kontrolü
      let weightRecords = [];

      if (
        weightResult.records[0]?.data &&
        Array.isArray(weightResult.records[0].data)
      ) {
        // Format: [{ babyId, data: [...] }]
        weightRecords = weightResult.records[0].data;
      } else if (Array.isArray(weightResult.records)) {
        // Format: [...]
        weightRecords = weightResult.records;
      }

      // ✅ Weight kısmını şöyle güncelleyin:
      if (weightRecords.length > 0) {
        // ✅ EKSTRA GÜVENLİK: Sadece weight değeri olan kayıtları al
        const validRecords = weightRecords.filter(
          (record) => record.weight != null,
        );

        if (validRecords.length > 0) {
          const lastRecord = validRecords[validRecords.length - 1];
          const lastWeightGram = lastRecord.weight;

          if (lastWeightGram != null) {
            lastWeightKg = (lastWeightGram / 1000).toFixed(1);
            console.log(
              "✅ Last weight:",
              lastWeightKg,
              "kg (from",
              lastWeightGram,
              "grams)",
            );
          }
        }
      }
    }

    setGrowthData((prev) => ({
      ...prev,
      [babyId]: {
        height: lastHeight,
        weight: lastWeightKg,
      },
    }));
  };
  // ====================================
  // EFFECTS
  // ====================================

  useFocusEffect(
    useCallback(() => {
      if (user) {
        console.log("📍 MyBabyMainScreen - fetchBabies çağrılıyor");
        fetchBabies();
      }
    }, [user]),
  );

  // ✅ Bebekler yüklendiğinde growth data çek
  useEffect(() => {
    if (babies.length > 0) {
      babies.forEach((baby) => {
        fetchBabyGrowthData(baby.id);
      });
    }
  }, [babies]);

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

  // ====================================
  // MODAL HANDLERS
  // ====================================

  const handleEditBaby = useCallback(() => {
    const safeIndex = Math.min(
      Math.max(0, currentBabyIndex),
      babies.length - 1,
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

          // ✅ Yeni eklenen/güncellenen bebeğin growth data'sını çek
          if (result.baby?.id) {
            await fetchBabyGrowthData(result.baby.id);
          }

          setShowBabyModal(false);
          setSelectedBaby(null);
        } else {
          alert(result.error || "Bebek kaydedilirken bir hata oluştu");
        }
      } catch (error) {
        alert("Beklenmeyen bir hata oluştu");
      }
    },
    [updateBaby, addBaby, fetchBabies, selectedBaby],
  );

  // ====================================
  // HELPER FUNCTIONS
  // ====================================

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
        0,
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

  // ====================================
  // ACTIVITY CARDS
  // ====================================

  const currentBaby = babies[currentBabyIndex] || babies[0];

  const activityCards = [
    {
      id: 1,
      title: "Uyku Takibi",
      icon: Rafiki,
      backgroundColor: "#E9E4E2",
      route: "BabySleepTrackingStartSleep",
      params: { babyId: currentBaby?.id },
    },
    {
      id: 2,
      title: "Beslenme Takibi",
      icon: NutritionTracking,
      backgroundColor: "#ECDCEF",
      route: "NutritionTracking",
      params: { babyId: currentBaby?.id },
    },
    {
      id: 3,
      title: "Bez Takibi",
      icon: DiaperTracker,
      backgroundColor: "#D2DFF9",
      route: "DiaperTracking",
      params: { babyId: currentBaby?.id },
    },
    {
      id: 4,
      title: "Büyüme Takibi",
      icon: GrowthTracking,
      backgroundColor: "#CFD4FC",
      route: "GrowthTracking",
      params: { babyId: currentBaby?.id },
    },
    {
      id: 5,
      title: "Sağlık Takibi",
      icon: HealthTracking,
      backgroundColor: "#DFECE9",
      route: "HealthTracking",
      params: { babyId: currentBaby?.id },
    },
    {
      id: 6,
      title: "İlklerin Takibi",
      icon: TrackingFirsts,
      backgroundColor: "#E9E4E2",
      route: "FirstsTracking",
      params: { babyId: currentBaby?.id },
    },
  ];

  // ====================================
  // RENDER BABY CARD
  // ====================================

  // ✅ renderBabyCard fonksiyonunu BUL ve BABY STATS kısmını DEĞİŞTİR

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
      babies.length - 1,
    );
    const currentBaby = babies[safeIndex];

    if (!currentBaby) {
      return (
        <View style={styles.babyCard}>
          <Text style={styles.babyName}>Bebek bilgisi yükleniyor...</Text>
        </View>
      );
    }

    // ✅ Growth data'dan boy ve kilo al
    const babyGrowth = growthData[currentBaby.id] || {};
    const heightValue = babyGrowth.height;
    const weightValueKg = babyGrowth.weight;

    // ✅ Photo URL kontrolü
    const hasValidPhoto =
      currentBaby.photo && currentBaby.photo.startsWith("http");

    console.log("👶 Baby Card Render:", {
      name: currentBaby.name,
      photo: currentBaby.photo,
      hasValidPhoto,
      height: heightValue,
      weight: weightValueKg,
    });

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
            width={scale(isCompact ? 40 : 50)}
            height={scale(isCompact ? 38 : 47)}
            style={[
              styles.decorativeStar,
              {
                position: "absolute",
                top: scale(8),
                left: scale(isCompact ? 160 : 200),
                opacity: 1,
              },
            ]}
          />
          <SmallHeart
            width={scale(isCompact ? 10 : 14)}
            height={scale(isCompact ? 10 : 14)}
            style={[
              styles.decorativeStar,
              {
                position: "absolute",
                top: scale(isCompact ? 16 : 20),
                right: scale(isCompact ? 16 : 20),
                opacity: 1,
              },
            ]}
          />
          <BigHeart
            width={scale(isCompact ? 32 : 41)}
            height={scale(isCompact ? 29 : 37)}
            style={[
              styles.decorativeStar,
              {
                position: "absolute",
                bottom: scale(isCompact ? 16 : 20),
                right: scale(isCompact ? 56 : 70),
                opacity: 1,
              },
            ]}
          />

          <View style={styles.babyInfo}>
            <View style={styles.babyAvatar}>
              {hasValidPhoto ? (
                <Image
                  source={{ uri: currentBaby.photo }}
                  style={styles.babyImage}
                  onError={(error) => {
                    console.error(
                      "❌ Baby image load error:",
                      error.nativeEvent.error,
                    );
                  }}
                  onLoad={() => {
                    console.log("✅ Baby image loaded successfully");
                  }}
                />
              ) : (
                <DefaultBabyProfil
                  width={scale(isCompact ? 50 : 60)}
                  height={scale(isCompact ? 50 : 60)}
                  style={styles.babyImage}
                />
              )}
            </View>
            <View style={styles.babyDetails}>
              <Text style={styles.babyName}>{currentBaby.name}</Text>
              <Text style={styles.babyAge}>
                {formatAge(calculateAge(currentBaby.birthDate))}
              </Text>

              {/* ✅ YENİ: Boy ve Kilo - Koşullu Render */}
              {(heightValue !== undefined || weightValueKg !== undefined) && (
                <View style={styles.babyStats}>
                  {heightValue !== undefined && (
                    <Text style={styles.statContainer}>
                      <Text style={styles.statLabel}>Boy: </Text>
                      <Text style={styles.measurementNumber}>
                        {heightValue}
                      </Text>
                      <Text style={styles.measurementText}> cm</Text>
                    </Text>
                  )}
                  {weightValueKg !== undefined && (
                    <Text style={styles.statContainer}>
                      <Text style={styles.statLabel}>Kilo: </Text>
                      <Text style={styles.measurementNumber}>
                        {weightValueKg}
                      </Text>
                      <Text style={styles.measurementText}> kg</Text>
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
            <BabyCardButton
              width={scale(isCompact ? 28 : 32)}
              height={scale(isCompact ? 28 : 32)}
            />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }, [
    babies,
    currentBabyIndex,
    growthData,
    calculateAge,
    formatAge,
    handleAddBaby,
  ]);

  // ====================================
  // RENDER DOTS
  // ====================================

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

  // ====================================
  // NOTIFICATION HANDLER
  // ====================================

  const handleNotificationPress = () => {
    navigation.navigate("Notifications");
  };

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
          width={SCREEN_WIDTH + HorizontalSpacing.lg}
          height={HEADER_HEIGHT}
          style={styles.waveBackground}
          preserveAspectRatio="none"
        />

        <SafeAreaView edges={["top"]} style={styles.safeAreaTop} />

        {/* User Info */}
        <View style={styles.userInfo}>
          <View style={styles.userSection}>
            <View style={styles.userTextContainer}>
              <Text style={styles.greeting}>
                {user?.name ? `Merhaba, ${user.name}` : "Bebeğim"}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.notificationContainer}
            onPress={handleNotificationPress}
          >
            <Notification
              width={scale(isCompact ? 28 : 32)}
              height={scale(isCompact ? 28 : 32)}
              style={styles.notificationImage}
            />
            <LinearGradient
              colors={palette.gradients?.gradient1 || ["#6781F5", "#54A2FE"]}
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

      {/* Activity Cards */}
      <View style={styles.activitySection}>
        <Text style={styles.cardTitle}>Günlük Aktiviteler ve Semptomlar</Text>
        <View style={styles.cardsGrid}>
          {activityCards.map((card) => {
            const IconComponent = card.icon;
            return (
              <TouchableOpacity
                key={card.id}
                style={[styles.card, { backgroundColor: card.backgroundColor }]}
                onPress={() => navigation.navigate(card.route, card.params)}
              >
                <Text style={styles.cardsubTitle}>{card.title}</Text>
                <View style={styles.cardImg}>
                  <IconComponent
                    width={ACTIVITY_ICON_SIZE}
                    height={ACTIVITY_ICON_HEIGHT}
                    style={styles.rafiki}
                  />
                  <ArrowRightSmall
                    width={scale(isCompact ? 20 : 24)}
                    height={scale(isCompact ? 20 : 24)}
                    style={styles.arrowrightSmall}
                  />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <BabyModal
        visible={showBabyModal}
        onClose={handleModalClose}
        onSave={handleBabyModalSave}
      />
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

  // Header
  waveBackground: {
    position: "absolute",
    top: 0,
    left: -HorizontalSpacing.xs,
    right: -HorizontalSpacing.xs,
    height: HEADER_HEIGHT,
    zIndex: 0,
  },
  headerContainer: {
    position: "relative",
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: isCompact ? VerticalSpacing.sm : VerticalSpacing.md,
    paddingBottom: isCompact ? VerticalSpacing.xs : VerticalSpacing.sm,
  },

  // User Info
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: isCompact ? VerticalSpacing.md : VerticalSpacing.xl,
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
    marginBottom: VerticalSpacing["2xs"],
  },

  // Notification
  notificationContainer: {
    position: "absolute",
    right: -HorizontalSpacing.md,
    padding: HorizontalSpacing["2xs"],
    justifyContent: "center",
    marginRight: HorizontalSpacing.sm,
  },
  notificationImage: {
    width: scale(isCompact ? 20 : 24),
    height: scale(isCompact ? 20 : 24),
  },
  notificationBadge: {
    position: "absolute",
    top: scale(6),
    right: scale(6),
    width: scale(isCompact ? 10 : 12),
    height: scale(isCompact ? 10 : 12),
    borderRadius: scale(6),
    elevation: 4,
  },

  // Baby Card
  babyCard: {
    borderRadius: HorizontalSpacing.sm,
    marginBottom: isCompact ? VerticalSpacing.sm : VerticalSpacing.md,
    overflow: "hidden",
    height: BABY_CARD_HEIGHT,
    zIndex: 1,
    marginHorizontal: 0,
  },
  babyImage: {
    width: scale(isCompact ? 50 : 60),
    height: scale(isCompact ? 50 : 60),
    borderRadius: scale(isCompact ? 25 : 30),
  },
  babyCardInner: {
    borderRadius: HorizontalSpacing.md,
    padding: isCompact ? HorizontalSpacing.md : HorizontalSpacing.lg,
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
    marginTop: isCompact ? verticalScale(-12) : verticalScale(-20),
  },
  babyDetails: {
    flex: 1,
    marginLeft: isCompact ? HorizontalSpacing.sm : HorizontalSpacing.md,
    marginTop: isCompact ? verticalScale(-4) : verticalScale(-8),
  },
  babyName: {
    ...(isCompact ? TextStyles.h6SemiBold : TextStyles.h5SemiBold),
    color: palette.white,
    marginRight: HorizontalSpacing.xs,
  },
  babyAge: {
    marginBottom: isCompact ? VerticalSpacing["2xs"] : VerticalSpacing.xs,
  },
  ageNumber: {
    ...(isCompact ? TextStyles.h7SemiBold : TextStyles.h6SemiBold),
    color: palette.white,
  },
  ageText: {
    ...(isCompact ? TextStyles.labelMedium : TextStyles.h7Medium),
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
    gap: isCompact ? Gap.md : Gap.lg,
  },
  statContainer: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  addButton: {
    position: "absolute",
    bottom: isCompact ? HorizontalSpacing.md : HorizontalSpacing.lg,
    right: isCompact ? HorizontalSpacing.md : HorizontalSpacing.lg,
    zIndex: 9999,
    elevation: 10,
  },

  // Add Baby Card
  addBabyCard: {
    height: BABY_CARD_HEIGHT,
    borderRadius: HorizontalSpacing.md,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    borderStyle: "dashed",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: isCompact ? HorizontalSpacing.md : HorizontalSpacing.lg,
    marginHorizontal: 0,
  },
  addBabyContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  addBabyAvatar: {
    borderRadius: scale(40),
    marginRight: isCompact ? HorizontalSpacing.sm : HorizontalSpacing.md,
    justifyContent: "center",
    alignItems: "center",
  },
  addBabyIcon: {
    fontSize: moderateScale(isCompact ? 28 : 32),
  },
  addBabyText: {
    flex: 1,
  },
  addBabyTitle: {
    fontSize: moderateScale(isCompact ? 18 : 20),
    fontWeight: "bold",
    color: palette.white,
  },
  addBabySubtitle: {
    fontSize: moderateScale(isCompact ? 12 : 14),
    color: "rgba(255, 255, 255, 0.8)",
  },

  // Dots
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Gap.sm,
    position: "relative",
    zIndex: 2,
  },
  dot: {
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    marginTop: isCompact ? verticalScale(-28) : verticalScale(-36),
  },
  activeDot: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
  },

  // Activity Section
  activitySection: {
    backgroundColor: palette.background50 || "#F5F5F5",
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.xs,
    paddingBottom: VerticalSpacing.sm,
  },
  cardTitle: {
    ...(isCompact ? TextStyles.h7SemiBold : TextStyles.h6SemiBold),
    color: palette.gray500,
    marginBottom: isCompact ? VerticalSpacing["2xs"] : VerticalSpacing.xs,
    marginLeft: HorizontalSpacing["2xs"],
  },
  cardsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: isCompact ? VerticalSpacing["2xs"] : VerticalSpacing.xs,
    justifyContent: "space-between",
    rowGap: isCompact ? VerticalGap.sm : VerticalGap.md,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: isCompact ? HorizontalSpacing.sm : HorizontalSpacing.md,
    paddingHorizontal: isCompact ? HorizontalSpacing.xs : HorizontalSpacing.xs,
    overflow: "hidden",
  },
  cardsubTitle: {
    ...(isCompact ? TextStyles.labelSemiBold : TextStyles.bodyMediumSemiBold),
    paddingHorizontal: 0,
    paddingTop: isCompact ? VerticalSpacing.xs : VerticalSpacing.sm,
    paddingBottom: isCompact ? VerticalSpacing["2xs"] : VerticalSpacing.xs,
  },
  cardImg: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flex: 1,
  },
  rafiki: {
    marginLeft: -HorizontalSpacing["2xs"],
  },
  arrowrightSmall: {
    marginRight: isCompact ? HorizontalSpacing["2xs"] : HorizontalSpacing.md,
    alignSelf: "flex-end",
    marginBottom: isCompact ? VerticalSpacing["2xs"] : VerticalSpacing.xs,
  },
});
