// screens/ProfileScreen.js
import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  Platform,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  Modal,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import {
  ButtonVariants,
  ButtonBaseStyles,
  ButtonDimensions,
} from "../constants/CustomButtonStyles";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Components
import CustomButton from "../components/CustomButton";

// Context
import { useAuth } from "../context/AuthContext";

// Icons
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import ArrowRight from "../../assets/icons/ArrowRight.svg";
import Notification from "../../assets/icons/Notification.svg";
import Logout from "../../assets/icons/Logout.svg";

const ProfileScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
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

  // Navigation handlers
  const handlePersonalInfo = () => navigation.navigate("PersonalInfo");
  const handleBabies = () => navigation.navigate("Babies");
  const handleReadingList = () => navigation.navigate("ReadingList");
  const handleChangePassword = () => navigation.navigate("ChangePassword");
  const handleUserAgreement = () => navigation.navigate("UserAgreement");
  const handlePrivacyPolicy = () => navigation.navigate("PrivacyPolicy");

  // Menu item component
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
        colors={palette.gradients.gradient4 || ["#FDE0FF", "#D6E4FF"]}
        style={[
          styles.gradientContainer,
          { height: moderateScale(140) + (Platform.OS === "ios" ? 44 : 24) },
        ]}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
              <ArrowLeft width={28} height={28} style={styles.arrowLeftIcon} />
            </TouchableOpacity>
            <View>
              <Text style={styles.title}>Profil</Text>
            </View>
            <View>
              <Notification
                width={32}
                height={32}
                style={styles.notificationIcon}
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
        {/* Main Content */}
        <View style={styles.content}>
          {/* Profilim Section */}
          <View style={styles.profileContainer}>
            <Text style={styles.profileTitle}>Profilim</Text>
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
            <Text style={styles.sectionTitle}>Hesabım</Text>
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
                <Text style={styles.logoutText}>Çıkış Yap</Text>
                <Logout width={24} height={24} style={styles.logoutIcon} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Footer Links - content dışına taşındı */}
        <View style={styles.subContent}>
          <TouchableOpacity onPress={handleUserAgreement} activeOpacity={0.7}>
            <Text style={styles.linkText}>Kullanıcı Sözleşmesi</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handlePrivacyPolicy} activeOpacity={0.7}>
            <Text style={styles.linkText}>Gizlilik Sözleşmesi</Text>
          </TouchableOpacity>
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
          <View
            style={[
              styles.modalContent,
              { paddingBottom: 24 + (Platform.OS === "ios" ? 34 : 24) },
            ]}
          >
            <Text style={styles.modalTitle}>Çıkış Yapmak İstediğinize</Text>
            <Text style={styles.modalTitle}>Emin Misiniz?</Text>

            <View style={styles.modalButtons}>
              <CustomButton
                title="Çıkış Yap"
                variant="active"
                onPress={handleConfirmLogout}
                style={styles.modalButton}
                textStyle={styles.modalButtonText}
              />

              <View style={styles.gradientBorderWrapper}>
                <LinearGradient
                  colors={palette.gradients.gradient1}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.gradientBorder}
                >
                  <CustomButton
                    title="Vazgeç"
                    variant="off"
                    onPress={handleCancelLogout}
                    style={styles.gradientBorderButton}
                    textStyle={styles.cancelButtonText}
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
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  gradientContainer: {
    width: "100%",
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: scale(16),
  },
  bottomSafeArea: {
    flex: 0,
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: verticalScale(20),
    justifyContent: "space-between",
  },
  content: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(16),
  },

  // Header
  header: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: moderateScale(30),
  },
  title: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
  },
  arrowLeftIcon: {
    fill: palette.gray500,
    borderColor: palette.gray500,
    borderWidth: 1.5,
  },
  notificationIcon: {
    fill: palette.gray500,
  },

  // Profile Section
  profileContainer: {
    marginTop: moderateScale(50),
    marginBottom: moderateScale(8),
  },
  profileTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
  },
  sectionContainer: {
    marginTop: moderateScale(16),
  },
  sectionTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray600,
    marginBottom: moderateScale(8),
  },

  // Menu
  menuContainer: {
    backgroundColor: palette.white,
    borderRadius: scale(12),
    paddingHorizontal: scale(16),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: palette.gray50 || "#EFEFEF",
  },
  lastMenuItem: {
    borderBottomWidth: 0,
  },
  menuText: {
    ...TextStyles.bodyLargeRegular,
    color: palette.gray600,
    flex: 1,
  },
  arrowRightIcon: {
    fill: palette.gray500,
  },

  // Logout
  logoutItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: verticalScale(16),
  },
  logoutText: {
    ...TextStyles.h7Medium,
    color: palette.red || "#D03E3E",
    flex: 1,
  },
  logoutIcon: {
    fill: palette.red || "#D03E3E",
  },

  // Footer Links
  subContent: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(-4), // ← 145'ten 32'ye düşür

    gap: moderateScale(12),
  },
  linkText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray500,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.56)",
  },
  modalBackground: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: palette.white,
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    padding: scale(16),
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    ...TextStyles.h6SemiBold,
    color: palette.gray500,
    textAlign: "center",
  },
  modalButtons: {
    width: "100%",
    marginTop: moderateScale(24),
    gap: moderateScale(16),
  },

  modalButtonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
    textAlign: "center",
  },
  gradientBorderWrapper: {
    width: "100%",
  },
  gradientBorder: {
    borderRadius: scale(24),
    padding: 0.5,
    borderColor: palette.gradients.gradient1,
  },
  gradientBorderButton: {
    backgroundColor: palette.white,
    borderRadius: scale(24),
    margin: 0,
    borderWidth: 0.5,
  },
  cancelButtonText: {
    ...TextStyles.h6Medium,
    color: palette.blue500,
    textAlign: "center",
  },
});
