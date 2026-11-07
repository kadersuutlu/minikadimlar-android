// src/services/api.js
// FIX: 401 sonsuz dongu onlendi
// FIX: refreshAccessToken direkt fetch kullanir
// FIX: healthAPI.addHealthRecord — category lowercase, trackingDate UTC Z formatı
// ✅ FIX: 400 "No records found" → console.error susturuldu (beklenen durum, hata değil)
// ✅ FIX: register null body — Content-Type header'dan bağımsız body parse eklendi

import AsyncStorage from "@react-native-async-storage/async-storage";
import { readAsStringAsync } from "expo-file-system/legacy";

export const BASE_URL = "https://minikadimlar.site"; // CANLI ORTAM
// export const BASE_URL =
//   "https://minik-adimlar-backend-1096648943554.europe-west1.run.app"; // TEST ORTAMI

const getToken = async () => {
  try {
    return await AsyncStorage.getItem("accessToken");
  } catch (error) {
    console.error("Token alinamadi:", error);
    return null;
  }
};

export const tokenManager = {
  getAccessToken: async () => await getToken(),

  saveTokens: async (accessToken, refreshToken) => {
    try {
      await AsyncStorage.setItem("accessToken", accessToken);
      await AsyncStorage.setItem("refreshToken", refreshToken);
      console.log("Token'lar kaydedildi");
      return true;
    } catch (error) {
      console.error("Token kaydetme hatasi:", error);
      return false;
    }
  },

  clearTokens: async () => {
    try {
      await AsyncStorage.removeItem("accessToken");
      await AsyncStorage.removeItem("refreshToken");
      console.log("Token'lar silindi");
      return true;
    } catch (error) {
      console.error("Token silme hatasi:", error);
      return false;
    }
  },

  refreshAccessToken: async () => {
    try {
      const refreshToken = await AsyncStorage.getItem("refreshToken");
      if (!refreshToken)
        return { success: false, error: "Refresh token bulunamadi" };
      console.log("Refresh token ile yeni access token aliniyor...");
      const response = await fetch(`${BASE_URL}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      if (response.status === 401) {
        console.warn("Refresh token gecersiz (401)");
        await AsyncStorage.removeItem("accessToken");
        await AsyncStorage.removeItem("refreshToken");
        return { success: false, error: "Refresh token gecersiz" };
      }
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("Refresh basarisiz:", response.status, errorData);
        return {
          success: false,
          error: errorData?.detail || `Refresh basarisiz: ${response.status}`,
        };
      }
      const data = await response.json();
      if (data.accessToken) {
        await tokenManager.saveTokens(
          data.accessToken,
          data.refreshToken || refreshToken,
        );
        console.log("Access token yenilendi");
        return { success: true, accessToken: data.accessToken };
      }
      return { success: false, error: "Token yaniti gecersiz" };
    } catch (error) {
      console.error("refreshAccessToken hatasi:", error);
      return { success: false, error: error.message };
    }
  },
};

let isRefreshing = false;
let refreshPromise = null;

const EXPECTED_EMPTY_PATTERNS = [
  "No weight records found",
  "No height records found",
  "No head circumference records found",
  "No records found",
  "records found for this baby",
  "Henüz bebeğinizin kilosunu kaydetmediniz",
  "Henüz bebeğinizin boyunu kaydetmediniz",
  "Henüz bebeğinizin baş çevresini kaydetmediniz",
];

const isExpectedEmpty = (detail) => {
  if (!detail) return false;
  return EXPECTED_EMPTY_PATTERNS.some((p) => detail.includes(p));
};

// ✅ FIX: Content-Type'tan bağımsız body okuma
// Önceki kod: sadece content-type "application/json" ise parse ediyordu
// → register gibi endpoint'lerde backend farklı content-type dönebilir
// → data null kalıyor, hata mesajı "Bir hata olustu" oluyor
// Yeni kod: her zaman text oku, JSON parse dene, başarısız olursa text olarak kullan
const parseResponseBody = async (response) => {
  try {
    const text = await response.text();
    if (!text || text.trim() === "") return null;
    try {
      return JSON.parse(text);
    } catch {
      // JSON değil — plain text hata mesajı olabilir
      return { detail: text.trim() };
    }
  } catch {
    return null;
  }
};

const apiRequest = async (endpoint, options = {}, requiresAuth = false) => {
  try {
    const url = `${BASE_URL}${endpoint}`;
    const headers = { "Content-Type": "application/json", ...options.headers };

    if (requiresAuth) {
      const accessToken = await tokenManager.getAccessToken();
      if (accessToken) headers["Authorization"] = `Bearer ${accessToken}`;
    }

    console.log(`API Istek: ${options.method || "GET"} ${endpoint}`);
    const response = await fetch(url, { ...options, headers });

    if (response.status === 204) {
      console.log(`API Basarili (204): ${endpoint}`);
      return { success: true, data: null };
    }

    // ✅ FIX: Content-Type'tan bağımsız parse
    const data = await parseResponseBody(response);

    if (response.ok) {
      console.log(`API Basarili: ${endpoint}`, data || "No body");
      return { success: true, data };
    }

    if (response.status === 400) {
      const detail = data?.detail || data?.message || "";
      if (isExpectedEmpty(detail)) {
        return { success: false, error: detail, errors: data?.errors || null };
      }
      console.warn(
        `400 HATA [${endpoint}] status=${response.status}:`,
        JSON.stringify(data),
      );
      let errorMsg = "";
      if (data?.errors && typeof data.errors === "object") {
        const list = Object.values(data.errors).flat();
        if (list.length > 0) errorMsg = list.join(", ");
      }
      if (!errorMsg) {
        errorMsg = detail || "Geçersiz istek yapıldı.";
      }
      return {
        success: false,
        error: errorMsg,
        errors: data?.errors || null,
      };
    }

    // Login endpoint'inde 403 = e-mail kayıtlı değil
    if (response.status === 403 && endpoint.includes("/auth/login")) {
      const detail = (data?.detail || "").toLowerCase();
      console.warn("Login 403:", data?.detail);
      if (detail.includes("not registered") || detail.includes("kayıtlı değil")) {
        return { success: false, error: "email_not_registered" };
      }
      return { success: false, error: data?.detail || "Forbidden" };
    }

    if (response.status === 401) {
      if (endpoint.includes("/auth/refresh")) {
        console.warn("Refresh endpoint 401 dondu");
        return { success: false, error: "Unauthorized" };
      }
      // Login endpoint'inde 401 = kullanıcı bulunamadı, token yenileme yapma
      if (endpoint.includes("/auth/login")) {
        console.warn("Login 401 - Kullanıcı bulunamadı");
        return { success: false, error: "user_not_found" };
      }
      if (!requiresAuth) {
        return {
          success: false,
          error: data?.detail || data?.message || "Yetkisiz işlem",
        };
      }
      console.log("401 Unauthorized - Token yenileniyor...");
      if (!isRefreshing || !refreshPromise) {
        isRefreshing = true;
        refreshPromise = tokenManager.refreshAccessToken().finally(() => {
          isRefreshing = false;
        });
      }
      const refreshResult = await refreshPromise;
      if (refreshResult && refreshResult.success) {
        console.log("Token yenilendi, istek tekrarlaniyor");
        const newToken =
          refreshResult.accessToken || (await tokenManager.getAccessToken());
        const retryHeaders = {
          ...headers,
          Authorization: `Bearer ${newToken}`,
        };
        const retryResponse = await fetch(url, {
          ...options,
          headers: retryHeaders,
        });
        if (retryResponse.status === 204) return { success: true, data: null };
        const retryData = await parseResponseBody(retryResponse);
        if (retryResponse.ok) return { success: true, data: retryData };
        return {
          success: false,
          error:
            retryData?.detail || retryData?.message || "Istek tekrarlanamiyor",
        };
      } else {
        console.warn("Token yenilenemedi:", refreshResult?.error);
        return {
          success: false,
          error: "Oturum suresiz doldu. Lutfen tekrar giris yapin.",
        };
      }
    }

    // ✅ FIX: Daha detaylı hata logu — null yerine status + body göster
    console.warn(
      `API Hatasi [${endpoint}] status=${response.status}:`,
      JSON.stringify(data),
    );

    let errorMessage = data?.detail || data?.message;
    if (!errorMessage && data?.errors) {
      if (typeof data.errors === "object") {
        const errorList = Object.values(data.errors).flat();
        if (errorList.length > 0) {
          errorMessage = errorList.join(", ");
        }
      }
    }
    if (!errorMessage && data?.title) {
      errorMessage = data.title;
    }

    return {
      success: false,
      error: errorMessage || "Bir hata olustu",
      errors: data?.errors || null,
    };
  } catch (error) {
    console.warn(`API Istek Hatasi: ${endpoint}`, error);
    return { success: false, error: error.message || "Baglanti hatasi" };
  }
};

export const authAPI = {
  register: async (userData) =>
    apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    }),
  login: async (email, password) =>
    apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  changePassword: async (currentPassword, newPassword, confirmPassword) =>
    apiRequest(
      "/api/auth/change-password",
      {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      },
      true,
    ),
  forgotPassword: async (email) =>
    apiRequest("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  resetPassword: async (token, newPassword, confirmPassword) =>
    apiRequest("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, newPassword, confirmPassword }),
    }),
  verifyEmail: async (email, code) =>
    apiRequest("/api/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ email, code }),
    }),
  resendVerificationCode: async (email) =>
    apiRequest("/api/auth/resend-verification-code", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
};

export const usersAPI = {
  getCurrentUser: async () => apiRequest("/api/users/me", {}, true),
  updateProfile: async (userData) =>
    apiRequest(
      "/api/users/me",
      { method: "PATCH", body: JSON.stringify(userData) },
      true,
    ),
  deleteAccount: async () =>
    apiRequest("/api/auth/account", { method: "DELETE" }, true),
};

export const babyAPI = {
  addBaby: async (babyData) => {
    try {
      const token = await getToken();
      if (!token)
        return { success: false, error: "Unauthorized: Token bulunamadi" };
      const request = JSON.stringify({
        name: babyData.name,
        birthDate: babyData.birthDate,
        gender: babyData.gender.toUpperCase(),
        relationship: babyData.relationship ? babyData.relationship.toUpperCase() : "OTHER",
      });
      const formData = new FormData();
      formData.append("request", {
        string: request,
        type: "application/json",
      });

      if (babyData.photo && (babyData.photo.startsWith("file://") || babyData.photo.startsWith("content://"))) {
        let filename = babyData.photo.split("/").pop();
        if (filename.includes("?")) filename = filename.split("?")[0];
        const match = /\.(\w+)$/.exec(filename);
        let mimeType = "image/jpeg";
        if (match) {
          mimeType = `image/${match[1].toLowerCase()}`;
        } else {
          filename = filename + ".jpg";
        }
        
        formData.append("photo", {
          uri: babyData.photo,
          name: filename,
          type: mimeType,
        });
      }

      const response = await fetch(`${BASE_URL}/api/baby/addBaby`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });
      const data = await parseResponseBody(response);
      if (response.ok) return { success: true, data };
      console.error("addBaby HATA:", response.status, JSON.stringify(data));
      return { success: false, error: data?.detail || "Baby eklenemedi" };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  updateBaby: async (babyId, babyData) => {
    try {
      const token = await getToken();
      if (!token)
        return { success: false, error: "Unauthorized: Token bulunamadi" };
      const request = JSON.stringify({
        name: babyData.name,
        birthDate: babyData.birthDate,
        gender: babyData.gender.toUpperCase(),
        relationship: babyData.relationship ? babyData.relationship.toUpperCase() : "OTHER",
      });

      const formData = new FormData();
      formData.append("request", {
        string: request,
        type: "application/json",
      });

      if (babyData.photo && (babyData.photo.startsWith("file://") || babyData.photo.startsWith("content://"))) {
        let filename = babyData.photo.split("/").pop();
        if (filename.includes("?")) filename = filename.split("?")[0];
        const match = /\.(\w+)$/.exec(filename);
        let mimeType = "image/jpeg";
        if (match) {
          mimeType = `image/${match[1].toLowerCase()}`;
        } else {
          filename = filename + ".jpg";
        }

        formData.append("photo", {
          uri: babyData.photo,
          name: filename,
          type: mimeType,
        });
      }

      const response = await fetch(`${BASE_URL}/api/baby/${babyId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });
      const data = await parseResponseBody(response);
      if (response.ok) return { success: true, data };
      console.error(
        "updateBaby HATA:",
        response.status,
        JSON.stringify(data),
      );
      return { success: false, error: data?.detail || "Baby guncellenemedi" };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  getBabiesByUser: async (userId) =>
    apiRequest(`/api/baby/user/${userId}`, {}, true),
  getBabyById: async (babyId) =>
    apiRequest(`/api/baby/getById/${babyId}`, {}, true),
  deleteBaby: async (babyId) =>
    apiRequest(`/api/baby/${babyId}`, { method: "DELETE" }, true),
};

export const contentAPI = {
  getAllContent: async () => apiRequest("/api/content", {}, true),
  getContentById: async (contentId) =>
    apiRequest(`/api/content/${contentId}`, {}, true),
  getContentByAudience: async (audience) =>
    apiRequest(
      `/api/content/by-audience?audience=${audience.toUpperCase()}`,
      {},
      true,
    ),
  searchContent: async (keyword) =>
    apiRequest(`/api/content/search?keyword=${keyword}`, {}, true),
};

export const readingListAPI = {
  getReadingList: async (audience) => {
    const url = audience
      ? `/api/reading-list?audience=${audience.toUpperCase()}`
      : "/api/reading-list";
    return apiRequest(url, {}, true);
  },
  addToReadingList: async (contentId) => {
    try {
      const token = await getToken();
      if (!token) return { success: false, error: "Token bulunamadi" };
      const response = await fetch(`${BASE_URL}/api/reading-list`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ contentId }),
      });
      if (response.ok) {
        try {
          return { success: true, data: await response.json() };
        } catch {
          return { success: true };
        }
      }
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: errorData.detail || "Bookmark eklenemedi",
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
  removeFromReadingList: async (contentId) => {
    try {
      const token = await getToken();
      if (!token) return { success: false, error: "Token bulunamadi" };
      const response = await fetch(`${BASE_URL}/api/reading-list`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ contentId }),
      });
      if (response.status === 204) return { success: true };
      if (response.ok) {
        try {
          return { success: true, data: await response.json() };
        } catch {
          return { success: true };
        }
      }
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: errorData.detail || "Bookmark kaldirilmadi",
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
};

