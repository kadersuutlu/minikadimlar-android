// screens/ReadingListSavedScreen.js
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar as RNStatusBar,
  useWindowDimensions,
} from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import {
  HorizontalSpacing,
  VerticalSpacing,
  ComponentSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Context
import { useAuth } from "../context/AuthContext";

// Components
import ContentCardModal from "../components/ContentCardModal";

// SVG Icons
import ArrowLeft from "../../assets/icons/ArrowLeftFill.svg";
import ArrowLeftEmpty from "../../assets/icons/ArrowLeftEmpty.svg";
import Notification from "../../assets/icons/Notification.svg";
import BookmarksFull from "../../assets/icons/BookmarksFull.svg";

// Images
import Story1 from "../../assets/icons/ForYourBabyContentImg1.png";
import Story2 from "../../assets/icons/ForYourBabyContentImg2.png";
import Story3 from "../../assets/icons/ForYourBabyContentImg3.png";
import Img1 from "../../assets/icons/ForYourContentImg1.png";
import Img2 from "../../assets/icons/ForYourContentImg2.png";
import Img3 from "../../assets/icons/ForYourContentImg3.png";
import Img4 from "../../assets/icons/ForYourContentImg4.png";
import Img5 from "../../assets/icons/ForYourContentImg5.png";

// Empty State illustrations
import EmptyParentIllustration from "../../assets/illustrations/EmptyParent.png";
import EmptyBabyIllustration from "../../assets/illustrations/EmptyBaby.png";
import { Alert } from "react-native";
const ReadingListSavedScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const {
    toggleBookmark, // ✅ YENİ: Backend fonksiyonları
    fetchReadingList,
    fetchContentByCategory,
    getBookmarkedContentsByCategory,
  } = useAuth();
  const [activeTab, setActiveTab] = useState("baby");

  // ✅ YENİ: Content state'i
  const [bookmarkedContents, setBookmarkedContents] = useState([]);
  const [loading, setLoading] = useState(true);
  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedContent, setSelectedContent] = useState(null);

  // ============================================
  // ✅ YENİ: Backend'den bookmark'ları çek (tab değişince)
  // ============================================
  useEffect(() => {
    const loadBookmarkedContents = async () => {
      setLoading(true);

      try {
        // 1. İçerikleri çek (eğer yoksa)
        await fetchContentByCategory(activeTab);

        // 2. Okuma listesini çek
        const bookmarkResult = await fetchReadingList(activeTab);

        if (bookmarkResult.success) {
          console.log(`✅ ${activeTab} bookmarklar yüklendi`);
        }

        // 3. Bookmark'lanmış içerikleri al (AuthContext'ten)
        const bookmarked = getBookmarkedContentsByCategory(activeTab);
        setBookmarkedContents(bookmarked);

        console.log(
          `📚 ${activeTab} bookmark'lu içerik sayısı:`,
          bookmarked.length,
        );
      } catch (error) {
        console.error("❌ Bookmark yükleme hatası:", error);
        setBookmarkedContents([]);
      } finally {
        setLoading(false);
      }
    };

    loadBookmarkedContents();
  }, [activeTab]); // ✅ activeTab değişince yeniden çek

  // Background colors for cards
  const backgroundColors = [
    "#EDE9E8",
    "#F2E7F4",
    "#DCE6FA",
    "#ECEEFE",
    "#E5F0ED",
  ];

  const getBackgroundColor = (index) => {
    return backgroundColors[index % backgroundColors.length];
  };
  // ✅ YENİ KOD:
  const getImageSource = (imageUrl) => {
    // ✅ Backend'den tam URL geliyorsa direkt kullan
    if (imageUrl && imageUrl.startsWith("http")) {
      return { uri: imageUrl };
    }

    // ✅ Fallback: Backend'de foto yoksa local asset kullan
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
  const handleToggleBookmark = async (itemId) => {
    const result = await toggleBookmark(itemId);
    if (result.success) {
      console.log(`Bookmark ${result.bookmarked ? "eklendi" : "kaldırıldı"}`);
    } else {
      console.error("Bookmark error:", result.error);
    }
  };

  // ============================================
  // ✅ DEĞİŞTİ: Local state'ten al
  // ============================================
  const getFilteredItems = () => {
    return bookmarkedContents;
  };
  const handleContentPress = (item) => {
    setSelectedContent(item);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedContent(null);
  };

  const renderContentCard = (item, index) => (
    <TouchableOpacity
      key={item.id}
      style={[
        styles.contentCard,
        { backgroundColor: getBackgroundColor(index) },
        { marginBottom: VerticalGap.md },
      ]}
      activeOpacity={0.7}
      onPress={() => handleContentPress(item)}
    >
      <View style={styles.contentImageContainer}>
        <Image
          source={getImageSource(item.image)}
          style={styles.contentImage}
        />
      </View>

      <View style={styles.contentInfo}>
        <View style={styles.contentHeader}>
          <View style={styles.contentTextContainer}>
            <Text style={styles.contentTitle}>{item.title}</Text>
            <Text style={styles.contentDescription} numberOfLines={3}>
              {item.description}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.bookmarkIcon}
            onPress={() => {
              console.log("🔔 Saved Screen - Bookmark tıklandı, content:", {
                id: item.id,
                title: item.title,
              });

              if (!item.id) {
                console.error("❌ Content ID yok!", item);
                Alert.alert("Hata", "İçerik ID'si bulunamadı");
                return;
              }

              handleToggleBookmark(item.id);
            }}
            activeOpacity={0.7}
          >
            <BookmarksFull width={28} height={28} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => {
    const isParentTab = activeTab === "parent";
    const illustration = isParentTab
      ? EmptyParentIllustration
      : EmptyBabyIllustration;

    return (
      <View style={styles.emptyStateContainer}>
        <View style={styles.emptyStateContent}>
          <Image source={illustration} style={styles.emptyIllustration} />

          {/* First line - left aligned */}
          <Text style={styles.emptyStateFirstLine}>
            {isParentTab
              ? "Henüz kendiniz için kaydettiğiniz"
              : "Henüz bebeğiniz için kaydettiğiniz"}
          </Text>

          {/* Second line - centered */}
          <Text style={styles.emptyStateSecondLine}>bir içerik yok.</Text>

          {/* Subtitle - centered */}
          <Text style={styles.emptyStateSubtitle}>
            İlginizi çekenleri ekleyerek başlayın.
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <RNStatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />

      {/* Header with LinearGradient */}
      <LinearGradient
        colors={palette.gradients.gradient4 || ["#FDE0FF", "#D6E4FF"]}
        style={styles.gradientContainer}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        <SafeAreaView edges={["top"]} style={styles.safeAreaTop}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <ArrowLeftEmpty width={24} height={24} style={styles.backIcon} />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>Okuma Listem</Text>

            <TouchableOpacity
              style={styles.notificationButton}
              onPress={() => navigation.navigate("Notifications")}
              activeOpacity={0.7}
            >
              <Notification
                width={32}
                height={32}
                style={styles.notificationIcon}
              />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={styles.tab}
          onPress={() => setActiveTab("baby")}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "baby"
                ? styles.activeTabText
                : styles.inactiveTabText,
            ]}
          >
            Bebeğim İçin
          </Text>
          <View style={styles.tabIndicatorContainer}>
            <View style={styles.inactiveTabIndicator} />
            {activeTab === "baby" && <View style={styles.activeTabIndicator} />}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tab}
          onPress={() => setActiveTab("parent")}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "parent"
                ? styles.activeTabText
                : styles.inactiveTabText,
            ]}
          >
            Kendim İçin
          </Text>
          <View style={styles.tabIndicatorContainer}>
            <View style={styles.inactiveTabIndicator} />
            {activeTab === "parent" && (
              <View style={styles.activeTabIndicator} />
            )}
          </View>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ✅ Loading state */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : getFilteredItems().length > 0 ? (
          <View style={styles.contentList}>
            {getFilteredItems().map((item, index) =>
              renderContentCard(item, index),
            )}
          </View>
        ) : (
          renderEmptyState()
        )}
      </ScrollView>

      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />

      {/* Content Card Modal */}
      <ContentCardModal
        visible={modalVisible}
        onClose={handleCloseModal}
        content={selectedContent}
        isFromSavedScreen={true}
      />
    </View>
  );
};

