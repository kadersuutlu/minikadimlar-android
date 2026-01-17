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
import {
  HorizontalSpacing,
  VerticalSpacing,
  ComponentSpacing,
  LayoutSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Components
import BabyModal from "./BabyModal";
import ContentCardModal from "../components/ContentCardModal";
import OnboardingTooltip, {
  checkOnboardingStatus,
} from "../components/OnboardingTooltip";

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
import HomeRectangle from "../../assets/icons/Rectangle.svg";
import MultyStar from "../../assets/icons/MultyStar.svg";
import BabyCardButton from "../../assets/icons/BabyCardButton.svg";
import DefaultBabyProfil from "../../assets/icons/DefaultBabyProfile.svg";
import { resetOnboarding } from "../components/OnboardingTooltip";
import useQuarterlyRecapCheck from "../hooks/useQuarterlyRecapCheck";

const HomeScreen = () => {
  const navigation = useNavigation();
  const handleNotificationPress = () => {
    navigation.navigate("Notifications");
  };
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const {
    babies,
    user,
    fetchBabies,
    updateBaby,
    addBaby,
    isBookmarked,
    toggleBookmark: authToggleBookmark,
    getGrowthRecordsByBaby,
  } = useAuth();

  // State hooks
  const [showBabyModal, setShowBabyModal] = React.useState(false);
  const [selectedBaby, setSelectedBaby] = React.useState(null);
  const [currentBabyIndex, setCurrentBabyIndex] = React.useState(0);

  // Content Modal state
  const [showContentModal, setShowContentModal] = React.useState(false);
  const [selectedContent, setSelectedContent] = React.useState(null);

  // Onboarding state
  const [showOnboarding, setShowOnboarding] = React.useState(false);
  useQuarterlyRecapCheck(babies, currentBabyIndex);

  // Content data for stories
  const babyContents = [
    {
      id: "baby_1",
      key: "story1",
      image: "Story1",
      title: "Kırmızı Başlıklı Kız",
      subtitle: "Klasik Masal",
      description: "Çocuklar için klasik bir masal",
      readingTime: 5,
      fullContent: `Bir varmış bir yokmuş, evvel zaman içinde kalbur saman içinde, develer tellal iken, pireler berber iken, ben babamın beşiğini tıngır mıngır sallar iken...

Küçük bir köyde, annesiyle birlikte yaşayan bir kız çocuğu varmış. Bu kız çocuğunun büyükannesi ona kırmızı bir başlık dikmişmiş. Kız bu başlığı o kadar çok severmiş ki, her gün onu giyermiş. Bu yüzden herkes ona "Kırmızı Başlıklı Kız" dermiş.

Bir gün annesi ona demiş ki: "Kızım, büyükannen hasta. Ona bu sepetteki yiyecekleri götür. Ama sakın ormanda oyalanma ve yabancılarla konuşma!"

Kırmızı Başlıklı Kız sepeti alıp yola koyulmuş. Ormanda yürürken karşısına kurnaz bir kurt çıkmış...`,
      category: "baby",
    },
    {
      id: "baby_2",
      key: "story2",
      image: "Story2",
      title: "Rapunzel Masalı",
      subtitle: "Prenses Hikayesi",
      description: "Uzun saçlı prensesin hikayesi",
      readingTime: 6,
      fullContent: `Bir zamanlar, çok zengin bir çift varmış. Karı koca bir türlü çocuk sahibi olamamışlar. Kadın her gün pencereden komşunun bahçesindeki turpgillerin yeşilliğine bakarmış.

Bir gün kadın o yeşillikleri yemek istemiş. Kocası gece gizlice komşunun bahçesine girmiş. Ama bahçenin sahibi bir cadıymış! Cadı adamı yakalamış ve demiş ki: "Yeşillikleri alabilirsin, ama doğacak çocuğunu bana vereceksin!"

Adam çaresiz kabul etmiş. Kız doğunca cadı onu almış ve yüksek bir kuleye kapatmış. Kızın adını Rapunzel koymuş. Rapunzel'in saçları o kadar uzunmuş ki, cadı kuleye çıkmak için onun saçlarını kullanırmış...`,
      category: "baby",
    },
    {
      id: "baby_3",
      key: "story3",
      image: "Story3",
      title: "Çocuk Hikayeleri",
      subtitle: "Eğitici Hikayeler",
      description: "Çocuklar için eğitici hikayeler koleksiyonu",
      readingTime: 4,
      fullContent: `Çocuklarınız için özenle seçilmiş eğitici hikayeler koleksiyonu.

Bu koleksiyonda çocuklarınızın hayal gücünü geliştirecek, onlara değerli dersler verecek birbirinden güzel hikayeler bulunmaktadır.

Her hikaye, çocukların yaş grubuna uygun olarak hazırlanmış olup, okuma alışkanlığı kazandırmayı amaçlamaktadır.

Hikayelerimiz dostluk, paylaşım, dürüstlük ve cesaret gibi evrensel değerleri çocuklara eğlenceli bir şekilde öğretmektedir.`,
      category: "baby",
    },
  ];

  const parentContents = [
    {
      id: "parent_1",
      key: "img1",
      image: "Img1",
      title: "İlk Banyo",
      subtitle: "Bebek Bakımı Rehberi",
      description: "Bebeğinizin ilk banyosu için ipuçları",
      readingTime: 3,
      fullContent: `Bebeğinizin ilk banyosu hem sizin hem de bebeğiniz için heyecan verici bir deneyim olabilir.`,
      category: "parent",
    },
    {
      id: "parent_2",
      key: "img2",
      image: "Img2",
      title: "Bebek Bakımı",
      subtitle: "Günlük Bakım Rutini",
      description: "Günlük bebek bakımı için temel bilgiler",
      readingTime: 4,
      fullContent: `Yeni doğan bebeğinizin bakımı konusunda bilmeniz gereken temel bilgiler.`,
      category: "parent",
    },
    {
      id: "parent_3",
      key: "img3",
      image: "Img3",
      title: "Uyku Rutini",
      subtitle: "Sağlıklı Uyku Alışkanlıkları",
      description: "Bebeğiniz için sağlıklı uyku rutini oluşturma",
      readingTime: 5,
      fullContent: `Bebeğiniz için düzenli bir uyku rutini oluşturmak hem sizin hem de bebeğinizin daha iyi uyumasını sağlar.`,
      category: "parent",
    },
    {
      id: "parent_4",
      key: "img4",
      image: "Img4",
      title: "Banyoyu Sevdirme",
      subtitle: "Eğlenceli Banyo Zamanı",
      description: "Bebeğinize banyoyu sevdirmenin yolları",
      readingTime: 3,
      fullContent: `Bazı bebekler banyo yapmayı sevmezler. İşte banyoyu eğlenceli hale getirmenin yolları.`,
      category: "parent",
    },
    {
      id: "parent_5",
      key: "img5",
      image: "Img5",
      title: "Emzirme Hakkında",
      subtitle: "Anne Sütü ve Emzirme",
      description: "Emzirme hakkında bilmeniz gerekenler",
      readingTime: 6,
      fullContent: `Emzirme, bebeğinizle kuracağınız en özel bağlardan biridir.`,
      category: "parent",
    },
  ];

  // Check onboarding status on mount
  React.useEffect(() => {
    const checkOnboarding = async () => {
      await resetOnboarding();
      const shouldShow = await checkOnboardingStatus();
      if (shouldShow) {
        setTimeout(() => setShowOnboarding(true), 500);
      }
    };
    checkOnboarding();
  }, []);

  const handleOnboardingComplete = React.useCallback(() => {
    setShowOnboarding(false);
  }, []);

  // ✅ Düzeltildi - fetchBabies dependency olarak eklenmedi
  useFocusEffect(
    React.useCallback(() => {
      if (user) {
        console.log("📍 HomeScreen - fetchBabies çağrılıyor");
        fetchBabies();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user])
  );

  React.useEffect(() => {
    if (babies.length > 0 && currentBabyIndex >= babies.length) {
      setCurrentBabyIndex(babies.length - 1);
    } else if (babies.length === 0) {
      setCurrentBabyIndex(0);
    }
  }, [babies.length, currentBabyIndex]);

  const [previousBabiesLength, setPreviousBabiesLength] = React.useState(0);
  React.useEffect(() => {
    if (babies.length > previousBabiesLength && previousBabiesLength > 0) {
      setCurrentBabyIndex(babies.length - 1);
    }
    setPreviousBabiesLength(babies.length);
  }, [babies.length, previousBabiesLength]);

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

  const handleContentPress = React.useCallback((content) => {
    setSelectedContent(content);
    setShowContentModal(true);
  }, []);

  const handleContentModalClose = React.useCallback(() => {
    setShowContentModal(false);
    setSelectedContent(null);
  }, []);

  const calculateAge = React.useCallback((birthDate) => {
    if (!birthDate) return "Yaş bilinmiyor";
    const birth = new Date(birthDate);
    const now = new Date();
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
    return ageString.split(" ").map((word, index, arr) => {
      const isNumber = /^[\d,\.]+$/.test(word);
      return (
        <Text key={index} style={isNumber ? styles.ageNumber : styles.ageText}>
          {word}
          {index < arr.length - 1 ? " " : ""}
        </Text>
      );
    });
  }, []);

  const handleToggleBookmark = React.useCallback(
    async (contentId) => {
      await authToggleBookmark(contentId);
    },
    [authToggleBookmark]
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

    // Bebek bazlı growthRecords'tan son değerleri al
    const babyGrowthRecords = getGrowthRecordsByBaby(currentBaby.id);
    const lastHeight = babyGrowthRecords?.boy?.[0]?.value;
    const lastWeightGram = babyGrowthRecords?.kilo?.[0]?.value;
    const heightValue = lastHeight || currentBaby.height;
    // Gram → kg dönüşümü (kullanıcı gram giriyor, card'da kg gösteriyoruz)
    const weightValueKg = lastWeightGram
      ? (lastWeightGram / 1000).toFixed(1)
      : currentBaby.weight;

    return (
      <LinearGradient
        colors={["#6B75C7", "#394396"]}
        locations={[0, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.babyCard}
      >
        <View style={styles.babyCardInner}>
          <MultyStar
            width={50}
            height={47}
            style={[
              styles.decorativeStar,
              { position: "absolute", top: 8, left: 200 },
            ]}
          />
          <SmallHeart
            width={14}
            height={14}
            style={[
              styles.decorativeStar,
              { position: "absolute", top: 20, right: 20 },
            ]}
          />
          <BigHeart
            width={41}
            height={37}
            style={[
              styles.decorativeStar,
              { position: "absolute", bottom: 20, right: 70 },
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
              {(heightValue || weightValueKg) && (
                <View style={styles.babyStats}>
                  {heightValue && (
                    <Text style={styles.statContainer}>
                      <Text style={styles.statLabel}>Boy: </Text>
                      <Text style={styles.measurementNumber}>
                        {heightValue}
                      </Text>
                      <Text style={styles.measurementText}> cm</Text>
                    </Text>
                  )}
                  {weightValueKg && (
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
    handleAddBaby,
    handleEditBaby,
    getGrowthRecordsByBaby,
  ]);

  const renderDots = React.useCallback(() => {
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
              <TouchableOpacity
                onPress={handleNotificationPress}
                activeOpacity={0.7}
              >
                <Notification
                  width={32}
                  height={32}
                  style={styles.notificationIcon}
                />
              </TouchableOpacity>
              <LinearGradient
                colors={palette.gradients.gradient1}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.notificationBadge}
              />
            </TouchableOpacity>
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
        <View style={styles.activityCardContainer}>
          <Text style={styles.cardTitle}>Günlük Aktiviteler ve Semptomlar</Text>
          <TouchableOpacity style={styles.activityCard}>
            <View style={styles.activityIcon}>
              <FluentEmoji width={28} height={28} />
            </View>
            <Text style={styles.activityText}>Bebeğiniz Bugün Nasıl?</Text>
            <ArrowRight width={24} height={24} />
          </TouchableOpacity>
        </View>

        <View style={styles.contentCardContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Bebeğiniz İçin İçerikler</Text>
            <TouchableOpacity onPress={() => navigation.navigate("Saved")}>
              <Text style={styles.seeAllText}>Hepsini Gör</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScrollContent}
          >
            {babyContents.map((content, index) => (
              <TouchableOpacity
                key={content.id}
                style={styles.storyCard}
                onPress={() => handleContentPress(content)}
              >
                <View style={styles.contentImageContainer}>
                  <Image
                    source={
                      index === 0 ? Story1 : index === 1 ? Story2 : Story3
                    }
                    style={styles.storyImage}
                  />
                  <TouchableOpacity
                    style={styles.bookmarkIcon}
                    onPress={() => handleToggleBookmark(content.id)}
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

          <View style={styles.parentSectionHeader}>
            <Text style={styles.sectionTitle}>Sizin İçin İçerikler</Text>
            <TouchableOpacity onPress={() => navigation.navigate("Saved")}>
              <Text style={styles.seeAllText}>Hepsini Gör</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScrollContent}
          >
            {parentContents.map((content, index) => (
              <TouchableOpacity
                key={content.id}
                style={styles.parentContentCard}
                onPress={() => handleContentPress(content)}
              >
                <View style={styles.parentContentImageContainer}>
                  <Image
                    source={
                      index === 0
                        ? Img1
                        : index === 1
                        ? Img2
                        : index === 2
                        ? Img3
                        : index === 3
                        ? Img4
                        : Img5
                    }
                    style={styles.parentContentImage}
                  />
                  <TouchableOpacity
                    style={styles.parentBookmarkIcon}
                    onPress={() => handleToggleBookmark(content.id)}
                  >
                    {isBookmarked(content.id) ? (
                      <BookmarksFull width={24} height={24} />
                    ) : (
                      <BookmarksEmpty width={24} height={24} />
                    )}
                  </TouchableOpacity>
                </View>
                <View style={styles.parentContentTitleContainer}>
                  <Text style={styles.parentContentTitle}>{content.title}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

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
      <ContentCardModal
        visible={showContentModal}
        onClose={handleContentModalClose}
        content={selectedContent}
        isFromSavedScreen={false}
      />
      <OnboardingTooltip
        visible={showOnboarding}
        onComplete={handleOnboardingComplete}
      />
      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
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
  userTextContainer: { justifyContent: "center", gap: 0 },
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
  notificationBadge: {
    position: "absolute",
    top: scale(6),
    right: scale(6),
    width: scale(12),
    height: scale(12),
    borderRadius: scale(6),
    elevation: 4,
  },
  babyCard: {
    borderRadius: scale(12),
    marginBottom: VerticalSpacing.md,
    overflow: "hidden",
    height: verticalScale(135),
    zIndex: 1,
  },
  babyImage: { width: scale(60), height: scale(60), borderRadius: scale(30) },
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
    color: "rgba(255, 255, 255, 0.9)",
  },
  babyStats: { flexDirection: "row", gap: Gap.lg },
  statContainer: { flexDirection: "row", alignItems: "baseline" },
  babyCardButton: { alignSelf: "flex-end", marginTop: "auto" },
  addBabyCard: {
    height: verticalScale(135),
    borderRadius: HorizontalSpacing.md,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    borderStyle: "dashed",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: HorizontalSpacing.lg,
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
    color: "rgba(255, 255, 255, 0.8)",
  },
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
    marginTop: verticalScale(-36),
  },
  activeDot: { backgroundColor: "rgba(255, 255, 255, 0.9)" },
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
    backgroundColor: "rgba(255, 255, 255, 0.1)",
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
  decorativeStar: { color: "rgba(255, 255, 255, 0.7)", zIndex: 1 },
});
