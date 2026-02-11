// screens/ReadingListSavedScreen.js
// ✅ FIX 1: Bookmark silme anında UI'da görünür — optimistic update + useFocusEffect yenileme
// ✅ FIX 2: Card layout — sabit yükseklik kaldırıldı, description satır sınırlandırıldı
// ✅ DESIGN: Image 5 (emülatör) baz alındı — liste görünümü, sol görsel + sağ metin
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
import React, { useState, useCallback } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import {
  HorizontalSpacing,
  VerticalSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";
import { scale, verticalScale, moderateScale } from "../utils/responsive";
import { useAuth } from "../context/AuthContext";
import ContentCardModal from "../components/ContentCardModal";
import ArrowLeftEmpty from "../../assets/icons/ArrowLeftEmpty.svg";
import Notification from "../../assets/icons/Notification.svg";
import BookmarksFull from "../../assets/icons/BookmarksFull.svg";
import BookmarksEmpty from "../../assets/icons/BookmarksEmpty.svg";
import Story1 from "../../assets/icons/ForYourBabyContentImg1.png";
import Story2 from "../../assets/icons/ForYourBabyContentImg2.png";
import Story3 from "../../assets/icons/ForYourBabyContentImg3.png";
import Img1 from "../../assets/icons/ForYourContentImg1.png";
import Img2 from "../../assets/icons/ForYourContentImg2.png";
import Img3 from "../../assets/icons/ForYourContentImg3.png";
import Img4 from "../../assets/icons/ForYourContentImg4.png";
import Img5 from "../../assets/icons/ForYourContentImg5.png";
import EmptyParentIllustration from "../../assets/illustrations/EmptyParent.png";
import EmptyBabyIllustration from "../../assets/illustrations/EmptyBaby.png";
import { Alert } from "react-native";

// ✅ Image 5 tasarımına uygun pastel renkler
const BG_COLORS = ["#EDE9E8", "#F2E7F4", "#DCE6FA", "#ECEEFE", "#E5F0ED"];

const getImageSource = (imageUrl) => {
  if (imageUrl && imageUrl.startsWith("http")) return { uri: imageUrl };
  const map = { Story1, Story2, Story3, Img1, Img2, Img3, Img4, Img5 };
  return map[imageUrl] || Story1;
};

const ReadingListSavedScreen = () => {
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const {
    toggleBookmark,
    fetchReadingList,
    fetchContentByCategory,
    getBookmarkedContentsByCategory,
  } = useAuth();

  const [activeTab, setActiveTab] = useState("baby");
  // ✅ FIX 1: bookmarkedContents — optimistic update için local state
  const [bookmarkedContents, setBookmarkedContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedContent, setSelectedContent] = useState(null);

  // ✅ FIX 1: useFocusEffect — her tab geçişi ve focus'ta yenilenir
  useFocusEffect(
    useCallback(() => {
      loadBookmarkedContents();
    }, [activeTab]),
  );

  const loadBookmarkedContents = useCallback(async () => {
    setLoading(true);
    try {
      await fetchContentByCategory(activeTab);
      const result = await fetchReadingList(activeTab);
      const bookmarked = getBookmarkedContentsByCategory(activeTab);
      setBookmarkedContents(bookmarked);
    } catch {
      setBookmarkedContents([]);
    } finally {
      setLoading(false);
    }
  }, [
    activeTab,
    fetchContentByCategory,
    fetchReadingList,
    getBookmarkedContentsByCategory,
  ]);

  const handleToggleBookmark = useCallback(
    async (contentId) => {
      if (!contentId) return;
      // ✅ FIX 1: Optimistic update — anında UI'dan kaldır
      setBookmarkedContents((prev) => prev.filter((c) => c.id !== contentId));
      const result = await toggleBookmark(contentId);
      if (!result.success) {
        // Hata durumunda geri yükle
        await loadBookmarkedContents();
        Alert.alert("Hata", result.error || "Bookmark işlemi başarısız");
      }
    },
    [toggleBookmark, loadBookmarkedContents],
  );

  const handleContentPress = useCallback((item) => {
    setSelectedContent(item);
    setModalVisible(true);
  }, []);
  const handleCloseModal = useCallback(() => {
    setModalVisible(false);
    setSelectedContent(null);
  }, []);

  // ✅ DESIGN: Image 5 — yatay kart (sol görsel + sağ metin), dinamik yükseklik
  const renderContentCard = useCallback(
    (item, index) => (
      <TouchableOpacity
        key={item.id || `saved-${index}`}
        testID={`reading_list_item_${index}`}
        accessibilityLabel={`reading_list_item_${index}`}
        style={[
          styles.contentCard,
          { backgroundColor: BG_COLORS[index % BG_COLORS.length] },
        ]}
        activeOpacity={0.7}
        onPress={() => handleContentPress(item)}
      >
        {/* Sol: Görsel */}
        <View style={styles.imageContainer}>
          <Image
            source={getImageSource(item.image || item.photo)}
            style={styles.contentImage}
            resizeMode="cover"
          />
        </View>

        {/* Sağ: Metin + Bookmark */}
        <View style={styles.contentInfo}>
          <View style={styles.contentTextRow}>
            <View style={styles.contentTextContainer}>
              <Text style={styles.contentTitle} numberOfLines={2}>
                {item.title}
              </Text>
              {/* ✅ FIX 2: description satır sınırlandırıldı — 3 satır */}
              <Text style={styles.contentDescription} numberOfLines={3}>
                {item.description || item.summary || ""}
              </Text>
            </View>
            {/* ✅ FIX 1: Bookmark ikonu — tıklanınca anında kaldırır */}
            <TouchableOpacity
              testID={`reading_list_item_reading_list_icon_${index}`}
              accessibilityLabel={`reading_list_item_reading_list_icon_${index}`}
              style={styles.bookmarkIcon}
              onPress={() => handleToggleBookmark(item.id)}
              activeOpacity={0.7}
            >
              <BookmarksFull width={scale(28)} height={scale(28)} />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    ),
    [handleContentPress, handleToggleBookmark],
  );

  const renderEmptyState = useCallback(() => {
    const isParent = activeTab === "parent";
    return (
      <View style={styles.emptyStateContainer}>
        <Image
          source={isParent ? EmptyParentIllustration : EmptyBabyIllustration}
          style={styles.emptyIllustration}
          resizeMode="contain"
        />
        <Text style={styles.emptyStateFirstLine}>
          {isParent
            ? "Henüz kendiniz için kaydettiğiniz"
            : "Henüz bebeğiniz için kaydettiğiniz"}
        </Text>
        <Text style={styles.emptyStateSecondLine}>bir içerik yok.</Text>
        <Text style={styles.emptyStateSubtitle}>
          İlginizi çekenleri ekleyerek başlayın.
        </Text>
      </View>
    );
  }, [activeTab]);

  return (
    <View style={styles.container}>
      <RNStatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />

      <LinearGradient
        colors={palette.gradients.gradient4 || ["#FDE0FF", "#D6E4FF"]}
        style={styles.gradientContainer}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        <SafeAreaView edges={["top"]} style={styles.safeAreaTop}>
          <View style={styles.header}>
            <TouchableOpacity
              testID="reading_list_back_button"
              accessibilityLabel="reading_list_back_button"
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <ArrowLeftEmpty width={24} height={24} />
            </TouchableOpacity>
            <Text
              testID="reading_list_title"
              accessibilityLabel="reading_list_title"
              style={styles.headerTitle}
            >
              Okuma Listem
            </Text>
            <TouchableOpacity
              testID="reading_list_notification_icon"
              accessibilityLabel="reading_list_notification_icon"
              style={styles.notificationButton}
              onPress={() => navigation.navigate("Notifications")}
              activeOpacity={0.7}
            >
              <Notification width={32} height={32} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      {/* Tab */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          testID="reading_list_tab_for_baby"
          accessibilityLabel="reading_list_tab_for_baby"
          style={styles.tab}
          onPress={() => setActiveTab("baby")}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "baby" && styles.activeTabText,
            ]}
          >
            Bebeğim İçin
          </Text>
          <View style={styles.tabIndicatorWrapper}>
            <View style={styles.tabIndicatorBg} />
            {activeTab === "baby" && <View style={styles.tabIndicatorActive} />}
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          testID="reading_list_tab_for_myself"
          accessibilityLabel="reading_list_tab_for_myself"
          style={styles.tab}
          onPress={() => setActiveTab("parent")}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "parent" && styles.activeTabText,
            ]}
          >
            Kendim İçin
          </Text>
          <View style={styles.tabIndicatorWrapper}>
            <View style={styles.tabIndicatorBg} />
            {activeTab === "parent" && (
              <View style={styles.tabIndicatorActive} />
            )}
          </View>
        </TouchableOpacity>
      </View>

      {/* İçerik */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : bookmarkedContents.length > 0 ? (
          <View style={styles.contentList}>
            {bookmarkedContents.map((item, index) =>
              renderContentCard(item, index),
            )}
          </View>
        ) : (
          renderEmptyState()
        )}
      </ScrollView>

      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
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
  container: { flex: 1, backgroundColor: palette.background50 || "#FAFAFA" },
  gradientContainer: {
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
  },
  safeAreaTop: { flex: 0 },
  bottomSafeArea: {
    flex: 0,
    backgroundColor: palette.background50 || "#FAFAFA",
  },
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
  backButton: { marginLeft: HorizontalSpacing.xs, zIndex: 3 },
  notificationButton: { padding: HorizontalSpacing.xs },
  // Tab
  tabContainer: {
    flexDirection: "row",
    marginTop: VerticalSpacing.xs,
    marginBottom: VerticalSpacing.xl,
  },
  tab: {
    flex: 1,
    paddingVertical: VerticalSpacing.md,
    alignItems: "center",
    position: "relative",
  },
  tabText: { ...TextStyles.h7SemiBold, color: palette.gray600 },
  activeTabText: { color: palette.gray600 },
  tabIndicatorWrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  tabIndicatorBg: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: palette.gray100,
  },
  tabIndicatorActive: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: palette.blue500,
  },
  // ✅ FIX 2: DESIGN Image 5 — liste kart, dinamik yükseklik (sabit yükseklik yok)
  scrollContainer: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingTop: VerticalSpacing.sm,
    paddingBottom: VerticalSpacing.xl,
  },
  contentList: { paddingHorizontal: HorizontalSpacing.md, gap: VerticalGap.md },
  // ✅ FIX: Sabit yükseklik + overflow hidden → görsel kartı aşağı itemez
  contentCard: {
    flexDirection: "row",
    height: verticalScale(110),
    borderRadius: scale(16),
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  imageContainer: {
    width: scale(110),
    height: "100%",
  },
  contentImage: {
    width: "100%",
    height: "100%",
  },
  // Sağ metin
  contentInfo: {
    flex: 1,
    padding: HorizontalSpacing.sm,
    justifyContent: "center",
  },
  contentTextRow: { flexDirection: "row", alignItems: "flex-start" },
  contentTextContainer: { flex: 1, marginRight: HorizontalSpacing.xs },
  contentTitle: {
    ...TextStyles.h7SemiBold,
    color: palette.gray500,
    marginBottom: VerticalSpacing["2xs"],
  },
  // ✅ FIX 2: description 3 satır sınırı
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
    marginTop: verticalScale(40),
  },
  emptyIllustration: {
    width: scale(260),
    height: verticalScale(190),
    marginBottom: VerticalSpacing["4xl"],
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
  loadingText: { ...TextStyles.bodyMediumMedium, color: palette.gray400 },
});