export default ReadingListSavedScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  gradientContainer: {
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
  },
  safeAreaTop: {
    flex: 0,
  },
  bottomSafeArea: {
    flex: 0,
    backgroundColor: palette.background50 || "#FAFAFA",
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.sm,
  },
  headerTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    zIndex: 1,
    pointerEvents: "none",
  },
  backButton: {
    marginLeft: HorizontalSpacing.xs,
    zIndex: 3,
    backgroundColor: "transparent",
  },
  backIcon: {
    tintColor: palette.gray500,
  },
  notificationButton: {
    padding: HorizontalSpacing.xs,
    marginRight: 0,
  },
  notificationIcon: {
    tintColor: palette.gray500,
  },

  // Tab Navigation
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: 0,
    marginTop: VerticalSpacing.xs,
    marginBottom: VerticalSpacing.xl,
  },
  tab: {
    flex: 1,
    paddingVertical: VerticalSpacing.md,
    alignItems: "center",
    position: "relative",
  },
  tabText: {
    ...TextStyles.h7SemiBold,
    color: palette.gray600,
    textDecorationLine: "none",
  },
  activeTabText: {
    color: palette.gray600,
  },
  inactiveTabText: {
    color: palette.gray600,
  },
  tabIndicatorContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  activeTabIndicator: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: palette.blue500,
  },
  inactiveTabIndicator: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: palette.gray100,
  },

  // Content
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: VerticalSpacing.md,
  },
  contentList: {
    paddingHorizontal: HorizontalSpacing.md,
  },
  contentCard: {
    flexDirection: "row",
    backgroundColor: "transparent",
    borderRadius: scale(16),
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  contentImageContainer: {
    position: "relative",
    width: scale(139),
    height: verticalScale(110),
    backgroundColor: "transparent",
  },
  contentImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
    backgroundColor: "transparent",
  },
  contentInfo: {
    flex: 1,
    padding: HorizontalSpacing.md,
    paddingLeft: HorizontalSpacing.xs,
    backgroundColor: "transparent",
  },
  contentHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  contentTextContainer: {
    flex: 1,
    marginRight: HorizontalSpacing.xs,
  },
  contentTitle: {
    ...TextStyles.h7SemiBold,
    color: palette.gray500,
    marginBottom: VerticalSpacing["2xs"],
  },
  contentDescription: {
    ...TextStyles.labelXSmallMedium,
    color: palette.gray400,
    lineHeight: moderateScale(16),
  },
  bookmarkIcon: {
    padding: HorizontalSpacing["2xs"],
    marginTop: -VerticalSpacing["2xs"],
    marginRight: -HorizontalSpacing["2xs"],
  },

  // Empty State
  emptyStateContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: VerticalSpacing.lg,
    marginTop: -verticalScale(160),
  },
  emptyStateContent: {
    width: "100%",
    alignItems: "center",
  },
  emptyIllustration: {
    width: scale(280),
    height: verticalScale(200),
    marginBottom: VerticalSpacing["4xl"],
    resizeMode: "contain",
  },
  emptyStateFirstLine: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
    textAlign: "center",
  },
  emptyStateSecondLine: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
    textAlign: "center",
    width: "100%",
    marginBottom: VerticalSpacing["2xs"],
  },
  emptyStateSubtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray500,
    textAlign: "center",
  },
  loadingContainer: {
    paddingVertical: VerticalSpacing["3xl"],
    alignItems: "center",
  },
  loadingText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray400,
  },
});
