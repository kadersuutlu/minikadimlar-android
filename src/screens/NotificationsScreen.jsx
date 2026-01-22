// screens/NotificationsScreen.js
import React, { useEffect, useCallback, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  Platform,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";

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
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
} from "../utils/responsive";

// Context
import { useAuth } from "../context/AuthContext";

// Icons
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";

// Notification Icon Component - Border YOK, sadece daire ve ikon
const NotificationIconWithCircle = ({ size = 40 }) => {
  const circleSize = scale(size);
  const iconSize = scale(size * 0.5); // İkon dairenin yarısı kadar

  return (
    <View
      style={[
        styles.notificationIconCircle,
        {
          width: circleSize,
          height: circleSize,
          borderRadius: circleSize / 2,
        },
      ]}
    >
      <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24">
        {/* Bell icon */}
        <Path
          d="M12 2C8.69 2 6 4.69 6 8V11.59C6 12.32 5.71 13.02 5.19 13.54L4.29 14.44C3.59 15.14 4.09 16.33 5.08 16.33H18.92C19.91 16.33 20.41 15.14 19.71 14.44L18.81 13.54C18.29 13.02 18 12.32 18 11.59V8C18 4.69 15.31 2 12 2Z"
          stroke={palette.blue400}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <Path
          d="M14 16.33C14 18.08 13.1 19.5 12 19.5C10.9 19.5 10 18.08 10 16.33"
          stroke={palette.blue400}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    </View>
  );
};

// Empty State için büyük notification ikonu
const EmptyStateNotificationIcon = () => {
  return (
    <View style={styles.emptyIconWrapper}>
      <Svg width={scale(48)} height={scale(48)} viewBox="0 0 48 48">
        <Path
          d="M24 8C18.48 8 14 12.48 14 18V23.18C14 24.36 13.53 25.49 12.69 26.33L11.29 27.73C10.11 28.91 10.91 30.92 12.54 30.92H35.46C37.09 30.92 37.89 28.91 36.71 27.73L35.31 26.33C34.47 25.49 34 24.36 34 23.18V18C34 12.48 29.52 8 24 8Z"
          fill={palette.blue400}
        />
        <Path
          d="M28 31.5C28 34.54 26.21 37 24 37C21.79 37 20 34.54 20 31.5"
          stroke={palette.blue400}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    </View>
  );
};

const NotificationsScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const {
    notifications,
    generateCalendarNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    // ✅ YENİ: Backend fonksiyonu
    fetchNotifications,
  } = useAuth();

  // Ekran odaklandığında bildirimleri yenile
  // ============================================
  // ✅ DEĞİŞTİ: Backend'den de bildirim çek
  // ============================================
  useFocusEffect(
    useCallback(() => {
      const loadNotifications = async () => {
        // 1. Local calendar notifications
        await generateCalendarNotifications();

        // 2. ✅ YENİ: Backend notifications
        await fetchNotifications();

        console.log("✅ Bildirimler yenilendi (calendar + backend)");
      };

      loadNotifications();
    }, []),
  );
  // Bildirimleri tarihe göre sırala (en yeni en üstte)
  const sortedNotifications = useMemo(() => {
    if (!notifications || notifications.length === 0) return [];
    return [...notifications].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    );
  }, [notifications]);

  const handleBackPress = () => navigation.goBack();

  const handleNotificationPress = (notification) => {
    // Bildirimi okundu olarak işaretle
    if (!notification.isRead) {
      markNotificationAsRead(notification.id);
    }

    // Bildirim tipine göre yönlendirme
    if (
      notification.type === "appointment" ||
      notification.type === "reminder"
    ) {
      navigation.navigate("Calendar");
    }
  };

  // Zaman formatlama (6 dakika önce, 3 saat önce, vb.)
  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return "Az önce";
    if (diffMins < 60) return `${diffMins} dakika önce`;
    if (diffHours < 24) return `${diffHours} saat önce`;
    if (diffDays < 7) return `${diffDays} gün önce`;
    return `${Math.floor(diffDays / 7)} hafta önce`;
  };

  // Bildirim item render
  const renderNotificationItem = ({ item }) => {
    return (
      <TouchableOpacity
        style={styles.notificationItem}
        activeOpacity={0.7}
        onPress={() => handleNotificationPress(item)}
      >
        {/* Bell Icon with Circle Background - Border YOK */}
        <NotificationIconWithCircle size={40} />

        {/* Content */}
        <View style={styles.contentContainer}>
          {/* Mixed Typography Text */}
          <Text style={styles.notificationText}>
            {item.prefix}
            {item.highlight && (
              <Text style={styles.highlightText}>{item.highlight}</Text>
            )}
          </Text>

          {/* Time */}
          <Text style={styles.timeText}>{formatTimeAgo(item.createdAt)}</Text>
        </View>

        {/* Unread Indicator */}
        {!item.isRead && <View style={styles.unreadDot} />}
      </TouchableOpacity>
    );
  };

  // Empty State
  const renderEmptyState = () => (
    <View style={styles.emptyStateContainer}>
      {/* Bell Icon with Circle Background */}
      <EmptyStateNotificationIcon />

      {/* Title */}
      <Text style={styles.emptyTitle}>Yeni bir bildirim yok</Text>

      {/* Description */}
      <Text style={styles.emptyDescription}>
        Şu anda gösterilecek bir bildirim yok. Bebeğinle ilgili önemli
        bildirimler burada listelenecek.
      </Text>
    </View>
  );

  const hasNotifications = sortedNotifications.length > 0;

  return (
    <View style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />

      {/* Header with Gradient */}
      <LinearGradient
        colors={palette.gradients.gradient4}
        style={styles.gradientContainer}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        <SafeAreaView edges={["top"]} style={styles.safeAreaTop}>
          <View style={styles.header}>
            {/* Back Button */}
            <TouchableOpacity
              onPress={handleBackPress}
              activeOpacity={0.7}
              style={styles.backButton}
            >
              <ArrowLeft width={scale(24)} height={scale(24)} />
            </TouchableOpacity>

            {/* Title */}
            <Text style={styles.headerTitle}>Bildirimler</Text>

            {/* Placeholder for alignment */}
            <View style={styles.placeholder} />
          </View>
        </SafeAreaView>
      </LinearGradient>

      {/* Content - Beyaz arka plan */}
      <View style={styles.content}>
        {hasNotifications ? (
          <FlatList
            data={sortedNotifications}
            renderItem={renderNotificationItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContainer}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        ) : (
          renderEmptyState()
        )}
      </View>
    </View>
  );
};

export default NotificationsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.white,
  },
  gradientContainer: {
    width: "100%",
    paddingBottom: VerticalSpacing.lg,
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
  },
  safeAreaTop: {
    flex: 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.sm,
  },
  backButton: {
    padding: HorizontalSpacing.xs,
  },
  headerTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
  },
  placeholder: {
    width: scale(32),
  },

  // Content
  content: {
    flex: 1,
    backgroundColor: palette.white,
  },
  listContainer: {
    paddingTop: VerticalSpacing.md,
    paddingBottom: VerticalSpacing.xl,
  },

  // Notification Item
  notificationItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.md,
    backgroundColor: palette.white,
  },
  // Notification icon circle - Border YOK, sadece arka plan rengi
  notificationIconCircle: {
    backgroundColor: palette.blue50, // DFE9FF - açık mavi arka plan
    justifyContent: "center",
    alignItems: "center",
    marginRight: HorizontalSpacing.sm,
  },
  contentContainer: {
    flex: 1,
    paddingRight: HorizontalSpacing.sm,
  },
  notificationText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    lineHeight: moderateScale(22),
  },
  highlightText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray400,
  },
  timeText: {
    ...TextStyles.labelXSmallRegular,
    color: palette.gray300,
    marginTop: VerticalSpacing["2xs"],
  },
  // Unread dot - gradient1 rengi (mavi)
  unreadDot: {
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
    backgroundColor: palette.blue500, // 54A2FE - gradient1'in son rengi
    marginTop: verticalScale(6),
  },
  separator: {
    height: 1,
    backgroundColor: palette.gray50,
    marginHorizontal: HorizontalSpacing.md,
  },

  // Empty State
  emptyStateContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: HorizontalSpacing.xl,
  },
  emptyIconWrapper: {
    width: scale(120),
    height: scale(120),
    borderRadius: scale(60),
    backgroundColor: palette.blue50, // DFE9FF - açık mavi arka plan
    justifyContent: "center",
    alignItems: "center",
    marginBottom: VerticalSpacing.lg,
  },
  emptyTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    textAlign: "center",
    marginBottom: VerticalSpacing.sm,
  },
  emptyDescription: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    textAlign: "center",
    lineHeight: moderateScale(22),
  },
});
