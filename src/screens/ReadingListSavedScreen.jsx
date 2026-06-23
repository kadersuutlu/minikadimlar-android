// screens/ReadingListSavedScreen.js
//
// ✅ FIX-1: Silme anında UI'da görünür
// ✅ FIX-2: Card bozulması düzeltildi
// ✅ FIX-3: Dynamic bookmark testIDs and empty state testIDs added
// ✅ FIX-4: Empty state PNG yerine SVG illustration kullanıldı
// ✅ FIX-5: Loading ekranının sürekli gidip gelmesi düzeltildi
// ✅ FIX-6: Tab bar selected/checked accessibilityState eklendi

import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar as RNStatusBar,
} from "react-native";
import React, { useState, useCallback, useRef } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, useFocusEffect } from "@react-navigation/native";

import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import {
  HorizontalSpacing,
  VerticalSpacing,
  VerticalGap,
} from "../constants/Spacing";
import { scale, verticalScale, moderateScale } from "../utils/responsive";
import { useAuth } from "../context/AuthContext";

import ContentCardModal from "../components/ContentCardModal";

import ArrowLeftEmpty from "../../assets/icons/ArrowLeftEmpty.svg";
import Notification from "../../assets/icons/Notification.svg";
import BookmarksFull from "../../assets/icons/BookmarksFull.svg";

import Story1 from "../../assets/icons/ForYourBabyContentImg1.png";
import Story2 from "../../assets/icons/ForYourBabyContentImg2.png";
import Story3 from "../../assets/icons/ForYourBabyContentImg3.png";
import Img1 from "../../assets/icons/ForYourContentImg1.png";
import Img2 from "../../assets/icons/ForYourContentImg2.png";
import Img3 from "../../assets/icons/ForYourContentImg3.png";
import Img4 from "../../assets/icons/ForYourContentImg4.png";
import Img5 from "../../assets/icons/ForYourContentImg5.png";

import EmptyParentIllustration from "../../assets/illustrations/EmptyParent.svg";
import EmptyBabyIllustration from "../../assets/illustrations/EmptyBaby.svg";

const BG_COLORS = ["#EDE9E8", "#F2E7F4", "#DCE6FA", "#ECEEFE", "#E5F0ED"];

const CARD_HEIGHT = verticalScale(110);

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

