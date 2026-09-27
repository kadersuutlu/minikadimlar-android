// utils/activeTimerStorage.js
// ============================================================
// Çalışan kronometre (uyku / emzirme) state'i BEBEK BAZLI saklanır.
//
// Eski yapı: "currentSleepId", "timerStartTime", "currentNutritionId" ...
//   gibi global AsyncStorage anahtarları → hangi bebeğe ait olduğu bilinmiyordu.
//   Bebek profili değişince her bebeğin ekranı aynı sayacı gösteriyor, sayaç
//   durdurulunca kayıt (başlatılan bebeğe yazılmasına rağmen) diğer bebeğin
//   listesine ekleniyordu.
//
// Yeni yapı: `activeTimer:<type>:<babyId>` anahtarı → sayaç yalnızca başlatıldığı
//   bebeğin ekranında görünür; her bebeğin kendi sayacı bağımsızdır.
// ============================================================

import AsyncStorage from "@react-native-async-storage/async-storage";

export const ACTIVE_TIMER_TYPES = {
  SLEEP: "sleep",
  NUTRITION: "nutrition",
};

const PREFIX = "activeTimer";
const keyFor = (type, babyId) => `${PREFIX}:${type}:${babyId}`;

/**
 * @param {string} type    - ACTIVE_TIMER_TYPES değeri
 * @param {string|number} babyId
 * @param {object} data    - örn. { id, startedAt, side }
 */
export const saveActiveTimer = async (type, babyId, data) => {
  if (babyId === undefined || babyId === null) return;
  await AsyncStorage.setItem(
    keyFor(type, babyId),
    JSON.stringify({ ...data, babyId: String(babyId) }),
  );
};

/**
 * @returns {Promise<object|null>} Bu bebeğe ait aktif sayaç veya null
 */
export const loadActiveTimer = async (type, babyId) => {
  if (babyId === undefined || babyId === null) return null;
  try {
    const raw = await AsyncStorage.getItem(keyFor(type, babyId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Sahiplik kontrolü: kayıttaki babyId istenen bebekle eşleşmeli
    if (String(parsed?.babyId) !== String(babyId)) return null;
    return parsed;
  } catch (error) {
    return null;
  }
};

export const clearActiveTimer = async (type, babyId) => {
  if (babyId === undefined || babyId === null) return;
  await AsyncStorage.removeItem(keyFor(type, babyId));
};

/** Logout / hesap silme sırasında tüm bebeklerin sayaçlarını temizler. */
export const clearAllActiveTimers = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const timerKeys = keys.filter((k) => k.startsWith(`${PREFIX}:`));
    if (timerKeys.length > 0) await AsyncStorage.multiRemove(timerKeys);
  } catch (error) {
    console.warn("Aktif sayaçlar temizlenemedi:", error);
  }
};
