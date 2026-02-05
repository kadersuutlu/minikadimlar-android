// screens/HomeScreen.js - DÜZELTİLMİŞ - TAM KOD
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
import { Alert } from "react-native";
import useQuarterlyRecapCheck from "../hooks/useQuarterlyRecapCheck";
import AsyncStorage from "@react-native-async-storage/async-storage";

const HomeScreen = () => {
  const navigation = useNavigation();

  const clearStorage = async () => {
    Alert.alert("Temizle", "Tüm veriler silinecek. Emin misiniz?", [
      { text: "İptal", style: "cancel" },
      {
        text: "Temizle",
        onPress: async () => {
          await AsyncStorage.clear();
          console.log("🗑️ AsyncStorage temizlendi!");
          alert("Veriler temizlendi! Uygulamayı yeniden başlatın.");
        },
        style: "destructive",
      },
    ]);
  };
  const handleNotificationPress = () => {
    navigation.navigate("Notifications");
  };
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const {
    babies,
    user,
    fetchBabies,
    addBaby,
    isBookmarked,
    toggleBookmark: authToggleBookmark,
    getGrowthRecordsByBaby,
    fetchContentByCategory,
  } = useAuth();

  // State hooks
  const [showBabyModal, setShowBabyModal] = React.useState(false);
  const [currentBabyIndex, setCurrentBabyIndex] = React.useState(0);

  // Content Modal state
  const [showContentModal, setShowContentModal] = React.useState(false);
  const [selectedContent, setSelectedContent] = React.useState(null);

  // Onboarding state
  const [showOnboarding, setShowOnboarding] = React.useState(false);
  useQuarterlyRecapCheck(babies, currentBabyIndex);

  // Backend content state'leri
  const [babyContents, setBabyContents] = React.useState([]);
  const [parentContents, setParentContents] = React.useState([]);
  const [contentsLoading, setContentsLoading] = React.useState(true);

  // Backend'den içerikleri çek
  // ============================================
  // ✅ DÜZELTİLDİ: Backend'den içerikleri çek ve state'e kaydet
  // ============================================
  React.useEffect(() => {
    const loadContents = async () => {
      setContentsLoading(true);
      console.log("📚 HomeScreen - İçerikler backend'den çekiliyor...");

      try {
        // Baby contents
        console.log("🔄 Baby contents çağrısı yapılıyor...");
        const babyResult = await fetchContentByCategory("baby");

        console.log("📦 Baby Result RAW:", babyResult);
        console.log("📦 Baby Result Success:", babyResult.success);
        console.log("📦 Baby Result Contents:", babyResult.contents);
        console.log(
          "📦 Baby Result Contents Length:",
          babyResult.contents?.length,
        );

        if (babyResult.success && babyResult.contents) {
          console.log(
            "✅ Baby içerikler yüklendi:",
            babyResult.contents.length,
          );
          console.log("📋 İlk baby content:", babyResult.contents[0]);
          setBabyContents(babyResult.contents);
        } else {
          console.log("⚠️ Baby içerik yüklenemedi:", babyResult.error);
          setBabyContents([]);
        }

        // Parent contents
        console.log("🔄 Parent contents çağrısı yapılıyor...");
        const parentResult = await fetchContentByCategory("parent");

        console.log("📦 Parent Result RAW:", parentResult);
        console.log("📦 Parent Result Success:", parentResult.success);
        console.log("📦 Parent Result Contents:", parentResult.contents);
        console.log(
          "📦 Parent Result Contents Length:",
          parentResult.contents?.length,
        );

        if (parentResult.success && parentResult.contents) {
          console.log(
            "✅ Parent içerikler yüklendi:",
            parentResult.contents.length,
          );
          console.log("📋 İlk parent content:", parentResult.contents[0]);
          setParentContents(parentResult.contents);
        } else {
          console.log("⚠️ Parent içerik yüklenemedi:", parentResult.error);
          setParentContents([]);
        }
      } catch (error) {
        console.error("❌ İçerik yükleme hatası:", error);
        console.error("❌ Error stack:", error.stack);
        setBabyContents([]);
        setParentContents([]);
      } finally {
        setContentsLoading(false);
        console.log("✅ İçerik yükleme tamamlandı");
        console.log("📊 Baby contents state:", babyContents.length);
        console.log("📊 Parent contents state:", parentContents.length);
      }
    };

    loadContents();
  }, []); // ✅ Sadece mount'ta çalışsın
  const getImageSource = (imageUrl) => {
    if (imageUrl && imageUrl.startsWith("http")) {
      return { uri: imageUrl };
    }

    const imageMap = {
      Story1: Story1,
      Story2: Story2,
      Story3: Story3,
      Img1: Img1,
      Img2: Img2,
      Img3: Img3,
      Img4: Img4,
      Img5: Img5,
    };

    return imageMap[imageUrl] || Story1;
  };

  // Check onboarding status on mount
  React.useEffect(() => {
    const checkOnboarding = async () => {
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

  useFocusEffect(
    React.useCallback(() => {
      if (user) {
        console.log("📍 HomeScreen - fetchBabies çağrılıyor");
        fetchBabies();
      }
    }, [user]),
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

  // ============================================
  // ✅ DEĞİŞTİ: Bebek EKLEME butonu
  // ============================================
  const handleAddBaby = React.useCallback(() => {
    setShowBabyModal(true);
  }, []);

  const handleModalClose = React.useCallback(() => {
    setShowBabyModal(false);
  }, []);

  // ============================================
  // ✅ DEĞİŞTİ: Sadece EKLEME
  // ============================================
  const handleBabyModalSave = React.useCallback(
    async (babyData) => {
      try {
        const result = await addBaby(babyData);
        if (result.success) {
          await fetchBabies();
          setShowBabyModal(false);
        } else {
          alert(result.error || "Bebek kaydedilirken bir hata oluştu");
        }
      } catch (error) {
        alert("Beklenmeyen bir hata oluştu");
      }
    },
    [addBaby, fetchBabies],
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

  // screens/HomeScreen.js - handleToggleBookmark fonksiyonu

  const handleToggleBookmark = React.useCallback(
    async (contentId) => {
      if (!contentId) {
        console.error(
          "❌ handleToggleBookmark: contentId undefined veya null!",
        );
        Alert.alert("Hata", "İçerik bilgisi eksik. Lütfen tekrar deneyin.");
        return;
      }

      console.log("📌 Bookmark toggle başladı, contentId:", contentId);

      try {
        const result = await authToggleBookmark(contentId);

        if (!result.success) {
          console.error("❌ Bookmark hatası:", result.error);

          // ✅ YENİ: Kullanıcıya göster
          Alert.alert(
            "Bookmark Hatası",
            result.error || "Bookmark işlemi başarısız",
            [{ text: "Tamam" }],
          );
        } else {
          console.log("✅ Bookmark başarılı");
        }
      } catch (error) {
        console.error("❌ Bookmark error:", error.message);
        Alert.alert("Hata", "Bookmark işlemi başarısız");
      }
    },
    [authToggleBookmark],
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

    const babyGrowthRecords = getGrowthRecordsByBaby(currentBaby.id);
    const lastHeight = babyGrowthRecords?.boy?.[0]?.value;
    const lastWeightGram = babyGrowthRecords?.kilo?.[0]?.value;
    const heightValue = lastHeight || currentBaby.height;
    const weightValueKg = lastWeightGram
      ? (lastWeightGram / 1000).toFixed(1)
      : currentBaby.weight;

    const hasValidPhoto =
      currentBaby.photo && currentBaby.photo.startsWith("http");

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
                <>
                  {currentBaby.photo &&
                    console.log("⚠️ Invalid photo URL:", currentBaby.photo)}
                  <DefaultBabyProfil width={60} height={60} />
                </>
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

          {/* ============================================ */}
          {/* ✅ DEĞİŞTİ: Yeni bebek ekleme butonu */}
          {/* ============================================ */}
          <TouchableOpacity
            testID="home_baby_card_add_icon"
            style={styles.babyCardButton}
            onPress={handleAddBaby}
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
    getGrowthRecordsByBaby,
  ]);

  const renderDots = React.useCallback(() => {
    if (babies.length <= 1) return null;
    return (
      <View style={styles.dotsContainer}>
        {babies.map((_, index) => (
          <TouchableOpacity
            testID="home_baby_card_page_dots"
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

            <View style={{ flexDirection: "row", alignItems: "center" }}>
              {/* ✅ GEÇİCİ: Temizleme butonu */}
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

              <TouchableOpacity style={styles.notificationContainer}>
                <TouchableOpacity
                  testID="home_notification_icon"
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
        <View
          testID="home_baby_feeling_card"
          style={styles.activityCardContainer}
        >
          <Text style={styles.cardTitle}>Günlük Aktiviteler ve Semptomlar</Text>
          {/* ============================================ */}
          {/* ✅ DEĞİŞTİ: MyBabyMainScreen'e git */}
          {/* ============================================ */}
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

        <View style={styles.contentCardContainer}>
          {/* Baby Contents Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Bebeğiniz İçin İçerikler</Text>
            {/* ============================================ */}
            {/* ✅ DEĞİŞTİ: activeTab parametresi gönder */}
            {/* ============================================ */}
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
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScrollContent}
            >
              {babyContents.map((content, index) => {
                const uniqueKey = content.id || `baby-${index}-${Date.now()}`;

                return (
                  <TouchableOpacity
                    key={uniqueKey}
                    style={styles.storyCard}
                    onPress={() => handleContentPress(content)}
                  >
                    <View style={styles.contentImageContainer}>
                      <Image
                        source={getImageSource(content.image || content.photo)}
                        style={styles.storyImage}
                      />
                      <TouchableOpacity
                        style={styles.bookmarkIcon}
                        onPress={() => {
                          if (!content.id) {
                            console.error("❌ Content ID yok!", content);
                            Alert.alert("Hata", "İçerik ID'si bulunamadı");
                            return;
                          }
                          handleToggleBookmark(content.id);
                        }}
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
                );
              })}
            </ScrollView>
          ) : (
            <Text style={styles.emptyText}>İçerik bulunamadı</Text>
          )}

          {/* Parent Contents Section */}
          <View style={styles.parentSectionHeader}>
            <Text style={styles.sectionTitle}>Sizin İçin İçerikler</Text>
            {/* ============================================ */}
            {/* ✅ DEĞİŞTİ: activeTab parametresi gönder */}
            {/* ============================================ */}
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
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScrollContent}
            >
              {parentContents.map((content, index) => {
                const uniqueKey = content.id
                  ? `parent-${content.id}`
                  : `parent-${index}-${Date.now()}`;

                return (
                  <TouchableOpacity
                    key={uniqueKey}
                    style={styles.parentContentCard}
                    onPress={() => handleContentPress(content)}
                  >
                    <View style={styles.parentContentImageContainer}>
                      <Image
                        source={getImageSource(content.image || content.photo)}
                        style={styles.parentContentImage}
                      />

                      <TouchableOpacity
                        style={styles.parentBookmarkIcon}
                        onPress={() => {
                          if (!content.id) {
                            console.error("❌ Parent Content ID yok!", content);
                            Alert.alert("Hata", "İçerik ID'si bulunamadı");
                            return;
                          }
                          handleToggleBookmark(content.id);
                        }}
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
                );
              })}
            </ScrollView>
          ) : (
            <Text style={styles.emptyText}>İçerik bulunamadı</Text>
          )}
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
});
