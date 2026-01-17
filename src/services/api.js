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
      headers["Authorization"] = `Bearer ${token}`;
      console.log("🔐 Authorization header eklendi");
    } else {
      console.error("❌ Token bulunamadı!");
      throw new Error("Oturum süresi dolmuş. Lütfen tekrar giriş yapın.");
    }
  }

  try {
    console.log(`📡 API İsteği: ${options.method || "GET"} ${endpoint}`);

    const response = await fetch(url, {
      ...options,
      headers,
    });

    // Response'u text olarak al (boş olabilir)
    const text = await response.text();

    // JSON parse et (eğer boş değilse)
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }

    // Başarılı response (200-299)
    if (response.ok) {
      console.log(`✅ API Başarılı: ${endpoint}`);
      return { success: true, data };
    }

    // Hata response'u
    console.log(`❌ API Hata: ${endpoint}`, data);

    // Backend'den gelen hata mesajını al
    let errorMessage = "Bir hata oluştu";
    if (data?.detail) {
      errorMessage = data.detail;
    } else if (data?.errors) {
      // Validation hataları
      errorMessage = Object.values(data.errors).join(", ");
    } else if (data?.title) {
      errorMessage = data.title;
    }

    return {
      success: false,
      error: errorMessage,
      status: response.status,
      data,
    };
  } catch (error) {
    console.error(`🔥 API Network Hatası: ${endpoint}`, error);
    return {
      success: false,
      error:
        error.message ||
        "Bağlantı hatası. Lütfen internet bağlantınızı kontrol edin.",
      isNetworkError: true,
    };
  }
};

// ============================================
// AUTH API - Kimlik Doğrulama
// ============================================

