// src/services/api.js
// Backend API ile iletişim kuran servis dosyası

import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

// Backend URL - Canlı sunucu
const BASE_URL =
  "https://minik-adimlar-backend-1096648943554.europe-west1.run.app";

// ============================================
// YARDIMCI FONKSİYONLAR
// ============================================

/**
 * Token'ı AsyncStorage'dan al
 */
const getToken = async () => {
  try {
    const token = await AsyncStorage.getItem("accessToken");
    console.log("🔑 getToken çağrıldı, token:", token ? "VAR" : "YOK");
    if (token) {
      console.log("🔑 Token ilk 50 karakter:", token.substring(0, 50));
    }
    return token;
  } catch (error) {
    console.error("❌ Token alınamadı:", error);
    return null;
  }
};

/**
 * API isteği gönder
 * @param {string} endpoint - API endpoint (örn: "/api/auth/login")
 * @param {object} options - fetch options
 * @param {boolean} requiresAuth - Token gerekli mi?
 */
const apiRequest = async (endpoint, options = {}, requiresAuth = false) => {
  const url = `${BASE_URL}${endpoint}`;

  // Headers oluştur
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  // Eğer auth gerekiyorsa token ekle
  if (requiresAuth) {
    const token = await getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
      console.log("🔐 Authorization header eklendi");
    } else {
      console.log("⚠️ Token bulunamadı, Authorization header yok");
    }
  }

  // Request options
  const requestOptions = {
    ...options,
    headers,
  };

  console.log("📡 API İsteği:", options.method || "GET", endpoint);

  try {
    const response = await fetch(url, requestOptions);
    const data = await response.json();

    if (response.ok) {
      console.log("✅ API Başarılı:", endpoint);
      return { success: true, data };
    } else {
      console.log("❌ API Hata:", endpoint, data);
      return { success: false, error: data.detail || "Bir hata oluştu" };
    }
  } catch (error) {
    console.error("❌ API İstek Hatası:", endpoint, error);
    return { success: false, error: error.message };
  }
};

// ============================================
// TOKEN MANAGER
// ============================================

