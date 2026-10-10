// src/services/oneSignalService.js
// ✅ v5 SDK uyumlu (react-native-onesignal ^5.2.16)
// ✅ Backend payload format'ına uygun helper eklendi
// ✅ Permission async, error handling iyileştirildi

import { Platform } from "react-native";
import { OneSignal } from "react-native-onesignal";
import Constants from "expo-constants";

// OneSignal App ID
const ONESIGNAL_APP_ID =
  Constants.expoConfig?.extra?.oneSignalAppId ||
  "c7e4a053-6fc1-4384-ad50-60777d428356";

/**
 * OneSignal'i başlat
 * App.js'in en üstünde (component dışında veya ilk useEffect'te) çağrılmalı
 */
export const initializeOneSignal = () => {
  try {
    console.log("🔔 OneSignal başlatılıyor... App ID:", ONESIGNAL_APP_ID);

    // OneSignal'i initialize et
    OneSignal.initialize(ONESIGNAL_APP_ID);

    // Bildirim izni iste (sistem dialog'u çıkar)
    // fallbackToSettings: false yaparak simülatörde veya reddedildiğinde "Open Settings" modalının açılışı kilitlemesini önlüyoruz
    OneSignal.Notifications.requestPermission(false);

    console.log("✅ OneSignal başlatıldı");
  } catch (error) {
    console.error("❌ OneSignal başlatma hatası:", error);
  }
};

/**
 * Bildirim izni durumunu kontrol et
 * @returns {Promise<boolean>} izin var mı yok mu
 */
export const checkNotificationPermission = async () => {
  try {
    const hasPermission = await OneSignal.Notifications.getPermissionAsync();
    console.log("🔔 Bildirim izni:", hasPermission);
    return hasPermission;
  } catch (error) {
    console.error("❌ İzin kontrol hatası:", error);
    return false;
  }
};

/**
 * Bildirim izni iste
 * @returns {Promise<boolean>} kullanıcı izin verdi mi
 */
export const requestNotificationPermission = async () => {
  try {
    const result = await OneSignal.Notifications.requestPermission(true);
    console.log("🔔 İzin sonucu:", result);
    return result;
  } catch (error) {
    console.error("❌ İzin isteme hatası:", error);
    return false;
  }
};

/**
 * OneSignal Subscription/Player ID'yi al
 * Backend'e device token register için kullanılır
 *
 * v5 SDK'da: OneSignal.User.pushSubscription.getIdAsync()
 *
 * @returns {Promise<string|null>}
 */
export const getOneSignalPlayerId = async () => {
  try {
    // v5 SDK — async metod
    const id = await OneSignal.User.pushSubscription.getIdAsync();

    if (!id) {
      console.warn(
        "⚠️ OneSignal Player ID henüz hazır değil (kullanıcı izin vermemiş olabilir)",
      );
      return null;
    }

    console.log("🆔 OneSignal Player ID:", id);
    return id;
  } catch (error) {
    console.error("❌ Player ID alma hatası:", error);
    return null;
  }
};

/**
 * Player ID hazır olana kadar bekle (max retries)
 * SDK initialize edildikten hemen sonra ID null olabilir, biraz beklemek gerek
 *
 * @param {number} maxRetries - max deneme sayısı (default: 5)
 * @param {number} delayMs - denemeler arası bekleme (default: 1000ms)
 */
export const getPlayerIdWithRetry = async (maxRetries = 5, delayMs = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    const id = await getOneSignalPlayerId();
    if (id) return id;

    if (i < maxRetries - 1) {
      console.log(
        `⏳ Player ID henüz hazır değil, ${delayMs}ms bekleniyor... (${i + 1}/${maxRetries})`,
      );
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }

  console.warn("⚠️ Player ID alınamadı (timeout)");
  return null;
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
    OneSignal.login(String(userId));
    console.log("✅ OneSignal External User ID set edildi:", userId);
  } catch (error) {
    console.error("❌ External User ID set hatası:", error);
  }
};

/**
 * Subscription değişikliklerini dinle
 */
export const addSubscriptionObserver = (onSubscriptionChange) => {
  try {
    OneSignal.User.pushSubscription.addEventListener("change", (state) => {
      console.log("🔔 OneSignal Push Subscription değişti:", state);
      if (onSubscriptionChange && typeof onSubscriptionChange === "function") {
        onSubscriptionChange(state);
      }
    });
  } catch (error) {
    console.error("❌ Subscription observer hatası:", error);
  }
};

/**
 * External User ID'yi temizle (logout sırasında)
 */
