import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from "react-native";
import React, { useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import { Typography } from "../constants/Typography";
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
import { useAuth } from "../context/AuthContext";

const { width: screenWidth } = Dimensions.get("window");

// Developer Mode - Production'da false yapın
const DEVELOPER_MODE = true;

const MyBabyHealthTrackingMainPageScreen = () => {
  const navigation = useNavigation();
  const { getTodayHealthTrackingRecords, clearHealthTrackingRecords } =
    useAuth();

  const [longPressCount, setLongPressCount] = useState(0);

  const todayRecords = getTodayHealthTrackingRecords();

  const handleBackPress = () => navigation.goBack();

  const menuItems = [
    {
      id: 1,
      type: "tooth",
      icon: <ToothIcon width={36} height={36} />,
      title: "Bebeğimin Dişi",
      screenName: "MyBabyToothTracking",
    },
    {
      id: 2,
      type: "fever",
      icon: <ThermometerIcon width={36} height={36} />,
      title: "Bebeğimin Ateşi",
      screenName: "MyBabyFeverTracking",
    },
    {
      id: 3,
      type: "vaccine",
      icon: <SyringeIcon width={36} height={36} />,
      title: "Bebeğimin Aşıları",
      screenName: "MyBabyVaccineTracking",
    },
    {
      id: 4,
      type: "medicine",
      icon: <PillIcon width={36} height={36} />,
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
        return <ToothIconBackground width={44} height={44} />;
      case "fever":
        return <ThermometerIconBackground width={44} height={44} />;
      case "vaccine":
        return <SyringeIconBackground width={44} height={44} />;
      case "medicine":
        return <PillIconBackground width={44} height={44} />;
      default:
        return <HealthTrackingHeartEmpty width={44} height={44} />;
    }
  };

  // ✅ FIX: Başlıklar düzeltildi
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

  // ✅ FIX: Tarih formatı - sadece tarih, saat yok
  const formatDate = (dateString) => {
    // dateString zaten "23 Eylül, 2025" formatında geliyor
    return dateString;
  };

  // Developer Mode: Verileri Temizle
  const handleClearData = () => {
    Alert.alert(
      "Verileri Temizle",
      "Tüm sağlık takibi kayıtlarını silmek istediğinizden emin misiniz?",
      [
        {
          text: "İptal",
          style: "cancel",
        },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            const result = await clearHealthTrackingRecords();
            if (result.success) {
              Alert.alert("Başarılı", "Tüm kayıtlar silindi");
            }
          },
        },
      ]
    );
  };

  // Developer Mode: Logo'ya basınca sayaç artır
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
          <HealthTrackingHeartEmpty width={60} height={60} />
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
            {/* Çizgi - son item hariç */}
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
        colors={["#FDE0FF", "#D6E4FF"]}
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
              <ArrowLeft width={24} height={24} />
            </TouchableOpacity>
            <Text style={[Typography.styles.h5Semibold, styles.title]}>
              Sağlık Takibi
            </Text>
            <TouchableOpacity style={styles.notificationButton}>
              <Notification width={32} height={32} />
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
          {/* Developer Mode: Logo'ya 5 kez bas = veri sil */}
          <TouchableOpacity
            style={styles.topSection}
            onPress={handleLogoPress}
            activeOpacity={DEVELOPER_MODE ? 0.7 : 1}
            disabled={!DEVELOPER_MODE}
          >
            <HealthTrackingHeart width={110} height={110} />
            {DEVELOPER_MODE && longPressCount > 0 && (
              <Text style={styles.devModeText}>
                {5 - longPressCount} kez daha bas
              </Text>
            )}
          </TouchableOpacity>

          {/* Menu Buttons */}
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
                <ChevronRight width={24} height={24} color="#363F48" />
              </TouchableOpacity>
            ))}
          </View>

          {/* History Section */}
          <View style={styles.historySection}>
            <View style={styles.historyHeader}>
              <Text style={styles.historyTitle}>Sağlık Geçmişi</Text>
              {/* Developer Mode: Temizle Butonu */}
              {DEVELOPER_MODE && todayRecords.length > 0 && (
                <TouchableOpacity
                  onPress={handleClearData}
                  style={styles.clearButton}
                >
                  <Text style={styles.clearButtonText}>Temizle</Text>
                </TouchableOpacity>
              )}
            </View>
            {renderHealthTrackingHistory()}
          </View>
        </View>
      </ScrollView>

      {/* Developer Mode Badge */}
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
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  gradientContainer: {
    width: screenWidth,
    paddingBottom: 24,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    alignItems: "flex-start",
  },
  title: {
    color: "#363F48",
    flex: 1,
    textAlign: "center",
  },
  notificationButton: {
    alignItems: "flex-end",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 32,
  },
  topSection: {
    alignItems: "center",
    marginBottom: 24,
  },
  menuContainer: {
    backgroundColor: "#fff",
    borderRadius: 24,
    borderWidth: 0.5,
    borderColor: "#E8E8E8",
    overflow: "hidden",
    marginBottom: 24,
  },
  menuButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
  },
  menuButtonBorder: {
    borderBottomWidth: 0.5,
    borderBottomColor: "#E8E8E8",
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  menuButtonText: {
    flex: 1,
    ...Typography.styles.bodyLargeMedium,
    color: "#363F48",
  },
  historySection: {
    flex: 1,
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  historyTitle: {
    ...Typography.styles.h5Semibold,
    color: "#363F48",
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#FF4444",
    borderRadius: 8,
  },
  clearButtonText: {
    ...Typography.styles.bodySmallMedium,
    color: "#fff",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E8E8E8",
  },
  emptyStateText: {
    ...Typography.styles.h7Medium,
    color: "#363F48",
    textAlign: "center",
    marginTop: 16,
    lineHeight: 20,
  },
  // ✅ FIX: Tek card yapısı - kartlar arası boşluk yok
  historyCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E8E8E8",
    overflow: "hidden",
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
  },
  // ✅ FIX: Çizgi rengi tarih rengiyle aynı
  historyDivider: {
    height: 1,
    backgroundColor: "#EEEEEE",
    marginHorizontal: 16,
  },
  historyIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  historyItemContent: {
    flex: 1,
  },
  historyItemTitle: {
    ...Typography.styles.bodyLargeMedium,
    color: "#363F48",
    marginBottom: 4,
  },
  historyItemSubtitle: {
    ...Typography.styles.bodySmallRegular,
    color: "#999",
  },
  historyItemTime: {
    ...Typography.styles.bodySmallRegular,
    color: "#999",
    fontSize: 12,
  },
  // Developer Mode Styles
  devModeBadge: {
    position: "absolute",
    top: 100,
    right: 0,
    backgroundColor: "#FF4444",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
  },
  devModeBadgeText: {
    ...Typography.styles.bodySmallMedium,
    color: "#fff",
    fontSize: 10,
  },
  devModeText: {
    ...Typography.styles.bodySmallRegular,
    color: "#FF4444",
    marginTop: 8,
    fontSize: 12,
  },
});