export const notificationAPI = {
  getNotifications: async (unreadOnly = false) =>
    apiRequest(
      unreadOnly ? "/api/notifications?unreadOnly=true" : "/api/notifications",
      {},
      true,
    ),
  markAsRead: async (notificationId) =>
    apiRequest(
      `/api/notifications/${notificationId}/read`,
      { method: "PATCH" },
      true,
    ),
  registerDeviceToken: async (token, platform = "android") =>
    apiRequest(
      "/api/device-tokens/register",
      {
        method: "POST",
        body: JSON.stringify({
          "onesignal-player-id": token,
          "token": token,
          "platform": platform,
        }),
      },
      true,
    ),
};

export const trackingAPI = {
  startSleep: async (babyId, startedAt) =>
    apiRequest(
      "/api/sleep-tracking/start",
      { method: "POST", body: JSON.stringify({ babyId, startedAt }) },
      true,
    ),
  endSleep: async (id, endedAt) =>
    apiRequest(
      "/api/sleep-tracking/end",
      { method: "PATCH", body: JSON.stringify({ id, endedAt }) },
      true,
    ),
  addSleepManual: async (babyId, startedAt, endedAt) =>
    apiRequest(
      "/api/sleep-tracking/manual",
      { method: "POST", body: JSON.stringify({ babyId, startedAt, endedAt }) },
      true,
    ),
  getSleepTracking: async (babyId, date = null) => {
    const url = date
      ? `/api/sleep-tracking/babies/${babyId}/by-date?date=${date}`
      : `/api/sleep-tracking/babies/${babyId}`;
    const result = await apiRequest(url, {}, true);
    if (result.success) return { success: true, records: result.data || [] };
    return result;
  },
  deleteSleepTracking: async (id) =>
    apiRequest(`/api/sleep-tracking/${id}`, { method: "DELETE" }, true),
  startBreastFeeding: async (babyId, startedAt, side) =>
    apiRequest(
      "/api/nutrition-tracking/breast/start",
      {
        method: "POST",
        body: JSON.stringify({ babyId, startedAt, side: side.toUpperCase() }),
      },
      true,
    ),
  endBreastFeeding: async (id, endedAt) =>
    apiRequest(
      "/api/nutrition-tracking/breast/end",
      { method: "PATCH", body: JSON.stringify({ id, endedAt }) },
      true,
    ),
  addBreastFeedingManual: async (babyId, startedAt, endedAt, side) =>
    apiRequest(
      "/api/nutrition-tracking/breast/manual",
      {
        method: "POST",
        body: JSON.stringify({
          babyId,
          startedAt,
          endedAt,
          side: side.toUpperCase(),
        }),
      },
      true,
    ),
  addBottleFeeding: async (babyId, startedAt, amountMl) =>
    apiRequest(
      "/api/nutrition-tracking/bottle/manual",
      { method: "POST", body: JSON.stringify({ babyId, startedAt, amountMl }) },
      true,
    ),
  getNutritionTracking: async (babyId, date = null) => {
    const url = date
      ? `/api/nutrition-tracking/babies/${babyId}/by-date?date=${date}`
      : `/api/nutrition-tracking/babies/${babyId}`;
    const result = await apiRequest(url, {}, true);
    if (result.success) return { success: true, records: result.data || [] };
    return result;
  },
  deleteNutritionTracking: async (id) =>
    apiRequest(`/api/nutrition-tracking/${id}`, { method: "DELETE" }, true),
  updateNutritionTracking: async (id, updatedData, originalRecord = null) => {
    const numericId = Number(id);

    try {
      // 1. Önce eski kaydı sil. Çünkü backend'de tek kayıt güncelleme (PUT/PATCH) endpoint'i bulunmamaktadır.
      // Eğer eski kayıt silinmeden önce yeni kayıt eklenmeye çalışılırsa,
      // backend mevcut kaydın saat aralığını kontrol ettiği için "Bu saat aralığında zaten bir beslenme kaydı var"
      // çakışma (overlap) hatası verir ve düzenleme yapılamaz.
      if (numericId && !isNaN(numericId)) {
        const delResult = await trackingAPI.deleteNutritionTracking(numericId);
        if (!delResult || !delResult.success) {
          console.warn(`Eski beslenme kaydı silinirken uyarı (id: ${numericId}):`, delResult?.error);
        }
      }

      // 2. Yeni güncellenmiş kaydı ekle
      let addResult;
      if (updatedData.type === "BREAST") {
        addResult = await trackingAPI.addBreastFeedingManual(
          Number(updatedData.babyId),
          updatedData.startedAt,
          updatedData.endedAt,
          (updatedData.side || updatedData.breastSide || "LEFT").toUpperCase(),
        );
      } else {
        addResult = await trackingAPI.addBottleFeeding(
          Number(updatedData.babyId),
          updatedData.startedAt,
          Number(updatedData.amountMl),
        );
      }

      // 3. Eğer ekleme başarısız olduysa (örn. kullanıcı başka bir beslenmeyle çakışan saat girdi):
      // Eski kaydı geri yükle (Rollback) ve veri kaybını önle!
      if (!addResult || !addResult.success) {
        if (originalRecord) {
          try {
            if (originalRecord.type === "BREAST") {
              await trackingAPI.addBreastFeedingManual(
                Number(originalRecord.babyId || updatedData.babyId),
                originalRecord.startedAt,
                originalRecord.endedAt,
                (originalRecord.side || originalRecord.breastSide || "LEFT").toUpperCase(),
              );
            } else {
              await trackingAPI.addBottleFeeding(
                Number(originalRecord.babyId || updatedData.babyId),
                originalRecord.startedAt,
                Number(originalRecord.amountMl),
              );
            }
          } catch (rbErr) {
            console.warn("Rollback sırasında hata:", rbErr);
          }
        }

        return {
          success: false,
          error: addResult?.error || "Beslenme kaydı güncellenemedi.",
        };
      }

      return addResult;
    } catch (err) {
      return { success: false, error: err.message || "Kayıt güncellenemedi" };
    }
  },
  addDiaperTracking: async (babyId, date) => {
    console.log("addDiaperTracking PAYLOAD:", { babyId, date });
    return apiRequest(
      "/api/diaper-tracking/add-diaper-tracking",
      { method: "POST", body: JSON.stringify({ babyId, date }) },
      true,
    );
  },
  getDiaperTracking: async (babyId, date = null) => {
    const url = date
      ? `/api/diaper-tracking/babies/${babyId}/by-date?date=${date}`
      : `/api/diaper-tracking/babies/${babyId}`;
    const result = await apiRequest(url, {}, true);
    if (result.success) return { success: true, records: result.data || [] };
    return result;
  },
  deleteDiaperTracking: async (id) =>
    apiRequest(`/api/diaper-tracking/${id}`, { method: "DELETE" }, true),
  addHeight: async (babyId, height, heightDate) =>
    apiRequest(
      "/api/growth-tracking/height",
      { method: "POST", body: JSON.stringify({ babyId, height, heightDate }) },
      true,
    ),
  addWeight: async (babyId, weight, weightDate) =>
    apiRequest(
      "/api/growth-tracking/weight",
      { method: "POST", body: JSON.stringify({ babyId, weight, weightDate }) },
      true,
    ),
  addHeadCircumference: async (
    babyId,
    headCircumference,
    headCircumferenceDate,
  ) =>
    apiRequest(
      "/api/growth-tracking/head-circumference",
      {
        method: "POST",
        body: JSON.stringify({
          babyId,
          headCircumference,
          headCircumferenceDate,
        }),
      },
      true,
    ),

  getHeights: async (babyId) => {
    try {
      const result = await apiRequest(
        `/api/growth-tracking/heights/babies/${babyId}`,
        {},
        true,
      );
      if (!result.success) {
        if (isExpectedEmpty(result.error))
          return { success: true, records: [] };
        return result;
      }
      return { success: true, records: result.data || [] };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  getWeights: async (babyId) => {
    try {
      const result = await apiRequest(
        `/api/growth-tracking/weights/babies/${babyId}`,
        {},
        true,
      );
      if (!result.success) {
        if (isExpectedEmpty(result.error))
          return { success: true, records: [] };
        return result;
      }
      return { success: true, records: result.data || [] };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  getHeadCircumferences: async (babyId) => {
    try {
      const result = await apiRequest(
        `/api/growth-tracking/heads/babies/${babyId}`,
        {},
        true,
      );
      if (!result.success) {
        if (isExpectedEmpty(result.error))
          return { success: true, records: [] };
        return result;
      }
      return { success: true, records: result.data || [] };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  deleteHeight: async (id) =>
    apiRequest(`/api/growth-tracking/height/${id}`, { method: "DELETE" }, true),
  deleteWeight: async (id) =>
    apiRequest(`/api/growth-tracking/weight/${id}`, { method: "DELETE" }, true),
  deleteHeadCircumference: async (id) =>
    apiRequest(
      `/api/growth-tracking/head-circumference/${id}`,
      { method: "DELETE" },
      true,
    ),
  updateHeight: async (
    id,
    height,
    heightDate,
    babyId = null,
    originalRecord = null,
  ) => {
    const putResult = await apiRequest(
      `/api/growth-tracking/height/${id}`,
      { method: "PUT", body: JSON.stringify({ height, heightDate }) },
      true,
    );
    if (
      !putResult.success &&
      babyId &&
      putResult.error?.includes("Unexpected application error")
    ) {
      const delResult = await trackingAPI.deleteHeight(id);
      if (!delResult.success) return delResult;
      const addResult = await trackingAPI.addHeight(babyId, height, heightDate);
      if (!addResult.success && originalRecord) {
        await trackingAPI.addHeight(
          babyId,
          originalRecord.height,
          originalRecord.heightDate,
        );
      }
      return addResult;
    }
    return putResult;
  },
  updateWeight: async (
    id,
    weight,
    weightDate,
    babyId = null,
    originalRecord = null,
  ) => {
    const putResult = await apiRequest(
      `/api/growth-tracking/weight/${id}`,
      { method: "PUT", body: JSON.stringify({ weight, weightDate }) },
      true,
    );
    if (
      !putResult.success &&
      babyId &&
      putResult.error?.includes("Unexpected application error")
    ) {
      const delResult = await trackingAPI.deleteWeight(id);
      if (!delResult.success) return delResult;
      const addResult = await trackingAPI.addWeight(babyId, weight, weightDate);
      if (!addResult.success && originalRecord) {
        await trackingAPI.addWeight(
          babyId,
          originalRecord.weight,
          originalRecord.weightDate,
        );
      }
      return addResult;
    }
    return putResult;
  },
  updateHeadCircumference: async (
    id,
    headCircumference,
    headCircumferenceDate,
    babyId = null,
    originalRecord = null,
  ) => {
    const putResult = await apiRequest(
      `/api/growth-tracking/head-circumference/${id}`,
      {
        method: "PUT",
        body: JSON.stringify({ headCircumference, headCircumferenceDate }),
      },
      true,
    );
    if (
      !putResult.success &&
      babyId &&
      putResult.error?.includes("Unexpected application error")
    ) {
      const delResult = await trackingAPI.deleteHeadCircumference(id);
      if (!delResult.success) return delResult;
      const addResult = await trackingAPI.addHeadCircumference(
        babyId,
        headCircumference,
        headCircumferenceDate,
      );
      if (!addResult.success && originalRecord) {
        await trackingAPI.addHeadCircumference(
          babyId,
          originalRecord.headCircumference,
          originalRecord.headCircumferenceDate,
        );
      }
      return addResult;
    }
    return putResult;
  },
};

export const healthAPI = {
  addHealthRecord: async (babyId, category, trackingDate, notes = "") => {
    const categoryFixed = category ? category.toLowerCase() : category;
    console.log("healthAPI.addHealthRecord PAYLOAD:", {
      babyId,
      category: categoryFixed,
      trackingDate,
      notes,
    });
    return apiRequest(
      "/api/health-tracking",
      {
        method: "POST",
        body: JSON.stringify({
          babyId,
          category: categoryFixed,
          trackingDate,
          notes,
        }),
      },
      true,
    );
  },
  getHealthRecordsByBaby: async (babyId) =>
    apiRequest(`/api/health-tracking/babies/${babyId}`, {}, true),
  getHealthRecordsByCategory: async (babyId, category) =>
    apiRequest(
      `/api/health-tracking/babies/${babyId}/by-category?category=${category}`,
      {},
      true,
    ),
  deleteHealthRecord: async (recordId) =>
    apiRequest(`/api/health-tracking/${recordId}`, { method: "DELETE" }, true),
};

export const firstMomentsAPI = {
  addFirstMoment: async (babyId, title, date, description, photoUri) => {
    try {
      const token = await getToken();
      if (!token) return { success: false, error: "Token bulunamadi" };

      const requestJson = JSON.stringify({
        babyId,
        title,
        notes: description || "",
        date,
      });

      const uri = photoUri?.uri || photoUri;

      if (!uri || !uri.startsWith("file://")) {
        // Fotoğrafsız kayıt: endpoint multipart/form-data bekler ("request" part'ı
        // zorunlu, "photo" opsiyonel — babyAPI.addBaby ile aynı yapı). Düz
        // application/json gönderilirse backend isteği reddeder ve kayıt oluşmaz.
        // Content-Type header'ı bilerek verilmez: RN boundary'yi kendisi ekler.
        const formData = new FormData();
        formData.append("request", {
          string: requestJson,
          type: "application/json",
        });
        const response = await fetch(`${BASE_URL}/api/first-moments`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          body: formData,
        });
        const data = await parseResponseBody(response);
        if (response.ok) return { success: true, data };
        return {
          success: false,
          error: data?.detail || "First moment eklenemedi",
        };
      }

      // We have a photo, use FormData
      const formData = new FormData();
      formData.append("request", {
        string: requestJson,
        type: "application/json",
      });

      const filename = photoUri?.name || uri.split("/").pop() || `moment_${Date.now()}.jpg`;
      const match = /\.(\w+)$/.exec(filename);
      const mimeType = photoUri?.type || (match ? `image/${match[1].toLowerCase()}` : "image/jpeg");

      formData.append("photo", {
        uri: uri,
        name: filename,
        type: mimeType,
      });

      const response = await fetch(`${BASE_URL}/api/first-moments`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const data = await parseResponseBody(response);
      if (response.ok) return { success: true, data };
      console.error(
        "addFirstMoment HATA:",
        response.status,
        JSON.stringify(data),
      );
      return {
        success: false,
        error: data.detail || "First moment eklenemedi",
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
  updateFirstMoment: async (momentId, updateData) => {
    try {
      const token = await getToken();
      if (!token) return { success: false, error: "Token bulunamadi" };
      const requestJson = JSON.stringify({
        title: updateData.title,
        notes: updateData.notes || "",
        date: updateData.date,
      });

      const photoUri =
        typeof updateData.photo === "string" &&
        updateData.photo.startsWith("file://")
          ? updateData.photo
          : updateData.photo?.uri || null;

      if (photoUri) {
        const formData = new FormData();
        formData.append("request", {
          string: requestJson,
          type: "application/json",
        });

        const filename = updateData.photo?.name || photoUri.split("/").pop() || `moment_${Date.now()}.jpg`;
        const ext = filename.split(".").pop().toLowerCase();
        const mimeType = updateData.photo?.type || `image/${ext === "jpg" ? "jpeg" : ext}`;

        formData.append("photo", {
          uri: photoUri,
          name: filename,
          type: mimeType,
        });

        const response = await fetch(
          `${BASE_URL}/api/first-moments/${momentId}`,
          {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
            body: formData,
          },
        );
        const data = await parseResponseBody(response);
        if (response.ok) return { success: true, data };
        console.error(
          "updateFirstMoment (photo) HATA:",
          response.status,
          JSON.stringify(data),
        );
        return {
          success: false,
          error: data?.detail || "First moment guncellenemedi",
        };
      }

      // Yeni fotoğraf yok: aynı endpoint multipart bekler ("request" part'ı yeterli)
      const formData = new FormData();
      formData.append("request", {
        string: requestJson,
        type: "application/json",
      });
      const response = await fetch(
        `${BASE_URL}/api/first-moments/${momentId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          body: formData,
        },
      );
      const data = await parseResponseBody(response);
      if (response.ok) return { success: true, data };
      console.error(
        "updateFirstMoment HATA:",
        response.status,
        JSON.stringify(data),
      );
      return {
        success: false,
        error: data?.detail || "First moment guncellenemedi",
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
  getFirstMoments: async (babyId) =>
    apiRequest(`/api/first-moments/babies/${babyId}`, {}, true),
  deleteFirstMoment: async (momentId) =>
    apiRequest(`/api/first-moments/${momentId}`, { method: "DELETE" }, true),
};

export const eventsAPI = {
  createAppointment: async (appointmentData) =>
    apiRequest(
      "/api/events/appointments",
      { method: "POST", body: JSON.stringify(appointmentData) },
      true,
    ),
  createReminder: async (reminderData) =>
    apiRequest(
      "/api/events/reminders",
      { method: "POST", body: JSON.stringify(reminderData) },
      true,
    ),
  updateEvent: async (eventId, eventData) =>
    apiRequest(
      `/api/events/${eventId}`,
      { method: "PUT", body: JSON.stringify(eventData) },
      true,
    ),
  deleteEvent: async (eventId) =>
    apiRequest(`/api/events/${eventId}`, { method: "DELETE" }, true),
  getAppointmentsByDate: async (babyId, date) =>
    apiRequest(
      `/api/events/appointments/babies/${babyId}/by-date?date=${date}`,
      {},
      true,
    ),
  getRemindersByDate: async (babyId, date) =>
    apiRequest(
      `/api/events/reminders/babies/${babyId}/by-date?date=${date}`,
      {},
      true,
    ),
};

export const calendarAPI = {
  getDailySummary: async (babyId, date) =>
    apiRequest(`/api/calendar/babies/${babyId}/by-date?date=${date}`, {}, true),
};

export const recapAPI = {
  getQuarterlyRecap: async (babyId, months = 3) =>
    apiRequest(`/api/recap/babies/${babyId}?months=${months}`, {}, true),
};

export default {
  tokenManager,
  authAPI,
  usersAPI,
  babyAPI,
  contentAPI,
  readingListAPI,
  notificationAPI,
  trackingAPI,
  healthAPI,
  firstMomentsAPI,
  eventsAPI,
  calendarAPI,
  recapAPI,
};
