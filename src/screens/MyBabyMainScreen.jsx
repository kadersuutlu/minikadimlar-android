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
import { useNavigation, useFocusEffect, useRoute } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import {
  HorizontalSpacing,
  VerticalSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
  deviceSize,
} from "../utils/responsive";
import { useAuth } from "../context/AuthContext";
import { sortGrowthRecordsByDateDesc } from "../utils/growthValidation";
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
const isMedium = deviceSize === "medium";
const HORIZONTAL_PADDING = HorizontalSpacing.md;
const CARD_COLUMN_GAP = scale(9); // Figma'daki iki sütun arası boşluk
const CARD_WIDTH =
  (SCREEN_WIDTH - HORIZONTAL_PADDING * 2 - CARD_COLUMN_GAP) / 2 - 2;
const CARD_HEIGHT = verticalScale(116);
const BABY_CARD_HEIGHT = isCompact
  ? moderateScale(125)
  : isMedium
  ? moderateScale(140)
  : moderateScale(160);
const HEADER_HEIGHT = isCompact ? verticalScale(195) : verticalScale(233);

const MyBabyMainScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { width } = useWindowDimensions();
  const {
    babies,
    activeBabyId,
    selectBaby,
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
  const fetchingIds = useRef(new Set());

  const fetchBabyGrowthData = async (babyId) => {
    if (!babyId) return;
    if (fetchingIds.current.has(babyId)) return;
    fetchingIds.current.add(babyId);
    try {
      const heightResult = await getHeightMeasurements(babyId);
      let lastHeight;
      if (heightResult.success && heightResult.records?.length > 0) {
        let records =
          heightResult.records[0]?.data &&
          Array.isArray(heightResult.records[0].data)
            ? heightResult.records[0].data
            : heightResult.records;
        const validHeights = records.filter((r) => r && r.height != null);
        if (validHeights.length > 0) {
          // Ölçüm tarihine göre azalan sırala: en yeni (en geç) tarihli kayıt ilk sırada
          const sorted = sortGrowthRecordsByDateDesc(validHeights, "heightDate");
          lastHeight = sorted[0]?.height;
        }
      }
      const weightResult = await getWeightMeasurements(babyId);
      let lastWeightKg;
      if (weightResult.success && weightResult.records?.length > 0) {
        let records =
          weightResult.records[0]?.data &&
          Array.isArray(weightResult.records[0].data)
            ? weightResult.records[0].data
            : weightResult.records;
        const validWeights = records.filter((r) => r && r.weight != null);
        if (validWeights.length > 0) {
          // Ölçüm tarihine göre azalan sırala: en yeni (en geç) tarihli kayıt ilk sırada
          const sorted = sortGrowthRecordsByDateDesc(validWeights, "weightDate");
          lastWeightKg = (sorted[0]?.weight / 1000).toFixed(1);
        }
      }
      setGrowthData((prev) => ({
        ...prev,
        [babyId]: { height: lastHeight, weight: lastWeightKg },
      }));
    } catch (e) {
      // sessiz geç
    } finally {
      fetchingIds.current.delete(babyId);
    }
  };

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      if (user) {
        fetchBabies().then((res) => {
          if (!isMounted) return;
          if (
            res?.success &&
            Array.isArray(res.babies) &&
            res.babies.length === 0
          ) {
            navigation.reset({
              index: 0,
              routes: [{ name: "AddYourFirstBaby" }],
            });
          } else if (res?.success && Array.isArray(res.babies)) {
            res.babies.forEach((b) => {
              if (b?.id) fetchBabyGrowthData(b.id);
            });
          }
        });
      }
      return () => {
        isMounted = false;
      };
    }, [user, navigation])
  );

  const lastFetchedBabyIds = useRef("");
  useEffect(() => {
    if (babies.length > 0) {
      const ids = babies.map((b) => b.id).join(",");
      if (ids !== lastFetchedBabyIds.current) {
        lastFetchedBabyIds.current = ids;
        babies.forEach((b) => {
          if (b?.id) fetchBabyGrowthData(b.id);
        });
      }
    }
  }, [babies]);

  useEffect(() => {
    if (babies.length > 0 && currentBabyIndex >= babies.length)
      setCurrentBabyIndex(babies.length - 1);
  }, [babies.length, currentBabyIndex]);

  // Aktif bebek değiştiğinde carousel'i senkronize et
  useEffect(() => {
    if (babies.length > 0 && activeBabyId) {
      const idx = babies.findIndex(
        (b) => b.id === activeBabyId || String(b.id) === String(activeBabyId),
      );
      if (idx !== -1 && idx !== currentBabyIndex) {
        setCurrentBabyIndex(idx);
        setTimeout(() => {
          babyScrollRef.current?.scrollTo({
            x: idx * cardWidth,
            animated: true,
          });
        }, 50);
      }
    }
  }, [activeBabyId, babies, cardWidth]);

  useEffect(() => {
    if (route.params?.initialBabyIndex != null) {
      const idx = Number(route.params.initialBabyIndex);
      if (!isNaN(idx) && idx >= 0 && idx < babies.length) {
        setCurrentBabyIndex(idx);
        setTimeout(() => {
          babyScrollRef.current?.scrollTo({
            x: idx * cardWidth,
            animated: true,
          });
        }, 100);
      }
    } else if (route.params?.babyId != null) {
      const idx = babies.findIndex((b) => b.id === route.params.babyId);
      if (idx !== -1) {
        setCurrentBabyIndex(idx);
        setTimeout(() => {
          babyScrollRef.current?.scrollTo({
            x: idx * cardWidth,
            animated: true,
          });
        }, 100);
      }
    }
  }, [route.params, babies, cardWidth]);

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

  // Test 17/23: Daha önce bu fonksiyon hiçbir yerden çağrılmıyordu (ölü kod) —
  // kartlarda düzenleme/fotoğraf değiştirme girişi yoktu, kullanıcı yalnızca
  // "yeni bebek ekle" akışına yönlendirilebiliyordu. targetBaby verilirse
  // (kart üzerindeki düzenle butonu) doğrudan o bebek düzenlenir; verilmezse
  // (geriye dönük uyumluluk için) o an kaydırmada görünen kart kullanılır.
  const handleEditBaby = useCallback((targetBaby) => {
    const baby =
      targetBaby ||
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
        }
        return result;
      } catch (error) {
        console.error("MyBabyMainScreen baby save error:", error);
        return {
          success: false,
          error: error?.message || "Beklenmeyen bir hata oluştu",
        };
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
              width={scale(isCompact ? 40 : 50)}
              height={scale(isCompact ? 38 : 47)}
              style={{
                position: "absolute",
                top: scale(8),
                left: scale(isCompact ? 160 : 200),
              }}
            />
            <SmallHeart
              width={scale(isCompact ? 10 : 14)}
              height={scale(isCompact ? 10 : 14)}
              style={{
                position: "absolute",
                top: scale(isCompact ? 16 : 20),
                right: scale(isCompact ? 16 : 20),
              }}
            />
            <BigHeart
              width={scale(isCompact ? 32 : 41)}
              height={scale(isCompact ? 29 : 37)}
              style={{
                position: "absolute",
                bottom: scale(isCompact ? 16 : 20),
                right: scale(isCompact ? 56 : 70),
              }}
            />
            <View style={styles.babyInfo}>
              <TouchableOpacity
                testID="baby_main_edit_baby_button"
                accessibilityLabel="baby_main_edit_baby_button"
                style={styles.babyAvatar}
                onPress={() => handleEditBaby(baby)}
                activeOpacity={0.8}
              >
                {hasValidPhoto ? (
                  <Image
                    source={{ uri: baby.photo }}
                    style={styles.babyImage}
                  />
                ) : (
                  <DefaultBabyProfil
                    width={scale(isCompact ? 50 : 60)}
                    height={scale(isCompact ? 50 : 60)}
                  />
                )}
              </TouchableOpacity>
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
    },
    [growthData, calculateAge, formatAge, handleAddBaby, handleEditBaby, cardWidth]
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
          const validIdx = Math.min(Math.max(0, idx), babies.length - 1);
          setCurrentBabyIndex(validIdx);
          if (babies[validIdx]?.id) {
            selectBaby(babies[validIdx].id);
          }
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
  }, [babies, handleAddBaby, renderSingleBabyCard, selectBaby, cardWidth]);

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
              if (babies[index]?.id) {
                selectBaby(babies[index].id);
              }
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
  }, [babies, currentBabyIndex, selectBaby, cardWidth]);

  const currentBaby = babies[currentBabyIndex] || babies[0];
  const activityCards = [
    {
      id: 1,
      title: "Uyku Takibi",
      icon: Rafiki,
      iconWidth: scale(94),
      iconHeight: scale(69),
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
      iconWidth: scale(80),
      iconHeight: scale(65),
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
      iconWidth: scale(89),
      iconHeight: scale(56.18),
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
      iconWidth: scale(78),
      iconHeight: scale(78.32),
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
      iconWidth: scale(90),
      iconHeight: scale(65),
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
      iconWidth: scale(94),
      iconHeight: scale(71),
      backgroundColor: "#E9E4E2",
      route: "FirstsTracking",
      params: { babyId: currentBaby?.id },
      testID: "baby_main_firsts_tracking_button",
      accessibilityLabel: "baby_main_firsts_tracking_button",
    },
  ];

  // activityCards'ı 2'şerli gruplara (satırlara) bölelim
  const activityRows = [];
  for (let i = 0; i < activityCards.length; i += 2) {
    activityRows.push(activityCards.slice(i, i + 2));
  }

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
      <ScrollView
        style={styles.activitySection}
        contentContainerStyle={styles.activityScrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.cardTitle}>Günlük Aktiviteler ve Semptomlar</Text>
        <View style={styles.cardsGrid}>
          {activityRows.map((row, rowIndex) => (
            <View key={`row-${rowIndex}`} style={styles.cardsRow}>
              {row.map((card) => {
                const IconComponent = card.icon;
                return (
                  <TouchableOpacity
                    key={card.id}
                    testID={card.testID}
                    accessibilityLabel={card.testID}
                    style={[
                      styles.card,
                      { backgroundColor: card.backgroundColor },
                    ]}
                    onPress={() => navigation.navigate(card.route, card.params)}
                  >
                    <Text style={styles.cardsubTitle}>{card.title}</Text>
                    <View style={styles.cardImg}>
                      <IconComponent
                        width={card.iconWidth}
                        height={card.iconHeight}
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
          ))}
        </View>
      </ScrollView>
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
    top: verticalScale(-15),
    left: -HorizontalSpacing.xs,
    right: -HorizontalSpacing.xs,
    height: HEADER_HEIGHT,
    zIndex: 0,
  },
  headerContainer: {
    position: "relative",
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: isCompact ? VerticalSpacing.sm : verticalScale(44),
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
    marginBottom: isCompact ? VerticalSpacing.xs : VerticalSpacing.sm,
  },
  babyCard: {
    borderRadius: HorizontalSpacing.sm,
    overflow: "hidden",
    height: BABY_CARD_HEIGHT,
    zIndex: 1,
  },
  babyImage: {
    width: scale(isCompact ? 50 : 60),
    height: scale(isCompact ? 50 : 60),
    borderRadius: scale(isCompact ? 25 : 30),
  },
  babyCardInner: {
    borderRadius: HorizontalSpacing.md,
    paddingLeft: scale(16),
    paddingTop: verticalScale(18),
    paddingRight: isCompact ? HorizontalSpacing.md : HorizontalSpacing.lg,
    paddingBottom: isCompact ? HorizontalSpacing.md : HorizontalSpacing.lg,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    position: "relative",
    flex: 1,
  },
  babyInfo: { flexDirection: "row", alignItems: "flex-start", flex: 1 },
  babyAvatar: {
    marginTop: 0,
    position: "relative",
  },
  babyDetails: {
    flex: 1,
    marginLeft: isCompact ? HorizontalSpacing.sm : HorizontalSpacing.md,
    marginTop: 0,
  },
  babyName: {
    ...(isCompact ? TextStyles.h6SemiBold : TextStyles.h5SemiBold),
    color: palette.white,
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
  statLabel: { ...TextStyles.labelXSmallRegular, color: "#D7D9DA" },
  measurementNumber: { ...TextStyles.labelSmallMedium, color: palette.white },
  measurementText: {
    ...TextStyles.labelSmallMedium,
    color: "rgba(255,255,255,0.9)",
  },
  babyStats: { flexDirection: "row", gap: isCompact ? Gap.md : Gap.lg },
  statContainer: { flexDirection: "row", alignItems: "baseline" },
  addButton: {
    position: "absolute",
    bottom: isCompact ? HorizontalSpacing.md : HorizontalSpacing.lg,
    right: isCompact ? HorizontalSpacing.md : HorizontalSpacing.lg,
    zIndex: 9999,
    elevation: 10,
  },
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
    marginTop: verticalScale(24),
  },
  activityScrollContent: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing["2xs"],
    paddingBottom: verticalScale(24),
  },
  cardTitle: {
    ...(isCompact ? TextStyles.h7SemiBold : TextStyles.h6SemiBold),
    color: palette.gray500,
    marginBottom: isCompact ? VerticalSpacing["2xs"] : VerticalSpacing.xs,
    marginLeft: HorizontalSpacing["2xs"],
  },
  cardsGrid: {
    marginTop: isCompact ? VerticalSpacing["2xs"] : VerticalSpacing.sm,
    rowGap: VerticalGap.sm,
  },
  cardsRow: {
    flexDirection: "row",
    gap: CARD_COLUMN_GAP,
    width: "100%",
  },
  card: {
    flex: 1,
    height: CARD_HEIGHT,
    borderRadius: scale(16),
    borderWidth: 1,
    borderColor: "#DED6D3",
    paddingHorizontal: HorizontalSpacing.xs,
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
    alignItems: "flex-end",
    justifyContent: "space-between",
    flex: 1,
    paddingBottom: verticalScale(6),
  },
  arrowrightSmall: {
    marginRight: isCompact ? HorizontalSpacing["2xs"] : HorizontalSpacing.md,
    alignSelf: "flex-end",
    marginBottom: isCompact ? VerticalSpacing["2xs"] : VerticalSpacing.xs,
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
