import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  Dimensions,
  Platform,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  Modal,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import ArrowRight from "../../assets/icons/ArrowRight.svg";
import { Colors } from "../constants/Colors";
import { Typography } from "../constants/Typography";
import Notification from "../../assets/icons/Notification.svg";
import Logout from "../../assets/icons/Logout.svg";
import CustomButton from "../components/CustomButton";
import { useAuth } from "../contex/AuthContext";

// Responsive helper functions
const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const scale = (size) => (screenWidth / 375) * size;
const verticalScale = (size) => (screenHeight / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const ProfileScreen = () => {
  const navigation = useNavigation();
  const { logout } = useAuth();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleLogoutPress = useCallback(() => {
    console.log("Logout press triggered");
    setShowLogoutModal(true);
  }, []);

  const handleConfirmLogout = useCallback(async () => {
    console.log("Confirm logout triggered");
    try {
      setShowLogoutModal(false);
      await logout();
    } catch (error) {
      console.error("Logout error:", error);
      setShowLogoutModal(false);
    }
  }, [logout]);

  const handleCancelLogout = useCallback(() => {
    console.log("Cancel logout triggered");
    setShowLogoutModal(false);
  }, []);

  // Menü öğeleri için handler fonksiyonları
  const handlePersonalInfo = () => {
    navigation.navigate("PersonalInfo");
  };

  const handleBabies = () => {
    navigation.navigate("Babies");
  };

  const handleReadingList = () => {
    navigation.navigate("ReadingList");
  };

  const handleChangePassword = () => {
    navigation.navigate("ChangePassword");
  };

  const handleUserAgreement = () => {
    navigation.navigate("UserAgreement");
  };

  const handlePrivacyPolicy = () => {
    navigation.navigate("PrivacyPolicy");
  };

  // Menü öğesi komponenti
  const MenuItem = ({ title, onPress, isLast = false }) => (
    <TouchableOpacity
      style={[styles.menuItem, isLast && styles.lastMenuItem]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={styles.menuText}>{title}</Text>
      <ArrowRight width={24} height={24} style={styles.arrowRightIcon} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FDE0FF", "#D6E4FF"]}
        style={styles.gradientContainer}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
              <ArrowLeft width={24} height={24} style={styles.arrowleftIcon} />
            </TouchableOpacity>
            <View>
              <Text style={[Typography.styles.h5Semibold, styles.title]}>
                Profil
              </Text>
            </View>
            <View>
              <Notification
                width={24}
                height={24}
                style={styles.notificationfillIcon}
              />
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          {/* Profilim Section */}
          <View style={styles.profileContainer}>
            <Text style={[Typography.styles.h6Medium, styles.profileTitle]}>
              Profilim
            </Text>
          </View>

          <View style={styles.menuContainer}>
            <MenuItem title="Kişisel Bilgilerim" onPress={handlePersonalInfo} />
            <MenuItem title="Bebeklerim" onPress={handleBabies} />
            <MenuItem
              title="Okuma Listem"
              onPress={handleReadingList}
              isLast={true}
            />
          </View>

          {/* Hesabım Section */}
          <View style={styles.sectionContainer}>
            <Text style={[Typography.styles.h6Medium, styles.sectionTitle]}>
              Hesabım
            </Text>
            <View style={styles.menuContainer}>
              <MenuItem
                title="Şifremi Değiştir"
                onPress={handleChangePassword}
                isLast={true}
              />
              <TouchableOpacity
                style={styles.logoutItem}
                onPress={handleLogoutPress}
                activeOpacity={0.7}
              >
                <Text style={[Typography.styles.h7Medium, styles.logoutText]}>
                  Çıkış Yap
                </Text>
                <Logout width={24} height={24} style={styles.logoutIcon} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer Links */}
          <View style={styles.subContent}>
            <TouchableOpacity onPress={handleUserAgreement} activeOpacity={0.7}>
              <Text style={styles.linkText}>Kullanıcı Sözleşmesi</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handlePrivacyPolicy} activeOpacity={0.7}>
              <Text style={styles.linkText}>Gizlilik Sözleşmesi</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Logout Modal */}
      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="slide"
        onRequestClose={handleCancelLogout}
        statusBarTranslucent={true}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackground}
            activeOpacity={1}
            onPress={handleCancelLogout}
          />
          <View style={styles.modalContent}>
            <Text style={[Typography.styles.h6Medium, styles.modalTitle]}>
              Çıkış Yapmak İstediğinize
            </Text>
            <Text style={[Typography.styles.h6Medium, styles.modalTitle]}>
              Emin Misiniz?
            </Text>

            <View style={styles.modalButtons}>
              <CustomButton
                title="Çıkış Yap"
                variant="active"
                onPress={handleConfirmLogout}
                style={styles.modalButton}
                textStyle={[styles.modalButtonText, { color: "white" }]}
              />

              <View style={styles.gradientBorderWrapper}>
                <LinearGradient
                  colors={["#6781F5", "#54A2FE"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.gradientBorder}
                >
                  <CustomButton
                    title="Vazgeç"
                    variant="off"
                    onPress={handleCancelLogout}
                    style={styles.gradientBorderButton}
                    textStyle={[styles.modalButtonText, { color: "#469bfcff" }]}
                  />
                </LinearGradient>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />

      <StatusBar
        backgroundColor="transparent"
        barStyle="dark-content"
        translucent
      />
    </View>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  gradientContainer: {
    width: screenWidth,
    height: moderateScale(150) + (Platform.OS === "ios" ? 44 : 24),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 16,
  },
  bottomSafeArea: {
    flex: 0,
    backgroundColor: "#FAFAFA",
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: verticalScale(20),
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  header: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: moderateScale(16),
    marginTop: moderateScale(-24),
  },
  title: {
    color: "#3A3A3A",
  },
  arrowleftIcon: {
    fill: Colors.neutral?.[500] || "#666",
  },
  notificationfillIcon: {
    fill: Colors.neutral?.[500] || "#666",
  },
  profileContainer: {
    marginTop: moderateScale(50),
    marginBottom: moderateScale(8),
  },
  profileTitle: {
    color: "#464646",
  },
  sectionContainer: {
    marginTop: moderateScale(16),
  },
  sectionTitle: {
    color: "#464646",
    marginBottom: moderateScale(8),
  },
  menuContainer: {
    backgroundColor: "white",
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EFEFEF",
  },
  lastMenuItem: {
    borderBottomWidth: 0,
  },
  menuText: {
    ...Typography.styles.bodyLargeRegular,
    color: "#2B323A",
    flex: 1,
  },
  arrowRightIcon: {
    fill: Colors.neutral?.[500] || "#666",
  },
  logoutItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
  },
  logoutText: {
    color: "#D03E3E",
    flex: 1,
  },
  logoutIcon: {
    fill: "#D03E3E",
  },
  subContent: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    marginTop: moderateScale(120),
    gap: moderateScale(12),
  },
  linkText: {
    ...Typography.styles.bodyMediumRegular,
    color: Colors.neutral?.[500] || "#666",
    fontSize: moderateScale(14),
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalBackground: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    alignItems: "center",
    paddingBottom: 24 + (Platform.OS === "ios" ? 34 : 24),
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    color: "#2B323A",
    textAlign: "center",
    lineHeight: moderateScale(24),
  },
  modalButtons: {
    width: "100%",
    marginTop: moderateScale(24),
    gap: moderateScale(12),
  },
  modalButton: {
    width: "100%",
  },
  modalButtonText: {
    ...Typography.styles.h5Medium,
    textAlign: "center",
  },
  gradientBorderWrapper: {
    width: "100%",
  },
  gradientBorder: {
    borderRadius: 24,
    padding: 0.5,
  },
  gradientBorderButton: {
    backgroundColor: "white",
    borderRadius: 23.5,
    margin: 0,
    borderWidth: 0,
  },
});
