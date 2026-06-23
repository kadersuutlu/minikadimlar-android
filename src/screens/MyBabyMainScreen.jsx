// screens/MyBabyMainScreen.js
// ✅ FIX: Bebek kartları ScrollView içine alındı — birden fazla bebek kaydırılabilir
//    Dots tıklanınca scroll yap
import React, { useState, useCallback, useEffect, useRef } from "react";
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
  useWindowDimensions,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import {
  HorizontalSpacing,
  VerticalSpacing,
  Gap,
} from "../constants/Spacing";
import {
  scale,
  verticalScale,
  moderateScale,
  deviceSize,
} from "../utils/responsive";
import { useAuth } from "../context/AuthContext";
import BabyModal from "./BabyModal";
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

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const isCompact = deviceSize === "xs" || deviceSize === "small";
const HORIZONTAL_PADDING = HorizontalSpacing.md;
const CARD_GAP = HorizontalSpacing.sm;
const AVAILABLE_WIDTH = SCREEN_WIDTH - HORIZONTAL_PADDING * 2 - CARD_GAP;
const CARD_WIDTH = AVAILABLE_WIDTH / 2;
const BABY_CARD_HEIGHT = verticalScale(135);
const HEADER_HEIGHT = isCompact ? verticalScale(195) : verticalScale(233);
const ACTIVITY_ICON_SIZE = scale(isCompact ? 78 : 112);
const ACTIVITY_ICON_HEIGHT = scale(isCompact ? 58 : 84);

