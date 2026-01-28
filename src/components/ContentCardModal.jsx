// components/ContentCardModal.js - DÜZELTİLMİŞ - TAM KOD
import React, { useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  Animated,
  StatusBar as RNStatusBar,
  Dimensions,
  Platform,
  Alert,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing } from "../constants/Spacing";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Context
import { useAuth } from "../context/AuthContext";

// SVG Icons
import ArrowLeftFill from "../../assets/icons/ArrowLeftFill.svg";
import BookmarksFull from "../../assets/icons/BookmarksFull.svg";
import BookmarksEmpty from "../../assets/icons/BookmarksEmpty.svg";

// Images
import Story1 from "../../assets/icons/Story1.png";
import Story2 from "../../assets/icons/Story2.png";
import Story3 from "../../assets/icons/Story3.png";
import Img1 from "../../assets/icons/Img1.png";
import Img2 from "../../assets/icons/Img2.png";
import Img3 from "../../assets/icons/Img3.png";
import Img4 from "../../assets/icons/Img4.png";
import Img5 from "../../assets/icons/Img5.png";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const IMAGE_HEIGHT = verticalScale(280);

const ContentCardModal = ({
  visible,
  onClose,
  content,
  isFromSavedScreen = false,
}) => {
  const { toggleBookmark, isBookmarked } = useAuth();
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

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

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      fadeAnim.setValue(0);
      slideAnim.setValue(50);
    }
  }, [visible]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 50,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  // ============================================
  // ✅ DÜZELTİLDİ: Bookmark toggle
  // ============================================
  const handleToggleBookmark = async () => {
    if (!content?.id) {
      console.error("❌ ContentCardModal: content.id yok!", content);
      Alert.alert("Hata", "İçerik bilgisi eksik");
      return;
    }

    console.log("📌 Modal bookmark toggle, contentId:", content.id);

    const result = await toggleBookmark(content.id);

    if (!result.success) {
      console.error("❌ Bookmark hatası:", result.error);
      Alert.alert("Hata", result.error || "Bookmark işlemi başarısız");
    }
  };

  if (!content) return null;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      statusBarTranslucent={true}
      onRequestClose={handleClose}
    >
      <RNStatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <Animated.View
        style={[
          styles.modalContainer,
          {
            opacity: fadeAnim,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.modalContent,
            {
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Linear Gradient Header */}
          <LinearGradient
            colors={["#FDE0FF", "#D6E4FF"]}
            start={{ x: 0.84, y: 0 }}
            end={{ x: 0.61, y: 1 }}
            style={[styles.statusBarGradient, { paddingTop: insets.top }]}
          >
            {/* Back Button */}
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleClose}
              activeOpacity={0.7}
            >
              <View style={styles.iconCircle}>
                <ArrowLeftFill width={24} height={24} />
              </View>
            </TouchableOpacity>

            {/* Bookmark Button */}
            <TouchableOpacity
              style={styles.bookmarkButton}
              onPress={handleToggleBookmark}
              activeOpacity={0.7}
            >
              <View style={styles.iconCircle}>
                {isBookmarked(content.id) ? (
                  <BookmarksFull width={24} height={24} />
                ) : (
                  <BookmarksEmpty width={24} height={24} />
                )}
              </View>
            </TouchableOpacity>
          </LinearGradient>

          {/* Header Image Section */}
          <View style={styles.imageContainer}>
            <Image
              source={getImageSource(content.image || content.photo)}
              style={styles.headerImage}
              resizeMode="cover"
            />
          </View>

          {/* Content Section */}
          <View style={styles.contentContainer}>
            {/* Reading Time Badge */}
            <View style={styles.readingTimeBadgeContainer}>
              <View style={styles.readingTimeBadge}>
                <Text style={styles.readingTimeText}>
                  {content.readingTime || 2} dk okuma
                </Text>
              </View>
            </View>

            {/* Scrollable Content */}
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Main Title */}
              <Text style={styles.mainTitle}>{content.title}</Text>

              {/* Subtitle */}
              {(content.subtitle || content.description) && (
                <Text style={styles.subtitle}>
                  {content.subtitle || content.description}
                </Text>
              )}

              {/* Full Content */}
              {content.fullContent && (
                <Text style={styles.bodyText}>{content.fullContent}</Text>
              )}
            </ScrollView>
          </View>

          {/* Bottom Safe Area */}
          <SafeAreaView edges={["bottom"]} style={styles.bottomSafeArea} />
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

export default ContentCardModal;

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  modalContent: {
    flex: 1,
    backgroundColor: palette.background50 || "#FAFAFA",
  },

  // Status Bar Gradient Header
  statusBarGradient: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: HorizontalSpacing.md,
    paddingBottom: verticalScale(12),
  },

  // Navigation Buttons
  backButton: {
    zIndex: 10,
  },
  bookmarkButton: {
    zIndex: 10,
  },
  iconCircle: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  // Image Section
  imageContainer: {
    width: "100%",
    height: IMAGE_HEIGHT,
    backgroundColor: "#E8D5ED",
  },
  headerImage: {
    width: "100%",
    height: "100%",
  },

  // Content Section
  contentContainer: {
    flex: 1,
    backgroundColor: palette.white || "#FFFFFF",
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    marginTop: -scale(24),
    paddingHorizontal: HorizontalSpacing.md,
  },

  // Reading Time Badge
  readingTimeBadgeContainer: {
    alignItems: "flex-end",
    marginTop: verticalScale(16),
    marginBottom: VerticalSpacing.sm,
  },
  readingTimeBadge: {
    backgroundColor: palette.blue50 || "#E8F4FD",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(2),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: palette.gray100 || "#EDEDED",
  },
  readingTimeText: {
    ...TextStyles.labelXSmallMedium,
    color: palette.blue500 || "#3B82F6",
  },

  // Scroll Content
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: VerticalSpacing["2xl"],
  },

  // Typography
  mainTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    marginBottom: verticalScale(4),
  },
  subtitle: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    marginBottom: VerticalSpacing.sm,
  },
  bodyText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray500,
    lineHeight: moderateScale(22),
  },

  // Bottom Safe Area
  bottomSafeArea: {
    backgroundColor: palette.white || "#FFFFFF",
  },
});
