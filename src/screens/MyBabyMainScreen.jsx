import {
  StyleSheet,
  Text,
  View,
  Platform,
  ScrollView,
  StatusBar as RNStatusBar,
  Dimensions,
  Image,
  TouchableOpacity,
} from "react-native";
import React from "react";
import { useNavigation } from "@react-navigation/native";

import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Typography } from "../constants/Typography";
import { Colors } from "../constants/Colors";

// PNG/SVG Icons

import Notification from "../../assets/icons/Notification.svg";

import SmallHeart from "../../assets/icons/SmallHeart.svg";
import BigHeart from "../../assets/icons/BigHeart.svg";
import HomeRectangle from "../../assets/icons/HomeRectangle.svg";
import MultyStar from "../../assets/icons/MultyStar.svg";
import BabyCardButton from "../../assets/icons/BabyCardButton.svg";
import DefaultBabyProfil from "../../assets/icons/DefaultBabyProfile.svg";
import Rafiki from "../../assets/icons/Rafiki.svg";
import NutritionTracking from "../../assets/icons/NutritionTracking.svg";
import DiaperTracker from "../../assets/icons/DiaperTracker.svg";
import GrowthTracking from "../../assets/icons/GrowthTracking.svg";
import HealthTracking from "../../assets/icons/HealthTracking.svg";
import ArrowRightSmall from "../../assets/icons/ArrowRightSmall.svg";
import TrackingFirsts from "../../assets/icons/TrackingFirsts.svg";
import { useAuth } from "../context/AuthContext";
import { useFocusEffect } from "@react-navigation/native";
import BabyModalTwo from "./BabyModalTwo";

