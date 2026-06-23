// screens/MyBabyFirstMomentDetailScreen.js
import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles, FontFamily } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing } from "../constants/Spacing";

// Utils
import { scale, verticalScale, fontScale } from "../utils/responsive";

// Context
import { useAuth } from "../context/AuthContext";
import { tokenManager } from "../services/api";

// Icons
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import EditIcon from "../../assets/icons/Edit.svg";

const MyBabyFirstMomentDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { record, babyId } = route.params;

  const { updateFirstMoment, deleteFirstMoment, getUnreadNotificationCount } =
    useAuth();
  const [photoAccessToken, setPhotoAccessToken] = useState(null);

  useEffect(() => {
    tokenManager.getAccessToken().then(setPhotoAccessToken);
  }, []);

  const handleBackPress = () => navigation.goBack();

  const handleNotificationPress = () => {
    navigation.navigate("Notifications");
  };

  // ✅ FIX: Alert kaldırıldı, direkt düzenleme ekranına yönlendir
  const handleEditPress = () => {
    navigation.navigate("FirstsTracking", {
      babyId: babyId,
      editingMoment: record,
    });
  };

  const months = [
    "Ocak",
    "Şubat",
    "Mart",
    "Nisan",
    "Mayıs",
    "Haziran",
    "Temmuz",
    "Ağustos",
    "Eylül",
    "Ekim",
    "Kasım",
    "Aralık",
  ];

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={palette.gradients.gradient4 || ["#FDE0FF", "#D6E4FF"]}
        style={styles.gradientContainer}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        <SafeAreaView edges={["top"]}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={handleBackPress}
              style={styles.backButton}
            >
              <ArrowLeft width={scale(24)} height={scale(24)} />
            </TouchableOpacity>
            <Text
              testID="firsts_detail_title"
              accessibilityLabel="firsts_detail_title"
              style={styles.title}
            >
              İlklerin Takibi
            </Text>
            <TouchableOpacity
              style={styles.notificationButton}
              onPress={handleNotificationPress}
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
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.whiteContainer}>
            {(record.photo || record.photoUrl || record.photo_url) &&
              photoAccessToken && (
              <Image
                testID="firsts_detail_photo"
                accessibilityLabel="firsts_detail_photo"
                source={{
                  uri: record.photo || record.photoUrl || record.photo_url,
                  headers: {
                    Authorization: `Bearer ${photoAccessToken}`,
                  },
                }}
                style={styles.mainImage}
                onError={(e) => {
                  console.warn(
                    "❌ Fotoğraf yüklenemedi:",
                    record.photo,
                    e.nativeEvent?.error,
                  );
                }}
              />
            )}

            <Text
              testID="firsts_detail_moment_title"
              accessibilityLabel="firsts_detail_moment_title"
              style={styles.momentTitle}
            >
              {record.title}
            </Text>
            <Text
              testID="firsts_detail_moment_date"
              accessibilityLabel="firsts_detail_moment_date"
              style={styles.momentDate}
            >
              {formatDate(record.date)}
            </Text>
            {record.notes ? (
              <Text
                testID="firsts_detail_moment_notes"
                accessibilityLabel="firsts_detail_moment_notes"
                style={styles.momentNotes}
              >
                {record.notes}
              </Text>
            ) : null}

            <TouchableOpacity
              testID="firsts_detail_edit_button"
              accessibilityLabel="firsts_detail_edit_button"
              style={styles.editButton}
              onPress={handleEditPress}
              activeOpacity={0.7}
            >
              <EditIcon width={scale(48)} height={scale(24)} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default MyBabyFirstMomentDetailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  gradientContainer: {
    width: "100%",
    paddingBottom: VerticalSpacing.xl,
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.sm,
  },
  backButton: {
    width: scale(40),
    alignItems: "flex-start",
  },
  title: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    flex: 1,
    textAlign: "center",
  },
  notificationButton: {
    width: scale(40),
    alignItems: "flex-end",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: VerticalSpacing["3xl"],
  },
  content: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.xl,
  },
  whiteContainer: {
    backgroundColor: palette.white,
    borderRadius: scale(16),
    padding: HorizontalSpacing.md,
    position: "relative",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  mainImage: {
    width: "100%",
    height: verticalScale(250),
    borderRadius: scale(12),
    marginBottom: VerticalSpacing.xl,
    backgroundColor: palette.gray100,
  },
  momentTitle: {
    fontFamily: FontFamily.courgette,
    fontSize: fontScale(20),
    lineHeight: fontScale(20),
    letterSpacing: -0.02 * fontScale(20),
    color: palette.gray500,
    marginBottom: VerticalSpacing.xs,
  },
  momentDate: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray400,
    marginBottom: VerticalSpacing.md,
  },
  momentNotes: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    marginBottom: VerticalSpacing["4xl"],
  },
  editButton: {
    position: "absolute",
    bottom: HorizontalSpacing.md,
    right: HorizontalSpacing.md,
    width: scale(56),
    height: scale(56),
    borderRadius: scale(28),
    overflow: "hidden",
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
});