const ReadingListSavedScreen = () => {
  const navigation = useNavigation();

  const {
    toggleBookmark,
    fetchReadingList,
    fetchContentByCategory,
    getBookmarkedContentsByCategory,
    getUnreadNotificationCount,
  } = useAuth();

  const [activeTab, setActiveTab] = useState("baby");
  const [bookmarkedContents, setBookmarkedContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedContent, setSelectedContent] = useState(null);

  const deletingIds = useRef(new Set());
  const requestIdRef = useRef(0);
  const loadedTabsRef = useRef({
    baby: false,
    parent: false,
  });

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;

      const loadBookmarkedContents = async () => {
        const isFirstLoadForTab = !loadedTabsRef.current[activeTab];

        if (isFirstLoadForTab) {
          setLoading(true);
        }

        try {
          await fetchContentByCategory(activeTab);
          await fetchReadingList(activeTab);

          if (!isActive || requestId !== requestIdRef.current) {
            return;
          }

          const bookmarked = getBookmarkedContentsByCategory(activeTab);
          setBookmarkedContents(bookmarked ?? []);
          loadedTabsRef.current[activeTab] = true;
        } catch {
          if (!isActive || requestId !== requestIdRef.current) {
            return;
          }

          setBookmarkedContents([]);
          loadedTabsRef.current[activeTab] = true;
        } finally {
          if (isActive && requestId === requestIdRef.current) {
            setLoading(false);
          }
        }
      };

      loadBookmarkedContents();

      return () => {
        isActive = false;
      };
    }, [activeTab]),
  );

  const reloadCurrentTab = useCallback(async () => {
    try {
      await fetchContentByCategory(activeTab);
      await fetchReadingList(activeTab);

      const bookmarked = getBookmarkedContentsByCategory(activeTab);
      setBookmarkedContents(bookmarked ?? []);
      loadedTabsRef.current[activeTab] = true;
    } catch {
      setBookmarkedContents([]);
      loadedTabsRef.current[activeTab] = true;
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
      if (deletingIds.current.has(contentId)) return;

      deletingIds.current.add(contentId);

      setBookmarkedContents((prev) =>
        prev.filter((content) => content.id !== contentId),
      );

      try {
        const result = await toggleBookmark(contentId);

        if (!result?.success) {
          await reloadCurrentTab();
        }
      } catch {
        await reloadCurrentTab();
      } finally {
        deletingIds.current.delete(contentId);
      }
    },
    [toggleBookmark, reloadCurrentTab],
  );

  const handleContentPress = useCallback((item) => {
    setSelectedContent(item);
    setModalVisible(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalVisible(false);
    setSelectedContent(null);
  }, []);

  const handleChangeTab = useCallback((tab) => {
    setActiveTab(tab);
  }, []);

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
        <Image
          source={getImageSource(item.image || item.photo)}
          style={styles.contentImage}
          resizeMode="cover"
        />

        <View style={styles.contentInfo}>
          <View style={styles.contentTextRow}>
            <View style={styles.contentTextContainer}>
              <Text style={styles.contentTitle} numberOfLines={2}>
                {item.title}
              </Text>

              <Text style={styles.contentDescription} numberOfLines={2}>
                {item.description || item.summary || ""}
              </Text>
            </View>

            <TouchableOpacity
              testID={`reading_list_item_reading_list_icon_${index}_filled`}
              accessibilityLabel={`reading_list_item_reading_list_icon_${index}_filled`}
              style={styles.bookmarkButton}
              onPress={() => handleToggleBookmark(item.id)}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <BookmarksFull width={scale(22)} height={scale(22)} />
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
        <View style={styles.emptyIllustrationWrapper}>
          {isParent ? (
            <EmptyParentIllustration
              width={scale(170)}
              height={verticalScale(150)}
            />
          ) : (
            <EmptyBabyIllustration
              width={scale(170)}
              height={verticalScale(150)}
            />
          )}
        </View>

        <Text
          testID={
            isParent
              ? "reading_list_empty_text_parent"
              : "reading_list_empty_text_baby"
          }
          accessibilityLabel={
            isParent
              ? "reading_list_empty_text_parent"
              : "reading_list_empty_text_baby"
          }
          style={styles.emptyStateFirstLine}
        >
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
        colors={palette.gradients?.gradient4 || ["#FDE0FF", "#D6E4FF"]}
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
              accessibilityRole="button"
              style={styles.notificationButton}
              onPress={() => navigation.navigate("Notifications")}
              activeOpacity={0.7}
              hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
            >
              <View style={styles.notificationIconWrapper}>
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
        </SafeAreaView>
      </LinearGradient>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          testID="reading_list_tab_for_baby"
          accessibilityLabel="reading_list_tab_for_baby"
          accessibilityRole="tab"
          accessibilityState={{
            selected: activeTab === "baby",
            checked: activeTab === "baby",
          }}
          style={styles.tab}
          onPress={() => handleChangeTab("baby")}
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
          accessibilityRole="tab"
          accessibilityState={{
            selected: activeTab === "parent",
            checked: activeTab === "parent",
          }}
          style={styles.tab}
          onPress={() => handleChangeTab("parent")}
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
  },

  notificationButton: {
    padding: HorizontalSpacing.xs,
    zIndex: 3,
  },

  notificationIconWrapper: {
    position: "relative",
  },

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

  tabText: {
    ...TextStyles.h7SemiBold,
    color: palette.gray600,
  },

  activeTabText: {
    color: palette.gray600,
  },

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

  scrollContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingTop: VerticalSpacing.sm,
    paddingBottom: VerticalSpacing.xl,
  },

  contentList: {
    paddingHorizontal: HorizontalSpacing.md,
    gap: VerticalGap.md,
  },

  contentCard: {
    flexDirection: "row",
    height: CARD_HEIGHT,
    borderRadius: scale(16),
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },

  contentImage: {
    width: CARD_HEIGHT,
    height: CARD_HEIGHT,
  },

  contentInfo: {
    flex: 1,
    paddingHorizontal: HorizontalSpacing.sm,
    paddingVertical: VerticalSpacing.sm,
    justifyContent: "center",
  },

  contentTextRow: {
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
    lineHeight: moderateScale(18),
  },

  contentDescription: {
    fontSize: moderateScale(12),
    color: palette.gray400,
    lineHeight: moderateScale(16),
  },

  bookmarkButton: {
    paddingLeft: HorizontalSpacing.xs,
    paddingTop: 2,
  },

  loadingContainer: {
    paddingVertical: VerticalSpacing["3xl"],
    alignItems: "center",
  },

  loadingText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray400,
  },

  emptyStateContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.lg,
    marginTop: verticalScale(40),
  },

  emptyIllustrationWrapper: {
    marginBottom: VerticalSpacing["4xl"],
    alignItems: "center",
    justifyContent: "center",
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