const MyBabyMainScreen = () => {
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const {
    babies,
    user,
    fetchBabies,
    updateBaby,
    addBaby,
    getHeightMeasurements,
    getWeightMeasurements,
    getUnreadNotificationCount,
  } = useAuth();

  const [showBabyModal, setShowBabyModal] = useState(false);
  const [selectedBaby, setSelectedBaby] = useState(null);
  const [currentBabyIndex, setCurrentBabyIndex] = useState(0);
  const [previousBabiesLength, setPreviousBabiesLength] = useState(0);
  const [growthData, setGrowthData] = useState({});

  const babyScrollRef = useRef(null);
  const cardWidth = width - HORIZONTAL_PADDING * 2;

  const fetchBabyGrowthData = async (babyId) => {
    if (!babyId) return;
    const heightResult = await getHeightMeasurements(babyId);
    let lastHeight;
    if (heightResult.success && heightResult.records?.length > 0) {
      let records =
        heightResult.records[0]?.data &&
        Array.isArray(heightResult.records[0].data)
          ? heightResult.records[0].data
          : heightResult.records;
      if (records.length > 0 && records[records.length - 1].height != null)
        lastHeight = records[records.length - 1].height;
    }
    const weightResult = await getWeightMeasurements(babyId);
    let lastWeightKg;
    if (weightResult.success && weightResult.records?.length > 0) {
      let records =
        weightResult.records[0]?.data &&
        Array.isArray(weightResult.records[0].data)
          ? weightResult.records[0].data
          : weightResult.records;
      const valid = records.filter((r) => r.weight != null);
      if (valid.length > 0)
        lastWeightKg = (valid[valid.length - 1].weight / 1000).toFixed(1);
    }
    setGrowthData((prev) => ({
      ...prev,
      [babyId]: { height: lastHeight, weight: lastWeightKg },
    }));
  };

  useFocusEffect(
    useCallback(() => {
      if (user) fetchBabies();
    }, [user]),
  );
  useEffect(() => {
    if (babies.length > 0) babies.forEach((b) => fetchBabyGrowthData(b.id));
  }, [babies]);

  useEffect(() => {
    if (babies.length > 0 && currentBabyIndex >= babies.length)
      setCurrentBabyIndex(babies.length - 1);
  }, [babies.length, currentBabyIndex]);

  useEffect(() => {
    if (babies.length > previousBabiesLength && previousBabiesLength > 0) {
      const newIdx = babies.length - 1;
      setCurrentBabyIndex(newIdx);
      setTimeout(() => {
        babyScrollRef.current?.scrollTo({
          x: newIdx * cardWidth,
          animated: true,
        });
      }, 100);
    }
    setPreviousBabiesLength(babies.length);
  }, [babies.length, previousBabiesLength, cardWidth]);

  const handleEditBaby = useCallback(() => {
    const baby =
      babies[Math.min(Math.max(0, currentBabyIndex), babies.length - 1)];
    if (baby) {
      setSelectedBaby(baby);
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
        const result =
          babyData.id && selectedBaby
            ? await updateBaby(babyData)
            : await addBaby(babyData);
        if (result.success) {
          await fetchBabies();
          if (result.baby?.id) await fetchBabyGrowthData(result.baby.id);
          setShowBabyModal(false);
          setSelectedBaby(null);
        } else alert(result.error || "Bebek kaydedilemedi");
      } catch {
        alert("Beklenmeyen bir hata oluştu");
      }
    },
    [updateBaby, addBaby, fetchBabies, selectedBaby],
  );

  const calculateAge = useCallback((birthDate) => {
    if (!birthDate) return "Yaş bilinmiyor";
    const birth = new Date(birthDate),
      now = new Date();
    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    let days = now.getDate() - birth.getDate();
    if (days < 0) {
      months--;
      days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }
    if (years > 0) return `${years} Yıl ${months} Ay ${days} Günlük`;
    if (months > 0) return `${months} Ay ${days} Günlük`;
    return `${days} Günlük`;
  }, []);

  const formatAge = useCallback((ageString) => {
    return ageString.split(" ").map((word, i, arr) => (
      <Text
        key={i}
        style={/^[\d,.]+$/.test(word) ? styles.ageNumber : styles.ageText}
      >
        {word}
        {i < arr.length - 1 ? " " : ""}
      </Text>
    ));
  }, []);

  const renderSingleBabyCard = useCallback(
    (baby) => {
      if (!baby) return null;
      const { height: heightValue, weight: weightValueKg } =
        growthData[baby.id] || {};
      const hasValidPhoto = baby.photo && baby.photo.startsWith("http");
      return (
        <LinearGradient
          key={baby.id}
          colors={["#6B75C7", "#394396"]}
          locations={[0, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={[styles.babyCard, { width: cardWidth }]}
        >
          <View style={styles.babyCardInner}>
            <MultyStar
              width={50}
              height={47}
              style={{
                position: "absolute",
                top: 8,
                left: 200,
              }}
            />
            <SmallHeart
              width={14}
              height={14}
              style={{
                position: "absolute",
                top: 20,
                right: 20,
              }}
            />
            <BigHeart
              width={41}
              height={37}
              style={{
                position: "absolute",
                bottom: 20,
                right: 70,
              }}
            />
            <View style={styles.babyInfo}>
              <View style={styles.babyAvatar}>
                {hasValidPhoto ? (
                  <Image
                    source={{ uri: baby.photo }}
                    style={styles.babyImage}
                  />
                ) : (
                  <DefaultBabyProfil
                    width={60}
                    height={60}
                  />
                )}
              </View>
              <View style={styles.babyDetails}>
                <Text style={styles.babyName}>{baby.name}</Text>
                <Text style={styles.babyAge}>
                  {formatAge(calculateAge(baby.birthDate))}
                </Text>
                {(heightValue != null || weightValueKg != null) && (
                  <View style={styles.babyStats}>
                    {heightValue != null && (
                      <Text style={styles.statContainer}>
                        <Text style={styles.statLabel}>Boy: </Text>
                        <Text style={styles.measurementNumber}>
                          {heightValue}
                        </Text>
                        <Text style={styles.measurementText}> cm</Text>
                      </Text>
                    )}
                    {weightValueKg != null && (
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
              testID="baby_main_add_baby_button"
              accessibilityLabel="baby_main_add_baby_button"
              style={styles.babyCardButton}
              onPress={handleAddBaby}
              activeOpacity={0.8}
            >
              <BabyCardButton width={36} height={36} />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      );
    },
    [growthData, calculateAge, formatAge, handleAddBaby, cardWidth],
  );

  const renderBabyCards = useCallback(() => {
    if (babies.length === 0) {
      return (
        <TouchableOpacity
          testID="baby_main_add_baby_button"
          accessibilityLabel="baby_main_add_baby_button"
          style={[styles.addBabyCard, { width: cardWidth }]}
          onPress={handleAddBaby}
        >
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
    return (
      <ScrollView
        ref={babyScrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        decelerationRate="fast"
        snapToInterval={cardWidth}
        snapToAlignment="start"
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / cardWidth);
          setCurrentBabyIndex(Math.min(Math.max(0, idx), babies.length - 1));
        }}
        style={styles.babyCardScrollView}
        contentContainerStyle={{ flexGrow: 0 }}
      >
        {babies.map((baby, index) => {
          const card = renderSingleBabyCard(baby);
          // Wrap each card with a testID view for switching detection
          return (
            <View
              key={baby.id}
              testID={`baby_main_baby_card_${index}`}
              accessibilityLabel={`baby_main_baby_card_${index}`}
            >
              {card}
            </View>
          );
        })}
      </ScrollView>
    );
  }, [babies, handleAddBaby, renderSingleBabyCard, cardWidth]);

  const renderDots = useCallback(() => {
    if (babies.length <= 1) return null;
    return (
      <View style={styles.dotsContainer}>
        {babies.map((_, index) => (
          <TouchableOpacity
            key={`dot-${index}`}
            testID={`baby_main_baby_dot_${index}`}
            accessibilityLabel={`baby_main_baby_dot_${index}`}
            style={[styles.dot, index === currentBabyIndex && styles.activeDot]}
            onPress={() => {
              setCurrentBabyIndex(index);
              babyScrollRef.current?.scrollTo({
                x: index * cardWidth,
                animated: true,
              });
            }}
            activeOpacity={0.7}
          />
        ))}
      </View>
    );
  }, [babies.length, currentBabyIndex, cardWidth]);

  const currentBaby = babies[currentBabyIndex] || babies[0];
  const activityCards = [
    {
      id: 1,
      title: "Uyku Takibi",
      icon: Rafiki,
      backgroundColor: "#E9E4E2",
      route: "BabySleepTrackingStartSleep",
      params: { babyId: currentBaby?.id },
      testID: "baby_main_sleep_tracking_button",
      accessibilityLabel: "baby_main_sleep_tracking_button",
    },
    {
      id: 2,
      title: "Beslenme Takibi",
      icon: NutritionTracking,
      backgroundColor: "#ECDCEF",
      route: "NutritionTracking",
      params: { babyId: currentBaby?.id },
      testID: "baby_main_nutrition_tracking_button",
      accessibilityLabel: "baby_main_nutrition_tracking_button",
    },
    {
      id: 3,
      title: "Bez Takibi",
      icon: DiaperTracker,
      backgroundColor: "#D2DFF9",
      route: "DiaperTracking",
      params: { babyId: currentBaby?.id },
      testID: "baby_main_diaper_tracking_button",
      accessibilityLabel: "baby_main_diaper_tracking_button",
    },
    {
      id: 4,
      title: "Büyüme Takibi",
      icon: GrowthTracking,
      backgroundColor: "#CFD4FC",
      route: "GrowthTracking",
      params: { babyId: currentBaby?.id },
      testID: "baby_main_growth_tracking_button",
      accessibilityLabel: "baby_main_growth_tracking_button",
    },
    {
      id: 5,
      title: "Sağlık Takibi",
      icon: HealthTracking,
      backgroundColor: "#DFECE9",
      route: "HealthTracking",
      params: { babyId: currentBaby?.id },
      testID: "baby_main_health_tracking_button",
      accessibilityLabel: "baby_main_health_tracking_button",
    },
    {
      id: 6,
      title: "İlklerin Takibi",
      icon: TrackingFirsts,
      backgroundColor: "#E9E4E2",
      route: "FirstsTracking",
      params: { babyId: currentBaby?.id },
      testID: "baby_main_firsts_tracking_button",
      accessibilityLabel: "baby_main_firsts_tracking_button",
    },
  ];

  return (
    <View style={styles.container}>
      <RNStatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <View style={styles.headerContainer}>
        <HomeRectangle
          width={SCREEN_WIDTH + HorizontalSpacing.lg}
          height={HEADER_HEIGHT}
          style={styles.waveBackground}
          preserveAspectRatio="none"
        />
        <SafeAreaView edges={["top"]} style={styles.safeAreaTop} />
        <View style={styles.userInfo}>
          <View style={styles.userSection}>
            <Text
              testID="baby_main_title"
              accessibilityLabel="baby_main_title"
              style={styles.greeting}
            >
              Bebeğim
            </Text>
          </View>
          <TouchableOpacity
            style={styles.notificationContainer}
            onPress={() => navigation.navigate("Notifications")}
          >
            <View style={{ position: "relative" }}>
              <Notification width={scale(32)} height={scale(32)} />
              {getUnreadNotificationCount() > 0 && (
                <LinearGradient
                  colors={palette.gradients.gradient1}
                  style={styles.notificationBadge}
                />
              )}
            </View>
          </TouchableOpacity>
        </View>
        {renderBabyCards()}
        {renderDots()}
      </View>
      <View style={styles.activitySection}>
        <Text style={styles.cardTitle}>Günlük Aktiviteler ve Semptomlar</Text>
        <View style={styles.cardsGrid}>
          {activityCards.map((card) => {
            const IconComponent = card.icon;
            return (
              <TouchableOpacity
                key={card.id}
                testID={card.testID}
                accessibilityLabel={card.testID}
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
  container: { flex: 1, backgroundColor: palette.background50 || "#F5F5F5" },
  safeAreaTop: { flex: 0 },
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
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: isCompact ? VerticalSpacing.sm : VerticalSpacing.md,
    paddingBottom: isCompact ? VerticalSpacing.xs : VerticalSpacing.sm,
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: isCompact ? VerticalSpacing.md : VerticalSpacing.xl,
    zIndex: 1,
  },
  userSection: { flexDirection: "row", alignItems: "center" },
  greeting: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    textAlign: "center",
  },
  notificationContainer: {
    position: "absolute",
    right: -HORIZONTAL_PADDING,
    padding: HorizontalSpacing["2xs"],
    justifyContent: "center",
    marginRight: HorizontalSpacing.sm,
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
  babyCardScrollView: {
    marginBottom: isCompact ? VerticalSpacing.sm : VerticalSpacing.md,
  },
  babyCard: {
    borderRadius: HorizontalSpacing.sm,
    overflow: "hidden",
    height: BABY_CARD_HEIGHT,
    zIndex: 1,
  },
  babyImage: {
    width: scale(60),
    height: scale(60),
    borderRadius: scale(30),
    backgroundColor: palette.gray100,
  },
  babyCardInner: {
    borderRadius: HorizontalSpacing.md,
    padding: HorizontalSpacing.lg,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    position: "relative",
    flex: 1,
  },
  babyInfo: { flexDirection: "row", alignItems: "flex-start", flex: 1 },
  babyAvatar: { marginTop: verticalScale(4) },
  babyDetails: {
    flex: 1,
    marginLeft: HorizontalSpacing.md,
    marginTop: verticalScale(4),
  },
  babyName: {
    ...TextStyles.h5SemiBold,
    color: palette.white,
    marginRight: HorizontalSpacing.xs,
  },
  babyAge: { marginBottom: VerticalSpacing.xs },
  ageNumber: {
    ...TextStyles.h6SemiBold,
    color: palette.white,
  },
  ageText: {
    ...TextStyles.h7Medium,
    color: palette.white,
  },
  statLabel: { ...TextStyles.labelXSmallRegular, color: palette.gray100 },
  measurementNumber: { ...TextStyles.labelSmallMedium, color: palette.white },
  measurementText: {
    ...TextStyles.labelSmallMedium,
    color: "rgba(255,255,255,0.9)",
  },
  babyStats: { flexDirection: "row", gap: Gap.lg },
  statContainer: { flexDirection: "row", alignItems: "baseline" },
  babyCardButton: { alignSelf: "flex-end", marginTop: "auto" },
  addBabyCard: {
    height: BABY_CARD_HEIGHT,
    borderRadius: HorizontalSpacing.md,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
    borderStyle: "dashed",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: isCompact ? HorizontalSpacing.md : HorizontalSpacing.lg,
    marginBottom: isCompact ? VerticalSpacing.sm : VerticalSpacing.md,
  },
  addBabyContent: { flexDirection: "row", alignItems: "center", flex: 1 },
  addBabyAvatar: {
    borderRadius: scale(40),
    marginRight: isCompact ? HorizontalSpacing.sm : HorizontalSpacing.md,
    justifyContent: "center",
    alignItems: "center",
  },
  addBabyIcon: { fontSize: moderateScale(isCompact ? 28 : 32) },
  addBabyText: { flex: 1 },
  addBabyTitle: {
    fontSize: moderateScale(isCompact ? 18 : 20),
    fontWeight: "bold",
    color: palette.white,
  },
  addBabySubtitle: {
    fontSize: moderateScale(isCompact ? 12 : 14),
    color: "rgba(255,255,255,0.8)",
  },
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Gap.sm,
    zIndex: 2,
    marginTop: isCompact ? verticalScale(-30) : verticalScale(-34),
    marginBottom: isCompact ? VerticalSpacing.sm : VerticalSpacing.md,
  },
  dot: {
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  activeDot: { backgroundColor: "rgba(255,255,255,0.9)" },
  activitySection: {
    flex: 1,
    backgroundColor: palette.background50 || "#F5F5F5",
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.xs,
    paddingBottom: VerticalSpacing.xs,
  },
  cardTitle: {
    ...TextStyles.h7SemiBold,
    color: palette.gray500,
    marginBottom: VerticalSpacing["2xs"],
  },
  cardsGrid: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: VerticalSpacing["2xs"],
    justifyContent: "space-between",
    alignContent: "space-between",
    rowGap: VerticalSpacing.xs,
  },
  card: {
    width: CARD_WIDTH,
    height: "31.5%",
    borderRadius: HorizontalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.xs,
    overflow: "hidden",
  },
  cardsubTitle: {
  ...TextStyles.labelSemiBold,
  fontSize: moderateScale(14),
  paddingHorizontal: 0,
  paddingTop: verticalScale(12),
  paddingBottom: VerticalSpacing["2xs"],
},
  cardImg: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    flex: 1,
    paddingBottom: VerticalSpacing["2xs"],
  },
  rafiki: { marginLeft: -HorizontalSpacing["2xs"] },
  arrowrightSmall: {
    marginRight: HorizontalSpacing["2xs"],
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
});
