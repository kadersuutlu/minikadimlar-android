// components/ContentCardModal.js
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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSafeAreaInsets } from "react-native-safe-area-context";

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
import Story1 from "../../assets/icons/ForYourBabyContentImg1.png";
import Story2 from "../../assets/icons/ForYourBabyContentImg2.png";
import Story3 from "../../assets/icons/ForYourBabyContentImg3.png";
import Img1 from "../../assets/icons/ForYourContentImg1.png";
import Img2 from "../../assets/icons/ForYourContentImg2.png";
import Img3 from "../../assets/icons/ForYourContentImg3.png";
import Img4 from "../../assets/icons/ForYourContentImg4.png";
import Img5 from "../../assets/icons/ForYourContentImg5.png";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const IMAGE_HEIGHT = verticalScale(215);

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

  // Image mapping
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

  useEffect(() => {
    if (visible) {
      // Fade in animation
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
      // Reset animations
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

  const handleToggleBookmark = async () => {
    if (content?.id) {
      const result = await toggleBookmark(content.id);
      if (result.success) {
        console.log(`Bookmark ${result.bookmarked ? "eklendi" : "kaldırıldı"}`);
      } else {
        console.error("Bookmark error:", result.error);
      }
    }
  };

  if (!content) return null;

  // Determine initial bookmark state based on source screen
  const showBookmarkFilled = isFromSavedScreen
    ? true
    : isBookmarked(content.id);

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
        barStyle="dark-content"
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
          {/* Header Image Section */}
          <View style={styles.imageContainer}>
            <Image
              source={getImageSource(content.image)}
              style={styles.headerImage}
              resizeMode="cover"
            />

            {/* Back Button */}
            <TouchableOpacity
              style={[
                styles.backButton,
                { top: insets.top + verticalScale(8) },
              ]}
              onPress={handleClose}
              activeOpacity={0.7}
            >
              <View style={styles.iconCircle}>
                <ArrowLeftFill width={24} height={24} />
              </View>
            </TouchableOpacity>

            {/* Bookmark Button */}
            <TouchableOpacity
              style={[
                styles.bookmarkButton,
                { top: insets.top + verticalScale(8) },
              ]}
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
              {/* Main Title - h5SemiBold */}
              <Text style={styles.mainTitle}>{content.title}</Text>

              {/* Subtitle - h7Medium */}
              <Text style={styles.subtitle}>
                {content.subtitle || content.description}
              </Text>

              {/* Full Content - bodyMediumRegular */}
              <Text style={styles.bodyText}>{content.fullContent}</Text>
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

  // Image Section
  imageContainer: {
    width: "100%",
    height: IMAGE_HEIGHT,
    position: "relative",
  },
  headerImage: {
    width: "100%",
    height: "100%",
  },

  // Navigation Buttons
  backButton: {
    position: "absolute",
    left: HorizontalSpacing.md,
    zIndex: 10,
  },
  bookmarkButton: {
    position: "absolute",
    right: HorizontalSpacing.md,
    zIndex: 10,
  },
  iconCircle: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: "#ffff",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
