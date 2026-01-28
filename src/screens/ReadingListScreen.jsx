// screens/ReadingListScreen.js - DÜZELTİLMİŞ - TAM KOD
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Platform,
  StatusBar as RNStatusBar,
  useWindowDimensions,
} from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, useRoute } from "@react-navigation/native";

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
import Notification from "../../assets/icons/Notification.svg";
import ContentSave from "../../assets/icons/ContentSave.svg";
import SearchIcon from "../../assets/icons/ContentSearch.svg";
import BookmarksFull from "../../assets/icons/BookmarksFull.svg";
import BookmarksEmpty from "../../assets/icons/BookmarksEmpty.svg";

// Images
import Story1 from "../../assets/icons/ForYourBabyContentImg1.png";
import Story2 from "../../assets/icons/ForYourBabyContentImg2.png";
import Story3 from "../../assets/icons/ForYourBabyContentImg3.png";
import Img1 from "../../assets/icons/ForYourContentImg1.png";
import Img2 from "../../assets/icons/ForYourContentImg2.png";
import Img3 from "../../assets/icons/ForYourContentImg3.png";
import Img4 from "../../assets/icons/ForYourContentImg4.png";
import Img5 from "../../assets/icons/ForYourContentImg5.png";
import { Alert } from "react-native";

const ReadingListScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { width, height } = useWindowDimensions();
  const { toggleBookmark, isBookmarked, fetchContentByCategory } = useAuth();

  // ============================================
  // ✅ YENİ: Route'dan gelen activeTab parametresini al
  // ============================================
  const [activeTab, setActiveTab] = useState(route.params?.activeTab || "baby");
  const [searchText, setSearchText] = useState("");

  // Content state
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedContent, setSelectedContent] = useState(null);

  // ============================================
  // ✅ YENİ: Route parametresi değişince tab'ı güncelle
  // ============================================
  useEffect(() => {
    if (route.params?.activeTab) {
      setActiveTab(route.params.activeTab);
    }
  }, [route.params?.activeTab]);

  // Backend'den içerikleri çek (tab değişince)
  useEffect(() => {
    const loadContents = async () => {
      setLoading(true);

      try {
        const result = await fetchContentByCategory(activeTab);

        if (result.success && result.contents) {
          console.log(
            `✅ ${activeTab} içerikleri yüklendi:`,
            result.contents.length,
          );
          setContents(result.contents);
        } else {
          console.log(`⚠️ ${activeTab} içerik yükleme hatası:`, result.error);
          setContents([]);
        }
      } catch (error) {
        console.error("❌ İçerik yükleme hatası:", error);
        setContents([]);
      } finally {
        setLoading(false);
      }
    };

    loadContents();
  }, [activeTab]);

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

  // ============================================
  // ✅ DÜZELTİLDİ: Bookmark toggle - optimistic update
  // ============================================
  const handleToggleBookmark = async (contentId) => {
    if (!contentId) {
      console.error("❌ contentId yok!");
      Alert.alert("Hata", "İçerik ID'si bulunamadı");
      return;
    }

    console.log("📌 Bookmark toggle, contentId:", contentId);

    const result = await toggleBookmark(contentId);

    if (!result.success) {
      console.error("❌ Bookmark hatası:", result.error);
      Alert.alert("Hata", result.error || "Bookmark işlemi başarısız");
    }
  };

  // ============================================
  // ✅ DÜZELTİLDİ: Search - sadece title ve description
  // ============================================
  const getFilteredContent = () => {
    if (!searchText.trim()) return contents;

    const searchLower = searchText.toLowerCase();
    return contents.filter(
      (item) =>
        item.title?.toLowerCase().includes(searchLower) ||
        item.description?.toLowerCase().includes(searchLower),
    );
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
      key={item.id || `content-${index}`}
      style={[
        styles.contentCard,
        { backgroundColor: getBackgroundColor(index) },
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
            onPress={() => handleToggleBookmark(item.id)}
            activeOpacity={0.7}
          >
            {isBookmarked(item.id) ? (
              <BookmarksFull width={28} height={28} />
            ) : (
              <BookmarksEmpty width={28} height={28} />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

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
            <Text style={styles.headerTitle}>İçerikler</Text>

            <View style={styles.headerIcons}>
              <TouchableOpacity
                style={styles.headerIconButton}
                activeOpacity={0.7}
                onPress={() => navigation.navigate("ReadingListSaved")}
              >
                <ContentSave width={24} height={24} style={styles.headerIcon} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.notificationButton}
                onPress={() => navigation.navigate("Notifications")}
                activeOpacity={0.7}
              >
                <Notification
                  width={32}
                  height={32}
                  style={styles.headerIcon}
                />
              </TouchableOpacity>
            </View>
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
          <Text style={styles.tabText}>Bebeğim İçin</Text>
          <View
            style={
              activeTab === "baby"
                ? styles.activeTabIndicator
                : styles.inactiveTabIndicator
            }
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tab}
          onPress={() => setActiveTab("parent")}
          activeOpacity={0.7}
        >
          <Text style={styles.tabText}>Kendim İçin</Text>
          <View
            style={
              activeTab === "parent"
                ? styles.activeTabIndicator
                : styles.inactiveTabIndicator
            }
          />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <View style={styles.searchIcon}>
            <SearchIcon width={24} height={24} />
          </View>
          <TextInput
            style={styles.searchInput}
            placeholder="Hangi Konu Hakkında Okumak İstersiniz?"
            placeholderTextColor={palette.gray300}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
      </View>

      {/* Content List */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : (
          <View style={styles.contentList}>
            {getFilteredContent().map((item, index) =>
              renderContentCard(item, index),
            )}
          </View>
        )}

        {!loading && getFilteredContent().length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              {searchText
                ? "Aradığınız içerik bulunamadı"
                : "İçerik bulunamadı"}
            </Text>
          </View>
        )}
      </ScrollView>

      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />

      {/* Content Card Modal */}
      <ContentCardModal
        visible={modalVisible}
        onClose={handleCloseModal}
        content={selectedContent}
        isFromSavedScreen={false}
      />
    </View>
  );
};

