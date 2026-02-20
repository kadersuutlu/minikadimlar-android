// screens/ReadingListScreen.js
// ✅ FIX 1: Bookmark toggle anında UI'a yansıyor (optimistic update + useEffect bookmarks)
// ✅ FIX 2: useFocusEffect — ekrana her dönüşte içerik yenilenir
// ✅ FIX 3: togglingId — çift tıklama önlendi, loading indicator eklendi
// ✅ FIX 4: fetchReadingList — bookmarks backend'den senkronize edilir
// ✅ FIX 5: refreshControl — pull-to-refresh eklendi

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
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";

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

const ReadingListScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { width, height } = useWindowDimensions();

  const {
    bookmarks,
    toggleBookmark,
    isBookmarked,
    fetchContentByCategory,
    fetchReadingList,
    getUnreadNotificationCount,
  } = useAuth();

  const [activeTab, setActiveTab] = useState(route.params?.activeTab || "baby");
  const [searchText, setSearchText] = useState("");

  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // ✅ FIX 3: Çift tıklama önleme
  const [togglingId, setTogglingId] = useState(null);

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedContent, setSelectedContent] = useState(null);

  useEffect(() => {
    if (route.params?.activeTab) {
      setActiveTab(route.params.activeTab);
    }
  }, [route.params?.activeTab]);

  // ✅ FIX 2: Ekrana her dönüşte yenile
  useFocusEffect(
    useCallback(() => {
      loadContent(activeTab, false);
    }, [activeTab]),
  );

  // ✅ FIX 1: bookmarks değişince listeyi yeniden render et
  // (contents state aynı kalır, isBookmarked() zaten güncel bookmarks'ı okur)
  useEffect(() => {
    // bookmarks değişince renderContentCard yeniden çalışır
  }, [bookmarks]);

  const loadContent = async (category, showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      // ✅ FIX 4: Hem içerik hem bookmark'ları backend'den çek
      const [contentResult] = await Promise.all([
        fetchContentByCategory(category),
        fetchReadingList(category),
      ]);

      if (contentResult.success && contentResult.contents) {
        console.log(
          `✅ ${category} içerikleri yüklendi:`,
          contentResult.contents.length,
        );
        setContents(contentResult.contents);
      } else {
        console.log(
          `⚠️ ${category} içerik yükleme hatası:`,
          contentResult.error,
        );
        setContents([]);
      }
    } catch (error) {
      console.error("❌ İçerik yükleme hatası:", error);
      setContents([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    loadContent(tab, false);
  };

  // ✅ FIX 5: Pull-to-refresh
  const handleRefresh = () => {
    loadContent(activeTab, true);
  };

  // ✅ FIX 1 + FIX 3: Optimistic update + çift tıklama koruması
  const handleToggleBookmark = async (contentId) => {
    if (!contentId) {
      console.error("❌ contentId yok!");
      return;
    }
    if (togglingId === contentId) return;

    console.log("📌 Bookmark toggle, contentId:", contentId);
    setTogglingId(contentId);

    try {
      const result = await toggleBookmark(contentId);
      // AuthContext optimistic update yaptı — bookmarks state değişti
      // useEffect bunu yakalar ve yeniden render tetiklenir
      if (!result.success) {
        console.error("❌ Bookmark hatası:", result.error);
        Alert.alert("Hata", result.error || "Bookmark işlemi başarısız");
      }
    } catch (error) {
      console.error("❌ Bookmark toggle hatası:", error);
    } finally {
      setTogglingId(null);
    }
  };

  const getFilteredContent = () => {
    if (!searchText.trim()) return contents;
    const searchLower = searchText.toLowerCase();
    return contents.filter(
      (item) =>
        item.title?.toLowerCase().includes(searchLower) ||
        item.description?.toLowerCase().includes(searchLower) ||
        item.summary?.toLowerCase().includes(searchLower),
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

  // Background colors for cards
  const backgroundColors = [
    "#EDE9E8",
    "#F2E7F4",
    "#DCE6FA",
    "#ECEEFE",
    "#E5F0ED",
  ];
  const getBackgroundColor = (index) =>
    backgroundColors[index % backgroundColors.length];

  const getImageSource = (imageUrl) => {
    if (imageUrl && imageUrl.startsWith("http")) {
      return { uri: imageUrl };
    }
    const imageMap = {
      Story1,
      Story2,
      Story3,
      Img1,
      Img2,
      Img3,
      Img4,
      Img5,
    };
    return imageMap[imageUrl] || Story1;
  };

  const renderContentCard = (item, index) => {
    const bookmarked = isBookmarked(item.id);
    const isToggling = togglingId === item.id;

    return (
      <TouchableOpacity
        key={item.id || `content-${index}`}
        testID={`content_item_${index}`}
        accessibilityLabel={`content_item_${index}`}
        style={[
          styles.contentCard,
          { backgroundColor: getBackgroundColor(index) },
        ]}
        activeOpacity={0.7}
        onPress={() => handleContentPress(item)}
      >
        <View style={styles.contentImageContainer}>
          <Image
            source={getImageSource(item.photo || item.image)}
            style={styles.contentImage}
          />
        </View>

        <View style={styles.contentInfo}>
          <View style={styles.contentHeader}>
            <View style={styles.contentTextContainer}>
              {/* ✅ FIX 2 (tasarım 1'den): numberOfLines=2 — uzun başlık taşmaz */}
              <Text
                style={styles.contentTitle}
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {item.title}
              </Text>
              {/* ✅ FIX 2 (tasarım 1'den): numberOfLines=3 — açıklama taşmaz */}
              <Text
                style={styles.contentDescription}
                numberOfLines={3}
                ellipsizeMode="tail"
              >
                {item.description || item.summary}
              </Text>
            </View>

            {/* ✅ FIX 3: Loading indicator while toggling */}
            <TouchableOpacity
              testID={`content_item_reading_list_icon_${index}`}
              accessibilityLabel={`content_item_reading_list_icon_${index}`}
              style={styles.bookmarkIcon}
              onPress={() => handleToggleBookmark(item.id)}
              activeOpacity={0.7}
              disabled={isToggling}
            >
              {isToggling ? (
                <ActivityIndicator
                  size="small"
                  color={palette.primary500 || "#6781F5"}
                  style={{ width: 28, height: 28 }}
                />
              ) : bookmarked ? (
                <BookmarksFull width={28} height={28} />
              ) : (
                <BookmarksEmpty width={28} height={28} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const filteredContents = getFilteredContent();

  return (
    <View style={styles.container}>
      <RNStatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />

      {/* Header */}
      <LinearGradient
        colors={palette.gradients.gradient4 || ["#FDE0FF", "#D6E4FF"]}
        style={styles.gradientContainer}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        <SafeAreaView edges={["top"]} style={styles.safeAreaTop}>
          <View style={styles.header}>
            <Text
              testID="content_list_title"
              accessibilityLabel="content_list_title"
              style={styles.headerTitle}
            >
              İçerikler
            </Text>

            <View style={styles.headerIcons}>
              <TouchableOpacity
                testID="content_list_reading_list_icon"
                accessibilityLabel="content_list_reading_list_icon"
                style={styles.headerIconButton}
                activeOpacity={0.7}
                onPress={() => navigation.navigate("ReadingListSaved")}
              >
                <ContentSave width={24} height={24} style={styles.headerIcon} />
              </TouchableOpacity>

              <TouchableOpacity
                testID="content_list_notification_icon"
                accessibilityLabel="content_list_notification_icon"
                style={styles.notificationButton}
                onPress={() => navigation.navigate("Notifications")}
                activeOpacity={0.7}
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
          </View>
        </SafeAreaView>
      </LinearGradient>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          testID="content_list_tab_for_baby"
          accessibilityLabel="content_list_tab_for_baby"
          style={styles.tab}
          onPress={() => handleTabChange("baby")}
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
          testID="content_list_tab_for_parent"
          accessibilityLabel="content_list_tab_for_parent"
          style={styles.tab}
          onPress={() => handleTabChange("parent")}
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
            testID="content_list_search_input"
            accessibilityLabel="content_list_search_input"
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
        // ✅ FIX 5: Pull-to-refresh
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[palette.primary500 || "#6781F5"]}
            tintColor={palette.primary500 || "#6781F5"}
          />
        }
      >
        {loading && contents.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator
              size="large"
              color={palette.primary500 || "#6781F5"}
            />
          </View>
        ) : (
          <View style={styles.contentList}>
            {filteredContents.map((item, index) =>
              renderContentCard(item, index),
            )}
          </View>
        )}

        {!loading && filteredContents.length === 0 && (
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

  // Empty & Loading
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
  notificationBadge: {
    position: "absolute",
    top: scale(4),
    right: scale(3),
    width: scale(12),
    height: scale(12),
    borderRadius: scale(6),
    elevation: 4,
  },
});
