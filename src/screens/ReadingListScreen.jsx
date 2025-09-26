import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Dimensions,
  Platform,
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
import Notification from "../../assets/icons/Notification.svg";
import ContentSave from "../../assets/icons/ContentSave.svg";
import SearchIcon from "../../assets/icons/ContentSearch.svg";
import BookmarksFull from "../../assets/icons/BookmarksFull.svg";
import BookmarksEmpty from "../../assets/icons/BookmarksEmpty.svg";

// Resimler - Mevcut resimlerinizi kullanın
import Story1 from "../../assets/icons/ForYourBabyContentImg1.png";
import Story2 from "../../assets/icons/ForYourBabyContentImg2.png";
import Story3 from "../../assets/icons/ForYourBabyContentImg3.png";
import Img1 from "../../assets/icons/ForYourContentImg1.png";
import Img2 from "../../assets/icons/ForYourContentImg2.png";
import Img3 from "../../assets/icons/ForYourContentImg3.png";
import Img4 from "../../assets/icons/ForYourContentImg4.png";
import Img5 from "../../assets/icons/ForYourContentImg5.png";

// Responsive helpers
const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const scale = (size) => (screenWidth / 375) * size;
const verticalScale = (size) => (screenHeight / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const ReadingListScreen = () => {
  const navigation = useNavigation();
  const { toggleBookmark, isBookmarked, getContentsByCategory } = useAuth();
  const [activeTab, setActiveTab] = useState("baby");
  const [searchText, setSearchText] = useState("");

  // YÖNTEM 1: Sabit Renk Paleti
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

  const getFilteredContent = () => {
    // AuthContext'ten category bazlı içerikleri al
    const content = getContentsByCategory(activeTab);
    if (!searchText) return content;

    return content.filter(
      (item) =>
        item.title.toLowerCase().includes(searchText.toLowerCase()) ||
        item.description.toLowerCase().includes(searchText.toLowerCase())
    );
  };

  // GÜNCELLENMIŞ renderContentCard - index parametresi eklendi
  const renderContentCard = (item, index) => (
    <TouchableOpacity
      key={item.id}
      style={[
        styles.contentCard,
        { backgroundColor: getBackgroundColor(index) }, // Tüm karta arka plan rengi
      ]}
      activeOpacity={0.7}
    >
      <View style={styles.contentImageContainer}>
        <Image
          source={getImageSource(item.image)}
          style={styles.contentImage}
        />
      </View>

      <View style={[styles.contentInfo]}>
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
            {isBookmarked(item.id) ? (
              <BookmarksFull width={24} height={24} />
            ) : (
              <BookmarksEmpty width={24} height={24} />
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
        colors={["#FDE0FF", "#D6E4FF"]}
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
          style={[styles.tab]}
          onPress={() => setActiveTab("baby")}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabText]}>Bebeğiniz İçin</Text>
          {/* Geliştirme modunda göster */}
          {/* {__DEV__ && (
            <TouchableOpacity
              style={{ padding: 15, backgroundColor: "#ff6b6b", margin: 10 }}
              onPress={() => navigation.navigate("Restore")}
            >
              <Text style={{ color: "white", textAlign: "center" }}>
                🔧 Veri Yönetimi (DEV)
              </Text>
            </TouchableOpacity>
          )} */}

          <View
            style={
              activeTab === "baby"
                ? styles.activeTabIndicator
                : styles.inactiveTabIndicator
            }
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab]}
          onPress={() => setActiveTab("parent")}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabText]}>Sizin İçin</Text>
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
          <View style={[styles.searchIcon, { tintColor: "#868C91" }]}>
            <SearchIcon width={24} height={24} />
          </View>
          <TextInput
            style={styles.searchInput}
            placeholder="Hangi Konu Hakkında Okumak İstersiniz?"
            placeholderTextColor="#9CA3AF"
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
        <View style={styles.contentList}>
          {/* GÜNCELLENMIŞ map fonksiyonu - index parametresi eklendi */}
          {getFilteredContent().map((item, index) =>
            renderContentCard(item, index)
          )}
        </View>

        {getFilteredContent().length === 0 && (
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
    </View>
  );
};

export default ReadingListScreen;

// Styles aynı kalıyor, sadece contentInfo'dan backgroundColor'u kaldır
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },

  // LinearGradient Container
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    position: "relative",
  },

  headerTitle: {
    ...Typography.styles.h5Semibold,
    color: "#363F48",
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
    padding: 8,
    marginRight: -8,
  },

  notificationButton: {
    padding: 8,
    marginRight: -8,
  },

  headerIcon: {
    tintColor: "#363F48",
  },

  // Tab Navigation Styles
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: 0,
    marginTop: 20,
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

  // Search Styles
  searchContainer: {
    paddingHorizontal: 16,
  },

  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0F0F0",
    borderWidth: 0.5,
    borderColor: "#D7D9DA",
    height: 40,
    borderRadius: 100,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },

  searchIcon: {
    marginRight: 8,
  },

  searchInput: {
    flex: 1,
    ...Typography.styles.bodyMediumRegular,
    height: "100%",
    fontSize: 14, // Font size eklendi
    color: "#333", // Text rengi eklendi
    textAlignVertical: "center", // Android için
    includeFontPadding: false, // Android için
    lineHeight: Platform.OS === "ios" ? 18 : undefined, // iOS için
    paddingTop: 0, // Ekstra padding'i kaldır
    paddingBottom: 0,
  },

  // Content Styles
  scrollContainer: {
    flex: 1,
  },

  scrollContent: {
    paddingTop: 16,
  },

  contentList: {
    paddingHorizontal: 16,
    gap: 16,
  },

  contentCard: {
    flexDirection: "row",
    backgroundColor: "transparent",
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
    padding: 16,
    paddingLeft: 8,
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
    color: "#363F48",
    marginBottom: 8,
  },

  contentDescription: {
    ...Typography.styles.labelXSmallMedium,
    color: "#5E656D",
    textAlign: "left",
  },

  bookmarkIcon: {
    padding: 4,
    marginTop: -4,
  },

  // Empty State
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },

  emptyStateText: {
    ...Typography.styles.bodyMedium,
    color: "#6B7280",
    textAlign: "center",
  },
});