export default ReadingListScreen;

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
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.sm,
    position: "relative",
  },
  headerTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    zIndex: 1,
  },
  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: "auto",
    zIndex: 2,
  },
  headerIconButton: {
    padding: HorizontalSpacing.xs,
    marginRight: -HorizontalSpacing.xs,
  },
  notificationButton: {
    padding: HorizontalSpacing.xs,
    marginRight: -HorizontalSpacing.xs,
  },
  headerIcon: {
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

  // Search
  searchContainer: {
    paddingHorizontal: HorizontalSpacing.md,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.gray50 || "#F0F0F0",
    borderWidth: 0.5,
    borderColor: palette.gray100,
    height: verticalScale(40),
    borderRadius: scale(100),
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    marginRight: HorizontalSpacing.xs,
    tintColor: palette.gray400,
  },
  searchInput: {
    flex: 1,
    ...TextStyles.bodyMediumRegular,
    height: "100%",
    fontSize: moderateScale(14),
    color: palette.gray500,
    textAlignVertical: "center",
    includeFontPadding: false,
    lineHeight: Platform.OS === "ios" ? moderateScale(18) : undefined,
    paddingTop: 0,
    paddingBottom: 0,
  },

  // Content
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: VerticalSpacing.md,
  },
  contentList: {
    paddingHorizontal: HorizontalSpacing.md,
    gap: VerticalGap.md,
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
    padding: HorizontalSpacing.sm,
    backgroundColor: "transparent",
    justifyContent: "center",
  },
  contentHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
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
    textAlign: "left",
    lineHeight: moderateScale(16),
  },
  bookmarkIcon: {
    padding: HorizontalSpacing["2xs"],
    marginTop: -VerticalSpacing["2xs"],
    marginRight: -HorizontalSpacing["2xs"],
  },

  // Empty State
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: VerticalSpacing["3xl"],
  },
  emptyStateText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray400,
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
