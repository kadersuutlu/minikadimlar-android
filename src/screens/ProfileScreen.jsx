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
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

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
  const insets = useSafeAreaInsets();
  const { logout, getUnreadNotificationCount, deleteAccount } = useAuth();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleNotificationPress = () => {
    navigation.navigate("Notifications");
  };

  const handleLogoutPress = useCallback(() => {
    console.log("Logout press triggered");
    setShowLogoutModal(true);
  }, []);

  const handleConfirmLogout = useCallback(async () => {
    console.log("Confirm logout triggered");
    setIsLoggingOut(true);

    try {
      setShowLogoutModal(false);

      await new Promise((resolve) => setTimeout(resolve, 300));

      const result = await logout();

      if (result.success) {
        console.log("✅ Logout başarılı");

        navigation.reset({
          index: 0,
          routes: [{ name: "SignUpSignIn" }],
        });
      } else {
        console.error("❌ Logout hatası:", result.error);

        setIsLoggingOut(false);
      }
    } catch (error) {
      console.error("❌ Logout catch hatası:", error);

      setShowLogoutModal(false);
      setIsLoggingOut(false);
    }
  }, [logout, navigation]);

  const handleCancelLogout = useCallback(() => {
    console.log("Cancel logout triggered");
    setShowLogoutModal(false);
  }, []);

  const handleDeleteAccountPress = useCallback(() => {
    setShowDeleteModal(true);
  }, []);

  const handleConfirmDeleteAccount = useCallback(async () => {
    setIsDeletingAccount(true);
    try {
      setShowDeleteModal(false);
      await new Promise((resolve) => setTimeout(resolve, 300));

      // TODO: Backend endpoint hazır olduğunda aşağıdaki satırları aç
      // const result = await deleteAccount();
      // if (!result.success) {
      //   console.error("❌ Hesap silme hatası:", result.error);
      //   setIsDeletingAccount(false);
      //   return;
      // }

      // Şimdilik sadece local verileri temizleyip yönlendir
      await deleteAccount();

      navigation.reset({
        index: 0,
        routes: [{ name: "SignUpSignIn" }],
      });
    } catch (error) {
      console.error("❌ Hesap silme hatası:", error);
      setShowDeleteModal(false);
      setIsDeletingAccount(false);
    }
  }, [deleteAccount, navigation]);

  const handleCancelDeleteAccount = useCallback(() => {
    setShowDeleteModal(false);
  }, []);

  // Navigation handlers
  const handlePersonalInfo = () => navigation.navigate("PersonalInfo");
  const handleBabies = () => navigation.navigate("Babies");
  const handleReadingList = () => navigation.navigate("ReadingListSaved");
  const handleChangePassword = () => navigation.navigate("ChangePassword");
  const handleUserAgreement = () => navigation.navigate("UserAgreement");
  const handlePrivacyPolicy = () => navigation.navigate("PrivacyPolicy");

  // Menu item component
  const MenuItem = ({ title, onPress, isLast = false, testID }) => (
    <TouchableOpacity
      testID={testID}
      accessibilityLabel={testID}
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
              <Text
                testID="profile_title"
                accessibilityLabel="profile_title"
                style={styles.title}
              >
                Profil
              </Text>
            </View>
            <View>
              <TouchableOpacity
                onPress={handleNotificationPress}
                activeOpacity={0.7}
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
            <MenuItem
              testID="profile_personal_info_button"
              accessibilityLabel="profile_personal_info_button"
              title="Kişisel Bilgilerim"
              onPress={handlePersonalInfo}
            />
            <MenuItem
              testID="profile_my_babies_button"
              accessibilityLabel="profile_my_babies_button"
              title="Bebeklerim"
              onPress={handleBabies}
            />
            <MenuItem
              testID="profile_reading_list_button"
              accessibilityLabel="profile_reading_list_button"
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
                testID="profile_change_password_button"
                accessibilityLabel="profile_change_password_button"
                title="Şifremi Değiştir"
                onPress={handleChangePassword}
                isLast={true}
              />
              <TouchableOpacity
                testID="profile_logout_button"
                accessibilityLabel="profile_logout_button"
                style={styles.logoutItem}
                onPress={handleLogoutPress}
                activeOpacity={0.7}
                disabled={isLoggingOut}
              >
                <Text style={styles.logoutText}>
                  {isLoggingOut ? "Çıkış Yapılıyor..." : "Çıkış Yap"}
                </Text>
                <Logout width={24} height={24} style={styles.logoutIcon} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={{ marginBottom: HorizontalSpacing.md }}>
          {/* Delete Account Content */}
          <View style={styles.deleteAccountContainer}>
            <TouchableOpacity
              testID="profile_delete_account_button"
              accessibilityLabel="profile_delete_account_button"
              style={styles.deleteAccountButton}
              onPress={handleDeleteAccountPress}
              activeOpacity={0.7}
              disabled={isDeletingAccount}
            >
              <Text style={styles.deleteAccountText}>
                {isDeletingAccount ? "Hesap Siliniyor..." : "Hesabı Sil"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Footer Links */}
          <View style={styles.subContent}>
            <TouchableOpacity onPress={handleUserAgreement} activeOpacity={0.7}>
              <Text
                testID="profile_user_agreement_text"
                accessibilityLabel="profile_user_agreement_text"
                style={styles.linkText}
              >
                Kullanıcı Sözleşmesi
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handlePrivacyPolicy} activeOpacity={0.7}>
              <Text
                testID="profile_privacy_policy_text"
                accessibilityLabel="profile_privacy_policy_text"
                style={styles.linkText}
              >
                Gizlilik Sözleşmesi
              </Text>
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
          <View
            style={[
              styles.modalContent,
              {
                paddingBottom:
                  insets.bottom > 0
                    ? insets.bottom + VerticalSpacing.md
                    : VerticalSpacing.xl,
              },
            ]}
          >
            <Text
              testID="logout_confirm_title"
              accessibilityLabel="logout_confirm_title"
              style={styles.modalTitle}
            >
              Çıkış Yapmak İstediğinize
            </Text>
            <Text style={styles.modalTitle}>Emin Misiniz?</Text>

            <View style={styles.modalButtons}>
              <CustomButton
                testID="logout_confirm_logout_button"
                accessibilityLabel="logout_confirm_logout_button"
                title={isLoggingOut ? "Çıkış Yapılıyor..." : "Çıkış Yap"}
                variant="active"
                onPress={handleConfirmLogout}
                style={styles.modalButton}
                textStyle={styles.modalButtonText}
                disabled={isLoggingOut}
              />

              <View style={styles.gradientBorderWrapper}>
                <LinearGradient
                  colors={palette.gradients.gradient1}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.gradientBorder}
                >
                  <CustomButton
                    testID="logout_confirm_cancel_button"
                    accessibilityLabel="logout_confirm_cancel_button"
                    title="Vazgeç"
                    variant="off"
                    onPress={handleCancelLogout}
                    style={styles.gradientBorderButton}
                    textStyle={styles.cancelButtonText}
                    disabled={isLoggingOut}
                  />
                </LinearGradient>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Account Modal */}
      <Modal
        visible={showDeleteModal}
        transparent={true}
        animationType="slide"
        onRequestClose={handleCancelDeleteAccount}
        statusBarTranslucent={true}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackground}
            activeOpacity={1}
            onPress={handleCancelDeleteAccount}
          />
          <View
            style={[
              styles.modalContent,
              {
                paddingBottom:
                  insets.bottom > 0
                    ? insets.bottom + VerticalSpacing.md
                    : VerticalSpacing.xl,
              },
            ]}
          >
            <Text
              testID="delete_account_confirm_title"
              accessibilityLabel="delete_account_confirm_title"
              style={styles.modalTitle}
            >
              Hesabınızı Silmek İstediğinize
            </Text>
            <Text style={styles.modalTitle}>Emin Misiniz?</Text>

            <View style={styles.modalButtons}>
              <CustomButton
                testID="delete_account_confirm_button"
                accessibilityLabel="delete_account_confirm_button"
                title={isDeletingAccount ? "Hesap Siliniyor..." : "Hesabı Sil"}
                variant="active"
                onPress={handleConfirmDeleteAccount}
                style={[styles.modalButtons, styles.deleteConfirmButton]}
                textStyle={styles.modalButtonText}
                disabled={isDeletingAccount}
              />

              <View style={styles.gradientBorderWrapper}>
                <LinearGradient
                  colors={palette.gradients.gradient1}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.gradientBorder}
                >
                  <CustomButton
                    testID="delete_account_cancel_button"
                    accessibilityLabel="delete_account_cancel_button"
                    title="Vazgeç"
                    variant="off"
                    onPress={handleCancelDeleteAccount}
                    style={styles.gradientBorderButton}
                    textStyle={styles.cancelButtonText}
                    disabled={isDeletingAccount}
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
    paddingHorizontal: HorizontalSpacing.md,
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
    gap: VerticalSpacing.xl,
    paddingBottom: HorizontalSpacing.lg,
    justifyContent: "space-between",
  },
  content: {
    paddingHorizontal: HorizontalSpacing.md,
    paddingTop: VerticalSpacing.md,
  },

  // Header
  header: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: VerticalSpacing["2xl"],
  },
  title: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
  },
  arrowLeftIcon: {
    fill: palette.gray500,
    borderColor: palette.gray500,
  },
  notificationIcon: {
    fill: palette.gray500,
  },

  // Profile Section
  profileContainer: {
    marginTop: VerticalSpacing["4xl"],
    marginBottom: VerticalSpacing.xs,
  },
  profileTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
  },
  sectionContainer: {
    marginTop: VerticalSpacing.md,
  },
  sectionTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray600,
    marginBottom: VerticalSpacing.xs,
  },

  // Menu
  menuContainer: {
    backgroundColor: palette.white,
    borderRadius: scale(12),
    paddingHorizontal: HorizontalSpacing.md,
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
    paddingVertical: VerticalSpacing.md,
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
    paddingVertical: VerticalSpacing.md,
  },
  logoutText: {
    ...TextStyles.h7Medium,
    color: palette.red || "#D03E3E",
    flex: 1,
  },
  logoutIcon: {
    fill: palette.red || "#D03E3E",
  },

  // Delete Account
  deleteAccountContainer: {
    paddingHorizontal: HorizontalSpacing.md,
    marginBottom: VerticalSpacing.lg,
  },
  deleteAccountButton: {
    borderWidth: 1,
    borderColor: palette.gray200 || "#E5E5E5",
    borderRadius: scale(24),
    paddingVertical: VerticalSpacing.xs,
    alignItems: "center",
    backgroundColor: palette.white,
  },
  deleteAccountText: {
    ...TextStyles.bodyLargeRegular,
    color: palette.gray500,
  },
  deleteConfirmButton: {
    backgroundColor: palette.red || "#D03E3E",
  },

  // Footer Links
  subContent: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: -VerticalSpacing["2xs"],
    gap: Gap.md,
  },
  linkText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.blue600,
    textDecorationLine: "underline",
    textDecorationColor: palette.blue600,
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
    padding: HorizontalSpacing.md,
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
    marginTop: VerticalSpacing.xl,
    gap: Gap.md,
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
  notificationBadge: {
    position: "absolute",
    top: scale(4),
    right: scale(3),
    width: scale(12),
    height: scale(12),
    borderRadius: scale(6),
    elevation: 4,
  },
});
