import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  StatusBar as RNStatusBar,
} from "react-native";
import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { Typography } from "../constants/Typography";
import { Colors } from "../constants/Colors";
import { useAuth } from "../context/AuthContext";

// SVG Icons - Mevcut icon'larınızı kullanın
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import BookmarksFull from "../../assets/icons/BookmarksFull.svg";

// Resimler - Tüm resimler import edildi
import Story1 from "../../assets/icons/ForYourBabyContentImg1.png";
import Story2 from "../../assets/icons/ForYourBabyContentImg2.png";
import Story3 from "../../assets/icons/ForYourBabyContentImg3.png";
import Img1 from "../../assets/icons/ForYourContentImg1.png";
import Img2 from "../../assets/icons/ForYourContentImg2.png";
import Img3 from "../../assets/icons/ForYourContentImg3.png";
import Img4 from "../../assets/icons/ForYourContentImg4.png";
import Img5 from "../../assets/icons/ForYourContentImg5.png";

// Empty State illüstrasyonları
import EmptyParentIllustration from "../../assets/illustrations/EmptyParent.png";
import EmptyBabyIllustration from "../../assets/illustrations/EmptyBaby.png";

// Responsive helpers
const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const ReadingListSavedScreen = () => {
  const navigation = useNavigation();
  const { toggleBookmark, getBookmarkedContentsByCategory } = useAuth();
  const [activeTab, setActiveTab] = useState("parent");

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

  // Resim import'larını dinamik kullanım için tanımla
  const getImageSource = (imageName) => {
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
    return imageMap[imageName];
  };

  const handleToggleBookmark = async (itemId) => {
    const result = await toggleBookmark(itemId);
    if (result.success) {
      console.log(`Bookmark ${result.bookmarked ? "eklendi" : "kaldırıldı"}`);
    } else {
      console.error("Bookmark error:", result.error);
    }
  };

  const getFilteredItems = () => {
    // AuthContext'ten bookmark'lanmış içerikleri category'ye göre al
    return getBookmarkedContentsByCategory(activeTab);
  };

  const renderContentCard = (item, index) => (
    <TouchableOpacity
      key={item.id}
      style={[
        styles.contentCard,
        { backgroundColor: getBackgroundColor(index) }, // Dinamik renk eklendi
      ]}
      activeOpacity={0.7}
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
            <Text style={styles.contentDescription} numberOfLines={2}>
              {item.description}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.bookmarkIcon}
            onPress={() => handleToggleBookmark(item.id)}
            activeOpacity={0.7}
          >
            <BookmarksFull width={24} height={24} />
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

          {/* İlk satır sola yaslı */}
          <Text style={styles.emptyStateFirstLine}>
            {isParentTab
              ? "Henüz kendiniz için kaydettiğiniz"
              : "Henüz bebeğiniz için kaydettiğiniz"}
          </Text>

          {/* İkinci satır ortalanmış */}
          <Text style={styles.emptyStateSecondLine}>bir içerik yok.</Text>

          {/* Alt yazı ortalanmış */}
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
        colors={["#FDE0FF", "#D6E4FF"]}
        style={styles.gradientContainer}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        {/* Header */}
        <SafeAreaView edges={["top"]} style={styles.safeAreaTop}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => {
                navigation.goBack();
              }}
              activeOpacity={0.7}
            >
              <ArrowLeft width={24} height={24} style={styles.backIcon} />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>Okuma Listem</Text>

            <TouchableOpacity
              style={styles.notificationButton}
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
          {/* Her zaman gri çizgi göster, aktif ise mavi */}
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
          {/* Her zaman gri çizgi göster, aktif ise mavi */}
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
        {getFilteredItems().length > 0 ? (
          <View style={styles.contentList}>
            {getFilteredItems().map(
              (item, index) => renderContentCard(item, index) // index parametresi eklendi
            )}
          </View>
        ) : (
          renderEmptyState()
        )}
      </ScrollView>

      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
    </View>
  );
};

export default ReadingListSavedScreen;

const styles = StyleSheet.create({
  // LinearGradient Container
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  gradientContainer: {
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  // SafeArea Styles
  safeAreaTop: {
    flex: 0,
  },

  bottomSafeArea: {
    flex: 0,
    backgroundColor: "#FAFAFA",
  },

  // Header Styles
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  headerTitle: {
    ...Typography.styles.h5Semibold,
    color: "#363F48",
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    zIndex: 1,
    pointerEvents: "none",
  },

  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: "auto",
    zIndex: 2,
  },
  headerIconButton: {
    padding: 8,
    marginRight: -8,
  },

  notificationButton: {
    padding: 8,
    marginRight: 0,
  },

  headerIcon: {
    tintColor: "#363F48",
  },
  backButton: {
    marginLeft: 8,
    zIndex: 3,
    backgroundColor: "transparent",
  },
  backIcon: {
    tintColor: "#363F48",
  },
  // Tab Navigation Styles
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: 0,
    marginTop: 10,
    marginBottom: 24,
  },

  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
    position: "relative",
  },

  tabText: {
    ...Typography.styles.h7SemiBold,
    color: "#2B323A",
    textDecorationLine: "none",
  },

  // Tab indicator container to hold both gray and blue lines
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
    backgroundColor: "#6781F5",
  },

  inactiveTabIndicator: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: "#D7D9DA",
  },

  // Content Styles
  scrollContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingTop: 16,
  },

  contentList: {
    paddingHorizontal: 16,
    gap: 16,
  },

  contentCard: {
    flexDirection: "row",
    backgroundColor: "transparent", // Sabit #FFFFFF yerine transparent
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },

  contentImageContainer: {
    position: "relative",
    width: 139,
    height: 110,
    backgroundColor: "transparent", // Şeffaf
  },

  contentInfo: {
    flex: 1,
    padding: 16,
    paddingLeft: 8,
    backgroundColor: "transparent", // Şeffaf
  },
  contentImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
    backgroundColor: "transparent",
  },

  contentHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },

  contentTextContainer: {
    flex: 1,
    marginRight: 12,
  },

  contentTitle: {
    ...Typography.styles.h7SemiBold,
    color: "#333333",
    marginBottom: 8,
  },

  contentDescription: {
    ...Typography.styles.bodySmallRegular,
    color: "#6B7280",
    lineHeight: 20,
  },

  bookmarkIcon: {
    padding: 4,
    marginTop: -4,
  },

  // Empty State Styles
  emptyStateContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    paddingVertical: 20,
    marginTop: -160,
  },

  emptyStateContent: {
    width: "100%",
    alignItems: "center",
  },

  emptyIllustration: {
    width: 280,
    height: 200,
    marginBottom: 62,
    resizeMode: "contain",
  },

  emptyStateFirstLine: {
    ...Typography.styles.h6SemiBold,
    color: "#333333",
    textAlign: "left", // sola yaslı
    alignSelf: "flex-start",
    paddingLeft: 28, // soldan boşluk
  },

  emptyStateSecondLine: {
    ...Typography.styles.h6SemiBold,
    color: "#363F48",
    textAlign: "center", // ortalanmış
    width: "100%",
    marginBottom: 6,
  },

  emptyStateSubtitle: {
    ...Typography.styles.bodyMediumRegular,
    color: "#363F48",
    textAlign: "center", // ortalanmış
  },
});
