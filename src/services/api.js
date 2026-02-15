// src/services/api.js
// FIX: 401 sonsuz dongu onlendi
// FIX: refreshAccessToken direkt fetch kullanir
// FIX: healthAPI.addHealthRecord — category lowercase, trackingDate UTC Z formatı
// ✅ FIX: 400 "No records found" → console.error susturuldu (beklenen durum, hata değil)

import AsyncStorage from "@react-native-async-storage/async-storage";
import { readAsStringAsync } from "expo-file-system/legacy";

const BASE_URL =
  "https://minik-adimlar-backend-1096648943554.europe-west1.run.app";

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
        console.error("Refresh token gecersiz (401)");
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

// ✅ FIX: Backend kayıt yoksa 400 dönüyor (tasarım hatası ama değiştirilemiyor)
// Bu pattern'ler beklenen "boş veri" durumu — ERROR log basılmaz
const EXPECTED_EMPTY_PATTERNS = [
  "No weight records found",
  "No height records found",
  "No head circumference records found",
  "No records found",
  "records found for this baby",
];

const isExpectedEmpty = (detail) => {
  if (!detail) return false;
  return EXPECTED_EMPTY_PATTERNS.some((p) => detail.includes(p));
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

    const contentType = response.headers.get("content-type");
    let data = null;
    if (contentType && contentType.includes("application/json")) {
      const text = await response.text();
      if (text && text.trim() !== "") {
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          console.error("JSON Parse hatasi:", parseError);
          throw new Error("Sunucudan gecersiz yanit alindi");
        }
      }
    }

    if (response.ok) {
      console.log(`API Basarili: ${endpoint}`, data || "No body");
      return { success: true, data };
    }

    if (response.status === 400) {
      const detail = data?.detail || "";
      // ✅ FIX: "No records found" — beklenen boş durum, sessiz geç
      if (isExpectedEmpty(detail)) {
        return { success: false, error: detail };
      }
      // Gerçek 400 hatası
      console.error("400 HATA DETAYI:", JSON.stringify(data));
      return {
        success: false,
        error: detail || data?.message || "Bad Request",
      };
    }

    if (response.status === 401) {
      if (endpoint.includes("/auth/refresh")) {
        console.error("Refresh endpoint 401 dondu");
        return { success: false, error: "Unauthorized" };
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
        let retryData = null;
        try {
          const retryText = await retryResponse.text();
          if (retryText && retryText.trim() !== "")
            retryData = JSON.parse(retryText);
        } catch (parseErr) {}
        if (retryResponse.ok) return { success: true, data: retryData };
        return {
          success: false,
          error:
            retryData?.detail || retryData?.message || "Istek tekrarlanamiyor",
        };
      } else {
        console.error("Token yenilenemedi:", refreshResult?.error);
        return {
          success: false,
          error: "Oturum suresiz doldu. Lutfen tekrar giris yapin.",
        };
      }
    }

    console.error(`API Hatasi: ${endpoint}`, data);
    return {
      success: false,
      error: data?.detail || data?.message || "Bir hata olustu",
    };
  } catch (error) {
    console.error(`API Istek Hatasi: ${endpoint}`, error);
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
};

export const usersAPI = {
  getCurrentUser: async () => apiRequest("/api/users/me", {}, true),
  updateProfile: async (userData) =>
    apiRequest(
      "/api/users/me",
      { method: "PATCH", body: JSON.stringify(userData) },
      true,
    ),
};