export const authAPI = {
  /**
   * Kayıt ol
   * POST /api/auth/register
   */
  register: async ({ userName, email, password, phoneNumber }) => {
    return apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        userName,
        email,
        password,
        phoneNumber: phoneNumber || "",
      }),
    });
  },

  /**
   * Giriş yap
   * POST /api/auth/login
   */
  login: async (email, password) => {
    return apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  /**
   * Token yenile
   * POST /api/auth/refresh
   */
  refreshToken: async (refreshToken) => {
    return apiRequest("/api/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });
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

  /**
   * Şifre değiştir (giriş yapmış kullanıcı için)
   * POST /api/auth/change-password
   */
  changePassword: async (currentPassword, newPassword, confirmPassword) => {
    return apiRequest(
      "/api/auth/change-password",
      {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      },
      true // Auth gerekli
    );
  },
};

// ============================================
// BABY API - Bebek İşlemleri
// ============================================

export const babyAPI = {
  /**
   * Bebek ekle (fotoğraflı - multipart/form-data) - AXIOS İLE
   * POST /api/baby/addBaby
   */
  addBaby: async ({ name, birthDate, gender, relationship, photo }) => {
    console.log("🚀 addBaby fonksiyonu başladı (AXIOS)");

    const token = await getToken();
    if (!token) {
      console.error("❌ Token bulunamadı!");
      return { success: false, error: "Oturum süresi dolmuş" };
    }

    console.log("✅ Token bulundu");

    // FormData oluştur
    const formData = new FormData();

    const requestData = {
      name,
      birthDate,
      gender: gender.toUpperCase(),
      relationship: relationship.toUpperCase(),
    };

    console.log("📦 Request Data:", requestData);

    // ✅ FIX: React Native FormData için doğru yöntem
    formData.append("request", {
      string: JSON.stringify(requestData),
      type: "application/json",
    });

    if (
      photo &&
      !photo.startsWith("camera_") &&
      !photo.startsWith("gallery_")
    ) {
      console.log("📷 Fotoğraf ekleniyor");
      formData.append("photo", {
        uri: photo,
        type: "image/jpeg",
        name: "baby_photo.jpg",
      });
    }

    try {
      console.log("📡 AXIOS ile istek gönderiliyor...");
      console.log("🌐 URL:", `${BASE_URL}/api/baby/addBaby`);

      const response = await axios.post(
        `${BASE_URL}/api/baby/addBaby`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log("✅ AXIOS Response Status:", response.status);
      console.log("✅ AXIOS Response Data:", response.data);

      return { success: true, data: response.data };
    } catch (error) {
      console.error("❌ AXIOS Hatası:", error.message);

      if (error.response) {
        console.log("📊 Error Response Status:", error.response.status);
        console.log("📄 Error Response Data:", error.response.data);

        return {
          success: false,
          error:
            error.response.data?.detail || "Bebek eklenirken bir hata oluştu",
        };
      } else if (error.request) {
        console.error("📡 Request yapıldı ama response alınamadı");
        return { success: false, error: "Sunucudan yanıt alınamadı" };
      } else {
        console.error("🔥 Request hazırlanırken hata:", error.message);
        return { success: false, error: error.message };
      }
    }
  },
  /**
   * Bebek getir (ID ile)
   * GET /api/baby/getById/{id}
   */
  getBabyById: async (babyId) => {
    return apiRequest(`/api/baby/getById/${babyId}`, {}, true);
  },

  /**
   * Kullanıcıya ait tüm bebekler
   * GET /api/baby/user/{userId}
   */
  getBabiesByUser: async (userId) => {
    return apiRequest(`/api/baby/user/${userId}`, {}, true);
  },

  /**
   * Bebek güncelle
   * PUT /api/baby/{id}
   */
  updateBaby: async (babyId, { name, birthDate, gender, photo }) => {
    const token = await getToken();
    if (!token) {
      return { success: false, error: "Oturum süresi dolmuş" };
    }

    const formData = new FormData();

    const requestData = { name, birthDate };
    if (gender) requestData.gender = gender.toUpperCase();

    formData.append("request", JSON.stringify(requestData));

    if (photo) {
      formData.append("photo", {
        uri: photo,
        type: "image/jpeg",
        name: "baby_photo.jpg",
      });
    }

    try {
      const response = await fetch(`${BASE_URL}/api/baby/${babyId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        return { success: true, data };
      }

      return { success: false, error: data?.detail || "Güncelleme başarısız" };
    } catch (error) {
      return { success: false, error: error.message };
    }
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
// TOKEN YÖNETİMİ
// ============================================

export const tokenManager = {
  /**
   * Token'ları kaydet
   */
  saveTokens: async (accessToken, refreshToken) => {
    try {
      console.log("💾 Token kaydediliyor...");
      console.log(
        "💾 AccessToken ilk 50 karakter:",
        accessToken?.substring(0, 50)
      );

      await AsyncStorage.setItem("accessToken", accessToken);
      await AsyncStorage.setItem("refreshToken", refreshToken);

      // Kaydedildiğini doğrula
      const saved = await AsyncStorage.getItem("accessToken");
      console.log("✅ Token kaydedildi ve doğrulandı:", saved ? "VAR" : "YOK");
      console.log(
        "✅ Kaydedilen token ilk 50 karakter:",
        saved?.substring(0, 50)
      );
      console.log("✅ Token'lar eşit mi?", accessToken === saved);
    } catch (error) {
      console.error("❌ Token kaydetme hatası:", error);
    }
  },

  /**
   * Token'ları sil
   */
  clearTokens: async () => {
    try {
      await AsyncStorage.multiRemove(["accessToken", "refreshToken"]);
      console.log("✅ Token'lar silindi");
    } catch (error) {
      console.error("Token silme hatası:", error);
    }
  },

  /**
   * Access token al
   */
  getAccessToken: async () => {
    return AsyncStorage.getItem("accessToken");
  },

  /**
   * Refresh token al
   */
  getRefreshToken: async () => {
    return AsyncStorage.getItem("refreshToken");
  },
};

export default {
  authAPI,
  babyAPI,
  tokenManager,
  BASE_URL,
};
