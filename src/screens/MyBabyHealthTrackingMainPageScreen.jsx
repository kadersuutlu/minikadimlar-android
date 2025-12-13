// screens/MyBabyHealthTrackingMainPageScreen.js
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Context
import { useAuth } from "../context/AuthContext";

// Icons
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";
import HealthTrackingHeart from "../../assets/icons/HealthTrackingHeart.svg";
import HealthTrackingHeartEmpty from "../../assets/icons/HealthTrackingHeartEmpty.svg";
import ToothIcon from "../../assets/icons/Tooth.svg";
import ToothIconBackground from "../../assets/icons/ToothIconBackground.svg";
import ThermometerIcon from "../../assets/icons/Thermometer.svg";
import ThermometerIconBackground from "../../assets/icons/ThermometerIconBackground.svg";
import SyringeIcon from "../../assets/icons/Syringe.svg";
import SyringeIconBackground from "../../assets/icons/SyringeIconBackground.svg";
import PillIcon from "../../assets/icons/Pill.svg";
import PillIconBackground from "../../assets/icons/PillIconBackground.svg";
import ChevronRight from "../../assets/icons/ChevronRight.svg";

const DEVELOPER_MODE = true;

const MyBabyHealthTrackingMainPageScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const { getTodayHealthTrackingRecords, clearHealthTrackingRecords } =
    useAuth();

  const [longPressCount, setLongPressCount] = useState(0);

  const todayRecords = getTodayHealthTrackingRecords();

  const handleBackPress = () => navigation.goBack();

  const menuItems = [
    {
      id: 1,
      type: "tooth",
      icon: <ToothIcon width={scale(36)} height={scale(36)} />,
      title: "Bebeğimin Dişi",
      screenName: "MyBabyToothTracking",
    },
    {
      id: 2,
      type: "fever",
      icon: <ThermometerIcon width={scale(36)} height={scale(36)} />,
      title: "Bebeğimin Ateşi",
      screenName: "MyBabyFeverTracking",
    },
    {
      id: 3,
      type: "vaccine",
      icon: <SyringeIcon width={scale(36)} height={scale(36)} />,
      title: "Bebeğimin Aşıları",
      screenName: "MyBabyVaccineTracking",
    },
    {
      id: 4,
      type: "medicine",
      icon: <PillIcon width={scale(36)} height={scale(36)} />,
      title: "Bebeğimin İlaçları",
      screenName: "MyBabyMedicineTracking",
    },
  ];

  const handleMenuPress = (item) => {
    navigation.navigate(item.screenName, { type: item.type });
  };

  const getRecordIcon = (type) => {
    switch (type) {
      case "tooth":
        return <ToothIconBackground width={scale(44)} height={scale(44)} />;
      case "fever":
        return (
          <ThermometerIconBackground width={scale(44)} height={scale(44)} />
        );
      case "vaccine":
        return <SyringeIconBackground width={scale(44)} height={scale(44)} />;
      case "medicine":
        return <PillIconBackground width={scale(44)} height={scale(44)} />;
      default:
        return (
          <HealthTrackingHeartEmpty width={scale(44)} height={scale(44)} />
        );
    }
  };

  const getRecordTitle = (type) => {
    switch (type) {
      case "tooth":
        return "Bebeğimin dişi çıktı";
      case "fever":
        return "Bebeğimin ateşi çıktı";
      case "vaccine":
        return "Bebeğim aşı oldu";
      case "medicine":
        return "Bebeğim ilaca başladı";
      default:
        return "Sağlık Kaydı";
    }
  };

  const formatDate = (dateString) => dateString;

  const handleClearData = () => {
    Alert.alert(
      "Verileri Temizle",
      "Tüm sağlık takibi kayıtlarını silmek istediğinizden emin misiniz?",
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            const result = await clearHealthTrackingRecords();
            if (result.success) Alert.alert("Başarılı", "Tüm kayıtlar silindi");
          },
        },
      ]
    );
  };

  const handleLogoPress = () => {
    if (!DEVELOPER_MODE) return;
    const newCount = longPressCount + 1;
    setLongPressCount(newCount);
    if (newCount >= 5) {
      handleClearData();
      setLongPressCount(0);
    }
  };

  const renderHealthTrackingHistory = () => {
    if (todayRecords.length === 0) {
      return (
        <View style={styles.emptyState}>
          <HealthTrackingHeartEmpty width={scale(60)} height={scale(60)} />
          <Text style={styles.emptyStateText}>
            Henüz bebeğinizin sağlık hareketlerini{"\n"}kaydetmediniz
          </Text>
        </View>
      );
    }
    return (
      <View style={styles.historyCard}>
        {todayRecords.map((record, index) => (
          <View key={record.id}>
            <View style={styles.historyItem}>
              <View style={styles.historyIconContainer}>
                {getRecordIcon(record.type)}
              </View>
              <View style={styles.historyItemContent}>
                <Text style={styles.historyItemTitle}>
                  {getRecordTitle(record.type)}
                </Text>
                <Text style={styles.historyItemSubtitle}>{record.notes}</Text>
              </View>
              <Text style={styles.historyItemTime}>
                {formatDate(record.date)}
              </Text>
            </View>
            {index < todayRecords.length - 1 && (
              <View style={styles.historyDivider} />
            )}
          </View>
        ))}
      </View>
    );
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
            <Text style={styles.title}>Sağlık Takibi</Text>
            <TouchableOpacity style={styles.notificationButton}>
              <Notification width={scale(32)} height={scale(32)} />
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
          <TouchableOpacity
            style={styles.topSection}
            onPress={handleLogoPress}
            activeOpacity={DEVELOPER_MODE ? 0.7 : 1}
            disabled={!DEVELOPER_MODE}
          >
            <HealthTrackingHeart width={scale(110)} height={scale(110)} />
            {DEVELOPER_MODE && longPressCount > 0 && (
              <Text style={styles.devModeText}>
                {5 - longPressCount} kez daha bas
              </Text>
            )}
          </TouchableOpacity>

          <View style={styles.menuContainer}>
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.menuButton,
                  index !== menuItems.length - 1 && styles.menuButtonBorder,
                ]}
                onPress={() => handleMenuPress(item)}
                activeOpacity={0.7}
              >
                <View style={styles.iconContainer}>{item.icon}</View>
                <Text style={styles.menuButtonText}>{item.title}</Text>
                <ChevronRight
                  width={scale(24)}
                  height={scale(24)}
                  color={palette.gray500}
                />
              </TouchableOpacity>
            ))}
          </View>

          {/* History Section - Beyaz kart içinde */}
          <View style={styles.historyCard}>
            <View style={styles.historyHeader}>
              <Text style={styles.historyTitle}>Sağlık Geçmişi</Text>
              {DEVELOPER_MODE && todayRecords.length > 0 && (
                <TouchableOpacity
                  onPress={handleClearData}
                  style={styles.clearButton}
                >
                  <Text style={styles.clearButtonText}>Temizle</Text>
                </TouchableOpacity>
              )}
            </View>
            {todayRecords.length === 0 ? (
              <View style={styles.emptyState}>
                <HealthTrackingHeartEmpty
                  width={scale(60)}
                  height={scale(60)}
                />
                <Text style={styles.emptyStateText}>
                  Henüz bebeğinizin sağlık hareketlerini{"\n"}kaydetmediniz
                </Text>
              </View>
            ) : (
              todayRecords.map((record, index) => (
                <View key={record.id}>
                  <View style={styles.historyItem}>
                    <View style={styles.historyIconContainer}>
                      {getRecordIcon(record.type)}
                    </View>
                    <View style={styles.historyItemContent}>
                      <Text style={styles.historyItemTitle}>
                        {getRecordTitle(record.type)}
                      </Text>
                      <Text style={styles.historyItemSubtitle}>
                        {record.notes}
                      </Text>
                    </View>
                    <Text style={styles.historyItemTime}>
                      {formatDate(record.date)}
                    </Text>
                  </View>
                  {index < todayRecords.length - 1 && (
                    <View style={styles.historyDivider} />
                  )}
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      {DEVELOPER_MODE && (
        <View style={styles.devModeBadge}>
          <Text style={styles.devModeBadgeText}>DEV MODE</Text>
        </View>
      )}
    </View>
  );
};

export default MyBabyHealthTrackingMainPageScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.background50 || "#FAFAFA" },
  gradientContainer: {
    width: "100%",
    paddingBottom: verticalScale(24),
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
  },
  backButton: { width: scale(40), alignItems: "flex-start" },
  title: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    flex: 1,
    textAlign: "center",
  },
  notificationButton: { alignItems: "flex-end" },
  scrollView: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: verticalScale(24) },
  content: {
    flex: 1,
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(32),
  },
  topSection: { alignItems: "center", marginBottom: verticalScale(24) },
  menuContainer: {
    backgroundColor: palette.white,
    borderRadius: scale(24),
    borderWidth: 0.5,
    borderColor: palette.gray100 || "#E8E8E8",
    overflow: "hidden",
    marginBottom: verticalScale(24),
  },
  menuButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: scale(16),
    backgroundColor: palette.white,
  },
  menuButtonBorder: {
    borderBottomWidth: 0.5,
    borderBottomColor: palette.gray100 || "#E8E8E8",
  },
  iconContainer: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: palette.white,
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },
  menuButtonText: {
    flex: 1,
    ...TextStyles.bodyLargeMedium,
    color: palette.gray500,
  },
  historyCard: {
    backgroundColor: palette.white,
    borderRadius: scale(16),
    borderWidth: 1,
    borderColor: palette.gray100 || "#E8E8E8",
    overflow: "hidden",
    paddingVertical: verticalScale(16),
    marginHorizontal: scale(-16),
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: scale(16),
    marginBottom: verticalScale(16),
  },
  historyTitle: { ...TextStyles.h5SemiBold, color: palette.gray500 },
  clearButton: {
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    backgroundColor: "#FF4444",
    borderRadius: scale(8),
  },
  clearButtonText: { ...TextStyles.bodySmallMedium, color: palette.white },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: verticalScale(12),
  },
  emptyStateText: {
    ...TextStyles.h7Medium,
    color: palette.gray500,
    textAlign: "center",
    marginTop: verticalScale(16),
    lineHeight: moderateScale(20),
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.white,
    paddingHorizontal: scale(16),
    paddingVertical: scale(12),
  },
  historyDivider: {
    height: 1,
    backgroundColor: palette.gray50 || "#EEEEEE",
    marginHorizontal: scale(16),
  },
  historyIconContainer: {
    width: scale(60),
    height: scale(60),
    borderRadius: scale(30),
    backgroundColor: palette.white,
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },
  historyItemContent: { flex: 1 },
  historyItemTitle: {
    ...TextStyles.bodyLargeMedium,
    color: palette.gray500,
    marginBottom: verticalScale(4),
  },
  historyItemSubtitle: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray300,
  },
  historyItemTime: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray300,
    fontSize: moderateScale(12),
  },
  devModeBadge: {
    position: "absolute",
    top: verticalScale(100),
    right: 0,
    backgroundColor: "#FF4444",
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(4),
    borderTopLeftRadius: scale(8),
    borderBottomLeftRadius: scale(8),
  },
  devModeBadgeText: {
    ...TextStyles.bodySmallMedium,
    color: palette.white,
    fontSize: moderateScale(10),
  },
  devModeText: {
    ...TextStyles.bodySmallRegular,
    color: "#FF4444",
    marginTop: verticalScale(8),
    fontSize: moderateScale(12),
  },
});
