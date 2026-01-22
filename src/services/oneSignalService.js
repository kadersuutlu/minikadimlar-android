// services/oneSignalService.js
// OneSignal Push Notification Servisi

import { Platform } from "react-native";
import { OneSignal } from "react-native-onesignal";
import Constants from "expo-constants";
import AsyncStorage from "@react-native-async-storage/async-storage";

// OneSignal App ID
const ONESIGNAL_APP_ID =
  Constants.expoConfig?.extra?.oneSignalAppId ||
  "c7e4a053-6fc1-4384-ad50-60777d428356";

/**
 * OneSignal'i başlat
 * App.js veya başlangıç noktasında çağrılmalı
 */
export const initializeOneSignal = () => {
  try {
    console.log("🔔 OneSignal başlatılıyor...");

    // OneSignal'i başlat
    OneSignal.initialize(ONESIGNAL_APP_ID);

    // iOS için notification izni iste
    if (Platform.OS === "ios") {
      OneSignal.Notifications.requestPermission(true);
    }

    // Android için notification izni iste
    if (Platform.OS === "android") {
      OneSignal.Notifications.requestPermission(true);
    }

    console.log("✅ OneSignal başlatıldı");
  } catch (error) {
    console.error("❌ OneSignal başlatma hatası:", error);
  }
};

/**
 * Bildirim izinlerini kontrol et
 */
export const checkNotificationPermission = async () => {
  try {
    const permission = await OneSignal.Notifications.getPermissionAsync();
    console.log("🔔 Bildirim izni:", permission);
    return permission;
  } catch (error) {
    console.error("❌ İzin kontrol hatası:", error);
    return false;
  }
};

/**
 * Bildirim izni iste
 */
export const requestNotificationPermission = async () => {
  try {
    const permission = await OneSignal.Notifications.requestPermission(true);
    console.log("🔔 İzin sonucu:", permission);
    return permission;
  } catch (error) {
    console.error("❌ İzin isteme hatası:", error);
    return false;
  }
};

/**
 * OneSignal Player ID'yi al (backend'e kaydetmek için)
 */
export const getOneSignalPlayerId = async () => {
  try {
    // Subscription ID'yi al
    const deviceState = await OneSignal.User.pushSubscription.getIdAsync();
    console.log("🆔 OneSignal Player ID:", deviceState);
    return deviceState;
  } catch (error) {
    console.error("❌ Player ID alma hatası:", error);
    return null;
  }
};

/**
 * Kullanıcıyı OneSignal'e tanımla (External User ID)
 * Backend'teki userId ile eşleştirme için
 */
export const setExternalUserId = async (userId) => {
  try {
    if (!userId) {
      console.log("⚠️ setExternalUserId: userId yok");
      return;
    }

    await OneSignal.login(String(userId));
    console.log("✅ OneSignal External User ID set edildi:", userId);
  } catch (error) {
    console.error("❌ External User ID set hatası:", error);
  }
};

/**
 * External User ID'yi temizle (logout sırasında)
 */
export const clearExternalUserId = async () => {
  try {
    await OneSignal.logout();
    console.log("✅ OneSignal External User ID temizlendi");
  } catch (error) {
    console.error("❌ External User ID temizleme hatası:", error);
  }
};

/**
 * Bildirim tıklama handler'ı ayarla
 * @param {Function} onNotificationClick - Bildirim tıklandığında çağrılacak fonksiyon
 */
export const setNotificationClickHandler = (onNotificationClick) => {
  try {
    OneSignal.Notifications.addEventListener("click", (event) => {
      console.log("🔔 Bildirime tıklandı:", event);

      // Bildirim data'sını al
      const notification = event.notification;
      const data = notification.additionalData;

      // Handler'ı çağır
      if (onNotificationClick && typeof onNotificationClick === "function") {
        onNotificationClick(notification, data);
      }
    });

    console.log("✅ Bildirim click handler ayarlandı");
  } catch (error) {
    console.error("❌ Click handler ayarlama hatası:", error);
  }
};

/**
 * Bildirim alındığında handler'ı ayarla
 * @param {Function} onNotificationReceived - Bildirim alındığında çağrılacak fonksiyon
 */
export const setNotificationReceivedHandler = (onNotificationReceived) => {
  try {
    OneSignal.Notifications.addEventListener(
      "foregroundWillDisplay",
      (event) => {
        console.log("🔔 Bildirim alındı (foreground):", event);

        const notification = event.notification;

        // Handler'ı çağır
        if (
          onNotificationReceived &&
          typeof onNotificationReceived === "function"
        ) {
          onNotificationReceived(notification);
        }

        // Bildirimi göster
        event.getNotification().display();
      },
    );

    console.log("✅ Bildirim received handler ayarlandı");
  } catch (error) {
    console.error("❌ Received handler ayarlama hatası:", error);
  }
};

/**
 * Tag'leri ayarla (kullanıcı segmentasyonu için)
 * Örnek: { "baby_age": "0-3", "premium": "true" }
 */
export const setUserTags = async (tags) => {
  try {
    await OneSignal.User.addTags(tags);
    console.log("✅ OneSignal tags set edildi:", tags);
  } catch (error) {
    console.error("❌ Tags set hatası:", error);
  }
};

/**
 * Bildirim badge sayısını temizle (iOS)
 */
export const clearBadge = async () => {
  try {
    if (Platform.OS === "ios") {
      await OneSignal.Notifications.clearAll();
      console.log("✅ Badge temizlendi");
    }
  } catch (error) {
    console.error("❌ Badge temizleme hatası:", error);
  }
};

/**
 * Test bildirimi gönder (development için)
 */
export const sendTestNotification = async () => {
  try {
    const playerId = await getOneSignalPlayerId();
    console.log("🔔 Test bildirimi gönderiliyor:", playerId);

    // Test notification - Backend'den göndermek daha iyi
    console.log("ℹ️ Test bildirimi backend'den gönderilmeli");
  } catch (error) {
    console.error("❌ Test notification hatası:", error);
  }
};

export default {
  initializeOneSignal,
  checkNotificationPermission,
  requestNotificationPermission,
  getOneSignalPlayerId,
  setExternalUserId,
  clearExternalUserId,
  setNotificationClickHandler,
  setNotificationReceivedHandler,
  setUserTags,
  clearBadge,
  sendTestNotification,
};