export const clearExternalUserId = async () => {
  try {
    OneSignal.logout();
    console.log("✅ OneSignal External User ID temizlendi");
  } catch (error) {
    console.error("❌ External User ID temizleme hatası:", error);
  }
};

/**
 * Backend'in gönderdiği data alanını parse eder
 *
 * Backend formatı (string):
 *   "{\"sourceType\":\"EVENT\",\"eventId\":1,\"eventType\":\"APPOINTMENT\"}"
 *
 * Parse edilmiş hali (object):
 *   { sourceType: "EVENT", eventId: 1, eventType: "APPOINTMENT" }
 *
 * @param {string|object|null|undefined} data - data alanı
 * @returns {object} - her zaman bir obje döner (boş bile olsa)
 */
export const parseNotificationData = (data) => {
  if (!data) return {};

  // Zaten obje ise direkt dön
  if (typeof data === "object") return data;

  // String ise parse etmeyi dene
  if (typeof data === "string") {
    try {
      return JSON.parse(data);
    } catch (e) {
      console.warn("⚠️ Notification data parse hatası:", e.message);
      return {};
    }
  }

  return {};
};

/**
 * Bildirim type'ını normalize eder (büyük/küçük harf esnek)
 *
 * @param {string} type - "APPOINTMENT", "appointment", "Appointment" vb.
 * @returns {string} - lowercase normalized: "appointment", "reminder", "encouragement"
 */
export const normalizeNotificationType = (type) => {
  if (!type) return "";
  return String(type).toLowerCase().trim();
};

/**
 * Bildirim tıklama handler'ını ayarla
 * App.js'te bir kez çağrılmalı
 *
 * @param {Function} onNotificationClick - (notification, parsedData) => void
 */
export const setNotificationClickHandler = (onNotificationClick) => {
  try {
    OneSignal.Notifications.addEventListener("click", (event) => {
      console.log("🔔 Bildirime tıklandı:", event);

      const notification = event.notification;
      // additionalData hem string hem object olabilir, parse et
      const rawData = notification.additionalData;
      const parsedData = parseNotificationData(rawData);

      console.log("📦 Parse edilmiş data:", parsedData);

      if (onNotificationClick && typeof onNotificationClick === "function") {
        onNotificationClick(notification, parsedData);
      }
    });

    console.log("✅ Bildirim click handler ayarlandı");
  } catch (error) {
    console.error("❌ Click handler ayarlama hatası:", error);
  }
};

/**
 * Foreground'da (uygulama açıkken) bildirim alındığında handler
 * Bildirimi göstermek istiyorsak event.preventDefault() yerine display() çağırırız
 *
 * @param {Function} onNotificationReceived - (notification, parsedData) => void
 */
export const setNotificationReceivedHandler = (onNotificationReceived) => {
  try {
    OneSignal.Notifications.addEventListener(
      "foregroundWillDisplay",
      (event) => {
        console.log("🔔 Foreground bildirim alındı:", event);

        const notification = event.notification;
        const rawData = notification.additionalData;
        const parsedData = parseNotificationData(rawData);

        if (
          onNotificationReceived &&
          typeof onNotificationReceived === "function"
        ) {
          onNotificationReceived(notification, parsedData);
        }

        // Bildirimi yine de sistem tepsisinde göster
        // (event.preventDefault() çağırırsan görünmez)
        event.getNotification().display();
      },
    );

    console.log("✅ Foreground notification handler ayarlandı");
  } catch (error) {
    console.error("❌ Foreground handler ayarlama hatası:", error);
  }
};

/**
 * Tag set et (kullanıcı segmentasyonu için)
 * Örnek: { "baby_age": "0-3", "premium": "true" }
 */
export const setUserTags = async (tags) => {
  try {
    OneSignal.User.addTags(tags);
    console.log("✅ OneSignal tags set edildi:", tags);
  } catch (error) {
    console.error("❌ Tags set hatası:", error);
  }
};

/**
 * Bildirim badge'ini temizle (iOS)
 */
export const clearBadge = async () => {
  try {
    if (Platform.OS === "ios") {
      OneSignal.Notifications.clearAll();
      console.log("✅ Badge temizlendi");
    }
  } catch (error) {
    console.error("❌ Badge temizleme hatası:", error);
  }
};

export default {
  initializeOneSignal,
  checkNotificationPermission,
  requestNotificationPermission,
  getOneSignalPlayerId,
  getPlayerIdWithRetry,
  setExternalUserId,
  clearExternalUserId,
  setNotificationClickHandler,
  setNotificationReceivedHandler,
  parseNotificationData,
  normalizeNotificationType,
  setUserTags,
  clearBadge,
  addSubscriptionObserver,
};