export const babyAPI = {
  addBaby: async (babyData) => {
    try {
      const token = await getToken();
      if (!token)
        return { success: false, error: "Unauthorized: Token bulunamadi" };
      const request = {
        name: babyData.name,
        birthDate: babyData.birthDate,
        gender: babyData.gender.toUpperCase(),
        relationship: babyData.relationship.toUpperCase(),
      };
      if (!babyData.photo || !babyData.photo.startsWith("file://")) {
        const boundary = "----ReactNativeBoundary" + Date.now();
        let body = `--${boundary}\r\nContent-Disposition: form-data; name="request"\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(request)}\r\n--${boundary}--\r\n`;
        const response = await fetch(`${BASE_URL}/api/baby/addBaby`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": `multipart/form-data; boundary=${boundary}`,
            Accept: "application/json",
          },
          body,
        });
        const data = await response.json();
        if (response.ok) return { success: true, data };
        console.error("addBaby HATA:", response.status, JSON.stringify(data));
        return { success: false, error: data.detail || "Baby eklenemedi" };
      }
      const filename = babyData.photo.split("/").pop();
      const match = /\.(\w+)$/.exec(filename);
      const mimeType = match ? `image/${match[1].toLowerCase()}` : "image/jpeg";
      let base64Data;
      try {
        base64Data = await readAsStringAsync(babyData.photo, {
          encoding: "base64",
        });
      } catch (fsError) {
        return { success: false, error: "Fotoğraf okunamadı" };
      }
      const boundary = "----ReactNativeBoundary" + Date.now();
      const encode = (str) => {
        const arr = [];
        for (let i = 0; i < str.length; i++) arr.push(str.charCodeAt(i));
        return new Uint8Array(arr);
      };
      const b64ToUint8 = (b64) => {
        const binary = atob(b64);
        const arr = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) arr[i] = binary.charCodeAt(i);
        return arr;
      };
      const jsonBytes = encode(
        `--${boundary}\r\nContent-Disposition: form-data; name="request"\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(request)}\r\n`,
      );
      const photoHeaderBytes = encode(
        `--${boundary}\r\nContent-Disposition: form-data; name="photo"; filename="${filename}"\r\nContent-Type: ${mimeType}\r\n\r\n`,
      );
      const photoBytes = b64ToUint8(base64Data);
      const closingBytes = encode(`\r\n--${boundary}--\r\n`);
      const bodyBuffer = new Uint8Array(
        jsonBytes.length +
          photoHeaderBytes.length +
          photoBytes.length +
          closingBytes.length,
      );
      let offset = 0;
      bodyBuffer.set(jsonBytes, offset);
      offset += jsonBytes.length;
      bodyBuffer.set(photoHeaderBytes, offset);
      offset += photoHeaderBytes.length;
      bodyBuffer.set(photoBytes, offset);
      offset += photoBytes.length;
      bodyBuffer.set(closingBytes, offset);
      const response = await fetch(`${BASE_URL}/api/baby/addBaby`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": `multipart/form-data; boundary=${boundary}`,
          Accept: "application/json",
        },
        body: bodyBuffer,
      });
      const data = await response.json();
      if (response.ok) return { success: true, data };
      console.error("addBaby HATA:", response.status, JSON.stringify(data));
      return { success: false, error: data.detail || "Baby eklenemedi" };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  updateBaby: async (babyId, babyData) => {
    try {
      const token = await getToken();
      if (!token)
        return { success: false, error: "Unauthorized: Token bulunamadi" };
      const request = {
        name: babyData.name,
        birthDate: babyData.birthDate,
        gender: babyData.gender.toUpperCase(),
        relationship: babyData.relationship
          ? babyData.relationship.toUpperCase()
          : "OTHER",
      };
      if (babyData.photo && babyData.photo.startsWith("file://")) {
        const filename = babyData.photo.split("/").pop();
        const match = /\.(\w+)$/.exec(filename);
        const mimeType = match
          ? `image/${match[1].toLowerCase()}`
          : "image/jpeg";
        let base64Data;
        try {
          base64Data = await readAsStringAsync(babyData.photo, {
            encoding: "base64",
          });
        } catch (fsError) {
          return { success: false, error: "Fotoğraf okunamadı" };
        }
        const boundary = "----ReactNativeBoundary" + Date.now();
        const encode = (str) => {
          const arr = [];
          for (let i = 0; i < str.length; i++) arr.push(str.charCodeAt(i));
          return new Uint8Array(arr);
        };
        const b64ToUint8 = (b64) => {
          const binary = atob(b64);
          const arr = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) arr[i] = binary.charCodeAt(i);
          return arr;
        };
        const jsonBytes = encode(
          `--${boundary}\r\nContent-Disposition: form-data; name="request"\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(request)}\r\n`,
        );
        const photoHeaderBytes = encode(
          `--${boundary}\r\nContent-Disposition: form-data; name="photo"; filename="${filename}"\r\nContent-Type: ${mimeType}\r\n\r\n`,
        );
        const photoBytes = b64ToUint8(base64Data);
        const closingBytes = encode(`\r\n--${boundary}--\r\n`);
        const bodyBuffer = new Uint8Array(
          jsonBytes.length +
            photoHeaderBytes.length +
            photoBytes.length +
            closingBytes.length,
        );
        let offset = 0;
        bodyBuffer.set(jsonBytes, offset);
        offset += jsonBytes.length;
        bodyBuffer.set(photoHeaderBytes, offset);
        offset += photoHeaderBytes.length;
        bodyBuffer.set(photoBytes, offset);
        offset += photoBytes.length;
        bodyBuffer.set(closingBytes, offset);
        const response = await fetch(`${BASE_URL}/api/baby/${babyId}`, {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": `multipart/form-data; boundary=${boundary}`,
            Accept: "application/json",
          },
          body: bodyBuffer,
        });
        const data = await response.json();
        if (response.ok) return { success: true, data };
        console.error(
          "updateBaby HATA:",
          response.status,
          JSON.stringify(data),
        );
        return { success: false, error: data.detail || "Baby guncellenemedi" };
      }
      const boundary = "----ReactNativeBoundary" + Date.now();
      const body = `--${boundary}\r\nContent-Disposition: form-data; name="request"\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(request)}\r\n--${boundary}--\r\n`;
      const response = await fetch(`${BASE_URL}/api/baby/${babyId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": `multipart/form-data; boundary=${boundary}`,
          Accept: "application/json",
        },
        body,
      });
      const data = await response.json();
      if (response.ok) return { success: true, data };
      console.error("updateBaby HATA:", response.status, JSON.stringify(data));
      return { success: false, error: data.detail || "Baby guncellenemedi" };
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
      { method: "POST", body: JSON.stringify({ token, platform }) },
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
  addDiaperTracking: async (babyId, date) => {
    let dateFixed = date;
    try {
      // ✅ FIX UTC: toISOString() UTC'ye çevirir → UTC+3'te 1 gün geri gider
      // YYYY-MM-DD → YYYY-MM-DDT00:00:00.000Z (UTC midnight, gün kayması yok)
      const dateOnly = String(date).split("T")[0];
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) {
        dateFixed = `${dateOnly}T00:00:00.000Z`;
      } else {
        const d = new Date(date);
        if (!isNaN(d.getTime())) dateFixed = d.toISOString();
      }
    } catch (e) {}
    console.log("addDiaperTracking PAYLOAD:", { babyId, date: dateFixed });
    return apiRequest(
      "/api/diaper-tracking/add-diaper-tracking",
      { method: "POST", body: JSON.stringify({ babyId, date: dateFixed }) },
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

  // ✅ getHeights/getWeights/getHeadCircumferences:
  // isExpectedEmpty → sessiz boş döndür, ERROR log yok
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
};

export const healthAPI = {
  addHealthRecord: async (babyId, category, trackingDate, notes = "") => {
    const categoryFixed = category ? category.toLowerCase() : category;
    let trackingDateFixed = trackingDate;
    try {
      // ✅ FIX UTC: toISOString() UTC'ye çevirir → UTC+3'te 1 gün geri gider
      const dateOnly = String(trackingDate).split("T")[0];
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) {
        trackingDateFixed = `${dateOnly}T00:00:00.000Z`;
      } else {
        const d = new Date(trackingDate);
        if (!isNaN(d.getTime())) trackingDateFixed = d.toISOString();
      }
    } catch (e) {}
    console.log("healthAPI.addHealthRecord PAYLOAD:", {
      babyId,
      category: categoryFixed,
      trackingDate: trackingDateFixed,
      notes,
    });
    return apiRequest(
      "/api/health-tracking",
      {
        method: "POST",
        body: JSON.stringify({
          babyId,
          category: categoryFixed,
          trackingDate: trackingDateFixed,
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

      const uri = photoUri?.uri || photoUri;
      const boundary = "----ReactNativeBoundary" + Date.now();
      const requestBody = JSON.stringify({
        babyId,
        title,
        notes: description || "",
        date,
      });

      // Fotoğraf yoksa sadece JSON gönder
      if (!uri || !uri.startsWith("file://")) {
        const body = `--${boundary}\r\nContent-Disposition: form-data; name="request"\r\nContent-Type: application/json\r\n\r\n${requestBody}\r\n--${boundary}--\r\n`;
        const response = await fetch(`${BASE_URL}/api/first-moments`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": `multipart/form-data; boundary=${boundary}`,
            Accept: "application/json",
          },
          body,
        });
        const data = await response.json();
        if (response.ok) return { success: true, data };
        return {
          success: false,
          error: data.detail || "First moment eklenemedi",
        };
      }

      const filename = uri.split("/").pop();
      const match = /\.(\w+)$/.exec(filename);
      const mimeType = match ? `image/${match[1].toLowerCase()}` : "image/jpeg";

      let base64Data;
      try {
        base64Data = await readAsStringAsync(uri, { encoding: "base64" });
      } catch (fsError) {
        return { success: false, error: "Fotoğraf okunamadı" };
      }

      const encode = (str) => {
        const arr = [];
        for (let i = 0; i < str.length; i++) arr.push(str.charCodeAt(i));
        return new Uint8Array(arr);
      };
      const b64ToUint8 = (b64) => {
        const binary = atob(b64);
        const arr = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) arr[i] = binary.charCodeAt(i);
        return arr;
      };

      const jsonBytes = encode(
        `--${boundary}\r\nContent-Disposition: form-data; name="request"\r\nContent-Type: application/json\r\n\r\n${requestBody}\r\n`,
      );
      const photoHeaderBytes = encode(
        `--${boundary}\r\nContent-Disposition: form-data; name="photo"; filename="${filename}"\r\nContent-Type: ${mimeType}\r\n\r\n`,
      );
      const photoBytes = b64ToUint8(base64Data);
      const closingBytes = encode(`\r\n--${boundary}--\r\n`);

      const bodyBuffer = new Uint8Array(
        jsonBytes.length +
          photoHeaderBytes.length +
          photoBytes.length +
          closingBytes.length,
      );
      let offset = 0;
      bodyBuffer.set(jsonBytes, offset);
      offset += jsonBytes.length;
      bodyBuffer.set(photoHeaderBytes, offset);
      offset += photoHeaderBytes.length;
      bodyBuffer.set(photoBytes, offset);
      offset += photoBytes.length;
      bodyBuffer.set(closingBytes, offset);

      const response = await fetch(`${BASE_URL}/api/first-moments`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": `multipart/form-data; boundary=${boundary}`,
          Accept: "application/json",
        },
        body: bodyBuffer,
      });
      const data = await response.json();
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
      const boundary = "----ReactNativeBoundary" + Date.now();
      const encode = (str) => {
        const arr = [];
        for (let i = 0; i < str.length; i++) arr.push(str.charCodeAt(i));
        return new Uint8Array(arr);
      };
      const b64ToUint8 = (b64) => {
        const binary = atob(b64);
        const arr = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) arr[i] = binary.charCodeAt(i);
        return arr;
      };

      // photo: string (file:// uri) veya { uri } object — ikisini de handle et
      const photoUri =
        typeof updateData.photo === "string" &&
        updateData.photo.startsWith("file://")
          ? updateData.photo
          : updateData.photo?.uri || null;

      if (photoUri) {
        // Fotoğraflı: FormData yerine raw multipart — Android'de Authorization header korunur
        const filename = photoUri.split("/").pop();
        const ext = filename.split(".").pop().toLowerCase();
        const mimeType = `image/${ext === "jpg" ? "jpeg" : ext}`;
        let base64Data;
        try {
          base64Data = await readAsStringAsync(photoUri, {
            encoding: "base64",
          });
        } catch {
          return { success: false, error: "Fotoğraf okunamadı" };
        }

        const jsonBytes = encode(
          `--${boundary}\r\nContent-Disposition: form-data; name="request"\r\nContent-Type: application/json\r\n\r\n${requestJson}\r\n`,
        );
        const photoHeaderBytes = encode(
          `--${boundary}\r\nContent-Disposition: form-data; name="photo"; filename="${filename}"\r\nContent-Type: ${mimeType}\r\n\r\n`,
        );
        const photoBytes = b64ToUint8(base64Data);
        const closingBytes = encode(`\r\n--${boundary}--\r\n`);
        const bodyBuffer = new Uint8Array(
          jsonBytes.length +
            photoHeaderBytes.length +
            photoBytes.length +
            closingBytes.length,
        );
        let offset = 0;
        bodyBuffer.set(jsonBytes, offset);
        offset += jsonBytes.length;
        bodyBuffer.set(photoHeaderBytes, offset);
        offset += photoHeaderBytes.length;
        bodyBuffer.set(photoBytes, offset);
        offset += photoBytes.length;
        bodyBuffer.set(closingBytes, offset);
        const response = await fetch(
          `${BASE_URL}/api/first-moments/${momentId}`,
          {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": `multipart/form-data; boundary=${boundary}`,
              Accept: "application/json",
            },
            body: bodyBuffer,
          },
        );
        const data = await response.json();
        if (response.ok) return { success: true, data };
        console.error(
          "updateFirstMoment (photo) HATA:",
          response.status,
          JSON.stringify(data),
        );
        return {
          success: false,
          error: data.detail || "First moment guncellenemedi",
        };
      }

      // Fotoğrafsız: string body yeterli
      const body = `--${boundary}\r\nContent-Disposition: form-data; name="request"\r\nContent-Type: application/json\r\n\r\n${requestJson}\r\n--${boundary}--\r\n`;
      const response = await fetch(
        `${BASE_URL}/api/first-moments/${momentId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": `multipart/form-data; boundary=${boundary}`,
            Accept: "application/json",
          },
          body,
        },
      );
      const data = await response.json();
      if (response.ok) return { success: true, data };
      console.error(
        "updateFirstMoment HATA:",
        response.status,
        JSON.stringify(data),
      );
      return {
        success: false,
        error: data.detail || "First moment guncellenemedi",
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
