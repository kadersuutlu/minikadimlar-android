import React, { useState, useCallback, useEffect } from "react";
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
  ActivityIndicator,
  Linking,
  Alert,
  AppState,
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

// Services
import {
  checkNotificationPermission,
  requestNotificationPermission,
} from "../services/oneSignalService";

// Icons
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import ArrowRight from "../../assets/icons/ArrowRight.svg";
import Notification from "../../assets/icons/Notification.svg";
import Logout from "../../assets/icons/Logout.svg";
import Warning from "../../assets/icons/Warning.svg";

const ProfileScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const {
    logout,
    getUnreadNotificationCount,
    deleteAccount,
    registerDeviceToken,
  } = useAuth();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [notificationGranted, setNotificationGranted] = useState(false);
  const [isSyncingNotification, setIsSyncingNotification] = useState(false);

  const updateNotificationStatus = useCallback(async () => {
    try {
      const hasPermission = await checkNotificationPermission();
      setNotificationGranted(hasPermission);
      if (hasPermission && registerDeviceToken) {
        registerDeviceToken().catch(() => {});
      }
      return hasPermission;
    } catch {
      return false;
    }
  }, [registerDeviceToken]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        updateNotificationStatus();
      }
    });
    updateNotificationStatus();
    return () => subscription.remove();
  }, [updateNotificationStatus]);

  const handleOpenNotificationSettings = async () => {
    await updateNotificationStatus();
    setShowNotificationModal(true);
  };

  const handleToggleNotification = async () => {
    setIsSyncingNotification(true);
    try {
      if (notificationGranted) {
        Alert.alert(
          "Bildirim Ayarları",
          "Bildirim tercihlerini düzenlemek için cihaz ayarlarına yönlendirileceksiniz.",
          [
            { text: "Vazgeç", style: "cancel" },
            { text: "Ayarları Aç", onPress: () => Linking.openSettings() },
          ],
        );
      } else {
        const granted = await requestNotificationPermission();
        if (granted) {
          setNotificationGranted(true);
          if (registerDeviceToken) await registerDeviceToken();
          Alert.alert("Başarılı", "Bildirim izni başarıyla açıldı.");
        } else {
          Alert.alert(
            "Cihaz İzni Gerekli",
            "Cihazınızda bildirimler kapalı. Ayarlar ekranından bildirimlere izin verebilirsiniz.",
            [
              { text: "Vazgeç", style: "cancel" },
              { text: "Ayarları Aç", onPress: () => Linking.openSettings() },
            ],
          );
        }
      }
    } catch (e) {
      console.warn("handleToggleNotification error:", e);
    } finally {
      setIsSyncingNotification(false);
    }
  };

  const handleDirectOpenSettings = () => {
    Linking.openSettings();
  };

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
    setIsLoggingOut(true);
    setShowLogoutModal(false);

    try {
      await logout();
    } catch (error) {
      console.error("❌ Logout hatası:", error);
    } finally {
      setIsLoggingOut(false);
    }
  }, [logout]);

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
      const result = await deleteAccount();
      setIsDeletingAccount(false);
      setShowDeleteModal(false);
      if (!result?.success) {
        Alert.alert(
          "Hesap Silinemedi",
          result?.error ||
            "Hesabınız silinirken bir hata oluştu. Lütfen tekrar deneyin.",
        );
        return;
      }
      navigation.reset({
        index: 0,
        routes: [{ name: "SignUpSignIn" }],
      });
    } catch (error) {
      console.error("❌ Hesap silme hatası:", error);
      setIsDeletingAccount(false);
      setShowDeleteModal(false);
      Alert.alert("Hata", "Hesap silinirken beklenmeyen bir hata oluştu.");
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
  const handleUserAgreement = () =>
    Linking.openURL("https://minikadimlar.site/kullanim-kosullari");
  const handlePrivacyPolicy = () =>
    Linking.openURL("https://minikadimlar.site/gizlilik-politikasi.html");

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
                testID="profile_notification_settings_button"
                accessibilityLabel="profile_notification_settings_button"
                title="Bildirim Ayarları"
                onPress={handleOpenNotificationSettings}
              />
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
                <Text style={styles.logoutText}>{"Çıkış Yap"}</Text>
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
              {isDeletingAccount ? (
                <ActivityIndicator size="small" color={palette.gray500} />
              ) : (
                <Text style={styles.deleteAccountText}>Hesabı Sil</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Footer Links */}
          <View style={styles.subContent}>
            <TouchableOpacity onPress={handlePrivacyPolicy} activeOpacity={0.7}>
              <Text style={styles.linkText}>Gizlilik Politikası</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleUserAgreement} activeOpacity={0.7}>
              <Text style={styles.linkText}>Kullanım Koşulları</Text>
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
                title={"Çıkış Yap"}
                variant="active"
                onPress={handleConfirmLogout}
                style={styles.modalButton}
                textStyle={styles.modalButtonText}
                loading={isLoggingOut}
                disabled={isLoggingOut}
              />

              <CustomButton
                testID="logout_confirm_cancel_button"
                accessibilityLabel="logout_confirm_cancel_button"
                title="Vazgeç"
                variant="variant4"
                onPress={handleCancelLogout}
                disabled={isLoggingOut}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Account Modal */}
      <Modal
        visible={showDeleteModal}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCancelDeleteAccount}
        statusBarTranslucent={true}
      >
        <View style={styles.deleteModalOverlay}>
          <View style={styles.deleteModalContent}>
            <View style={styles.warningIconContainer}>
              <Warning width={scale(44)} height={scale(44)} />
            </View>
            <Text
              testID="delete_account_confirm_title"
              accessibilityLabel="delete_account_confirm_title"
              style={styles.deleteModalTitle}
            >
              Silmek istediğine emin misin?
            </Text>
            <Text style={styles.deleteModalSubtitle}>
              Bu işlem geri alınmaz!
            </Text>
            <View style={styles.deleteModalButtons}>
              <TouchableOpacity
                testID="delete_account_confirm_button"
                accessibilityLabel="delete_account_confirm_button"
                style={styles.deleteButtonOutlined}
                onPress={handleConfirmDeleteAccount}
                activeOpacity={0.7}
                disabled={isDeletingAccount}
              >
                {isDeletingAccount ? (
                  <ActivityIndicator color="rgb(87, 158, 252)" size="small" />
                ) : (
                  <Text style={styles.deleteButtonOutlinedText}>Sil</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                testID="delete_account_cancel_button"
                accessibilityLabel="delete_account_cancel_button"
                style={styles.cancelButtonFilled}
                onPress={handleCancelDeleteAccount}
                activeOpacity={0.7}
                disabled={isDeletingAccount}
              >
                <LinearGradient
                  colors={["#6781F5", "#54A2FE"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.cancelButtonGradient}
                >
                  <Text style={styles.cancelButtonFilledText}>Vazgeç</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Notification Settings Modal */}
      <Modal
        visible={showNotificationModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowNotificationModal(false)}
        statusBarTranslucent={true}
      >
        <View style={styles.notificationModalOverlay}>
          <View style={styles.notificationModalContent}>
            <View style={styles.notificationIconContainer}>
              <LinearGradient
                colors={["#F7EDF5", "#E8F3FD", "#EAFBF3"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.notificationIconCircle}
              >
                <Notification width={scale(32)} height={scale(32)} />
              </LinearGradient>
            </View>

            <Text
              testID="notification_settings_modal_title"
              accessibilityLabel="notification_settings_modal_title"
              style={styles.notificationModalTitle}
            >
              Bildirim Ayarları
            </Text>
            <Text style={styles.notificationModalSubtitle}>
              Hatırlatıcı, aşı, ilaç ve randevu bildirimlerini yönetin.
            </Text>

            {/* Status Card */}
            <View style={styles.notificationCard}>
              <View style={styles.notificationCardLeft}>
                <Text style={styles.notificationCardTitle}>
                  Cihaz Bildirim İzni
                </Text>
                <Text style={styles.notificationCardDesc}>
                  {notificationGranted
                    ? "Bildirimler aktif, hatırlatıcıları alıyorsunuz."
                    : "Bildirimler kapalı, hatırlatıcı alamazsınız."}
                </Text>
              </View>
              <View
                style={[
                  styles.notificationBadge,
                  notificationGranted
                    ? styles.notificationBadgeActive
                    : styles.notificationBadgeInactive,
                ]}
              >
                <Text
                  style={[
                    styles.notificationBadgeText,
                    notificationGranted
                      ? styles.notificationBadgeTextActive
                      : styles.notificationBadgeTextInactive,
                  ]}
                >
                  {notificationGranted ? "Açık" : "Kapalı"}
                </Text>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.notificationModalButtons}>
              {!notificationGranted ? (
                <TouchableOpacity
                  testID="notification_grant_button"
                  accessibilityLabel="notification_grant_button"
                  style={styles.notificationPrimaryButton}
                  onPress={handleToggleNotification}
                  activeOpacity={0.7}
                  disabled={isSyncingNotification}
                >
                  <LinearGradient
                    colors={["#6781F5", "#54A2FE"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.notificationPrimaryGradient}
                  >
                    {isSyncingNotification ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <Text style={styles.notificationPrimaryText}>
                        Bildirim İznini Aç
                      </Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  testID="notification_sync_button"
                  accessibilityLabel="notification_sync_button"
                  style={styles.notificationPrimaryButton}
                  onPress={async () => {
                    setIsSyncingNotification(true);
                    try {
                      if (registerDeviceToken) await registerDeviceToken();
                      Alert.alert(
                        "Başarılı",
                        "Bildirim senkronizasyonu güncellendi.",
                      );
                    } finally {
                      setIsSyncingNotification(false);
                    }
                  }}
                  activeOpacity={0.7}
                  disabled={isSyncingNotification}
                >
                  <LinearGradient
                    colors={["#6781F5", "#54A2FE"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.notificationPrimaryGradient}
                  >
                    {isSyncingNotification ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <Text style={styles.notificationPrimaryText}>
                        Bildirimleri Senkronize Et
                      </Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                testID="notification_open_settings_button"
                accessibilityLabel="notification_open_settings_button"
                style={styles.notificationSecondaryButton}
                onPress={handleDirectOpenSettings}
                activeOpacity={0.7}
              >
                <Text style={styles.notificationSecondaryText}>
                  Cihaz Ayarlarını Aç
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                testID="notification_close_button"
                accessibilityLabel="notification_close_button"
                style={styles.notificationCloseButton}
                onPress={() => setShowNotificationModal(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.notificationCloseText}>Kapat</Text>
              </TouchableOpacity>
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
  notificationBadge: {
    position: "absolute",
    top: scale(4),
    right: scale(3),
    width: scale(12),
    height: scale(12),
    borderRadius: scale(6),
    elevation: 4,
  },
  deleteModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  deleteModalContent: {
    backgroundColor: palette.white,
    borderRadius: scale(24),
    padding: scale(20),
    width: "90%",
    alignItems: "center",
  },
  warningIconContainer: {
    marginBottom: VerticalSpacing.md,
  },
  deleteModalTitle: {
    ...TextStyles.bodyLargeMedium,
    color: palette.gray500,
    marginBottom: VerticalSpacing.xs,
    textAlign: "center",
  },
  deleteModalSubtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    marginBottom: VerticalSpacing.lg,
    textAlign: "center",
  },
  deleteModalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: scale(12),
  },
  deleteButtonOutlined: {
    flex: 1,
    borderWidth: 1,
    borderColor: "rgb(87, 158, 252)",
    borderRadius: scale(12),
    height: verticalScale(44),
    alignItems: "center",
    justifyContent: "center",
  },
  deleteButtonOutlinedText: {
    ...TextStyles.bodyMediumMedium,
    color: "rgb(87, 158, 252)",
  },
  cancelButtonFilled: {
    flex: 1,
    height: verticalScale(44),
  },
  cancelButtonGradient: {
    flex: 1,
    borderRadius: scale(12),
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonFilledText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.white,
  },
  notificationModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  notificationModalContent: {
    backgroundColor: palette.white,
    borderRadius: scale(24),
    padding: scale(20),
    width: "90%",
    alignItems: "center",
  },
  notificationIconContainer: {
    marginBottom: VerticalSpacing.md,
  },
  notificationIconCircle: {
    width: scale(64),
    height: scale(64),
    borderRadius: scale(32),
    justifyContent: "center",
    alignItems: "center",
  },
  notificationModalTitle: {
    ...TextStyles.bodyLargeMedium,
    color: palette.gray500,
    marginBottom: VerticalSpacing.xs,
    textAlign: "center",
  },
  notificationModalSubtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    marginBottom: VerticalSpacing.lg,
    textAlign: "center",
  },
  notificationCard: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F9FAFB",
    borderRadius: scale(16),
    padding: scale(14),
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: VerticalSpacing.lg,
  },
  notificationCardLeft: {
    flex: 1,
    marginRight: scale(10),
  },
  notificationCardTitle: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray500,
    marginBottom: scale(2),
  },
  notificationCardDesc: {
    ...TextStyles.captionRegular,
    color: palette.gray400,
  },
  notificationBadge: {
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    borderRadius: scale(12),
  },
  notificationBadgeActive: {
    backgroundColor: "#EAFBF3",
  },
  notificationBadgeInactive: {
    backgroundColor: "#FEE2E2",
  },
  notificationBadgeText: {
    ...TextStyles.captionMedium,
  },
  notificationBadgeTextActive: {
    color: "#059669",
  },
  notificationBadgeTextInactive: {
    color: "#DC2626",
  },
  notificationModalButtons: {
    width: "100%",
    gap: scale(10),
  },
  notificationPrimaryButton: {
    width: "100%",
    height: verticalScale(44),
  },
  notificationPrimaryGradient: {
    flex: 1,
    borderRadius: scale(12),
    alignItems: "center",
    justifyContent: "center",
  },
  notificationPrimaryText: {
    ...TextStyles.bodyMediumMedium,
    color: palette.white,
  },
  notificationSecondaryButton: {
    width: "100%",
    borderWidth: 1,
    borderColor: "rgb(87, 158, 252)",
    borderRadius: scale(12),
    height: verticalScale(44),
    alignItems: "center",
    justifyContent: "center",
  },
  notificationSecondaryText: {
    ...TextStyles.bodyMediumMedium,
    color: "rgb(87, 158, 252)",
  },
  notificationCloseButton: {
    width: "100%",
    height: verticalScale(36),
    alignItems: "center",
    justifyContent: "center",
  },
  notificationCloseText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
  },
});
