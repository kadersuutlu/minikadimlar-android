// src/services/api.js
// FIX: 401 sonsuz dongu onlendi
// FIX: refreshAccessToken direkt fetch kullanir
// FIX: healthAPI.addHealthRecord — category lowercase, trackingDate UTC Z formatı

import AsyncStorage from "@react-native-async-storage/async-storage";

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
  getAccessToken: async () => {
    return await getToken();
  },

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
      if (!refreshToken) {
        return { success: false, error: "Refresh token bulunamadi" };
      }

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

const apiRequest = async (endpoint, options = {}, requiresAuth = false) => {
  try {
    const url = `${BASE_URL}${endpoint}`;
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    if (requiresAuth) {
      const accessToken = await tokenManager.getAccessToken();
      if (accessToken) {
        headers["Authorization"] = `Bearer ${accessToken}`;
      }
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
      console.error("400 HATA DETAYI:", JSON.stringify(data));
      if (
        data?.detail?.includes("No") &&
        data?.detail?.includes("records found")
      ) {
        return { success: false, error: data.detail };
      }
      return {
        success: false,
        error: data?.detail || data?.message || "Bad Request",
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

        if (retryResponse.status === 204) {
          return { success: true, data: null };
        }

        let retryData = null;
        try {
          const retryText = await retryResponse.text();
          if (retryText && retryText.trim() !== "") {
            retryData = JSON.parse(retryText);
          }
        } catch (parseErr) {}

        if (retryResponse.ok) {
          return { success: true, data: retryData };
        }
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
  register: async (userData) => {
    return apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  },

  login: async (email, password) => {
    return apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  changePassword: async (currentPassword, newPassword, confirmPassword) => {
    return apiRequest(
      "/api/auth/change-password",
      {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      },
      true,
    );
  },

  forgotPassword: async (email) => {
    return apiRequest("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  resetPassword: async (token, newPassword, confirmPassword) => {
    return apiRequest("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, newPassword, confirmPassword }),
    });
  },
};

export const usersAPI = {
  getCurrentUser: async () => {
    return apiRequest("/api/users/me", {}, true);
  },

  updateProfile: async (userData) => {
    return apiRequest(
      "/api/users/me",
      {
        method: "PATCH",
        body: JSON.stringify(userData),
      },
      true,
    );
  },
};

export const babyAPI = {
  addBaby: async (babyData) => {
    try {
      const token = await getToken();
      if (!token) {
        console.error("addBaby: Token bulunamadi");
        return { success: false, error: "Unauthorized: Token bulunamadi" };
      }

      const formData = new FormData();
      const request = {
        name: babyData.name,
        birthDate: babyData.birthDate,
        gender: babyData.gender.toUpperCase(),
        relationship: babyData.relationship.toUpperCase(),
      };

      formData.append("request", {
        string: JSON.stringify(request),
        type: "application/json",
        name: "request",
      });

      if (babyData.photo && babyData.photo.startsWith("file://")) {
        const filename = babyData.photo.split("/").pop();
        const match = /\.(\w+)$/.exec(filename);
        formData.append("photo", {
          uri: babyData.photo,
          name: filename,
          type: match ? `image/${match[1]}` : "image/jpeg",
        });
      }

      const response = await fetch(`${BASE_URL}/api/baby/addBaby`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await response.json();
      if (response.ok) return { success: true, data };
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

      const formData = new FormData();
      const request = {
        name: babyData.name,
        birthDate: babyData.birthDate,
        gender: babyData.gender.toUpperCase(),
      };

      if (babyData.relationship) {
        request.relationship = babyData.relationship.toUpperCase();
      }

      formData.append("request", {
        string: JSON.stringify(request),
        type: "application/json",
        name: "request",
      });

      if (babyData.photo && babyData.photo.startsWith("file://")) {
        const filename = babyData.photo.split("/").pop();
        const match = /\.(\w+)$/.exec(filename);
        formData.append("photo", {
          uri: babyData.photo,
          name: filename,
          type: match ? `image/${match[1]}` : "image/jpeg",
        });
      }

      const response = await fetch(`${BASE_URL}/api/baby/${babyId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await response.json();
      if (response.ok) return { success: true, data };
      return { success: false, error: data.detail || "Baby guncellenemedi" };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  getBabiesByUser: async (userId) => {
    return apiRequest(`/api/baby/user/${userId}`, {}, true);
  },

  getBabyById: async (babyId) => {
    return apiRequest(`/api/baby/getById/${babyId}`, {}, true);
  },

  deleteBaby: async (babyId) => {
    return apiRequest(`/api/baby/${babyId}`, { method: "DELETE" }, true);
  },
};

export const contentAPI = {
  getAllContent: async () => {
    return apiRequest("/api/content", {}, true);
  },

  getContentById: async (contentId) => {
    return apiRequest(`/api/content/${contentId}`, {}, true);
  },

  getContentByAudience: async (audience) => {
    return apiRequest(
      `/api/content/by-audience?audience=${audience.toUpperCase()}`,
      {},
      true,
    );
  },

  searchContent: async (keyword) => {
    return apiRequest(`/api/content/search?keyword=${keyword}`, {}, true);
  },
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
  getNotifications: async (unreadOnly = false) => {
    return apiRequest(
      unreadOnly ? "/api/notifications?unreadOnly=true" : "/api/notifications",
      {},
      true,
    );
  },

  markAsRead: async (notificationId) => {
    return apiRequest(
      `/api/notifications/${notificationId}/read`,
      { method: "PATCH" },
      true,
    );
  },

  registerDeviceToken: async (token, platform = "android") => {
    return apiRequest(
      "/api/device-tokens/register",
      {
        method: "POST",
        body: JSON.stringify({ token, platform }),
      },
      true,
    );
  },
};

export const trackingAPI = {
  startSleep: async (babyId, startedAt) => {
    return apiRequest(
      "/api/sleep-tracking/start",
      { method: "POST", body: JSON.stringify({ babyId, startedAt }) },
      true,
    );
  },

  endSleep: async (id, endedAt) => {
    return apiRequest(
      "/api/sleep-tracking/end",
      { method: "PATCH", body: JSON.stringify({ id, endedAt }) },
      true,
    );
  },

  addSleepManual: async (babyId, startedAt, endedAt) => {
    return apiRequest(
      "/api/sleep-tracking/manual",
      { method: "POST", body: JSON.stringify({ babyId, startedAt, endedAt }) },
      true,
    );
  },

  getSleepTracking: async (babyId, date = null) => {
    const url = date
      ? `/api/sleep-tracking/babies/${babyId}/by-date?date=${date}`
      : `/api/sleep-tracking/babies/${babyId}`;
    const result = await apiRequest(url, {}, true);
    if (result.success) return { success: true, records: result.data || [] };
    return result;
  },

  deleteSleepTracking: async (id) => {
    return apiRequest(`/api/sleep-tracking/${id}`, { method: "DELETE" }, true);
  },

  startBreastFeeding: async (babyId, startedAt, side) => {
    return apiRequest(
      "/api/nutrition-tracking/breast/start",
      {
        method: "POST",
        body: JSON.stringify({ babyId, startedAt, side: side.toUpperCase() }),
      },
      true,
    );
  },

  endBreastFeeding: async (id, endedAt) => {
    return apiRequest(
      "/api/nutrition-tracking/breast/end",
      { method: "PATCH", body: JSON.stringify({ id, endedAt }) },
      true,
    );
  },

  addBreastFeedingManual: async (babyId, startedAt, endedAt, side) => {
    return apiRequest(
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
    );
  },

  addBottleFeeding: async (babyId, startedAt, amountMl) => {
    return apiRequest(
      "/api/nutrition-tracking/bottle/manual",
      { method: "POST", body: JSON.stringify({ babyId, startedAt, amountMl }) },
      true,
    );
  },

  getNutritionTracking: async (babyId, date = null) => {
    const url = date
      ? `/api/nutrition-tracking/babies/${babyId}/by-date?date=${date}`
      : `/api/nutrition-tracking/babies/${babyId}`;
    const result = await apiRequest(url, {}, true);
    if (result.success) return { success: true, records: result.data || [] };
    return result;
  },

  deleteNutritionTracking: async (id) => {
    return apiRequest(
      `/api/nutrition-tracking/${id}`,
      { method: "DELETE" },
      true,
    );
  },

  addDiaperTracking: async (babyId, date) => {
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

  deleteDiaperTracking: async (id) => {
    return apiRequest(`/api/diaper-tracking/${id}`, { method: "DELETE" }, true);
  },

  addHeight: async (babyId, height, heightDate) => {
    return apiRequest(
      "/api/growth-tracking/height",
      { method: "POST", body: JSON.stringify({ babyId, height, heightDate }) },
      true,
    );
  },

  addWeight: async (babyId, weight, weightDate) => {
    return apiRequest(
      "/api/growth-tracking/weight",
      { method: "POST", body: JSON.stringify({ babyId, weight, weightDate }) },
      true,
    );
  },

  addHeadCircumference: async (
    babyId,
    headCircumference,
    headCircumferenceDate,
  ) => {
    return apiRequest(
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
    );
  },

  getHeights: async (babyId) => {
    try {
      const result = await apiRequest(
        `/api/growth-tracking/heights/babies/${babyId}`,
        {},
        true,
      );
      if (!result.success) {
        if (
          result.error?.includes("No height records") ||
          result.error?.includes("Business Rule")
        )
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
        if (
          result.error?.includes("No weight records") ||
          result.error?.includes("Business Rule")
        )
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
        if (
          result.error?.includes("No head") ||
          result.error?.includes("Business Rule")
        )
          return { success: true, records: [] };
        return result;
      }
      return { success: true, records: result.data || [] };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  deleteHeight: async (id) => {
    return apiRequest(
      `/api/growth-tracking/height/${id}`,
      { method: "DELETE" },
      true,
    );
  },

  deleteWeight: async (id) => {
    return apiRequest(
      `/api/growth-tracking/weight/${id}`,
      { method: "DELETE" },
      true,
    );
  },

  deleteHeadCircumference: async (id) => {
    return apiRequest(
      `/api/growth-tracking/head-circumference/${id}`,
      { method: "DELETE" },
      true,
    );
  },
};

// ============================================
// HEALTH API
// ============================================
// DEĞİŞİKLİK SADECE addHealthRecord'da:
//
// FIX 1: category → toLowerCase()
//   API docs: category: tooth, fever, vaccine, medicine (küçük harf)
//
// FIX 2: trackingDate → new Date(trackingDate).toISOString()
//   DetailScreen'den "2026-02-14T00:00:00" geliyor (Z yok)
//   Backend ISO-8601 Instant istiyor: "2026-02-14T00:00:00Z"
//   new Date(...).toISOString() → "2026-02-13T21:00:00.000Z" (UTC'ye çevirir)
//   Backend UTC gün sınırıyla grupladığı için bu format kabul edilir

export const healthAPI = {
  addHealthRecord: async (babyId, category, trackingDate, notes = "") => {
    // FIX 1: lowercase
    const categoryFixed = category ? category.toLowerCase() : category;

    // FIX 2: Z suffix ekle — backend ISO-8601 Instant istiyor
    // "2026-02-14T00:00:00" → new Date() → .toISOString() → "2026-02-13T21:00:00.000Z"
    let trackingDateFixed = trackingDate;
    try {
      const d = new Date(trackingDate);
      if (!isNaN(d.getTime())) {
        trackingDateFixed = d.toISOString();
      }
    } catch (e) {
      // parse edilemezse olduğu gibi gönder
    }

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

  getHealthRecordsByBaby: async (babyId) => {
    return apiRequest(`/api/health-tracking/babies/${babyId}`, {}, true);
  },

  getHealthRecordsByCategory: async (babyId, category) => {
    return apiRequest(
      `/api/health-tracking/babies/${babyId}/by-category?category=${category}`,
      {},
      true,
    );
  },

  deleteHealthRecord: async (recordId) => {
    return apiRequest(
      `/api/health-tracking/${recordId}`,
      { method: "DELETE" },
      true,
    );
  },
};

// ============================================
// FIRST MOMENTS API
// ============================================

export const firstMomentsAPI = {
  addFirstMoment: async (babyId, title, date, description, photoFile) => {
    try {
      const token = await getToken();
      if (!token) return { success: false, error: "Token bulunamadi" };

      const formData = new FormData();
      formData.append("request", {
        string: JSON.stringify({
          babyId,
          title,
          notes: description || "",
          date,
        }),
        type: "application/json",
      });

      if (photoFile?.uri) {
        formData.append("photo", {
          uri: photoFile.uri,
          name: photoFile.name,
          type: photoFile.type,
        });
      } else {
        return { success: false, error: "Gecersiz fotograf" };
      }

      const response = await fetch(`${BASE_URL}/api/first-moments`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await response.json();
      if (response.ok) return { success: true, data };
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

      const formData = new FormData();
      formData.append("request", {
        string: JSON.stringify({
          title: updateData.title,
          notes: updateData.notes || "",
          date: updateData.date,
        }),
        type: "application/json",
      });

      if (updateData.photo?.uri) {
        formData.append("photo", {
          uri: updateData.photo.uri,
          name: updateData.photo.name,
          type: updateData.photo.type,
        });
      }

      const response = await fetch(
        `${BASE_URL}/api/first-moments/${momentId}`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        },
      );

      const data = await response.json();
      if (response.ok) return { success: true, data };
      return {
        success: false,
        error: data.detail || "First moment guncellenemedi",
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  getFirstMoments: async (babyId) => {
    return apiRequest(`/api/first-moments/babies/${babyId}`, {}, true);
  },

  deleteFirstMoment: async (momentId) => {
    return apiRequest(
      `/api/first-moments/${momentId}`,
      { method: "DELETE" },
      true,
    );
  },
};

// ============================================
// EVENTS API
// ============================================

export const eventsAPI = {
  createAppointment: async (appointmentData) => {
    return apiRequest(
      "/api/events/appointments",
      { method: "POST", body: JSON.stringify(appointmentData) },
      true,
    );
  },

  createReminder: async (reminderData) => {
    return apiRequest(
      "/api/events/reminders",
      { method: "POST", body: JSON.stringify(reminderData) },
      true,
    );
  },

  updateEvent: async (eventId, eventData) => {
    return apiRequest(
      `/api/events/${eventId}`,
      { method: "PUT", body: JSON.stringify(eventData) },
      true,
    );
  },

  deleteEvent: async (eventId) => {
    return apiRequest(`/api/events/${eventId}`, { method: "DELETE" }, true);
  },

  getAppointmentsByDate: async (babyId, date) => {
    return apiRequest(
      `/api/events/appointments/babies/${babyId}/by-date?date=${date}`,
      {},
      true,
    );
  },

  getRemindersByDate: async (babyId, date) => {
    return apiRequest(
      `/api/events/reminders/babies/${babyId}/by-date?date=${date}`,
      {},
      true,
    );
  },
};

// ============================================
// CALENDAR API
// ============================================

export const calendarAPI = {
  getDailySummary: async (babyId, date) => {
    return apiRequest(
      `/api/calendar/babies/${babyId}/by-date?date=${date}`,
      {},
      true,
    );
  },
};

// ============================================
// RECAP API
// ============================================

export const recapAPI = {
  getQuarterlyRecap: async (babyId, months = 3) => {
    return apiRequest(`/api/recap/babies/${babyId}?months=${months}`, {}, true);
  },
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