// Responsive helpers
const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const MyBabyMainScreen = () => {
  // TÜM HOOK'LARI COMPONENT'İN EN ÜSTÜNDE TANIMLAYIN
  const navigation = useNavigation();
  const { babies, user, fetchBabies, updateBaby, addBaby } = useAuth();

  // Tüm useState hook'ları
  const [showBabyModal, setShowBabyModal] = React.useState(false);
  const [selectedBaby, setSelectedBaby] = React.useState(null);
  const [currentBabyIndex, setCurrentBabyIndex] = React.useState(0);

  // useFocusEffect - koşulsuz çalışmalı
  useFocusEffect(
    React.useCallback(() => {
      if (user) {
        fetchBabies();
      }
    }, [user, fetchBabies])
  );

  // useEffect'ler - koşulsuz çalışmalı
  React.useEffect(() => {
    if (babies.length > 0) {
      if (currentBabyIndex >= babies.length) {
        setCurrentBabyIndex(babies.length - 1);
      }
    } else {
      setCurrentBabyIndex(0);
    }
  }, [babies.length, currentBabyIndex]);

  // Yeni bebek eklendiğinde son bebeğe git
  const [previousBabiesLength, setPreviousBabiesLength] = React.useState(0);

  React.useEffect(() => {
    if (babies.length > previousBabiesLength && previousBabiesLength > 0) {
      // Yeni bebek eklendi, son bebeğe geç
      setCurrentBabyIndex(babies.length - 1);
    }
    setPreviousBabiesLength(babies.length);
  }, [babies.length, previousBabiesLength]);

  // MODAL HANDLER FONKSIYONLARI - COMPONENT SEVİYESİNDE
  const handleEditBaby = React.useCallback(() => {
    const safeIndex = Math.min(
      Math.max(0, currentBabyIndex),
      babies.length - 1
    );
    const currentBaby = babies[safeIndex];

    if (currentBaby) {
      setSelectedBaby(currentBaby);
      setShowBabyModal(true);
    }
  }, [babies, currentBabyIndex]);

  const handleAddBaby = React.useCallback(() => {
    setSelectedBaby(null);
    setShowBabyModal(true);
  }, []);

  const handleModalClose = React.useCallback(() => {
    setShowBabyModal(false);
    setSelectedBaby(null);
  }, []);

  const handleBabyModalSave = React.useCallback(
    async (babyData) => {
      try {
        console.log("Bebek kaydedildi:", babyData);

        let result;
        if (babyData.id && selectedBaby) {
          // Güncelleme işlemi
          result = await updateBaby(babyData);
        } else {
          // Yeni bebek ekleme
          result = await addBaby(babyData);
        }

        if (result.success) {
          // İşlem başarılı olduğunda babies'i yenile
          await fetchBabies();

          // Modal'ı kapat
          setShowBabyModal(false);
          setSelectedBaby(null);

          console.log("Baby saved successfully!");
        } else {
          console.error("Baby save failed:", result.error);
          alert(result.error || "Bebek kaydedilirken bir hata oluştu");
        }
      } catch (error) {
        console.error("Baby save error:", error);
        alert("Beklenmeyen bir hata oluştu");
      }
    },
    [updateBaby, addBaby, fetchBabies, selectedBaby]
  );
  // DİĞER YARDIMCI FONKSIYONLAR
  const calculateAge = React.useCallback((birthDate) => {
    if (!birthDate) return "Yaş bilinmiyor";

    const birth = new Date(birthDate);
    const now = new Date();

    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    let days = now.getDate() - birth.getDate();

    if (days < 0) {
      months--;
      const daysInPreviousMonth = new Date(
        now.getFullYear(),
        now.getMonth(),
        0
      ).getDate();
      days += daysInPreviousMonth;
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    if (years > 0) {
      return `${years} Yıl ${months} Ay ${days} Günlük`;
    } else if (months > 0) {
      return `${months} Ay ${days} Günlük`;
    } else {
      return `${days} Günlük`;
    }
  }, []);

  const formatMeasurement = React.useCallback((measurementString) => {
    const words = measurementString.split(" ");

    return words.map((word, index) => {
      const isNumber = /^[\d,\.]+$/.test(word);

      return (
        <Text
          key={index}
          style={isNumber ? styles.measurementNumber : styles.measurementText}
        >
          {word}
          {index < words.length - 1 ? " " : ""}
        </Text>
      );
    });
  }, []);

  const formatAge = React.useCallback((ageString) => {
    const words = ageString.split(" ");

    return words.map((word, index) => {
      const isNumber = /^[\d,\.]+$/.test(word);
      return (
        <Text key={index} style={isNumber ? styles.ageNumber : styles.ageText}>
          {word}
          {index < words.length - 1 ? " " : ""}
        </Text>
      );
    });
  }, []);

  // Kart verileri
  const activityCards = [
    {
      id: 1,
      title: "Uyku Takibi",
      icon: Rafiki,
      backgroundColor: "#E9E4E2",
      route: "BabySleepTrackingStartSleep",
    },
    {
      id: 2,
      title: "Beslenme Takibi",
      icon: NutritionTracking,
      backgroundColor: "#ECDCEF",
      route: "NutritionTracking",
    },
    {
      id: 3,
      title: "Bez Takibi",
      icon: DiaperTracker,
      backgroundColor: "#D2DFF9",
      route: "DiaperTracking",
    },
    {
      id: 4,
      title: "Büyüme Takibi",
      icon: GrowthTracking,
      backgroundColor: "#CFD4FC",
      route: "GrowthTracking",
    },
    {
      id: 5,
      title: "Sağlık Takibi",
      icon: HealthTracking,
      backgroundColor: "#DFECE9",
      route: "HealthTracking",
    },
    {
      id: 6,
      title: "İlklerin Takibi",
      icon: TrackingFirsts,
      backgroundColor: "#E9E4E2",
      route: "FirstsTracking",
    },
  ];
  const renderBabyCard = React.useCallback(() => {
    if (babies.length === 0) {
      return (
        <TouchableOpacity style={styles.addBabyCard} onPress={handleAddBaby}>
          <View style={styles.addBabyContent}>
            <View style={styles.addBabyAvatar}>
              <Text style={styles.addBabyIcon}>👶</Text>
            </View>
            <View style={styles.addBabyText}>
              <Text style={styles.addBabyTitle}>Bebeğinizi Ekleyin</Text>
              <Text style={styles.addBabySubtitle}>
                İlk bebeğinizi ekleyerek başlayın
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      );
    }

    // Güvenli index kontrolü
    const safeIndex = Math.min(
      Math.max(0, currentBabyIndex),
      babies.length - 1
    );
    const currentBaby = babies[safeIndex];

    if (!currentBaby) {
      return (
        <View style={styles.babyCard}>
          <Text style={styles.babyName}>Bebek bilgisi yükleniyor...</Text>
        </View>
      );
    }

    return (
      <LinearGradient
        colors={["#6B75C7", "#394396"]}
        locations={[0, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.babyCard}
      >
        <View style={styles.babyCardInner}>
          {/* Dekoratif Elementler */}
          <MultyStar
            width={50}
            height={47}
            style={[
              styles.decorativeStar,
              {
                position: "absolute",
                top: 8,
                left: 200,
                opacity: 1,
              },
            ]}
          />

          <SmallHeart
            width={14}
            height={14}
            style={[
              styles.decorativeStar,
              {
                position: "absolute",
                top: 20,
                right: 20,
                opacity: 1,
              },
            ]}
          />

          <BigHeart
            width={41}
            height={37}
            style={[
              styles.decorativeStar,
              {
                position: "absolute",
                bottom: 20,
                right: 70,
                opacity: 1,
              },
            ]}
          />

          <View style={styles.babyInfo}>
            <View style={styles.babyAvatar}>
              {currentBaby.photo ? (
                <Image
                  source={{ uri: currentBaby.photo }}
                  style={styles.babyImage}
                />
              ) : (
                <DefaultBabyProfil
                  width={60}
                  height={60}
                  style={styles.babyImage}
                />
              )}
            </View>
            <View style={styles.babyDetails}>
              <Text style={styles.babyName}>{currentBaby.name}</Text>
              <Text style={styles.babyAge}>
                {formatAge(calculateAge(currentBaby.birthDate))}
              </Text>
              {(currentBaby.height || currentBaby.weight) && (
                <View style={styles.babyStats}>
                  {currentBaby.height && (
                    <Text style={styles.statContainer}>
                      <Text style={styles.statLabel}>Boy: </Text>
                      {formatMeasurement(currentBaby.height)}
                    </Text>
                  )}
                  {currentBaby.weight && (
                    <Text style={styles.statContainer}>
                      <Text style={styles.statLabel}>Kilo: </Text>
                      {formatMeasurement(currentBaby.weight)}
                    </Text>
                  )}
                </View>
              )}
            </View>
          </View>

          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAddBaby}
            activeOpacity={0.8}
          >
            <BabyCardButton width={32} height={32} />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }, [
    babies,
    currentBabyIndex,
    calculateAge,
    formatAge,
    formatMeasurement,
    handleAddBaby,
    handleEditBaby,
  ]);

  const renderDots = React.useCallback(() => {
    if (babies.length <= 1) return null;

    return (
      <View style={styles.dotsContainer}>
        {babies.map((_, index) => (
          <TouchableOpacity
            key={`dot-${index}`}
            style={[styles.dot, index === currentBabyIndex && styles.activeDot]}
            onPress={() => {
              console.log(`Dot ${index} tıklandı`);
              setCurrentBabyIndex(index);
            }}
            activeOpacity={0.7}
          />
        ))}
      </View>
    );
  }, [babies.length, currentBabyIndex]);

  return (
    <View style={styles.container}>
      <RNStatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      {/* Header Section - Sabit */}
      <View style={styles.headerContainer}>
        <HomeRectangle
          width={width + 20}
          height={233}
          style={styles.waveBackground}
          preserveAspectRatio="none"
        />

        <SafeAreaView edges={["top"]} style={styles.safeAreaTop} />

        {/* User Info */}
        <View style={styles.userInfo}>
          <View style={styles.userSection}>
            <View style={styles.userTextContainer}>
              <Text style={[Typography.styles.h5Semibold, styles.greeting]}>
                Bebeğim
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.notificationContainer}>
            <Notification
              width={32}
              height={32}
              style={styles.notificationImage}
            />
            <LinearGradient
              colors={["#6781F5", "#54A2FE"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.notificationBadge}
            />
          </TouchableOpacity>
        </View>
        {/* Baby Info Card */}
        {renderBabyCard()}

        {/* Dots Indicator */}
        {renderDots()}
      </View>

      {/* Scrollable Content */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Günlük Aktiviteler Kartı */}
        <View style={styles.activityCardContainer}>
          <Text style={styles.cardTitle}>Günlük Aktiviteler ve Semptomlar</Text>
          <View style={styles.cardsGrid}>
            {activityCards.map((card) => {
              const IconComponent = card.icon;
              return (
                <TouchableOpacity
                  key={card.id}
                  style={[
                    styles.card,
                    { backgroundColor: card.backgroundColor },
                  ]}
                  onPress={() => navigation.navigate(card.route)}
                >
                  <Text style={styles.cardsubTitle}>{card.title}</Text>
                  <View style={styles.cardImg}>
                    <IconComponent
                      width={94}
                      height={70}
                      style={styles.rafiki}
                    />
                    <ArrowRightSmall
                      width={24}
                      height={24}
                      style={styles.arrowrightSmall}
                    />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>
      {
        <BabyModalTwo
          visible={showBabyModal}
          onClose={handleModalClose}
          onSave={handleBabyModalSave}
          initialData={selectedBaby}
        />
      }
      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
    </View>
  );
};

export default MyBabyMainScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },

  // SafeArea Styles
  safeAreaTop: {
    flex: 0,
  },

  bottomSafeArea: {
    flex: 0,
    backgroundColor: "#F5F5F5",
  },

  scrollContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 4,
  },

  waveBackground: {
    position: "absolute",
    top: 0,
    left: -10,
    right: -10,
    width: width + 20,
    height: 240,
    zIndex: 0,
  },

  headerContainer: {
    position: "relative",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },

  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    zIndex: 1,
  },
  userSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 0,
  },

  userTextContainer: {
    textAlign: "center",
    justifyContent: "center",
    gap: 0,
  },
  greeting: {
    color: "#3A3A3A",
    textAlign: "center",
    marginBottom: 2,
  },

  notificationContainer: {
    position: "absolute",
    right: 0,
    padding: 4,
    justifyContent: "center",
    marginRight: 11,
    tintColor: Colors.neutral[500],
  },
  notificationImage: {
    width: 24,
    height: 24,
  },
  notificationBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 12,
    height: 12,
    borderRadius: 6,
    elevation: 4,
  },

  // Baby Card Styles
  babyCard: {
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
    height: moderateScale(160),
    zIndex: 1,
    marginHorizontal: 0,
  },
  babyImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  babyCardInner: {
    borderRadius: 16,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    position: "relative",
    flex: 1,
  },

  babyInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  babyAvatar: {
    marginTop: -32,
  },
  babyDetails: {
    flex: 1,
    marginLeft: 16,
    marginTop: -8,
  },
  babyNameContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  babyName: {
    ...Typography.styles.h5Semibold,
    color: "#FFFFFF",
    marginRight: 8,
  },

  babyAge: {
    marginBottom: 10,
  },

  ageNumber: {
    ...Typography.styles.h6SemiBold,
    color: "#FFFFFF",
  },

  ageText: {
    ...Typography.styles.h7Medium,
    color: "white",
  },

  statLabel: {
    ...Typography.styles.labelXSmallRegular,
    color: "#D7D9DA",
  },

  measurementNumber: {
    ...Typography.styles.labelSmallMedium,
    color: "#FFFFFF",
  },

  measurementText: {
    ...Typography.styles.labelSmallMedium,
    color: "rgba(255, 255, 255, 0.9)",
  },

  babyStats: {
    flexDirection: "row",
    gap: 20,
  },

  statContainer: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  addButton: {
    position: "absolute",
    bottom: 20,
    right: 20,
    zIndex: 9999,
    elevation: 10,
  },
  // Add Baby Card
  addBabyCard: {
    height: 135,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    borderStyle: "dashed",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    marginHorizontal: 0,
  },
  addBabyContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  addBabyAvatar: {
    borderRadius: 40,
    marginRight: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  addBabyIcon: {
    fontSize: 32,
  },
  addBabyText: {
    flex: 1,
  },
  addBabyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  addBabySubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
  },

  // Dots Indicator
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    position: "relative",
    zIndex: 2,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    marginTop: -36,
  },
  activeDot: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
  },

  // Activity Card Container
  activityCardContainer: {
    backgroundColor: "#F5F5F5",
    marginHorizontal: 16,
    marginTop: 0,
    marginBottom: -4,
    borderRadius: 12,
    paddingHorizontal: -16,
    paddingVertical: 13,
  },

  // Content Card Container
  contentCardContainer: {
    backgroundColor: "transparent",
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
  },

  cardTitle: {
    ...Typography.styles.h6SemiBold,
    color: "#363F48",
    marginTop: 16,
    marginBottom: 8,
    marginLeft: 4,
  },

  sectionTitle: {
    ...Typography.styles.h7SemiBold,
    marginBottom: -8,
    color: "#2B323A",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  activityText: {
    flex: 1,
    color: Colors.neutral[500],
    textDecorationLine: "none",
  },

  // Horizontal Scroll Styles
  horizontalScroll: {
    marginTop: 8,
  },
  horizontalScrollContent: {
    paddingRight: 16,
    gap: 12,
  },

  cardsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 8,
    justifyContent: "space-between",
  },

  card: {
    width: "48%",
    height: moderateScale(116),
    borderRadius: 16,
    paddingHorizontal: 10,
    marginBottom: 16,
  },
  cardsubTitle: {
    ...Typography.styles.bodyMediumSemibold,
    paddingHorizontal: 0,
    paddingVertical: 12,
  },
  cardImg: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rafiki: {
    marginLeft: 0,
  },
  arrowrightSmall: {
    marginRight: 16,
    marginBottom: -16,
  },
});