export const tokenManager = {
  /**
   * Token'ları kaydet
   */
  saveTokens: async (accessToken, refreshToken) => {
    try {
      await AsyncStorage.setItem("accessToken", accessToken);
      await AsyncStorage.setItem("refreshToken", refreshToken);
      console.log("✅ Token'lar kaydedildi");
      return true;
    } catch (error) {
      console.error("❌ Token kaydetme hatası:", error);
      return false;
    }
  },

  /**
   * Token'ları sil
   */
  clearTokens: async () => {
    try {
      await AsyncStorage.removeItem("accessToken");
      await AsyncStorage.removeItem("refreshToken");
      console.log("✅ Token'lar silindi");
      return true;
    } catch (error) {
      console.error("❌ Token silme hatası:", error);
      return false;
    }
  },

  /**
   * Refresh token ile yeni access token al
   */
  refreshAccessToken: async () => {
    try {
      const refreshToken = await AsyncStorage.getItem("refreshToken");
      if (!refreshToken) {
        return { success: false, error: "Refresh token bulunamadı" };
      }

      const result = await apiRequest("/api/auth/refresh", {
        method: "POST",
        body: JSON.stringify({ refreshToken }),
      });

      if (result.success) {
        await tokenManager.saveTokens(
          result.data.accessToken,
          result.data.refreshToken,
        );
        return { success: true, accessToken: result.data.accessToken };
      }

      return result;
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
};

// ============================================
// AUTH API - Kimlik Doğrulama
// ============================================

export const authAPI = {
  /**
   * Kullanıcı kayıt
   * POST /api/auth/register
   */
  register: async (userData) => {
    return apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  },

  /**
   * Kullanıcı girişi
   * POST /api/auth/login
   */
  login: async (email, password) => {
    return apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  /**
   * Şifre değiştir
   * POST /api/auth/change-password
   */
  changePassword: async (passwordData) => {
    return apiRequest(
      "/api/auth/change-password",
      {
        method: "POST",
        body: JSON.stringify(passwordData),
      },
      true,
    );
  },

  /**
   * Şifremi unuttum
   * POST /api/auth/forgot-password
   */
  forgotPassword: async (email) => {
    return apiRequest("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  /**
   * Şifre sıfırla
   * POST /api/auth/reset-password
   */
  resetPassword: async (token, newPassword, confirmPassword) => {
    return apiRequest("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, newPassword, confirmPassword }),
    });
  },
};

// ============================================
// BABY API - Bebek Yönetimi (MULTIPART)
// ============================================

// src/services/api.js

export const babyAPI = {
  /**
   * Yeni bebek ekle
   * POST /api/baby/addBaby
   * Content-Type: multipart/form-data
   */
  addBaby: async (babyData) => {
    try {
      const token = await getToken();
      if (!token) {
        console.error("❌ Token bulunamadı!");
        return { success: false, error: "Token bulunamadı" };
      }

      console.log("🔑 Baby eklerken token var:", token.substring(0, 50));

      // ✅ FormData oluştur
      const formData = new FormData();

      // Baby request JSON olarak
      const request = {
        name: babyData.name,
        birthDate: babyData.birthDate,
        gender: babyData.gender.toUpperCase(),
        relationship: babyData.relationship.toUpperCase(),
      };

      console.log("📝 Baby Request JSON:", JSON.stringify(request));

      // ✅ ÇÖZÜM: React Native için özel format
      // JSON string'i object olarak append et ve type belirt
      formData.append("request", {
        string: JSON.stringify(request),
        type: "application/json",
      });

      // ✅ Photo varsa ekle
      if (babyData.photo && babyData.photo.startsWith("file://")) {
        const photoUri = babyData.photo;
        const filename = photoUri.split("/").pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        formData.append("photo", {
          uri: photoUri,
          name: filename,
          type: type,
        });

        console.log("📸 Photo FormData'ya eklendi:", filename);
      }

      console.log("📡 Baby API POST - FormData hazır");

      const url = `${BASE_URL}/api/baby/addBaby`;

      console.log("🌐 Baby API URL:", url);
      console.log(
        "🔐 Authorization Header:",
        `Bearer ${token.substring(0, 30)}...`,
      );

      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          // ❌ Content-Type EKLEME! FormData otomatik ayarlar
        },
        body: formData,
      });

      console.log("📥 Baby API Response Status:", response.status);

      const data = await response.json();

      if (response.ok) {
        console.log("✅ Baby eklendi:", data);
        return { success: true, data };
      } else {
        console.error("❌ Baby ekleme hatası:", data);
        return { success: false, error: data.detail || "Baby eklenemedi" };
      }
    } catch (error) {
      console.error("❌ addBaby catch hatası:", error);
      return { success: false, error: error.message };
    }
  },
  /**
   * Bebek güncelle
   * PUT /api/baby/{id}
   * Content-Type: multipart/form-data
   */
  /**
   * Bebek güncelle
   * PUT /api/baby/{id}
   * Content-Type: multipart/form-data
   */
  updateBaby: async (babyId, babyData) => {
    try {
      const token = await getToken();
      if (!token) {
        console.error("❌ Token bulunamadı!");
        return { success: false, error: "Token bulunamadı" };
      }

      console.log("🔑 Baby güncellerken token var:", token.substring(0, 50));
      console.log("📝 Baby Update Data:", babyData); // Debug için

      // ✅ FormData oluştur
      const formData = new FormData();

      // ✅ Baby request JSON olarak - undefined kontrolü ile
      const request = {
        name: babyData.name,
        birthDate: babyData.birthDate,
        // // ✅ Gender ve relationship varsa kullan, yoksa mevcut değeri koru
        // ...(babyData.gender && { gender: babyData.gender.toUpperCase() }),
        // ...(babyData.relationship && {
        //   relationship: babyData.relationship.toUpperCase(),
        gender: babyData.gender ? babyData.gender.toUpperCase() : undefined,
        relationship: babyData.relationship
          ? babyData.relationship.toUpperCase()
          : undefined,
        // }),
      };

      // ✅ Undefined olan field'ları çıkar
      Object.keys(request).forEach((key) => {
        if (request[key] === undefined) {
          delete request[key];
        }
      });

      console.log("📝 Baby Update Request JSON:", JSON.stringify(request));

      formData.append("request", {
        string: JSON.stringify(request),
        type: "application/json",
      });

      // ✅ Photo varsa ve yeni seçilmişse ekle
      if (babyData.photo && babyData.photo.startsWith("file://")) {
        const photoUri = babyData.photo;
        const filename = photoUri.split("/").pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        formData.append("photo", {
          uri: photoUri,
          name: filename,
          type: type,
        });

        console.log("📸 Yeni photo FormData'ya eklendi:", filename);
      }

      console.log("📡 Baby API PUT - FormData hazır");

      const url = `${BASE_URL}/api/baby/${babyId}`;

      console.log("🌐 Baby Update URL:", url);

      const response = await fetch(url, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      console.log("📥 Baby Update Response Status:", response.status);

      const data = await response.json();

      if (response.ok) {
        console.log("✅ Baby güncellendi:", data);
        return { success: true, data };
      } else {
        console.error("❌ Baby güncelleme hatası:", data);
        return { success: false, error: data.detail || "Baby güncellenemedi" };
      }
    } catch (error) {
      console.error("❌ updateBaby catch hatası:", error);
      return { success: false, error: error.message };
    }
  },
  /**
   * Kullanıcının bebeklerini getir
   * GET /api/baby/user/{userId}
   */
  getBabiesByUser: async (userId) => {
    return apiRequest(`/api/baby/user/${userId}`, {}, true);
  },

  /**
   * Bebek detayı getir
   * GET /api/baby/getById/{id}
   */
  getBabyById: async (babyId) => {
    return apiRequest(`/api/baby/getById/${babyId}`, {}, true);
  },

  /**
   * Bebek sil
   * DELETE /api/baby/{id}
   */
  deleteBaby: async (babyId) => {
    return apiRequest(`/api/baby/${babyId}`, { method: "DELETE" }, true);
  },
};

// ============================================
// CONTENT API - İçerikler
// ============================================

export const contentAPI = {
  /**
   * Tüm içerikleri getir
   * GET /api/content
   */
  getAllContent: async () => {
    return apiRequest("/api/content", {}, true);
  },

  /**
   * İçerik detayı getir
   * GET /api/content/{id}
   */
  getContentById: async (contentId) => {
    return apiRequest(`/api/content/${contentId}`, {}, true);
  },

  /**
   * Hedef kitleye göre içerikleri getir
   * GET /api/content/by-audience?audience=BABY
   */
  getContentByAudience: async (audience) => {
    return apiRequest(
      `/api/content/by-audience?audience=${audience.toUpperCase()}`,
      {},
      true,
    );
  },

  /**
   * İçerik ara (keyword ile)
   * GET /api/content/search?keyword=uyku
   */
  searchContent: async (keyword) => {
    return apiRequest(`/api/content/search?keyword=${keyword}`, {}, true);
  },
};

// ============================================
// READING LIST API - Okuma Listesi/Bookmarks
// ============================================

export const readingListAPI = {
  /**
   * Okuma listesini getir
   * GET /api/reading-list?audience=BABY
   * ✅ YENİ: userId token'dan alınıyor, URL'de gönderme!
   */
  getReadingList: async (audience) => {
    let url = "/api/reading-list";

    if (audience) {
      url += `?audience=${audience.toUpperCase()}`;
    }

    console.log("📚 Reading List API URL:", url);

    return apiRequest(url, {}, true);
  },

  /**
   * Okuma listesine ekle (bookmark)
   * POST /api/reading-list
   */
  addToReadingList: async (contentId) => {
    return apiRequest(
      "/api/reading-list",
      {
        method: "POST",
        body: JSON.stringify({ contentId }),
      },
      true,
    );
  },

  /**
   * Okuma listesinden çıkar (unbookmark)
   * DELETE /api/reading-list
   */
  removeFromReadingList: async (contentId) => {
    return apiRequest(
      "/api/reading-list",
      {
        method: "DELETE",
        body: JSON.stringify({ contentId }),
      },
      true,
    );
  },
};

// ============================================
// NOTIFICATION API - Bildirimler
// ============================================

export const notificationAPI = {
  /**
   * Bildirimleri getir
   * GET /api/notifications
   */
  getNotifications: async (unreadOnly = false) => {
    const url = unreadOnly
      ? "/api/notifications?unreadOnly=true"
      : "/api/notifications";
    return apiRequest(url, {}, true);
  },

  /**
   * Bildirimi okundu işaretle
   * PATCH /api/notifications/{id}/read
   */
  markAsRead: async (notificationId) => {
    return apiRequest(
      `/api/notifications/${notificationId}/read`,
      { method: "PATCH" },
      true,
    );
  },

  /**
   * Cihaz token kaydet (OneSignal)
   * POST /api/device-tokens/register
   */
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

// ============================================
// TRACKING API - Takip İşlemleri
// ============================================

export const trackingAPI = {
  // Sleep Tracking
  getSleepTracking: async (babyId, date = null) => {
    const url = date
      ? `/api/sleep-tracking/babies/${babyId}/by-date?date=${date}`
      : `/api/sleep-tracking/babies/${babyId}`;
    return apiRequest(url, {}, true);
  },

  addSleepManual: async (sleepData) => {
    return apiRequest(
      "/api/sleep-tracking/manual",
      {
        method: "POST",
        body: JSON.stringify(sleepData),
      },
      true,
    );
  },

  startSleep: async (babyId, startedAt) => {
    return apiRequest(
      "/api/sleep-tracking/start",
      {
        method: "POST",
        body: JSON.stringify({ babyId, startedAt }),
      },
      true,
    );
  },

  endSleep: async (id, endedAt) => {
    return apiRequest(
      "/api/sleep-tracking/end",
      {
        method: "PATCH",
        body: JSON.stringify({ id, endedAt }),
      },
      true,
    );
  },

  deleteSleepTracking: async (id) => {
    return apiRequest(`/api/sleep-tracking/${id}`, { method: "DELETE" }, true);
  },

  // Nutrition Tracking
  getNutritionTracking: async (babyId, date = null) => {
    const url = date
      ? `/api/nutrition-tracking/babies/${babyId}/by-date?date=${date}`
      : `/api/nutrition-tracking/babies/${babyId}`;
    return apiRequest(url, {}, true);
  },

  addBottleFeeding: async (nutritionData) => {
    return apiRequest(
      "/api/nutrition-tracking/bottle/manual",
      {
        method: "POST",
        body: JSON.stringify(nutritionData),
      },
      true,
    );
  },

  addBreastFeedingManual: async (nutritionData) => {
    return apiRequest(
      "/api/nutrition-tracking/breast/manual",
      {
        method: "POST",
        body: JSON.stringify(nutritionData),
      },
      true,
    );
  },

  startBreastFeeding: async (babyId, startedAt, side) => {
    return apiRequest(
      "/api/nutrition-tracking/breast/start",
      {
        method: "POST",
        body: JSON.stringify({ babyId, startedAt, side }),
      },
      true,
    );
  },

  endBreastFeeding: async (id, endedAt) => {
    return apiRequest(
      "/api/nutrition-tracking/breast/end",
      {
        method: "PATCH",
        body: JSON.stringify({ id, endedAt }),
      },
      true,
    );
  },

  deleteNutritionTracking: async (id) => {
    return apiRequest(
      `/api/nutrition-tracking/${id}`,
      { method: "DELETE" },
      true,
    );
  },

  // Diaper Tracking
  getDiaperTracking: async (babyId, date = null) => {
    const url = date
      ? `/api/diaper-tracking/babies/${babyId}/by-date?date=${date}`
      : `/api/diaper-tracking/babies/${babyId}`;
    return apiRequest(url, {}, true);
  },

  addDiaperTracking: async (diaperData) => {
    return apiRequest(
      "/api/diaper-tracking/add-diaper-tracking",
      {
        method: "POST",
        body: JSON.stringify(diaperData),
      },
      true,
    );
  },

  deleteDiaperTracking: async (id) => {
    return apiRequest(`/api/diaper-tracking/${id}`, { method: "DELETE" }, true);
  },

  // Growth Tracking
  getHeights: async (babyId) => {
    return apiRequest(
      `/api/growth-tracking/heights/babies/${babyId}`,
      {},
      true,
    );
  },

  getWeights: async (babyId) => {
    return apiRequest(
      `/api/growth-tracking/weights/babies/${babyId}`,
      {},
      true,
    );
  },

  getHeadCircumferences: async (babyId) => {
    return apiRequest(`/api/growth-tracking/heads/babies/${babyId}`, {}, true);
  },

  addHeight: async (growthData) => {
    return apiRequest(
      "/api/growth-tracking/height",
      {
        method: "POST",
        body: JSON.stringify(growthData),
      },
      true,
    );
  },

  addWeight: async (growthData) => {
    return apiRequest(
      "/api/growth-tracking/weight",
      {
        method: "POST",
        body: JSON.stringify(growthData),
      },
      true,
    );
  },

  addHeadCircumference: async (growthData) => {
    return apiRequest(
      "/api/growth-tracking/head-circumference",
      {
        method: "POST",
        body: JSON.stringify(growthData),
      },
      true,
    );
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

  // Health Tracking
  getHealthTracking: async (babyId, category = null) => {
    const url = category
      ? `/api/health-tracking/babies/${babyId}/by-category?category=${category}`
      : `/api/health-tracking/babies/${babyId}`;
    return apiRequest(url, {}, true);
  },

  addHealthTracking: async (healthData) => {
    return apiRequest(
      "/api/health-tracking",
      {
        method: "POST",
        body: JSON.stringify(healthData),
      },
      true,
    );
  },

  deleteHealthTracking: async (id) => {
    return apiRequest(`/api/health-tracking/${id}`, { method: "DELETE" }, true);
  },
};

// ============================================
// FIRST MOMENTS API - İlk Anlar (MULTIPART)
// ============================================

export const firstMomentsAPI = {
  /**
   * İlk an oluştur
   * POST /api/first-moments
   * Content-Type: multipart/form-data
   */
  createFirstMoment: async (momentData) => {
    try {
      const token = await getToken();
      if (!token) {
        return { success: false, error: "Token bulunamadı" };
      }

      const formData = new FormData();

      const request = {
        babyId: momentData.babyId,
        title: momentData.title,
        notes: momentData.notes || "",
        date: momentData.date,
      };

      // ✅ DEĞİŞTİR: Blob yerine şunu kullan
      formData.append("request", {
        string: JSON.stringify(request),
        type: "application/json",
      });

      if (momentData.photo && momentData.photo.startsWith("file://")) {
        const photoUri = momentData.photo;
        const filename = photoUri.split("/").pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        formData.append("photo", {
          uri: photoUri,
          name: filename,
          type: type,
        });
      }

      const url = `${BASE_URL}/api/first-moments`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        return { success: true, data };
      } else {
        return {
          success: false,
          error: data.detail || "First moment eklenemedi",
        };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  /**
   * İlk an güncelle
   * PUT /api/first-moments/{id}
   */
  updateFirstMoment: async (momentId, momentData) => {
    try {
      const token = await getToken();
      if (!token) {
        return { success: false, error: "Token bulunamadı" };
      }

      const formData = new FormData();

      const request = {
        title: momentData.title,
        notes: momentData.notes || "",
        date: momentData.date,
      };

      // ✅ DEĞİŞTİR: Blob yerine şunu kullan
      formData.append("request", {
        string: JSON.stringify(request),
        type: "application/json",
      });

      if (momentData.photo && momentData.photo.startsWith("file://")) {
        const photoUri = momentData.photo;
        const filename = photoUri.split("/").pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        formData.append("photo", {
          uri: photoUri,
          name: filename,
          type: type,
        });
      }

      const url = `${BASE_URL}/api/first-moments/${momentId}`;

      const response = await fetch(url, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        return { success: true, data };
      } else {
        return {
          success: false,
          error: data.detail || "First moment güncellenemedi",
        };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  /**
   * Bebek bazında ilk anları getir
   * GET /api/first-moments/babies/{babyId}
   */
  getFirstMoments: async (babyId) => {
    return apiRequest(`/api/first-moments/babies/${babyId}`, {}, true);
  },

  /**
   * İlk an sil
   * DELETE /api/first-moments/{id}
   */
  deleteFirstMoment: async (momentId) => {
    return apiRequest(
      `/api/first-moments/${momentId}`,
      { method: "DELETE" },
      true,
    );
  },
};

// ============================================
// EVENTS API - Etkinlikler
// ============================================

export const eventsAPI = {
  // Appointments
  createAppointment: async (appointmentData) => {
    return apiRequest(
      "/api/events/appointments",
      {
        method: "POST",
        body: JSON.stringify(appointmentData),
      },
      true,
    );
  },

  getAppointments: async (babyId, date = null) => {
    const url = date
      ? `/api/events/appointments/babies/${babyId}/by-date?date=${date}`
      : `/api/events/appointments/babies/${babyId}`;
    return apiRequest(url, {}, true);
  },

  // Reminders
  createReminder: async (reminderData) => {
    return apiRequest(
      "/api/events/reminders",
      {
        method: "POST",
        body: JSON.stringify(reminderData),
      },
      true,
    );
  },

  getReminders: async (babyId, date = null) => {
    const url = date
      ? `/api/events/reminders/babies/${babyId}/by-date?date=${date}`
      : `/api/events/reminders/babies/${babyId}`;
    return apiRequest(url, {}, true);
  },

  // Delete event
  deleteEvent: async (eventId) => {
    return apiRequest(`/api/events/${eventId}`, { method: "DELETE" }, true);
  },
};

// ============================================
// CALENDAR API - Takvim
// ============================================

export const calendarAPI = {
  /**
   * Günlük takvim özeti
   * GET /api/calendar/babies/{babyId}/by-date?date=2025-12-14
   */
  getDailySummary: async (babyId, date) => {
    return apiRequest(
      `/api/calendar/babies/${babyId}/by-date?date=${date}`,
      {},
      true,
    );
  },
};

// ============================================
// RECAP API - Özet
// ============================================

export const recapAPI = {
  /**
   * 3 aylık özet
   * GET /api/recap/babies/{babyId}?months=3
   */
  getQuarterlyRecap: async (babyId, months = 3) => {
    return apiRequest(`/api/recap/babies/${babyId}?months=${months}`, {}, true);
  },
};

export default {
  tokenManager,
  authAPI,
  babyAPI,
  contentAPI,
  readingListAPI,
  notificationAPI,
  trackingAPI,
  firstMomentsAPI,
  eventsAPI,
  calendarAPI,
  recapAPI,
};
