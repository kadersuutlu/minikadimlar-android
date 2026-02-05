// src/services/api.js
// Backend API ile iletişim kuran servis dosyası - TAMAMEN YENİDEN YAZILMIŞ

import AsyncStorage from "@react-native-async-storage/async-storage";

// ============================================
// BACKEND URL
// ============================================
const BASE_URL =
  "https://minik-adimlar-backend-1096648943554.europe-west1.run.app";

// ============================================
// TOKEN YÖNETİMİ
// ============================================

/**
 * Token'ı AsyncStorage'dan al
 */
const getToken = async () => {
  try {
    const token = await AsyncStorage.getItem("accessToken");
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
// src/services/api.js

const apiRequest = async (endpoint, options = {}, requiresAuth = false) => {
  try {
    const url = `${BASE_URL}${endpoint}`;
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    // Token ekle
    if (requiresAuth) {
      const accessToken = await tokenManager.getAccessToken();
      if (accessToken) {
        headers["Authorization"] = `Bearer ${accessToken}`;
      }
    }

    console.log(`🌐 API İstek: ${options.method || "GET"} ${endpoint}`);

    const response = await fetch(url, {
      ...options,
      headers,
    });

    // ✅ 204 No Content kontrolü
    if (response.status === 204) {
      console.log(`✅ API Başarılı (204 No Content): ${endpoint}`);
      return { success: true, data: null };
    }

    // ✅ 200 OK ama body boş kontrolü
    const contentType = response.headers.get("content-type");
    let data = null;

    if (contentType && contentType.includes("application/json")) {
      const text = await response.text();

      // ✅ Boş body kontrolü
      if (text && text.trim() !== "") {
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          console.error("❌ JSON Parse hatası:", parseError);
          console.log("📄 Response text:", text);
          throw new Error("Sunucudan geçersiz yanıt alındı");
        }
      }
    }

    if (response.ok) {
      console.log(`✅ API Başarılı: ${endpoint}`, data || "No body");
      return { success: true, data };
    }

    // ✅ YENİ: 400 Business Rule Violation kontrolü
    if (response.status === 400) {
      console.log(`⚠️ 400 Bad Request: ${endpoint}`, data);

      // Growth tracking "kayıt yok" hataları
      if (
        data?.detail?.includes("No") &&
        data?.detail?.includes("records found")
      ) {
        console.log(`ℹ️ Kayıt bulunamadı (beklenen durum): ${data.detail}`);
        // ✅ SORUN BURASI! apiRequest'te return etmiyoruz,
        // çünkü getWeights/getHeights fonksiyonları zaten handle ediyor
        // Onlar için error olarak döndür
        return {
          success: false,
          error: data.detail,
        };
      }

      // Diğer 400 hataları (gerçek hatalar)
      return {
        success: false,
        error: data?.detail || data?.message || "Bad Request",
      };
    }

    // ✅ 401 Unauthorized
    if (response.status === 401) {
      console.log("🔄 401 Unauthorized - Token yenileniyor...");
      const refreshResult = await tokenManager.handleUnauthorizedError();

      if (refreshResult.success) {
        console.log("✅ Token yenilendi, istek tekrarlanıyor");
        return apiRequest(endpoint, options, requiresAuth);
      } else {
        console.error("❌ Token yenileme başarısız");
        return {
          success: false,
          error: "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
        };
      }
    }

    // Diğer hatalar
    console.error(`❌ API Hatası: ${endpoint}`, data);
    return {
      success: false,
      error: data?.detail || data?.message || "Bir hata oluştu",
    };
  } catch (error) {
    console.error(`❌ API İstek Hatası: ${endpoint}`, error);
    return {
      success: false,
      error: error.message || "Bağlantı hatası",
    };
  }
};
// ============================================
// TOKEN MANAGER
// ============================================

export const tokenManager = {
  /**
   * Token'ı al
   */
  getAccessToken: async () => {
    return await getToken();
  },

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

// src/services/api.js - authAPI kısmına EKLE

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
  /**
   * Şifre değiştir
   * POST /api/auth/change-password
   */
  changePassword: async (currentPassword, newPassword, confirmPassword) => {
    return apiRequest(
      "/api/auth/change-password",
      {
        method: "POST",
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      },
      true, // ✅ Auth gerekli
    );
  },

  /**
   * ✅ YENİ: Şifremi unuttum
   * POST /api/auth/forgot-password
   */
  forgotPassword: async (email) => {
    return apiRequest("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  /**
   * ✅ YENİ: Şifre sıfırla (token ile)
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
// USERS API - Kullanıcı Profil Yönetimi
// ============================================

export const usersAPI = {
  /**
   * Mevcut kullanıcı bilgileri
   * GET /api/users/me
   */
  getCurrentUser: async () => {
    return apiRequest("/api/users/me", {}, true);
  },

  /**
   * Profil güncelle (kısmi)
   * PATCH /api/users/me
   */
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

// ============================================
// BABY API - Bebek Yönetimi (MULTIPART)
// ============================================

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
        return { success: false, error: "Token bulunamadı" };
      }

      const formData = new FormData();

      // Baby request JSON
      const request = {
        name: babyData.name,
        birthDate: babyData.birthDate,
        gender: babyData.gender.toUpperCase(),
        relationship: babyData.relationship.toUpperCase(),
      };

      // React Native format
      formData.append("request", {
        string: JSON.stringify(request),
        type: "application/json",
      });

      // Photo varsa ekle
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
      }

      const url = `${BASE_URL}/api/baby/addBaby`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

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
  updateBaby: async (babyId, babyData) => {
    try {
      const token = await getToken();
      if (!token) {
        return { success: false, error: "Token bulunamadı" };
      }

      const formData = new FormData();

      const request = {
        name: babyData.name,
        birthDate: babyData.birthDate,
        gender: babyData.gender,
        relationship: babyData.relationship,
      };

      // React Native format
      formData.append("request", {
        string: JSON.stringify(request),
        type: "application/json",
      });

      // Photo varsa ve yeni seçilmişse ekle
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
      }

      const url = `${BASE_URL}/api/baby/${babyId}`;

      const response = await fetch(url, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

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
   */
  getReadingList: async (audience) => {
    let url = "/api/reading-list";
    if (audience) {
      url += `?audience=${audience.toUpperCase()}`;
    }
    return apiRequest(url, {}, true);
  },

  /**
   * Okuma listesine ekle (bookmark)
   * POST /api/reading-list
   */
  // src/services/api.js - readingListAPI.addToReadingList

  /**
   * ✅ DÜZELTİLDİ: Detaylı loglama
   * Okuma listesine ekle (bookmark)
   * POST /api/reading-list
   */
  addToReadingList: async (contentId) => {
    try {
      console.log("═══════════════════════════════════════");
      console.log("🔄 API: addToReadingList BAŞLADI");
      console.log("contentId:", contentId);

      const token = await getToken();
      console.log("🔑 Token:", token ? "VAR" : "YOK!");

      if (!token) {
        return { success: false, error: "Token bulunamadı" };
      }

      const url = `${BASE_URL}/api/reading-list`;
      const body = JSON.stringify({ contentId });

      console.log("📤 REQUEST:");
      console.log("URL:", url);
      console.log("Body:", body);
      console.log("═══════════════════════════════════════");

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: body,
      });

      console.log("═══════════════════════════════════════");
      console.log("📥 RESPONSE:");
      console.log("Status:", response.status);
      console.log("OK:", response.ok);
      console.log("═══════════════════════════════════════");

      if (response.ok) {
        try {
          const data = await response.json();
          console.log("✅ Response Data:", JSON.stringify(data, null, 2));
          return { success: true, data };
        } catch (parseError) {
          console.log("⚠️ JSON parse hatası ama response OK");
          return { success: true };
        }
      }

      // ✅ Hata durumu
      try {
        const errorData = await response.json();
        console.error("❌ ERROR DATA:", JSON.stringify(errorData, null, 2));
        return {
          success: false,
          error: errorData.detail || "Bookmark eklenemedi",
        };
      } catch (parseError) {
        console.error("❌ Error response parse edilemedi");
        return {
          success: false,
          error: `HTTP ${response.status}: ${response.statusText}`,
        };
      }
    } catch (error) {
      console.error("❌ addToReadingList catch hatası:", error);
      return { success: false, error: error.message };
    }
  },

  /**
   * Okuma listesinden çıkar (unbookmark)
   * DELETE /api/reading-list
   */
  // src/services/api.js - readingListAPI.removeFromReadingList fonksiyonu

  /**
   * ✅ DÜZELTİLDİ: 204 No Content için özel handling
   * Okuma listesinden çıkar (unbookmark)
   * DELETE /api/reading-list
   */
  removeFromReadingList: async (contentId) => {
    try {
      const token = await getToken();
      if (!token) {
        return { success: false, error: "Token bulunamadı" };
      }

      const url = `${BASE_URL}/api/reading-list`;

      const response = await fetch(url, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ contentId }),
      });

      console.log("🗑️ DELETE Response Status:", response.status);

      // ✅ YENİ: 204 No Content kontrolü
      if (response.status === 204) {
        console.log("✅ Bookmark kaldırıldı (204 No Content)");
        return { success: true };
      }

      // ✅ YENİ: Diğer success kodları için JSON parse
      if (response.ok) {
        try {
          const data = await response.json();
          console.log("✅ Bookmark kaldırıldı:", data);
          return { success: true, data };
        } catch (parseError) {
          // JSON parse hatası ama response OK
          console.log("✅ Bookmark kaldırıldı (JSON parse edilemedi ama OK)");
          return { success: true };
        }
      }

      // ✅ Hata durumu
      const errorData = await response.json();
      console.error("❌ Bookmark kaldırma hatası:", errorData);
      return {
        success: false,
        error: errorData.detail || "Bookmark kaldırılamadı",
      };
    } catch (error) {
      console.error("❌ removeFromReadingList catch hatası:", error);
      return { success: false, error: error.message };
    }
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
  // ============================================
  // SLEEP TRACKING
  // ============================================

  /**
   * Uyku takibi başlat (timer)
   * POST /api/sleep-tracking/start
   */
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

  /**
   * Uyku takibi bitir (timer)
   * PATCH /api/sleep-tracking/end
   */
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

  /**
   * Manuel uyku kaydı ekle
   * POST /api/sleep-tracking/manual
   */
  addSleepManual: async (babyId, startedAt, endedAt) => {
    return apiRequest(
      "/api/sleep-tracking/manual",
      {
        method: "POST",
        body: JSON.stringify({ babyId, startedAt, endedAt }),
      },
      true,
    );
  },

  /**
   * Uyku kayıtlarını getir
   * GET /api/sleep-tracking/babies/{babyId}/by-date?date=2025-01-28
   */
  getSleepTracking: async (babyId, date = null) => {
    const url = date
      ? `/api/sleep-tracking/babies/${babyId}/by-date?date=${date}`
      : `/api/sleep-tracking/babies/${babyId}`;

    const result = await apiRequest(url, {}, true);

    if (result.success) {
      return { success: true, records: result.data || [] };
    }
    return result;
  },

  /**
   * Uyku kaydı sil
   * DELETE /api/sleep-tracking/{id}
   */
  deleteSleepTracking: async (id) => {
    return apiRequest(`/api/sleep-tracking/${id}`, { method: "DELETE" }, true);
  },

  // ============================================
  // NUTRITION TRACKING
  // ============================================

  /**
   * Emzirme başlat (timer)
   * POST /api/nutrition-tracking/breast/start
   * @param {string} side - "LEFT" or "RIGHT"
   */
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

  /**
   * Emzirme bitir (timer)
   * PATCH /api/nutrition-tracking/breast/end
   */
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

  /**
   * Manuel emzirme kaydı ekle
   * POST /api/nutrition-tracking/breast/manual
   */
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

  /**
   * Biberon kaydı ekle
   * POST /api/nutrition-tracking/bottle/manual
   */
  addBottleFeeding: async (babyId, startedAt, amountMl) => {
    return apiRequest(
      "/api/nutrition-tracking/bottle/manual",
      {
        method: "POST",
        body: JSON.stringify({ babyId, startedAt, amountMl }),
      },
      true,
    );
  },

  /**
   * Beslenme kayıtlarını getir
   * GET /api/nutrition-tracking/babies/{babyId}/by-date?date=2025-01-28
   */
  getNutritionTracking: async (babyId, date = null) => {
    const url = date
      ? `/api/nutrition-tracking/babies/${babyId}/by-date?date=${date}`
      : `/api/nutrition-tracking/babies/${babyId}`;

    const result = await apiRequest(url, {}, true);

    if (result.success) {
      return { success: true, records: result.data || [] };
    }
    return result;
  },

  /**
   * Beslenme kaydı sil
   * DELETE /api/nutrition-tracking/{id}
   */
  deleteNutritionTracking: async (id) => {
    return apiRequest(
      `/api/nutrition-tracking/${id}`,
      { method: "DELETE" },
      true,
    );
  },

  // ============================================
  // DIAPER TRACKING
  // ============================================

  /**
   * Bez değişimi kaydı ekle
   * POST /api/diaper-tracking/add-diaper-tracking
   */
  addDiaperTracking: async (babyId, date) => {
    return apiRequest(
      "/api/diaper-tracking/add-diaper-tracking",
      {
        method: "POST",
        body: JSON.stringify({ babyId, date }),
      },
      true,
    );
  },

  /**
   * Bez kayıtlarını getir
   * GET /api/diaper-tracking/babies/{babyId}/by-date?date=2025-01-28
   */
  getDiaperTracking: async (babyId, date = null) => {
    const url = date
      ? `/api/diaper-tracking/babies/${babyId}/by-date?date=${date}`
      : `/api/diaper-tracking/babies/${babyId}`;

    const result = await apiRequest(url, {}, true);

    if (result.success) {
      return { success: true, records: result.data || [] };
    }
    return result;
  },

  /**
   * Bez kaydı sil
   * DELETE /api/diaper-tracking/{id}
   */
  deleteDiaperTracking: async (id) => {
    return apiRequest(`/api/diaper-tracking/${id}`, { method: "DELETE" }, true);
  },

  // ============================================
  // GROWTH TRACKING
  // ============================================

  /**
   * Boy ölçümü ekle
   * POST /api/growth-tracking/height
   */
  addHeight: async (babyId, height, heightDate) => {
    return apiRequest(
      "/api/growth-tracking/height",
      {
        method: "POST",
        body: JSON.stringify({ babyId, height, heightDate }),
      },
      true,
    );
  },

  /**
   * ⚠️ KRİTİK: Kilo ölçümü ekle - GRAM!
   * POST /api/growth-tracking/weight
   * @param {number} weight - GRAM cinsinden (4500 = 4.5kg)
   */
  addWeight: async (babyId, weight, weightDate) => {
    return apiRequest(
      "/api/growth-tracking/weight",
      {
        method: "POST",
        body: JSON.stringify({ babyId, weight, weightDate }),
      },
      true,
    );
  },

  /**
   * Baş çevresi ölçümü ekle
   * POST /api/growth-tracking/head-circumference
   */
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

  /**
   * Boy ölçümlerini getir
   * GET /api/growth-tracking/heights/babies/{babyId}
   */
  /**
   * ✅ DÜZELTİLDİ: 400 Business hatası = Boş kayıt
   * Boy ölçümlerini getir
   */
  getHeights: async (babyId) => {
    try {
      const result = await apiRequest(
        `/api/growth-tracking/heights/babies/${babyId}`,
        {},
        true,
      );

      // ✅ YENİ: 400 Business hatası = Kayıt yok
      if (!result.success) {
        if (
          result.error?.includes("No height records") ||
          result.error?.includes("Business Rule")
        ) {
          console.log(`⚠️ Bebek ${babyId} için boy kaydı yok (beklenen durum)`);
          return { success: true, records: [] }; // ✅ Boş array döndür
        }
        return result; // Diğer hatalar
      }

      return { success: true, records: result.data || [] };
    } catch (error) {
      console.error("❌ getHeights hatası:", error);
      return { success: false, error: error.message };
    }
  },

  /**
   * ✅ DÜZELTİLDİ: 400 Business hatası = Boş kayıt
   * Kilo ölçümlerini getir (GRAM!)
   */
  getWeights: async (babyId) => {
    try {
      const result = await apiRequest(
        `/api/growth-tracking/weights/babies/${babyId}`,
        {},
        true,
      );

      // ✅ YENİ: 400 Business hatası = Kayıt yok
      if (!result.success) {
        if (
          result.error?.includes("No weight records") ||
          result.error?.includes("Business Rule")
        ) {
          console.log(
            `⚠️ Bebek ${babyId} için kilo kaydı yok (beklenen durum)`,
          );
          return { success: true, records: [] }; // ✅ Boş array döndür
        }
        return result; // Diğer hatalar
      }

      return { success: true, records: result.data || [] };
    } catch (error) {
      console.error("❌ getWeights hatası:", error);
      return { success: false, error: error.message };
    }
  },

  /**
   * ✅ DÜZELTİLDİ: 400 Business hatası = Boş kayıt
   * Baş çevresi ölçümlerini getir
   */
  getHeadCircumferences: async (babyId) => {
    try {
      const result = await apiRequest(
        `/api/growth-tracking/heads/babies/${babyId}`,
        {},
        true,
      );

      // ✅ YENİ: 400 Business hatası = Kayıt yok
      if (!result.success) {
        if (
          result.error?.includes("No head") ||
          result.error?.includes("Business Rule")
        ) {
          console.log(
            `⚠️ Bebek ${babyId} için baş çevresi kaydı yok (beklenen durum)`,
          );
          return { success: true, records: [] }; // ✅ Boş array döndür
        }
        return result; // Diğer hatalar
      }

      return { success: true, records: result.data || [] };
    } catch (error) {
      console.error("❌ getHeadCircumferences hatası:", error);
      return { success: false, error: error.message };
    }
  },

  /**
   * Boy ölçümü sil
   * DELETE /api/growth-tracking/height/{id}
   */
  deleteHeight: async (id) => {
    return apiRequest(
      `/api/growth-tracking/height/${id}`,
      { method: "DELETE" },
      true,
    );
  },

  /**
   * Kilo ölçümü sil
   * DELETE /api/growth-tracking/weight/{id}
   */
  deleteWeight: async (id) => {
    return apiRequest(
      `/api/growth-tracking/weight/${id}`,
      { method: "DELETE" },
      true,
    );
  },

  /**
   * Baş çevresi ölçümü sil
   * DELETE /api/growth-tracking/head-circumference/{id}
   */
  deleteHeadCircumference: async (id) => {
    return apiRequest(
      `/api/growth-tracking/head-circumference/${id}`,
      { method: "DELETE" },
      true,
    );
  },
};
export const healthAPI = {
  /**
   * Sağlık kaydı ekle
   * POST /api/health-tracking
   */
  addHealthRecord: async (babyId, category, trackingDate, notes = "") => {
    return await apiRequest(
      "/api/health-tracking",
      {
        method: "POST",
        body: JSON.stringify({ babyId, category, trackingDate, notes }),
      },
      true,
    );
  },

  /**
   * Bebeğin tüm sağlık kayıtlarını getir
   * GET /api/health-tracking/babies/{babyId}
   */
  getHealthRecordsByBaby: async (babyId) => {
    return await apiRequest(`/api/health-tracking/babies/${babyId}`, {}, true);
  },

  /**
   * Kategoriye göre sağlık kayıtlarını getir
   * GET /api/health-tracking/babies/{babyId}/category/{category}
   */
  getHealthRecordsByCategory: async (babyId, category) => {
    return await apiRequest(
      `/api/health-tracking/babies/${babyId}/category/${category}`,
      {},
      true,
    );
  },

  /**
   * Sağlık kaydı sil
   * DELETE /api/health-tracking/{recordId}
   */
  deleteHealthRecord: async (recordId) => {
    return await apiRequest(
      `/api/health-tracking/${recordId}`,
      { method: "DELETE" },
      true,
    );
  },
};

