// screens/HomeScreen.js
// ✅ FIX-ONBOARDING v8: Onboarding her girişte değil sadece ilk kez açılsın
//    Sorun: onboardingChecked.current component remount'ta sıfırlanıyor
//    Fix: global module-level flag kullan → remount'tan etkilenmez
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
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import {
  HorizontalSpacing,
  VerticalSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";
import { scale, verticalScale, moderateScale } from "../utils/responsive";
import BabyModal from "./BabyModal";
import ContentCardModal from "../components/ContentCardModal";
import OnboardingTooltip, {
  checkOnboardingStatus,
} from "../components/OnboardingTooltip";
import { useAuth } from "../context/AuthContext";
import { useFocusEffect } from "@react-navigation/native";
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
import HomeRectangle from "../../assets/icons/Rectangle.svg";
import MultyStar from "../../assets/icons/MultyStar.svg";
import BabyCardButton from "../../assets/icons/BabyCardButton.svg";
import DefaultBabyProfil from "../../assets/icons/DefaultBabyProfile.svg";
import useQuarterlyRecapCheck from "../hooks/useQuarterlyRecapCheck";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Svg, { Path } from "react-native-svg";

// Daire içermeyen, sadece ünlem işareti olan SVG
const AlertIcon = ({ color = "#FF725E" }) => (
  <Svg width={scale(26)} height={scale(27)} viewBox="0 0 26 27" fill="none">
    <Path
      d="M13 5V16"
      stroke={color}
      strokeWidth={3.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M13 21.5V22"
      stroke={color}
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// ✅ FIX v8: Module-level flag — component remount olsa bile sıfırlanmaz
// Önceki kod: onboardingChecked = useRef(false) → her remount'ta false oluyordu
// Yeni kod: modül seviyesinde değişken → uygulama yaşam döngüsü boyunca korunur
let _onboardingTriggered = false;

const HomeScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const babyScrollRef = React.useRef(null);

  const [layout, setLayout] = React.useState({});
  const [showOnboarding, setShowOnboarding] = React.useState(false);
  const [showPaymentFailedAlert, setShowPaymentFailedAlert] = React.useState(true);

  // Ref'ler
  const profileAreaRef = React.useRef(null);
  const babyCardRef = React.useRef(null);
  const activitySectionRef = React.useRef(null);
  const contentSectionRef = React.useRef(null);
  const notifIconRef = React.useRef(null);
  const addBtnRef = React.useRef(null);
  const dotsAreaRef = React.useRef(null);

  const clearStorage = async () => {
    await AsyncStorage.clear();
    // ✅ FIX v8: Storage temizlenince flag'i de sıfırla
    _onboardingTriggered = false;
  };

  const {
    babies,
    user,
    fetchBabies,
    addBaby,
    isBookmarked,
    toggleBookmark: authToggleBookmark,
    getHeightMeasurements,
    getWeightMeasurements,
    fetchContentByCategory,
    getUnreadNotificationCount,
    fetchNotifications,
  } = useAuth();

  const isSuspended = user?.subscriptionStatus === "suspended";
  const isExpired = user?.subscriptionStatus === "expired";

  // Dinamik kart stilleri ve metinleri
  const alertCardBg = isSuspended ? "#FCEEE3" : "#F5F7FE";
  const alertCardBorder = isSuspended ? "#F5C7A3" : "#E3E9FC";
  const alertIconColor = isSuspended ? "#FF725E" : "#4D80F5";
  const alertTitleText = isSuspended ? "Ödeme Başarısız" : "Premium üyeliğin sona erdi";
  const alertDescText = isSuspended 
    ? "Premium üyeliğiniz için ödeme alınamadı. 7 gün içinde düzeltilmezse üyeliğiniz iptal edilir" 
    : "Artık ayda 15 soru hakkınız var. Tekrar abone olarak sınırsız erişime ulaşabilirsiniz.";
  const alertBtnText = isSuspended ? "Hemen Düzelt" : "Yeniden Abone Ol";
  const alertBtnBg = isSuspended ? "#FFFFFF" : "#54A2FE";
  const alertBtnTextColor = isSuspended ? "#363F48" : "#FFFFFF";
  const alertBtnWidth = isSuspended ? scale(124) : scale(138);

  const [showBabyModal, setShowBabyModal] = React.useState(false);
  const [currentBabyIndex, setCurrentBabyIndex] = React.useState(0);
  const [showContentModal, setShowContentModal] = React.useState(false);
  const [selectedContent, setSelectedContent] = React.useState(null);

  // ✅ Quarterly Recap kontrolü — 3 ayını dolduran bebek için Recap ekranını açar
  useQuarterlyRecapCheck(babies, currentBabyIndex);

  const [babyContents, setBabyContents] = React.useState([]);
  const [parentContents, setParentContents] = React.useState([]);
  const [contentsLoading, setContentsLoading] = React.useState(true);
  const [growthData, setGrowthData] = React.useState({});
  const fetchingIds = React.useRef(new Set());

  // ── measureAll ───────────────────────────────────────────────────────────
  const measureAll = React.useCallback(async () => {
    const measure = (ref) =>
      new Promise((resolve) => {
        if (!ref?.current) return resolve(null);
        ref.current.measureInWindow((x, y, w, h) => {
          if (w <= 0 || h <= 0) return resolve(null);
          resolve({ x, y, width: w, height: h });
        });
      });

    const [
      profileArea,
      babyCard,
      activitySection,
      contentSection,
      notifIcon,
      addBtn,
      dotsArea,
    ] = await Promise.all([
      measure(profileAreaRef),
      measure(babyCardRef),
      measure(activitySectionRef),
      measure(contentSectionRef),
      measure(notifIconRef),
      measure(addBtnRef),
      measure(dotsAreaRef),
    ]);

    // ✅ FIX v18: Android'de measureInWindow statusBar yüksekliğini saymıyor
    // ama Modal statusBarTranslucent=true ile render edildiğinde tüm ekranı kullanıyor.
    // Bu yüzden Android'de statusBar offset eklenmeli.
    const { Platform, StatusBar: RNStatusBar } = require("react-native");
    // Android: measureInWindow statusBar yüksekliğini saymıyor
    // Modal statusBarTranslucent=true olduğunda tüm ekranı kullanıyor → offset lazım
    const statusBarOffset =
      Platform.OS === "android" ? RNStatusBar.currentHeight || 24 : 0;

    const fix = (m) => (m ? { ...m, y: m.y + statusBarOffset } : null);

    const TAB_H = verticalScale(56);
    const tabBar = {
      x: 0,
      y: height - insets.bottom - TAB_H,
      width: width,
      height: TAB_H + insets.bottom,
    };

    const result = {
      profileArea: fix(profileArea),
      babyCard: fix(babyCard),
      activitySection: fix(activitySection),
      contentSection: fix(contentSection),
      tabBar,
      notifIcon: fix(notifIcon),
      addBtn: fix(addBtn),
      dotsArea: fix(dotsArea),
    };

    return result;
  }, [width, height, insets.top, insets.bottom]);

  // ── Onboarding tetikleme ─────────────────────────────────────────────────
  // ✅ FIX v8: _onboardingTriggered module-level flag ile guard
  // Böylece tab geçişi veya remount'ta tekrar tetiklenmez
  const triggerOnboarding = React.useCallback(async () => {
    if (_onboardingTriggered) return;
    const should = await checkOnboardingStatus();
    if (!should) return;
    _onboardingTriggered = true;

    await new Promise((r) => setTimeout(r, 400));

    const newLayout = await measureAll();
    setLayout(newLayout);
    setShowOnboarding(true);
  }, [measureAll]);

  React.useEffect(() => {
    const t = setTimeout(triggerOnboarding, 800);
    return () => clearTimeout(t);
  }, [triggerOnboarding]);

  // ── Her adım geçişinde yeniden ölç ──────────────────────────────────────
  const handleOnboardingStepChange = React.useCallback(async () => {
    const newLayout = await measureAll();
    setLayout(newLayout);
  }, [measureAll]);

  // ── Growth data ──────────────────────────────────────────────────────────
  const fetchBabyGrowthData = React.useCallback(
    async (babyId) => {
      if (!babyId) return;
      if (fetchingIds.current.has(babyId)) return;
      fetchingIds.current.add(babyId);
      try {
        const heightResult = await getHeightMeasurements(babyId);
        let lastHeight;
        if (heightResult.success && heightResult.records?.length > 0) {
          const rec0 = heightResult.records[0];
          const records =
            rec0?.data && Array.isArray(rec0.data)
              ? rec0.data
              : heightResult.records;
          const lastRec = records[records.length - 1];
          if (lastRec?.height != null) lastHeight = lastRec.height;
        }
        const weightResult = await getWeightMeasurements(babyId);
        let lastWeightKg;
        if (weightResult.success && weightResult.records?.length > 0) {
          const rec0 = weightResult.records[0];
          const records =
            rec0?.data && Array.isArray(rec0.data)
              ? rec0.data
              : weightResult.records;
          const valid = records.filter((r) => r.weight != null);
          if (valid.length > 0)
            lastWeightKg = (valid[valid.length - 1].weight / 1000).toFixed(1);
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
    },
    [getHeightMeasurements, getWeightMeasurements],
  );

  React.useEffect(() => {
    const loadContents = async () => {
      setContentsLoading(true);
      try {
        const babyResult = await fetchContentByCategory("baby");
        setBabyContents(
          babyResult.success && babyResult.contents ? babyResult.contents : [],
        );
        const parentResult = await fetchContentByCategory("parent");
        setParentContents(
          parentResult.success && parentResult.contents
            ? parentResult.contents
            : [],
        );
      } catch {
        setBabyContents([]);
        setParentContents([]);
      } finally {
        setContentsLoading(false);
      }
    };
    loadContents();
  }, []);

  React.useEffect(() => {
    if (babies.length > 0) {
      babies.forEach((b) => {
        if (!growthData[b.id]) {
          fetchBabyGrowthData(b.id);
        }
      });
    }
  }, [babies]);

  const getImageSource = (imageUrl) => {
    if (imageUrl && imageUrl.startsWith("http")) return { uri: imageUrl };
    const map = { Story1, Story2, Story3, Img1, Img2, Img3, Img4, Img5 };
    return map[imageUrl] || Story1;
  };

  useFocusEffect(
    React.useCallback(() => {
      if (user) fetchBabies();
      fetchNotifications();
    }, [user]),
  );

  React.useEffect(() => {
    if (babies.length > 0 && currentBabyIndex >= babies.length)
      setCurrentBabyIndex(babies.length - 1);
    else if (babies.length === 0) setCurrentBabyIndex(0);
  }, [babies.length, currentBabyIndex]);

  const [previousBabiesLength, setPreviousBabiesLength] = React.useState(0);
  React.useEffect(() => {
    if (babies.length > previousBabiesLength && previousBabiesLength > 0) {
      const newIdx = babies.length - 1;
      setCurrentBabyIndex(newIdx);
      setTimeout(() => {
        babyScrollRef.current?.scrollTo({
          x: newIdx * (width - HorizontalSpacing.md * 2),
          animated: true,
        });
      }, 100);
    }
    setPreviousBabiesLength(babies.length);
  }, [babies.length, previousBabiesLength, width]);

  const handleAddBaby = React.useCallback(() => setShowBabyModal(true), []);
  const handleBabyModalSave = React.useCallback(
    async (babyData) => {
      try {
        const result = await addBaby(babyData);
        if (result.success) {
          await fetchBabies();
          setShowBabyModal(false);
        } else alert(result.error || "Bebek kaydedilirken bir hata oluştu");
      } catch {
        alert("Beklenmeyen bir hata oluştu");
      }
    },
    [addBaby, fetchBabies],
  );

  const handleContentPress = React.useCallback((content) => {
    setSelectedContent(content);
    setShowContentModal(true);
  }, []);

  const handleToggleBookmark = React.useCallback(
    async (contentId) => {
      if (!contentId) return;
      await authToggleBookmark(contentId);
    },
    [authToggleBookmark],
  );

  const calculateAge = React.useCallback((birthDate) => {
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

  const formatAge = React.useCallback((ageString) => {
    return ageString.split(" ").map((word, index, arr) => (
      <Text
        key={index}
        style={/^[\d,\.]+$/.test(word) ? styles.ageNumber : styles.ageText}
      >
        {word}
        {index < arr.length - 1 ? " " : ""}
      </Text>
    ));
  }, []);

  const renderSingleBabyCard = React.useCallback(
    (baby) => {
      if (!baby) return null;
      const { height: heightValue, weight: weightValueKg } =
        growthData[baby.id] || {};
      const hasValidPhoto = baby.photo && baby.photo.startsWith("http");
      const cardWidth = width - HorizontalSpacing.md * 2;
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
              style={{ position: "absolute", top: 8, left: 200 }}
            />
            <SmallHeart
              width={14}
              height={14}
              style={{ position: "absolute", top: 20, right: 20 }}
            />
            <BigHeart
              width={41}
              height={37}
              style={{ position: "absolute", bottom: 20, right: 70 }}
            />
            <View style={styles.babyInfo}>
              <View style={styles.babyAvatar}>
                {hasValidPhoto ? (
                  <Image
                    source={{ uri: baby.photo }}
                    style={styles.babyImage}
                  />
                ) : (
                  <DefaultBabyProfil width={60} height={60} />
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
              ref={baby === babies[0] ? addBtnRef : null}
              collapsable={false}
              testID="home_baby_card_add_icon"
              accessibilityLabel="home_baby_card_add_icon"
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
    [babies, calculateAge, formatAge, handleAddBaby, growthData, width],
  );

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
    const cardWidth = width - HorizontalSpacing.md * 2;
    return (
      <View ref={babyCardRef} collapsable={false}>
        <ScrollView
          ref={babyScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          decelerationRate="fast"
          snapToInterval={cardWidth}
          snapToAlignment="start"
          onMomentumScrollEnd={(e) => {
            const index = Math.round(e.nativeEvent.contentOffset.x / cardWidth);
            setCurrentBabyIndex(
              Math.min(Math.max(0, index), babies.length - 1),
            );
          }}
          style={styles.babyCardScrollView}
          contentContainerStyle={{ flexGrow: 0 }}
        >
          {babies.map((baby) => renderSingleBabyCard(baby))}
        </ScrollView>
      </View>
    );
  }, [babies, handleAddBaby, renderSingleBabyCard, width]);

  const renderDots = React.useCallback(() => {
    if (babies.length <= 1) return null;
    const cardWidth = width - HorizontalSpacing.md * 2;
    return (
      <View ref={dotsAreaRef} collapsable={false} style={styles.dotsContainer}>
        {babies.map((_, index) => (
          <TouchableOpacity
            testID="home_baby_card_page_dots"
            key={`dot-${index}`}
            accessibilityLabel={`home_baby_card_page_dots_${index}`}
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
  }, [babies.length, currentBabyIndex, width]);

  return (
    <View style={styles.container}>
      <RNStatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <View style={styles.headerWrapper}>
        <HomeRectangle
          width={width}
          height={verticalScale(280)}
          style={styles.headerBackground}
          preserveAspectRatio="xMidYMid slice"
        />
        <View style={styles.headerContainer}>
          <SafeAreaView edges={["top"]} style={styles.safeAreaTop} />

          <View style={styles.userInfo}>
            <View
              ref={profileAreaRef}
              collapsable={false}
              style={styles.userSection}
            >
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

            <View style={{ flexDirection: "row", alignItems: "center" }}>
              {__DEV__ && (
                <TouchableOpacity
                  onPress={clearStorage}
                  style={{
                    marginRight: 10,
                    backgroundColor: "red",
                    padding: 8,
                    borderRadius: 5,
                  }}
                >
                  <Text style={{ color: "white", fontSize: 10 }}>🗑️</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                ref={notifIconRef}
                collapsable={false}
                style={styles.notificationContainer}
              >
                <TouchableOpacity
                  testID="home_notification_icon"
                  accessibilityLabel="home_notification_icon"
                  onPress={() => navigation.navigate("Notifications")}
                  activeOpacity={0.7}
                >
                  <Notification
                    width={32}
                    height={32}
                    style={styles.notificationIcon}
                  />
                </TouchableOpacity>
                {getUnreadNotificationCount() > 0 && (
                  <LinearGradient
                    colors={palette.gradients.gradient1}
                    style={styles.notificationBadge}
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>

          {renderBabyCard()}
          {renderDots()}
        </View>
      </View>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {(isSuspended || isExpired) && showPaymentFailedAlert && (
          <View
            style={[
              styles.paymentFailedAlertCard,
              {
                backgroundColor: alertCardBg,
                borderColor: alertCardBorder,
              },
            ]}
          >
            <View style={styles.alertIconWrapper}>
              <AlertIcon color={alertIconColor} />
            </View>
            <View style={styles.alertContent}>
              <Text style={styles.alertHeader}>{alertTitleText}</Text>
              <Text style={styles.alertDescription}>{alertDescText}</Text>
              <TouchableOpacity
                style={[
                  styles.alertFixButton,
                  {
                    backgroundColor: alertBtnBg,
                    width: alertBtnWidth,
                  },
                ]}
                onPress={() => navigation.navigate("Profile", { screen: "ActiveSubscription" })}
                activeOpacity={0.85}
              >
                <Text style={[styles.alertFixButtonText, { color: alertBtnTextColor }]}>
                  {alertBtnText}
                </Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.alertCloseButton}
              onPress={() => setShowPaymentFailedAlert(false)}
              activeOpacity={0.7}
            >
              <Text style={styles.alertCloseButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
        <View
          ref={activitySectionRef}
          collapsable={false}
          testID="home_baby_feeling_card"
          accessibilityLabel="home_baby_feeling_card"
          style={styles.activityCardContainer}
        >
          <Text style={styles.cardTitle}>Günlük Aktiviteler ve Semptomlar</Text>
          <TouchableOpacity
            style={styles.activityCard}
            onPress={() =>
              navigation.navigate("Baby", { screen: "MyBabyMain" })
            }
          >
            <View style={styles.activityIcon}>
              <FluentEmoji width={28} height={28} />
            </View>
            <Text style={styles.activityText}>Bebeğiniz Bugün Nasıl?</Text>
            <ArrowRight width={24} height={24} />
          </TouchableOpacity>
        </View>

        <View
          ref={contentSectionRef}
          collapsable={false}
          style={styles.contentCardContainer}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Bebeğiniz İçin İçerikler</Text>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("Saved", {
                  screen: "SavedMain",
                  params: { activeTab: "baby" },
                })
              }
            >
              <Text
                testID="home_baby_content_see_all_text"
                accessibilityLabel="home_baby_content_see_all_text"
                style={styles.seeAllText}
              >
                Hepsini Gör
              </Text>
            </TouchableOpacity>
          </View>
          {contentsLoading ? (
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          ) : babyContents.length > 0 ? (
            <ScrollView
              pagingEnabled={true}
              showsHorizontalScrollIndicator={false}
              horizontal
              contentContainerStyle={styles.horizontalScrollContent}
            >
              {babyContents.map((content, index) => (
                <TouchableOpacity
                  key={content.id || `baby-${index}`}
                  style={styles.storyCard}
                  onPress={() => handleContentPress(content)}
                >
                  <View style={styles.contentImageContainer}>
                    <Image
                      source={getImageSource(content.image || content.photo)}
                      style={styles.storyImage}
                    />
                    <TouchableOpacity
                      testID={
                        isBookmarked(content.id)
                          ? `home_baby_content_reading_list_icon_${index}_filled`
                          : `home_baby_content_reading_list_icon_${index}_empty`
                      }
                      accessibilityLabel={
                        isBookmarked(content.id)
                          ? `home_baby_content_reading_list_icon_${index}_filled`
                          : `home_baby_content_reading_list_icon_${index}_empty`
                      }
                      style={styles.bookmarkIcon}
                      onPress={() =>
                        content.id && handleToggleBookmark(content.id)
                      }
                    >
                      {isBookmarked(content.id) ? (
                        <BookmarksFull width={24} height={24} />
                      ) : (
                        <BookmarksEmpty width={24} height={24} />
                      )}
                    </TouchableOpacity>
                  </View>
                  <View
                    style={[
                      index === 0
                        ? styles.redTextArea
                        : index === 1
                          ? styles.purpleTextArea
                          : styles.blueTextArea,
                    ]}
                  >
                    <Text style={styles.contentTitle}>{content.title}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          ) : (
            <Text style={styles.emptyText}>İçerik bulunamadı</Text>
          )}

          <View style={styles.parentSectionHeader}>
            <Text style={styles.sectionTitle}>Sizin İçin İçerikler</Text>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("Saved", {
                  screen: "SavedMain",
                  params: { activeTab: "parent" },
                })
              }
            >
              <Text
                testID="home_parent_content_see_all_text"
                accessibilityLabel="home_parent_content_see_all_text"
                style={styles.seeAllText}
              >
                Hepsini Gör
              </Text>
            </TouchableOpacity>
          </View>
          {contentsLoading ? (
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          ) : parentContents.length > 0 ? (
            <ScrollView
              horizontal
              pagingEnabled={true}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScrollContent}
            >
              {parentContents.map((content, index) => (
                <TouchableOpacity
                  key={content.id ? `parent-${content.id}` : `parent-${index}`}
                  style={styles.parentContentCard}
                  onPress={() => handleContentPress(content)}
                >
                  <View style={styles.parentContentImageContainer}>
                    <Image
                      source={getImageSource(content.image || content.photo)}
                      style={styles.parentContentImage}
                    />
                    <TouchableOpacity
                      testID={
                        isBookmarked(content.id)
                          ? `home_parent_content_reading_list_icon_${index}_filled`
                          : `home_parent_content_reading_list_icon_${index}_empty`
                      }
                      accessibilityLabel={
                        isBookmarked(content.id)
                          ? `home_parent_content_reading_list_icon_${index}_filled`
                          : `home_parent_content_reading_list_icon_${index}_empty`
                      }
                      style={styles.parentBookmarkIcon}
                      onPress={() =>
                        content.id && handleToggleBookmark(content.id)
                      }
                    >
                      {isBookmarked(content.id) ? (
                        <BookmarksFull width={24} height={24} />
                      ) : (
                        <BookmarksEmpty width={24} height={24} />
                      )}
                    </TouchableOpacity>
                  </View>
                  <View style={styles.parentContentTitleContainer}>
                    <Text style={styles.parentContentTitle}>
                      {content.title}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          ) : (
            <Text style={styles.emptyText}>İçerik bulunamadı</Text>
          )}
        </View>

        {/* BURADAKİ GELİŞTİRME REKLAM İÇERİĞİ EKLENECEĞİ ZAMAN GELİŞTİRİLECEK */}
        {/* <TouchableOpacity style={styles.discountCard}>
          <Image source={Discount} style={styles.discountBackground} />
          <View style={styles.discountOverlay}>
            <View style={styles.discountContent}>
              <Text style={styles.discountTitle}>%30 İNDİRİM</Text>
              <Text style={styles.discountSubtitle}>
                Pişiği Önlemeye Yardımcı
              </Text>
            </View>
          </View>
        </TouchableOpacity> */}
      </ScrollView>

      <BabyModal
        visible={showBabyModal}
        onClose={() => setShowBabyModal(false)}
        onSave={handleBabyModalSave}
      />
      <ContentCardModal
        visible={showContentModal}
        onClose={() => {
          setShowContentModal(false);
          setSelectedContent(null);
        }}
        content={selectedContent}
        isFromSavedScreen={false}
      />

      <OnboardingTooltip
        visible={showOnboarding}
        onComplete={() => setShowOnboarding(false)}
        layout={layout}
        onStepChange={handleOnboardingStepChange}
      />

      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />

      {/* Chatbot Button */}
      <TouchableOpacity
        style={styles.chatbotButton}
        onPress={() => {
          navigation.navigate("AIChatSelection");
        }}
        activeOpacity={0.8}
      >
        <Image source={require("../../assets/Ellipse916.png")} style={styles.chatbotBg} />
        <Image source={require("../../assets/Star_35.png")} style={styles.chatbotStar} />
      </TouchableOpacity>
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.background50 || "#F5F5F5" },
  safeAreaTop: { flex: 0 },
  bottomSafeArea: {
    flex: 0,
    backgroundColor: palette.background50 || "#F5F5F5",
  },
  scrollContainer: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: VerticalSpacing["2xs"] },
  headerWrapper: { position: "relative" },
  headerBackground: { position: "absolute", top: 0, left: 0, right: 0 },
  headerContainer: {
    position: "relative",
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.md,
    paddingBottom: VerticalSpacing.sm,
    zIndex: 1,
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: VerticalSpacing.sm,
    zIndex: 1,
  },
  userSection: { flexDirection: "row", alignItems: "center" },
  userAvatar: { width: scale(52), height: scale(40) },
  userTextContainer: { justifyContent: "center" },
  greeting: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray300,
    marginBottom: VerticalSpacing["2xs"],
  },
  userName: { ...TextStyles.h7SemiBold, color: palette.gray500 },
  notificationContainer: {
    padding: HorizontalSpacing["2xs"],
    position: "relative",
    justifyContent: "center",
  },
  notificationIcon: {},
  notificationBadge: {
    position: "absolute",
    top: scale(6),
    right: scale(6),
    width: scale(12),
    height: scale(12),
    borderRadius: scale(6),
    elevation: 4,
  },
  babyCardScrollView: { marginBottom: VerticalSpacing.md },
  babyCard: {
    borderRadius: scale(12),
    overflow: "hidden",
    height: verticalScale(135),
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
  ageNumber: { ...TextStyles.h6SemiBold, color: palette.white },
  ageText: { ...TextStyles.h7Medium, color: palette.white },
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
    height: verticalScale(135),
    borderRadius: HorizontalSpacing.md,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
    borderStyle: "dashed",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: HorizontalSpacing.lg,
    marginBottom: VerticalSpacing.md,
  },
  addBabyContent: { flexDirection: "row", alignItems: "center", flex: 1 },
  addBabyAvatar: {
    borderRadius: scale(40),
    marginRight: HorizontalSpacing.md,
    justifyContent: "center",
    alignItems: "center",
  },
  addBabyIcon: { fontSize: moderateScale(32) },
  addBabyText: { flex: 1 },
  addBabyTitle: {
    fontSize: moderateScale(20),
    fontWeight: "bold",
    color: palette.white,
  },
  addBabySubtitle: {
    fontSize: moderateScale(14),
    color: "rgba(255,255,255,0.8)",
  },
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Gap.sm,
    position: "relative",
    zIndex: 2,
    marginTop: verticalScale(-32),
    marginBottom: VerticalSpacing.sm,
  },
  dot: {
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  activeDot: { backgroundColor: "rgba(255,255,255,0.9)" },
  activityCardContainer: {
    backgroundColor: palette.white,
    marginHorizontal: HorizontalSpacing.md,
    marginBottom: VerticalSpacing["2xs"],
    borderRadius: HorizontalSpacing.xs,
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.sm,
    borderColor: palette.gray50,
    borderWidth: 1,
  },
  cardTitle: {
    ...TextStyles.h7SemiBold,
    color: palette.gray600,
    marginBottom: VerticalSpacing.xs,
  },
  activityCard: {
    backgroundColor: "#FEF6F7",
    borderWidth: 1,
    borderColor: "#FADEE3",
    borderRadius: HorizontalSpacing.xs,
    paddingRight: HorizontalSpacing.md,
    paddingLeft: HorizontalSpacing.xs,
    paddingVertical: VerticalSpacing.xs,
    height: moderateScale(50),
    flexDirection: "row",
    alignItems: "center",
  },
  activityIcon: {
    width: HorizontalSpacing["4xl"],
    height: HorizontalSpacing["4xl"],
    justifyContent: "center",
    alignItems: "center",
  },
  activityText: {
    ...TextStyles.bodyMediumMedium,
    flex: 1,
    color: palette.gray500,
  },
  contentCardContainer: {
    backgroundColor: palette.white,
    marginHorizontal: HorizontalSpacing.md,
    marginTop: VerticalSpacing.md,
    borderRadius: HorizontalSpacing.md,
    padding: HorizontalSpacing.md,
    borderColor: palette.gray50,
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: VerticalSpacing.sm,
  },
  sectionTitle: {
    ...TextStyles.h7SemiBold,
    marginBottom: VerticalSpacing.xs,
    color: palette.gray600,
  },
  seeAllText: { ...TextStyles.labelSmallRegular, color: palette.gray500 },
  horizontalScrollContent: { paddingRight: HorizontalSpacing.md, gap: Gap.md },
  storyCard: {
    width: scale(180),
    height: verticalScale(160),
    borderRadius: HorizontalSpacing.sm,
    backgroundColor: palette.white,
    overflow: "hidden",
  },
  contentImageContainer: { position: "relative" },
  storyImage: {
    width: "100%",
    height: verticalScale(120),
    resizeMode: "cover",
  },
  bookmarkIcon: {
    position: "absolute",
    top: VerticalSpacing.sm,
    right: HorizontalSpacing.sm,
    borderRadius: moderateScale(8),
    padding: moderateScale(6),
    zIndex: 10,
  },
  redTextArea: {
    backgroundColor: "#E6E0DE",
    paddingHorizontal: HorizontalSpacing.sm,
    paddingVertical: VerticalSpacing.sm,
    borderBottomLeftRadius: HorizontalSpacing.sm,
    borderBottomRightRadius: HorizontalSpacing.sm,
  },
  purpleTextArea: {
    backgroundColor: "#ECDCEF",
    paddingHorizontal: HorizontalSpacing.sm,
    paddingVertical: VerticalSpacing.sm,
    borderBottomLeftRadius: HorizontalSpacing.sm,
    borderBottomRightRadius: HorizontalSpacing.sm,
  },
  blueTextArea: {
    backgroundColor: "#E0F2FE",
    paddingHorizontal: HorizontalSpacing.sm,
    paddingVertical: VerticalSpacing.sm,
    borderBottomLeftRadius: HorizontalSpacing.xl,
    borderBottomRightRadius: HorizontalSpacing.xl,
  },
  contentTitle: { ...TextStyles.bodyMediumMedium, color: palette.gray500 },
  parentSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: VerticalSpacing.xl,
    marginBottom: VerticalSpacing.sm,
  },
  parentContentCard: {
    width: moderateScale(200),
    height: verticalScale(118),
    borderRadius: HorizontalSpacing.sm,
    overflow: "hidden",
    position: "relative",
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.gray50,
  },
  parentContentImageContainer: { position: "relative", flex: 1 },
  parentContentImage: { width: "100%", height: "100%", resizeMode: "cover" },
  parentBookmarkIcon: {
    position: "absolute",
    top: moderateScale(6),
    right: HorizontalSpacing["2xs"],
    borderRadius: moderateScale(8),
    padding: moderateScale(6),
    zIndex: 10,
  },
  parentContentTitleContainer: {
    position: "absolute",
    bottom: VerticalSpacing.xs,
    left: HorizontalSpacing.xs,
    backgroundColor: palette.white,
    paddingHorizontal: HorizontalSpacing.sm,
    paddingVertical: VerticalSpacing["2xs"],
    borderRadius: HorizontalSpacing.md,
    elevation: 2,
  },
  parentContentTitle: {
    ...TextStyles.bodySmallSemiBold,
    color: palette.gray500,
  },
  discountCard: {
    marginHorizontal: HorizontalSpacing.md,
    marginTop: VerticalSpacing.sm,
    borderRadius: HorizontalSpacing.md,
    overflow: "hidden",
    borderColor: palette.gray50,
    borderWidth: 1,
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
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    paddingHorizontal: HorizontalSpacing.lg,
  },
  discountContent: { marginTop: VerticalSpacing.xl, alignItems: "flex-start" },
  discountTitle: {
    ...TextStyles.h7Bold,
    marginLeft: VerticalSpacing["2xl"],
    color: palette.gray500,
  },
  discountSubtitle: {
    ...TextStyles.labelXSmallMedium,
    marginLeft: HorizontalSpacing.md,
    marginBottom: VerticalSpacing.md,
    color: palette.gray500,
  },
  loadingText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    textAlign: "center",
    paddingVertical: VerticalSpacing.md,
  },
  emptyText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    textAlign: "center",
    paddingVertical: VerticalSpacing.md,
  },
  chatbotButton: {
    position: "absolute",
    bottom: verticalScale(70),
    right: scale(16),
    width: scale(71),
    height: scale(68),
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  chatbotBg: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  chatbotStar: {
    position: "absolute",
    width: scale(28),
    height: scale(28),
    resizeMode: "contain",
  },
  paymentFailedAlertCard: {
    width: scale(343),
    backgroundColor: "#FCEEE3",
    borderColor: "#F5C7A3",
    borderWidth: 1,
    borderRadius: scale(8),
    padding: scale(16),
    flexDirection: "row",
    marginBottom: verticalScale(16),
    position: "relative",
    alignSelf: "center",
  },
  alertIconWrapper: {
    width: scale(26),
    height: scale(27),
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
    marginTop: verticalScale(2),
  },
  alertContent: {
    flex: 1,
  },
  alertHeader: {
    fontSize: scale(16),
    fontFamily: "Montserrat-SemiBold",
    color: "#363F48",
    lineHeight: scale(24),
  },
  alertDescription: {
    fontSize: scale(12),
    fontFamily: "Montserrat-Regular",
    color: "#5E656D",
    lineHeight: scale(18),
    marginTop: verticalScale(4),
    marginBottom: verticalScale(12),
  },
  alertFixButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(100),
    height: verticalScale(28),
    width: scale(124),
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  alertFixButtonText: {
    fontSize: scale(12),
    fontFamily: "Montserrat-Medium",
    color: "#363F48",
  },
  alertCloseButton: {
    position: "absolute",
    right: scale(12),
    top: scale(12),
    width: scale(24),
    height: scale(24),
    justifyContent: "center",
    alignItems: "center",
  },
  alertCloseButtonText: {
    fontSize: scale(14),
    color: "#8C8C8C",
  },
});