// ============================================
// FIRST MOMENTS API - İlk Anlar (MULTIPART)
// ============================================

export const firstMomentsAPI = {
  /**
   * İlk an ekle
   * POST /api/first-moments
   * Content-Type: multipart/form-data
   */
  addFirstMoment: async (babyId, title, date, description, photoFile) => {
    try {
      console.log("═══════════════════════════════════════");
      console.log("📸 API: addFirstMoment BAŞLADI");
      console.log("  babyId:", babyId);
      console.log("  title:", title);
      console.log("  date:", date);
      console.log("  description:", description);
      console.log("  photoFile:", photoFile);
      console.log("═══════════════════════════════════════");

      const token = await getToken();
      if (!token) {
        return { success: false, error: "Token bulunamadı" };
      }

      const formData = new FormData();

      // ✅ Request JSON
      const request = {
        babyId,
        title,
        notes: description || "",
        date,
      };

      console.log("📦 Request JSON:", request);

      // ✅ React Native format
      formData.append("request", {
        string: JSON.stringify(request),
        type: "application/json",
      });

      // ✅ Photo ekle - MUTLAKA VAR MI KONTROL ET!
      if (photoFile && photoFile.uri) {
        console.log("📸 Photo ekleniyor:", {
          uri: photoFile.uri,
          name: photoFile.name,
          type: photoFile.type,
        });

        formData.append("photo", {
          uri: photoFile.uri,
          name: photoFile.name,
          type: photoFile.type,
        });
      } else {
        console.error("❌ PhotoFile geçersiz:", photoFile);
        return { success: false, error: "Geçersiz fotoğraf" };
      }

      const url = `${BASE_URL}/api/first-moments`;

      console.log("📤 FormData gönderiliyor:", url);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          // ❌ Content-Type EKLEME! FormData otomatik halleder
        },
        body: formData,
      });

      console.log("═══════════════════════════════════════");
      console.log("📥 RESPONSE:");
      console.log("  Status:", response.status);
      console.log("  OK:", response.ok);
      console.log("═══════════════════════════════════════");

      const data = await response.json();

      console.log("📦 Response Data:", JSON.stringify(data, null, 2));

      if (response.ok) {
        console.log("✅ First moment eklendi");
        console.log("📸 Photo URL:", data.photo); // ← BURAYI KONTROL ET!
        return { success: true, data };
      } else {
        console.error("❌ Backend hatası:", data);
        return {
          success: false,
          error: data.detail || "First moment eklenemedi",
        };
      }
    } catch (error) {
      console.error("❌ addFirstMoment API error:", error);
      return { success: false, error: error.message };
    }
  },

  /**
   * İlk an güncelle
   * PUT /api/first-moments/{id}
   */
  /**
   * ✅ DÜZELTİLDİ: React Native uyumlu format
   * İlk anı güncelle
   * PUT /api/first-moments/{id}
   */
  updateFirstMoment: async (momentId, updateData) => {
    try {
      console.log("✏️ API updateFirstMoment:", { momentId, updateData });

      const token = await getToken();
      if (!token) {
        return { success: false, error: "Token bulunamadı" };
      }

      const formData = new FormData();

      // Request JSON
      const requestData = {
        title: updateData.title,
        notes: updateData.notes || "",
        date: updateData.date,
      };

      formData.append("request", {
        string: JSON.stringify(requestData),
        type: "application/json",
      });

      // ✅ SADECE YENİ FOTOĞRAF VARSA EKLE
      if (updateData.photo && updateData.photo.uri) {
        console.log("📸 Yeni fotoğraf ekleniyor:", updateData.photo);

        formData.append("photo", {
          uri: updateData.photo.uri,
          name: updateData.photo.name,
          type: updateData.photo.type,
        });
      } else {
        console.log(
          "ℹ️ Fotoğraf değişmedi, backend'deki mevcut foto korunacak",
        );
      }

      const url = `${BASE_URL}/api/first-moments/${momentId}`;

      console.log("📤 UPDATE Request gönderiliyor:", url);

      const response = await fetch(url, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      console.log("═══════════════════════════════════════");
      console.log("📥 UPDATE Response:");
      console.log("  Status:", response.status);
      console.log("  Data:", JSON.stringify(data, null, 2));
      console.log("═══════════════════════════════════════");

      if (response.ok) {
        console.log("✅ First moment updated");
        console.log("📸 Photo URL:", data.photo); // ← KONTROL ET!
        return { success: true, data };
      } else {
        console.error("❌ Update failed:", data);
        return {
          success: false,
          error: data.detail || "First moment güncellenemedi",
        };
      }
    } catch (error) {
      console.error("❌ updateFirstMoment API error:", error);
      return { success: false, error: error.message };
    }
  },
  /**
   * İlk anları getir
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
// EVENTS API - Etkinlikler (GÜNCELLENMIŞ)
// ============================================

export const eventsAPI = {
  /**
   * Randevu oluştur
   * POST /api/events/appointments
   */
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

  /**
   * Hatırlatma oluştur
   * POST /api/events/reminders
   */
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

  /**
   * ✅ YENİ: Event güncelle
   * PUT /api/events/{id}
   */
  updateEvent: async (eventId, eventData) => {
    return apiRequest(
      `/api/events/${eventId}`,
      {
        method: "PUT",
        body: JSON.stringify(eventData),
      },
      true,
    );
  },

  /**
   * Event sil
   * DELETE /api/events/{eventId}
   */
  deleteEvent: async (eventId) => {
    return apiRequest(`/api/events/${eventId}`, { method: "DELETE" }, true);
  },

  /**
   * Randevuları getir (belirli gün)
   * GET /api/events/appointments/babies/{babyId}/by-date?date=2025-12-14
   */
  getAppointmentsByDate: async (babyId, date) => {
    return apiRequest(
      `/api/events/appointments/babies/${babyId}/by-date?date=${date}`,
      {},
      true,
    );
  },

  /**
   * Hatırlatmaları getir (belirli gün)
   * GET /api/events/reminders/babies/{babyId}/by-date?date=2025-12-14
   */
  getRemindersByDate: async (babyId, date) => {
    return apiRequest(
      `/api/events/reminders/babies/${babyId}/by-date?date=${date}`,
      {},
      true,
    );
  },
};

// ============================================
// CALENDAR API - Takvim (YENİ!)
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

// ============================================
// EXPORT DEFAULT
// ============================================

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
