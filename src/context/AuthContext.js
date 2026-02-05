// src/context/AuthContext.js
// Backend API'ye bağlı tam güncellenmiş AuthContext

import React, { createContext, useContext, useReducer, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { trackingAPI, firstMomentsAPI } from "../services/api";
// API servislerini import et
import {
  authAPI,
  babyAPI,
  contentAPI,
  readingListAPI,
  notificationAPI,
  healthAPI, // ✅ YENİ
  tokenManager,
  usersAPI,
  eventsAPI, // ✅ EKLE
  calendarAPI,
} from "../services/api";
// OneSignal servisleri
import {
  getOneSignalPlayerId,
  setExternalUserId,
  clearExternalUserId,
} from "../services/oneSignalService";

const initialState = {
  user: null,
  babies: [],
  bookmarks: {},
  contents: [],
  sleepRecords: [],
  nutritionRecords: [],
  diaperRecords: [],
  healthTrackingRecords: [],
  firstMomentRecords: [],
  growthRecords: {},
  calendarEvents: { reminders: [], appointments: [] },
  notifications: [],
  isAuthenticated: false,
  loading: true,
  error: null,
};

const AUTH_ACTIONS = {
  SET_LOADING: "SET_LOADING",
  LOGIN_SUCCESS: "LOGIN_SUCCESS",
  LOGIN_FAILURE: "LOGIN_FAILURE",
  LOGOUT: "LOGOUT",
  REGISTER_SUCCESS: "REGISTER_SUCCESS",
  REGISTER_FAILURE: "REGISTER_FAILURE",
  CLEAR_ERROR: "CLEAR_ERROR",
  SET_USER: "SET_USER",
  ADD_BABY: "ADD_BABY",
  UPDATE_BABY: "UPDATE_BABY",
  DELETE_BABY: "DELETE_BABY",
  SET_BABIES: "SET_BABIES",
  SET_BOOKMARKS: "SET_BOOKMARKS",
  SET_READING_LIST: "SET_READING_LIST",
  TOGGLE_BOOKMARK: "TOGGLE_BOOKMARK",
  SET_CONTENTS: "SET_CONTENTS",
  SET_SLEEP_RECORDS: "SET_SLEEP_RECORDS",
  ADD_SLEEP_RECORD: "ADD_SLEEP_RECORD",
  DELETE_SLEEP_RECORD: "DELETE_SLEEP_RECORD",
  SET_NUTRITION_RECORDS: "SET_NUTRITION_RECORDS",
  ADD_NUTRITION_RECORD: "ADD_NUTRITION_RECORD",
  DELETE_NUTRITION_RECORD: "DELETE_NUTRITION_RECORD",
  SET_DIAPER_RECORDS: "SET_DIAPER_RECORDS",
  ADD_DIAPER_RECORD: "ADD_DIAPER_RECORD",
  DELETE_DIAPER_RECORD: "DELETE_DIAPER_RECORD",
  ADD_GROWTH_RECORD: "ADD_GROWTH_RECORD",
  SET_GROWTH_RECORDS: "SET_GROWTH_RECORDS",
  DELETE_GROWTH_RECORD: "DELETE_GROWTH_RECORD",
  CLEAR_GROWTH_RECORDS: "CLEAR_GROWTH_RECORDS",
  CLEAR_SLEEP_RECORDS: "CLEAR_SLEEP_RECORDS",
  CLEAR_NUTRITION_RECORDS: "CLEAR_NUTRITION_RECORDS",
  CLEAR_DIAPER_RECORDS: "CLEAR_DIAPER_RECORDS",
  SET_HEALTH_TRACKING_RECORDS: "SET_HEALTH_TRACKING_RECORDS",
  ADD_HEALTH_TRACKING_RECORD: "ADD_HEALTH_TRACKING_RECORD",
  DELETE_HEALTH_TRACKING_RECORD: "DELETE_HEALTH_TRACKING_RECORD",
  CLEAR_HEALTH_TRACKING_RECORDS: "CLEAR_HEALTH_TRACKING_RECORDS",
  SET_FIRST_MOMENT_RECORDS: "SET_FIRST_MOMENT_RECORDS",
  ADD_FIRST_MOMENT_RECORD: "ADD_FIRST_MOMENT_RECORD",
  DELETE_FIRST_MOMENT_RECORD: "DELETE_FIRST_MOMENT_RECORD",
  CLEAR_FIRST_MOMENT_RECORDS: "CLEAR_FIRST_MOMENT_RECORDS",
  SET_CALENDAR_EVENTS: "SET_CALENDAR_EVENTS",
  ADD_CALENDAR_EVENT: "ADD_CALENDAR_EVENT",
  UPDATE_CALENDAR_EVENT: "UPDATE_CALENDAR_EVENT",
  DELETE_CALENDAR_EVENT: "DELETE_CALENDAR_EVENT",
  CLEAR_CALENDAR_EVENTS: "CLEAR_CALENDAR_EVENTS",
  SET_NOTIFICATIONS: "SET_NOTIFICATIONS",
  ADD_NOTIFICATION: "ADD_NOTIFICATION",
  MARK_NOTIFICATION_READ: "MARK_NOTIFICATION_READ",
  MARK_ALL_NOTIFICATIONS_READ: "MARK_ALL_NOTIFICATIONS_READ",
  CLEAR_NOTIFICATIONS: "CLEAR_NOTIFICATIONS",
};

const validateGrowthRecords = (records) => {
  if (!records || typeof records !== "object") return {};

  const validRecords = {};
  Object.keys(records).forEach((babyId) => {
    if (records[babyId] && typeof records[babyId] === "object") {
      validRecords[babyId] = { boy: [], kilo: [], bas: [] };
      ["boy", "kilo", "bas"].forEach((type) => {
        if (Array.isArray(records[babyId][type])) {
          validRecords[babyId][type] = records[babyId][type].filter(
            (record) =>
              record &&
              typeof record === "object" &&
              "value" in record &&
              record.value !== undefined,
          );
        }
      });
    }
  });
  return validRecords;
};

const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload };
    case AUTH_ACTIONS.LOGIN_SUCCESS:
    case AUTH_ACTIONS.REGISTER_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        loading: false,
        error: null,
      };
    case AUTH_ACTIONS.LOGIN_FAILURE:
    case AUTH_ACTIONS.REGISTER_FAILURE:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        loading: false,
        error: action.payload,
      };
    case AUTH_ACTIONS.LOGOUT:
      return { ...initialState, loading: false };
    case AUTH_ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };
    case AUTH_ACTIONS.SET_USER:
      return {
        ...state,
        user: action.payload,
        isAuthenticated: !!action.payload,
        loading: false,
      };
    case AUTH_ACTIONS.SET_BABIES:
      return { ...state, babies: action.payload };
    case AUTH_ACTIONS.ADD_BABY:
      return { ...state, babies: [...state.babies, action.payload] };
    case AUTH_ACTIONS.UPDATE_BABY:
      return {
        ...state,
        babies: state.babies.map((baby) =>
          baby.id === action.payload.id ? action.payload : baby,
        ),
      };
    case AUTH_ACTIONS.DELETE_BABY:
      return {
        ...state,
        babies: state.babies.filter((baby) => baby.id !== action.payload),
      };
    case AUTH_ACTIONS.SET_BOOKMARKS:
      return { ...state, bookmarks: action.payload };
    // src/context/AuthContext.js - authReducer içinde

    case AUTH_ACTIONS.SET_READING_LIST:
      const { list, audience } = action.payload;

      console.log("🔧 REDUCER: SET_READING_LIST");
      console.log("📦 list:", list);
      console.log("📦 audience:", audience);
      console.log("📦 list type:", Array.isArray(list));
      console.log("📦 list length:", list?.length);

      // ✅ YENİ: Mevcut bookmarks'ı koru
      const currentBookmarks = { ...state.bookmarks };
      console.log(
        "📦 Mevcut bookmarks:",
        Object.keys(currentBookmarks).length,
        "adet",
      );

      // ✅ list'in array olduğundan emin ol
      if (Array.isArray(list)) {
        list.forEach((item, index) => {
          console.log(`  📋 Item ${index + 1}:`, item);

          if (item && item.contentId) {
            currentBookmarks[item.contentId] = true;
            console.log(`  ✅ Bookmark eklendi: contentId=${item.contentId}`);
          } else {
            console.log(`  ⚠️ Item contentId yok:`, item);
          }
        });
      } else {
        console.log("⚠️ list array değil!");
      }

      console.log(
        "📦 Yeni bookmarks:",
        Object.keys(currentBookmarks).length,
        "adet",
      );
      console.log("📦 Bookmark keys:", Object.keys(currentBookmarks));

      return { ...state, bookmarks: currentBookmarks };
    case AUTH_ACTIONS.TOGGLE_BOOKMARK:
      return {
        ...state,
        bookmarks: {
          ...state.bookmarks,
          [action.payload]: !state.bookmarks[action.payload],
        },
      };
    case AUTH_ACTIONS.SET_CONTENTS:
      return { ...state, contents: action.payload };
    // Sleep Records
    case AUTH_ACTIONS.SET_SLEEP_RECORDS:
      return { ...state, sleepRecords: action.payload };
    case AUTH_ACTIONS.ADD_SLEEP_RECORD:
      return {
        ...state,
        sleepRecords: [...state.sleepRecords, action.payload],
      };
    case AUTH_ACTIONS.DELETE_SLEEP_RECORD:
      return {
        ...state,
        sleepRecords: state.sleepRecords.filter(
          (record) => record.id !== action.payload,
        ),
      };
    case AUTH_ACTIONS.CLEAR_SLEEP_RECORDS:
      return { ...state, sleepRecords: [] };
    // Nutrition Records
    case AUTH_ACTIONS.SET_NUTRITION_RECORDS:
      return { ...state, nutritionRecords: action.payload };
    case AUTH_ACTIONS.ADD_NUTRITION_RECORD:
      return {
        ...state,
        nutritionRecords: [...state.nutritionRecords, action.payload],
      };
    case AUTH_ACTIONS.DELETE_NUTRITION_RECORD:
      return {
        ...state,
        nutritionRecords: state.nutritionRecords.filter(
          (record) => record.id !== action.payload,
        ),
      };
    case AUTH_ACTIONS.CLEAR_NUTRITION_RECORDS:
      return { ...state, nutritionRecords: [] };
    // Diaper Records
    case AUTH_ACTIONS.SET_DIAPER_RECORDS:
      return { ...state, diaperRecords: action.payload };
    case AUTH_ACTIONS.ADD_DIAPER_RECORD:
      return {
        ...state,
        diaperRecords: [...state.diaperRecords, action.payload],
      };
    case AUTH_ACTIONS.DELETE_DIAPER_RECORD:
      return {
        ...state,
        diaperRecords: state.diaperRecords.filter(
          (record) => record.id !== action.payload,
        ),
      };
    case AUTH_ACTIONS.CLEAR_DIAPER_RECORDS:
      return { ...state, diaperRecords: [] };
    // Growth Records
    case AUTH_ACTIONS.SET_GROWTH_RECORDS:
      return { ...state, growthRecords: validateGrowthRecords(action.payload) };
    case AUTH_ACTIONS.CLEAR_GROWTH_RECORDS:
      return { ...state, growthRecords: {} };
    case AUTH_ACTIONS.ADD_GROWTH_RECORD:
      const { babyId, type, record } = action.payload;
      if (!["boy", "kilo", "bas"].includes(type) || !babyId) return state;
      const currentRecords = state.growthRecords || {};
      const babyRecords = currentRecords[babyId] || {
        boy: [],
        kilo: [],
        bas: [],
      };
      return {
        ...state,
        growthRecords: {
          ...currentRecords,
          [babyId]: {
            ...babyRecords,
            [type]: [record, ...(babyRecords[type] || [])],
          },
        },
      };
    case AUTH_ACTIONS.DELETE_GROWTH_RECORD: {
      const {
        babyId: growthBabyId,
        type: growthType,
        recordId: growthRecordId,
      } = action.payload;
      if (!["boy", "kilo", "bas"].includes(growthType) || !growthBabyId)
        return state;
      const existingRecords = state.growthRecords || {};
      const existingBabyRecords = existingRecords[growthBabyId] || {
        boy: [],
        kilo: [],
        bas: [],
      };
      return {
        ...state,
        growthRecords: {
          ...existingRecords,
          [growthBabyId]: {
            ...existingBabyRecords,
            [growthType]: (existingBabyRecords[growthType] || []).filter(
              (r) => r.id !== growthRecordId,
            ),
          },
        },
      };
    }
    // Health Tracking Records
    case AUTH_ACTIONS.SET_HEALTH_TRACKING_RECORDS:
      return { ...state, healthTrackingRecords: action.payload };
    case AUTH_ACTIONS.ADD_HEALTH_TRACKING_RECORD:
      return {
        ...state,
        healthTrackingRecords: [...state.healthTrackingRecords, action.payload],
      };
    case AUTH_ACTIONS.DELETE_HEALTH_TRACKING_RECORD:
      return {
        ...state,
        healthTrackingRecords: state.healthTrackingRecords.filter(
          (record) => record.id !== action.payload,
        ),
      };
    case AUTH_ACTIONS.CLEAR_HEALTH_TRACKING_RECORDS:
      return { ...state, healthTrackingRecords: [] };
    // First Moment Records
    case AUTH_ACTIONS.SET_FIRST_MOMENT_RECORDS:
      return { ...state, firstMomentRecords: action.payload };
    case AUTH_ACTIONS.ADD_FIRST_MOMENT_RECORD:
      return {
        ...state,
        firstMomentRecords: [...state.firstMomentRecords, action.payload],
      };
    case AUTH_ACTIONS.DELETE_FIRST_MOMENT_RECORD:
      return {
        ...state,
        firstMomentRecords: state.firstMomentRecords.filter(
          (record) => record.id !== action.payload,
        ),
      };
    case AUTH_ACTIONS.CLEAR_FIRST_MOMENT_RECORDS:
      return { ...state, firstMomentRecords: [] };
    // Calendar Events
    case AUTH_ACTIONS.SET_CALENDAR_EVENTS:
      return { ...state, calendarEvents: action.payload };
    case AUTH_ACTIONS.ADD_CALENDAR_EVENT:
      const { eventType, event } = action.payload;
      return {
        ...state,
        calendarEvents: {
          ...state.calendarEvents,
          [eventType]: [...state.calendarEvents[eventType], event],
        },
      };
    case AUTH_ACTIONS.UPDATE_CALENDAR_EVENT:
      const { eventType: updateType, eventId, updatedData } = action.payload;
      return {
        ...state,
        calendarEvents: {
          ...state.calendarEvents,
          [updateType]: state.calendarEvents[updateType].map((e) =>
            e.id === eventId ? { ...e, ...updatedData } : e,
          ),
        },
      };
    case AUTH_ACTIONS.DELETE_CALENDAR_EVENT:
      const { eventType: deleteType, eventId: deleteId } = action.payload;
      return {
        ...state,
        calendarEvents: {
          ...state.calendarEvents,
          [deleteType]: state.calendarEvents[deleteType].filter(
            (e) => e.id !== deleteId,
          ),
        },
      };
    case AUTH_ACTIONS.CLEAR_CALENDAR_EVENTS:
      return { ...state, calendarEvents: { reminders: [], appointments: [] } };
    // Notifications
    case AUTH_ACTIONS.SET_NOTIFICATIONS:
      return { ...state, notifications: action.payload };
    case AUTH_ACTIONS.ADD_NOTIFICATION:
      return {
        ...state,
        notifications: [action.payload, ...state.notifications],
      };
    case AUTH_ACTIONS.MARK_NOTIFICATION_READ:
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.payload ? { ...n, read: true } : n,
        ),
      };
    case AUTH_ACTIONS.MARK_ALL_NOTIFICATIONS_READ:
      return {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      };
    case AUTH_ACTIONS.CLEAR_NOTIFICATIONS:
      return { ...state, notifications: [] };
    default:
      return state;
  }
};

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    loadStoredData();
  }, []);

  const loadMockData = async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStr = today.toISOString().split("T")[0];

      const mockReminders = [
        {
          id: "reminder_1",
          type: "hatirlatma",
          title: "Yeni bez alınacak",
          note: "Molfix 4 numaralı bez alınacak",
          date: todayStr,
          time: "08:00",
          createdAt: new Date().toISOString(),
        },
        {
          id: "reminder_2",
          type: "hatirlatma",
          title: "Vitamin zamanı",
          note: "D vitamini damla verilecek",
          date: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
          time: "10:00",
          createdAt: new Date().toISOString(),
        },
      ];

      const mockAppointments = [
        {
          id: "appointment_1",
          type: "randevu",
          title: "Doktor Randevusu",
          note: "Çocuk doktoru kontrolü",
          date: todayStr,
          time: "12:00",
          createdAt: new Date().toISOString(),
        },
        {
          id: "appointment_2",
          type: "randevu",
          title: "Aşı Randevusu",
          note: "2. doz aşı yapılacak",
          date: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
          time: "09:30",
          createdAt: new Date().toISOString(),
        },
      ];

      await AsyncStorage.setItem(
        "calendarEvents",
        JSON.stringify({
          reminders: mockReminders,
          appointments: mockAppointments,
        }),
      );
      console.log("✅ Mock data loaded!");
    } catch (error) {
      console.error("Error loading mock data:", error);
    }
  };

  const loadStoredData = async () => {
    try {
      // Token kontrolü - kullanıcı daha önce giriş yapmış mı?
      const accessToken = await AsyncStorage.getItem("accessToken");
      const userData = await AsyncStorage.getItem("userData");

      if (accessToken && userData) {
        // Token var, kullanıcıyı giriş yapmış kabul et
        const user = JSON.parse(userData);
        dispatch({ type: AUTH_ACTIONS.SET_USER, payload: user });
        console.log("✅ Kullanıcı oturumu devam ediyor:", user.email);

        // Backend'den içerikleri ve bookmarks'ı çek
        setTimeout(async () => {
          await fetchAllContent();
          await fetchReadingList("baby");
          await fetchReadingList("parent");
        }, 1000);
      }

      const hasData = await AsyncStorage.getItem("calendarEvents");
      if (!hasData) await loadMockData();

      const [
        babiesData,
        sleepData,
        nutritionData,
        diaperData,
        growthData,
        healthTrackingData,
        bookmarksData,
        calendarEventsData,
        notificationsData,
        firstMomentData,
      ] = await Promise.all([
        AsyncStorage.getItem("babies"),
        AsyncStorage.getItem("sleepRecords"),
        AsyncStorage.getItem("nutritionRecords"),
        AsyncStorage.getItem("diaperRecords"),
        AsyncStorage.getItem("growthRecords"),
        AsyncStorage.getItem("healthTrackingRecords"),
        AsyncStorage.getItem("bookmarks"),
        AsyncStorage.getItem("calendarEvents"),
        AsyncStorage.getItem("notifications"),
        AsyncStorage.getItem("firstMomentRecords"),
      ]);

      if (babiesData)
        dispatch({
          type: AUTH_ACTIONS.SET_BABIES,
          payload: JSON.parse(babiesData),
        });
      if (sleepData)
        dispatch({
          type: AUTH_ACTIONS.SET_SLEEP_RECORDS,
          payload: JSON.parse(sleepData),
        });
      if (nutritionData)
        dispatch({
          type: AUTH_ACTIONS.SET_NUTRITION_RECORDS,
          payload: JSON.parse(nutritionData),
        });
      if (diaperData)
        dispatch({
          type: AUTH_ACTIONS.SET_DIAPER_RECORDS,
          payload: JSON.parse(diaperData),
        });
      if (growthData)
        dispatch({
          type: AUTH_ACTIONS.SET_GROWTH_RECORDS,
          payload: JSON.parse(growthData),
        });
      if (bookmarksData)
        dispatch({
          type: AUTH_ACTIONS.SET_BOOKMARKS,
          payload: JSON.parse(bookmarksData),
        });
      if (healthTrackingData)
        dispatch({
          type: AUTH_ACTIONS.SET_HEALTH_TRACKING_RECORDS,
          payload: JSON.parse(healthTrackingData),
        });
      if (firstMomentData)
        dispatch({
          type: AUTH_ACTIONS.SET_FIRST_MOMENT_RECORDS,
          payload: JSON.parse(firstMomentData),
        });
      if (calendarEventsData)
        dispatch({
          type: AUTH_ACTIONS.SET_CALENDAR_EVENTS,
          payload: JSON.parse(calendarEventsData),
        });
      if (notificationsData)
        dispatch({
          type: AUTH_ACTIONS.SET_NOTIFICATIONS,
          payload: JSON.parse(notificationsData),
        });
    } catch (err) {
      console.error("Auth Load Error:", err);
    } finally {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
    }
  };

  // ============================================
  // AUTH FUNCTIONS - BACKEND'E BAĞLI
  // ============================================

  /**
   * KAYIT OL - Backend API'ye istek atar
   */
  const register = async (userData) => {
    try {
      console.log("🚀 Register başlıyor...");

      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

      const result = await authAPI.register({
        userName: userData.name,
        email: userData.email,
        password: userData.password,
        phoneNumber: userData.phone || "",
      });

      console.log("📦 Register result:", result);

      if (result.success) {
        console.log("📌 Backend Register Response:", result.data);

        const { accessToken, refreshToken } = result.data;
        await tokenManager.saveTokens(accessToken, refreshToken);

        // Token'ı decode et
        try {
          const base64Url = accessToken.split(".")[1];
          const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
          const jsonPayload = decodeURIComponent(
            atob(base64)
              .split("")
              .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
              .join(""),
          );
          const decoded = JSON.parse(jsonPayload);

          console.log("🔍 Decoded Token:", decoded);

          const user = {
            id: decoded.userId || decoded.id || decoded.sub,
            email: userData.email,
            name: decoded.userName || decoded.name || userData.name || "",
            phone: userData.phone || "",
            createdAt: new Date().toISOString(),
          };

          console.log("👤 Kaydedilen User:", user);

          await AsyncStorage.setItem("userData", JSON.stringify(user));

          dispatch({
            type: AUTH_ACTIONS.REGISTER_SUCCESS,
            payload: { user },
          });

          // Device token kaydet ve reading list çek
          setTimeout(async () => {
            await registerDeviceToken();
            await fetchReadingList("baby");
            await fetchReadingList("parent");
          }, 1000);

          console.log("✅ Kayıt başarılı:", user.email);
          return { success: true, user };
        } catch (decodeError) {
          console.error("❌ Token decode hatası:", decodeError);

          const user = {
            email: userData.email,
            name: userData.name,
            phone: userData.phone || "",
            createdAt: new Date().toISOString(),
          };

          await AsyncStorage.setItem("userData", JSON.stringify(user));

          dispatch({
            type: AUTH_ACTIONS.REGISTER_SUCCESS,
            payload: { user },
          });

          return { success: true, user };
        }
      } else {
        console.log("❌ Kayıt başarısız:", result.error);
        dispatch({
          type: AUTH_ACTIONS.REGISTER_FAILURE,
          payload: result.error,
        });
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.log("🔥 Kayıt catch hatası:", error);
      dispatch({
        type: AUTH_ACTIONS.REGISTER_FAILURE,
        payload: "Kayıt sırasında bir hata oluştu.",
      });
      return { success: false, error: error.message };
    }
  };

  /**
   * GİRİŞ YAP - Backend API'ye istek atar
   */
  /**
   * ✅ DÜZELTİLDİ: Register sırasında kaydedilen name'i kullan
   * GİRİŞ YAP - Backend API'ye istek atar
   */
  const login = async (email, password) => {
    dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

    try {
      const result = await authAPI.login(email, password);

      if (result.success) {
        const { accessToken, refreshToken } = result.data;
        await tokenManager.saveTokens(accessToken, refreshToken);

        console.log("✅ Token kaydedildi");

        // ✅ Önce eski userData'dan name'i al
        let existingUserName = "";
        try {
          const oldUserData = await AsyncStorage.getItem("userData");
          if (oldUserData) {
            const oldUser = JSON.parse(oldUserData);
            existingUserName = oldUser.name || "";
            console.log("📦 AsyncStorage'dan name alındı:", existingUserName);
          }
        } catch (storageError) {
          console.log("⚠️ AsyncStorage okuma hatası:", storageError);
        }

        // Token'ı decode et
        try {
          const base64Url = accessToken.split(".")[1];
          const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
          const jsonPayload = decodeURIComponent(
            atob(base64)
              .split("")
              .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
              .join(""),
          );
          const decoded = JSON.parse(jsonPayload);

          console.log("🔍 DECODED TOKEN:", Object.keys(decoded));

          const userId =
            decoded.userId ||
            decoded.user_id ||
            decoded.id ||
            decoded.sub ||
            null;

          const userName =
            existingUserName ||
            decoded.userName ||
            decoded.username ||
            decoded.name ||
            email.split("@")[0];

          console.log("👤 Kullanılacak name:", userName);

          const user = {
            id: userId,
            email: decoded.email || decoded.mail || email,
            name: userName,
            phone: decoded.phoneNumber || decoded.phone || "",
            createdAt: new Date().toISOString(),
          };

          await AsyncStorage.setItem("userData", JSON.stringify(user));

          dispatch({
            type: AUTH_ACTIONS.LOGIN_SUCCESS,
            payload: { user },
          });

          // ✅ YENİ: İÇERİKLERİ HEMEN ÇEK!
          setTimeout(async () => {
            console.log("🚀 Backend veriler çekiliyor...");

            // ✅ 1. Device token
            await registerDeviceToken();

            // ✅ 2. Bebekler
            const babiesResult = await fetchBabies();
            if (babiesResult.success && babiesResult.babies) {
              for (const baby of babiesResult.babies) {
                await fetchGrowthRecords(baby.id);
              }
            }

            // ✅ 3. Bildirimler
            await fetchNotifications();

            // ✅ 4. İÇERİKLER - BABY VE PARENT
            console.log("📚 İçerikler çekiliyor...");
            await fetchContentByCategory("baby");
            await fetchContentByCategory("parent");
            console.log("✅ İçerikler çekildi");

            // ✅ 5. BOOKMARKLAR
            console.log("📌 Bookmarklar çekiliyor...");
            await fetchReadingList("baby");
            await fetchReadingList("parent");
            console.log("✅ Bookmarklar çekildi");
          }, 1000);

          console.log("✅ Giriş başarılı:", email);
          return { success: true };
        } catch (decodeError) {
          console.error("❌ Token decode hatası:", decodeError);

          const user = {
            email: email,
            name: existingUserName || email.split("@")[0],
            createdAt: new Date().toISOString(),
          };

          await AsyncStorage.setItem("userData", JSON.stringify(user));

          dispatch({
            type: AUTH_ACTIONS.LOGIN_SUCCESS,
            payload: { user },
          });

          return { success: true };
        }
      } else {
        dispatch({
          type: AUTH_ACTIONS.LOGIN_FAILURE,
          payload: result.error,
        });
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ Login hatası:", error);
      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,
        payload: "Giriş sırasında bir hata oluştu.",
      });
      return { success: false, error: error.message };
    } finally {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
    }
  };
  /**
   * ÇIKIŞ YAP
   */
  /**
   * ✅ DÜZELTİLDİ: Timer state'lerini de temizle
   * Kullanıcı çıkışı
   */
  /**
   * ✅ DÜZELTİLDİ: Timer state'lerini de temizle
   * Kullanıcı çıkışı
   */
  // src/context/AuthContext.js - logout fonksiyonu

  // src/context/AuthContext.js

  /**
   * Çıkış yap
   */
  const logout = async () => {
    try {
      console.log("🚪 Logout başlatılıyor...");

      // Token'ları temizle
      await tokenManager.clearTokens();

      // User data temizle
      await AsyncStorage.removeItem("userData");
      await AsyncStorage.removeItem("babies");

      // Timer state'lerini temizle
      await AsyncStorage.removeItem("currentSleepId");
      await AsyncStorage.removeItem("timerStartTime");
      await AsyncStorage.removeItem("currentNutritionId");
      await AsyncStorage.removeItem("nutritionStartTime");
      await AsyncStorage.removeItem("nutritionSide");

      console.log("✅ Tüm veriler temizlendi");

      // ✅ ÖNCE state'i temizle
      dispatch({ type: AUTH_ACTIONS.LOGOUT });

      console.log("✅ Logout başarılı");

      return { success: true };
    } catch (error) {
      console.error("❌ Logout hatası:", error);
      return { success: false, error: error.message };
    }
  };
  /**
   * ŞİFRE DEĞİŞTİR
   */
  const changePassword = async (currentPassword, newPassword) => {
    dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

    try {
      const result = await authAPI.changePassword(
        currentPassword,
        newPassword,
        newPassword,
      );

      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });

      if (result.success) {
        console.log("✅ Şifre değiştirildi");
        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
      return { success: false, error: error.message };
    }
  };

  const clearError = () => dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

  const updateUser = async (userData) => {
    try {
      await AsyncStorage.setItem("userData", JSON.stringify(userData));
      dispatch({ type: AUTH_ACTIONS.SET_USER, payload: userData });
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };
  // src/context/AuthContext.js - changePassword'den SONRA EKLE

  /**
   * ✅ YENİ: Şifremi Unuttum
   * Email'e şifre sıfırlama linki gönderir
   */
  const forgotPassword = async (email) => {
    try {
      console.log("📧 Şifre sıfırlama emaili gönderiliyor:", email);

      const result = await authAPI.forgotPassword(email);

      if (result.success) {
        console.log("✅ Şifre sıfırlama emaili gönderildi");
        return { success: true };
      } else {
        console.error("❌ Email gönderme hatası:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ forgotPassword hatası:", error);
      return { success: false, error: error.message };
    }
  };

  /**
   * ✅ YENİ: Şifre Sıfırla (Token ile)
   * Email'den gelen token ile yeni şifre oluşturur
   */
  const resetPassword = async (token, newPassword, confirmPassword) => {
    try {
      console.log("🔐 Şifre sıfırlanıyor...");

      const result = await authAPI.resetPassword(
        token,
        newPassword,
        confirmPassword,
      );

      if (result.success) {
        console.log("✅ Şifre başarıyla sıfırlandı");
        return { success: true };
      } else {
        console.error("❌ Şifre sıfırlama hatası:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ resetPassword hatası:", error);
      return { success: false, error: error.message };
    }
  };

  /**
   * ✅ YENİ: Kullanıcı Profil Bilgilerini Getir
   * Backend'den güncel kullanıcı bilgilerini çeker
   */
  const fetchUserProfile = async () => {
    try {
      console.log("👤 Kullanıcı profili çekiliyor...");

      const result = await usersAPI.getCurrentUser();

      if (result.success) {
        const userData = {
          id: result.data.id,
          name: result.data.userName,
          email: result.data.email,
          phone: result.data.phoneNumber || "",
        };

        await AsyncStorage.setItem("userData", JSON.stringify(userData));
        dispatch({ type: AUTH_ACTIONS.SET_USER, payload: userData });

        console.log("✅ Kullanıcı profili güncellendi:", userData);
        return { success: true, user: userData };
      } else {
        console.error("❌ Profil çekme hatası:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ fetchUserProfile hatası:", error);
      return { success: false, error: error.message };
    }
  };

  /**
   * ✅ YENİ: Kullanıcı Profil Güncelle
   * Ad soyad ve email güncellemesi yapar
   */
  const updateUserProfile = async (userData) => {
    try {
      console.log("✏️ Kullanıcı profili güncelleniyor:", userData);

      const updateData = {};
      if (userData.name) updateData.userName = userData.name;
      if (userData.email) updateData.email = userData.email;

      const result = await usersAPI.updateProfile(updateData);

      if (result.success) {
        const updatedUser = {
          ...state.user,
          name: result.data.userName,
          email: result.data.email,
        };

        await AsyncStorage.setItem("userData", JSON.stringify(updatedUser));
        dispatch({ type: AUTH_ACTIONS.SET_USER, payload: updatedUser });

        console.log("✅ Profil başarıyla güncellendi:", updatedUser);
        return { success: true, user: updatedUser };
      } else {
        console.error("❌ Profil güncelleme hatası:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ updateUserProfile hatası:", error);
      return { success: false, error: error.message };
    }
  };
  // ============================================
  // BABY MANAGEMENT - BACKEND'E BAĞLI
  // ============================================

  /**
   * BEBEK EKLE - Backend API'ye istek atar
   */
  const addBaby = async (babyData) => {
    try {
      const relationshipMap = {
        mother: "MOTHER",
        father: "FATHER",
        caregiver: "CAREGIVER",
        other: "OTHER",
      };

      const genderMap = {
        female: "FEMALE",
        male: "MALE",
      };

      const result = await babyAPI.addBaby({
        name: babyData.name,
        birthDate: babyData.birthDate,
        gender: genderMap[babyData.gender] || babyData.gender.toUpperCase(),
        relationship:
          relationshipMap[babyData.relationship] ||
          babyData.relationship.toUpperCase(),
        photo: babyData.photo,
      });

      if (result.success) {
        const newBaby = {
          id: result.data.id,
          userId: result.data.userId,
          name: result.data.name,
          gender: result.data.gender.toLowerCase(),
          birthDate: result.data.birthDate,
          photo: result.data.photo,
          createdAt: new Date().toISOString(),
        };

        // User ID'yi güncelle
        const userData = await AsyncStorage.getItem("userData");
        if (userData) {
          const user = JSON.parse(userData);

          if (!user.id || typeof user.id === "string") {
            user.id = result.data.userId;
            await AsyncStorage.setItem("userData", JSON.stringify(user));
            dispatch({ type: AUTH_ACTIONS.SET_USER, payload: user });
            console.log("✅ User ID güncellendi:", user.id);
          }
        }

        const storedBabies = await AsyncStorage.getItem("babies");
        const currentBabies = storedBabies ? JSON.parse(storedBabies) : [];
        const updatedBabies = [...currentBabies, newBaby];
        await AsyncStorage.setItem("babies", JSON.stringify(updatedBabies));

        dispatch({ type: AUTH_ACTIONS.ADD_BABY, payload: newBaby });

        console.log("✅ Bebek eklendi:", newBaby.name);
        return { success: true, baby: newBaby };
      } else {
        console.log("❌ Bebek ekleme başarısız:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ Bebek ekleme hatası:", error);
      return { success: false, error: error.message };
    }
  };
  // ✅ AuthContext.js - Token Auto-Refresh Eklentisi
  // Bu kodu AuthContext.js'in başına (imports'tan sonra) ekle

  /**
   * ✅ YENİ: Token süresi dolduğunda otomatik yenile
   */
  /**
   * ✅ DÜZELTİLDİ: Retry guard eklendi
   * Token süresi dolduğunda otomatik yenile
   */
  /**
   * ✅ DÜZELTİLDİ: Logout yerine sadece error döndür
   * Token süresi dolduğunda otomatik yenile
   */
  const handleUnauthorizedError = async (error, retryFunction, retryKey) => {
    // ✅ Aynı retry'ı tekrar engelle
    if (window.__retryInProgress?.[retryKey]) {
      console.log("⚠️ Bu retry zaten progress'te, skip ediliyor:", retryKey);
      return { success: false, error: "Retry already in progress" };
    }

    if (error.includes("Unauthorized") || error.includes("401")) {
      console.log("🔄 Token süresi dolmuş, yenileniyor...");

      // Retry'ı işaretle
      if (!window.__retryInProgress) window.__retryInProgress = {};
      window.__retryInProgress[retryKey] = true;

      const refreshResult = await tokenManager.refreshAccessToken();

      // Retry'ı temizle
      delete window.__retryInProgress[retryKey];

      if (refreshResult.success) {
        console.log("✅ Token yenilendi, istek tekrarlanıyor...");
        if (retryFunction) {
          return await retryFunction();
        }
      } else {
        // ✅ YENİ: Direkt logout YAPMA, sadece error döndür
        console.error("❌ Token yenilenemedi:", refreshResult.error);

        // ✅ YENİ: Sadece belirli durumlarda logout yap
        if (
          refreshResult.error?.includes("Refresh token bulunamadı") ||
          refreshResult.error?.includes("invalid") ||
          refreshResult.error?.includes("expired")
        ) {
          console.log("⚠️ Refresh token geçersiz, logout yapılıyor...");
          await logout();
        }

        return {
          success: false,
          error: refreshResult.error || "Token yenileme başarısız",
        };
      }
    }

    return { success: false, error };
  };
  /**
   * Kullanıcının bebeklerini backend'den çek
   */
  // ============================================
  // Şimdi fetchBabies'i düzelt
  // ============================================

  /**
   * ✅ DÜZELTİLDİ: Token hatası durumunda yenile ve tekrar dene
   */
  /**
   * ✅ DÜZELTİLDİ: Retry guard ile sonsuz döngü engellendi
   * Kullanıcının bebeklerini backend'den çek
   */
  const fetchBabies = async () => {
    try {
      const userData = await AsyncStorage.getItem("userData");
      if (!userData) {
        console.log("⚠️ fetchBabies: Kullanıcı verisi yok");
        return { success: false, error: "Kullanıcı bulunamadı" };
      }

      const user = JSON.parse(userData);

      // ✅ userId kontrolü
      if (!user.id || user.id === "undefined" || user.id === "null") {
        console.error("❌ fetchBabies: Geçersiz User ID:", user.id);

        // Token'dan tekrar user ID almayı dene
        const accessToken = await AsyncStorage.getItem("accessToken");
        if (accessToken) {
          try {
            const base64Url = accessToken.split(".")[1];
            const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
            const jsonPayload = decodeURIComponent(
              atob(base64)
                .split("")
                .map(
                  (c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2),
                )
                .join(""),
            );
            const decoded = JSON.parse(jsonPayload);

            const userId =
              decoded.userId || decoded.user_id || decoded.id || decoded.sub;

            if (userId) {
              console.log("✅ Token'dan user ID bulundu:", userId);
              user.id = userId;
              await AsyncStorage.setItem("userData", JSON.stringify(user));
            } else {
              return { success: false, error: "User ID bulunamadı" };
            }
          } catch (decodeError) {
            console.error("❌ Token decode hatası:", decodeError);
            return { success: false, error: "User ID alınamadı" };
          }
        } else {
          return { success: false, error: "Token bulunamadı" };
        }
      }

      console.log("📞 fetchBabies API çağrısı yapılıyor, userId:", user.id);

      const result = await babyAPI.getBabiesByUser(user.id);

      // ✅ YENİ: Retry key ekle
      if (!result.success && result.error?.includes("Unauthorized")) {
        console.log("🔄 fetchBabies: Token yenileniyor...");
        return await handleUnauthorizedError(
          result.error,
          () => fetchBabies(),
          `fetchBabies_${user.id}`, // ← Unique key
        );
      }

      if (result.success) {
        const babies = result.data.map((baby) => ({
          id: baby.id,
          name: baby.name,
          gender: baby.gender.toLowerCase(),
          birthDate: baby.birthDate,
          photo: baby.photo,
        }));

        await AsyncStorage.setItem("babies", JSON.stringify(babies));
        dispatch({ type: AUTH_ACTIONS.SET_BABIES, payload: babies });

        return { success: true, babies };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ fetchBabies hatası:", error);
      return { success: false, error: error.message };
    }
  };
  /**
   * ✅ DÜZELTİLDİ: Bebek güncelle - Relationship bug fix
   * SORUN: Postman'de relationship field'ı kayboluyor
   * ÇÖZÜM: Tüm field'ları mutlaka gönder, undefined kontrolü yapma
   */
  const updateBaby = async (babyData) => {
    try {
      const babyId = babyData.id;
      if (!babyId) {
        return { success: false, error: "Bebek ID gerekli" };
      }

      console.log("🔄 updateBaby çağrıldı, data:", babyData);

      // ✅ YENİ: Tüm gerekli alanları mutlaka gönder
      // Backend'den gelen relationship kayboluyor mu diye kontrol et
      const updateData = {
        name: babyData.name,
        birthDate: babyData.birthDate,
        gender: babyData.gender.toUpperCase(), // ✅ Mutlaka gönder
        relationship: babyData.relationship.toUpperCase(), // ✅ Mutlaka gönder
        photo: babyData.photo,
      };
      console.log("📤 API'ye gönderilen data:", updateData);

      const result = await babyAPI.updateBaby(babyId, updateData);

      if (result.success) {
        const updatedBaby = {
          ...babyData,
          ...result.data,
          gender: result.data.gender.toLowerCase(),
          photo: result.data.photo, // ✅ Backend'den tam URL geliyor
          updatedAt: new Date().toISOString(),
        };

        const storedBabies = await AsyncStorage.getItem("babies");
        const currentBabies = storedBabies ? JSON.parse(storedBabies) : [];
        const updatedBabies = currentBabies.map((baby) =>
          baby.id === babyId ? updatedBaby : baby,
        );
        await AsyncStorage.setItem("babies", JSON.stringify(updatedBabies));

        dispatch({ type: AUTH_ACTIONS.UPDATE_BABY, payload: updatedBaby });

        console.log("✅ Bebek güncellendi:", updatedBaby);

        return { success: true, baby: updatedBaby };
      } else {
        console.error("❌ updateBaby hatası:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ AuthContext updateBaby hatası:", error);
      return { success: false, error: error.message };
    }
  };

  // ============================================
  // NOTLAR:
  // ============================================
  // 1. ✅ gender ve relationship MUTLAKA uppercase olarak gönderiliyor
  // 2. ✅ undefined kontrolü KALDIRILDI
  // 3. ✅ Backend'den dönen tüm field'lar kaydediliyor
  // 4. ✅ Photo backend'den tam URL olarak geliyor
  // ============================================
  /**
   * Bebek sil
   */
  const deleteBaby = async (babyId) => {
    try {
      const result = await babyAPI.deleteBaby(babyId);

      if (result.success) {
        const storedBabies = await AsyncStorage.getItem("babies");
        const currentBabies = storedBabies ? JSON.parse(storedBabies) : [];
        const updatedBabies = currentBabies.filter(
          (baby) => baby.id !== babyId,
        );
        await AsyncStorage.setItem("babies", JSON.stringify(updatedBabies));

        dispatch({ type: AUTH_ACTIONS.DELETE_BABY, payload: babyId });
        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const clearBabies = async () => {
    try {
      await AsyncStorage.removeItem("babies");
      dispatch({ type: AUTH_ACTIONS.SET_BABIES, payload: [] });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // ============================================
  // ✅ ÖNCELİK 1: CONTENT FIELD MAPPING
  // ============================================

  /**
   * ✅ DÜZELTİLDİ: Backend'den tüm içerikleri çek
   * Backend field'ları: summary, text, photo
   * Frontend field'ları: description, fullContent, image
   */
  /**
   * ✅ DÜZELTİLDİ: Retry guard eklendi
   * Backend'den tüm içerikleri çek
   */
  const fetchAllContent = async () => {
    try {
      const result = await contentAPI.getAllContent();

      // ✅ YENİ: Retry key ekle
      if (!result.success && result.error?.includes("Unauthorized")) {
        console.log("🔄 fetchAllContent: Token yenileniyor...");
        return await handleUnauthorizedError(
          result.error,
          () => fetchAllContent(),
          "fetchAllContent", // ← Unique key
        );
      }

      if (result.success && result.data) {
        const rawContents = result.data.data || result.data || [];

        const contentList = rawContents.map((content) => ({
          id: content.id,
          title: content.title,
          description: content.summary || "",
          fullContent: content.text || "",
          image: content.photo || null,
          readingTime: content.readingTime || 2,
          contentAudience: content.contentAudience,
          photo: content.photo,
          summary: content.summary,
          text: content.text,
        }));

        console.log("✅ İçerikler çekildi:", contentList.length);
        dispatch({ type: AUTH_ACTIONS.SET_CONTENTS, payload: contentList });

        return { success: true, contents: contentList };
      } else {
        console.error("❌ İçerik çekme hatası:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ fetchAllContent hatası:", error);
      return { success: false, error: error.message };
    }
  };

  /**
   * ✅ DÜZELTİLDİ: Kategoriye göre içerikleri çek (BABY veya PARENT)
   */
  // ============================================
  // Aynı mantığı fetchContentByCategory'e de ekle
  // ============================================

  /**
   * ✅ DÜZELTİLDİ: State'e kaydet
   */
  /**
   * ✅ DÜZELTİLDİ: Retry guard eklendi
   * Kategoriye göre içerikleri çek (BABY veya PARENT)
   */
  const fetchContentByCategory = async (category) => {
    try {
      const audience = category.toUpperCase();
      console.log(`🔍 fetchContentByCategory çağrıldı: ${audience}`);

      const result = await contentAPI.getContentByAudience(audience);

      console.log(
        `🔍 Backend Response for ${audience}:`,
        JSON.stringify(result, null, 2),
      );

      // ✅ YENİ: Retry key ekle
      if (!result.success && result.error?.includes("Unauthorized")) {
        console.log(`🔄 fetchContent ${audience}: Token yenileniyor...`);
        return await handleUnauthorizedError(
          result.error,
          () => fetchContentByCategory(category),
          `fetchContent_${audience}`, // ← Unique key
        );
      }

      if (result.success && result.data) {
        let rawContents = [];

        if (Array.isArray(result.data) && result.data[0]?.data) {
          console.log(`📌 Backend Format: Array[{ data: [...] }]`);
          rawContents = result.data[0].data;
        } else if (Array.isArray(result.data)) {
          console.log(`📌 Backend Format: Direct Array`);
          rawContents = result.data;
        } else if (result.data.data && Array.isArray(result.data.data)) {
          console.log(`📌 Backend Format: { data: [...] }`);
          rawContents = result.data.data;
        } else {
          console.error(`❌ Backend response format anlaşılamadı!`);
          return { success: false, error: "Invalid response format" };
        }

        console.log(`📋 rawContents length:`, rawContents.length);

        const contentList = rawContents.map((content) => ({
          id: content.id,
          title: content.title,
          description: content.summary || "",
          fullContent: content.text || "",
          image: content.photo || null,
          readingTime: content.readingTime || 2,
          contentAudience: content.contentAudience,
          photo: content.photo,
          summary: content.summary,
          text: content.text,
        }));

        console.log(
          `✅ ${audience} içerikleri map edildi:`,
          contentList.length,
        );

        // ✅ STATE'E KAYDET!
        console.log(`💾 ${audience} içerikleri state'e kaydediliyor...`);

        // Mevcut içeriklerle birleştir (diğer kategorinin içerikleri kaybolmasın)
        const currentContents = state.contents || [];
        const otherCategoryContents = currentContents.filter(
          (c) => c.contentAudience?.toUpperCase() !== audience,
        );
        const updatedContents = [...otherCategoryContents, ...contentList];

        dispatch({
          type: AUTH_ACTIONS.SET_CONTENTS,
          payload: updatedContents,
        });

        console.log(
          `✅ State güncellendi. Toplam içerik:`,
          updatedContents.length,
        );
        console.log(`  📊 ${audience}:`, contentList.length);
        console.log(`  📊 Diğer:`, otherCategoryContents.length);

        return { success: true, contents: contentList };
      } else {
        console.error(`❌ Kategori içerik çekme hatası:`, result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error(`❌ fetchContentByCategory hatası:`, error);
      return { success: false, error: error.message };
    }
  };
  // ============================================
  // KULLANIM NOTU:
  // ============================================
  // 1. handleUnauthorizedError fonksiyonunu ekle
  // 2. fetchBabies ve fetchContentByCategory'i düzelt
  // 3. updateBaby ve diğer fonksiyonlara da aynı mantığı ekle
  // ============================================

  /**
   * ✅ DÜZELTİLDİ: İçerik ara (keyword ile)
   */
  const searchContent = async (keyword) => {
    try {
      if (!keyword || keyword.trim() === "") {
        return { success: true, contents: [] };
      }

      const result = await contentAPI.searchContent(keyword.trim());

      if (result.success && result.data) {
        const rawContents = result.data.data || result.data || [];

        // ✅ Backend field mapping
        const contentList = rawContents.map((content) => ({
          id: content.id,
          title: content.title,
          description: content.summary || "",
          fullContent: content.text || "",
          image: content.photo || null,
          readingTime: content.readingTime || 2,
          contentAudience: content.contentAudience,
          photo: content.photo,
          summary: content.summary,
          text: content.text,
        }));

        console.log(`🔍 Arama sonucu (${keyword}):`, contentList.length);

        return { success: true, contents: contentList };
      } else {
        console.error("❌ İçerik arama hatası:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ searchContent hatası:", error);
      return { success: false, error: error.message };
    }
  };
  /**
   * Kategoriye göre içerikleri getir (local state'ten)
   */
  const getContentsByCategory = (category) => {
    if (state.contents.length === 0) {
      fetchAllContent();
    }

    return state.contents.filter(
      (content) =>
        content.contentAudience?.toLowerCase() === category.toLowerCase(),
    );
  };

  // ============================================
  // READING LIST / BOOKMARK FUNCTIONS
  // ============================================

  /**
   * Kullanıcının okuma listesini (bookmarks) çek
   */
  /**
   * Kullanıcının okuma listesini (bookmarks) çek
   */
  // AuthContext.js - SADECE BOOKMARK FONKSİYONLARI DÜZELTMESİ

  // ============================================
  // READING LIST / BOOKMARK FUNCTIONS - DÜZELTİLMİŞ
  // ============================================

  /**
   * ✅ DÜZELTİLDİ: Okuma listesini çek ve state'i HEMEN güncelle
   */
  const fetchReadingList = async (audience = null) => {
    try {
      const result = await readingListAPI.getReadingList(audience);

      console.log(
        `📚 Reading List Result (${audience}):`,
        JSON.stringify(result, null, 2),
      );

      if (result.success) {
        let list = [];

        if (result.data && Array.isArray(result.data.data)) {
          list = result.data.data;
        } else if (Array.isArray(result.data)) {
          list = result.data;
        }

        console.log(
          `✅ Reading List (${audience}) parse edildi:`,
          list.length,
          "item",
        );

        // ✅ YENİ: Bookmarks objesi oluştur ve HEMEN dispatch et
        const bookmarksToAdd = {};
        list.forEach((item) => {
          if (item.contentId) {
            bookmarksToAdd[item.contentId] = true;
          }
        });

        console.log(
          `📌 Bookmarks (${audience}):`,
          Object.keys(bookmarksToAdd).length,
          "adet",
        );

        const storageKey = audience
          ? `readingList_${audience.toLowerCase()}`
          : "readingList";
        await AsyncStorage.setItem(storageKey, JSON.stringify(list));

        // ✅ YENİ: State'i HEMEN güncelle
        dispatch({
          type: AUTH_ACTIONS.SET_READING_LIST,
          payload: { list, audience: audience?.toLowerCase() },
        });

        return { success: true, list };
      }

      return { success: false, error: result.error };
    } catch (error) {
      console.error(`❌ fetchReadingList (${audience}) hatası:`, error);
      return { success: false, error: error.message };
    }
  };

  /**
   * ✅ DÜZELTİLDİ: Bookmark ekle ve state'i HEMEN güncelle
   */
  // src/context/AuthContext.js - addBookmark fonksiyonu

  /**
   * ✅ DÜZELTİLDİ: Backend hatasını yakala ve state'i geri al
   */
  const addBookmark = async (contentId) => {
    try {
      console.log("═══════════════════════════════════════");
      console.log("📌 ADD BOOKMARK BAŞLADI");
      console.log("contentId:", contentId);
      console.log("═══════════════════════════════════════");

      // ✅ Optimistic update
      dispatch({
        type: AUTH_ACTIONS.TOGGLE_BOOKMARK,
        payload: contentId,
      });
      console.log("✅ State optimistic olarak güncellendi");

      // ✅ Backend'e POST
      console.log("🔄 Backend'e POST gönderiliyor...");
      const result = await readingListAPI.addToReadingList(contentId);

      console.log("═══════════════════════════════════════");
      console.log("📥 BACKEND RESPONSE:");
      console.log(JSON.stringify(result, null, 2));
      console.log("═══════════════════════════════════════");

      if (result.success) {
        console.log("✅ Bookmark backend'e eklendi");
        return { success: true, bookmarked: true };
      } else {
        // ✅ BAŞARISIZ - State'i geri al
        console.error("❌ Backend hatası:", result.error);
        console.log("🔄 State geri alınıyor (rollback)...");

        dispatch({
          type: AUTH_ACTIONS.TOGGLE_BOOKMARK,
          payload: contentId,
        });

        console.log("✅ State geri alındı");
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ addBookmark catch hatası:", error);

      // ✅ Hata varsa state'i geri al
      console.log("🔄 State geri alınıyor (catch)...");
      dispatch({
        type: AUTH_ACTIONS.TOGGLE_BOOKMARK,
        payload: contentId,
      });

      return { success: false, error: error.message };
    }
  };
  /**
   * ✅ DÜZELTİLDİ: Bookmark kaldır ve state'i HEMEN güncelle
   */
  // src/context/AuthContext.js - removeBookmark fonksiyonu

  /**
   * ✅ DÜZELTİLDİ: 204 No Content handling
   */
  const removeBookmark = async (contentId) => {
    try {
      console.log("🗑️ Bookmark kaldırılıyor, contentId:", contentId);

      // ✅ Optimistic update
      dispatch({
        type: AUTH_ACTIONS.TOGGLE_BOOKMARK,
        payload: contentId,
      });

      const result = await readingListAPI.removeFromReadingList(contentId);

      console.log("📥 removeBookmark result:", result);

      if (result.success) {
        console.log("✅ Bookmark backend'den kaldırıldı");
        return { success: true, bookmarked: false };
      } else {
        // ✅ Başarısızsa geri al
        console.error("❌ Bookmark kaldırma hatası:", result.error);
        dispatch({
          type: AUTH_ACTIONS.TOGGLE_BOOKMARK,
          payload: contentId,
        });
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ removeBookmark hatası:", error);
      // ✅ Hata varsa geri al
      dispatch({
        type: AUTH_ACTIONS.TOGGLE_BOOKMARK,
        payload: contentId,
      });
      return { success: false, error: error.message };
    }
  };

  /**
   * ✅ DÜZELTİLDİ: Toggle bookmark - state sync sorunu çözüldü
   */
  const toggleBookmark = async (contentId) => {
    try {
      if (!contentId) {
        console.error("❌ toggleBookmark: contentId null veya undefined!");
        return { success: false, error: "Content ID gerekli" };
      }

      console.log("🔄 toggleBookmark çağrıldı, contentId:", contentId);

      // ✅ YENİ: GÜNCEL state'i kontrol et
      const isCurrentlyBookmarked = isBookmarked(contentId);

      console.log("📊 Mevcut bookmark durumu:", isCurrentlyBookmarked);

      if (isCurrentlyBookmarked) {
        console.log("🗑️ Bookmark kaldırılıyor...");
        return await removeBookmark(contentId);
      } else {
        console.log("➕ Bookmark ekleniyor...");
        return await addBookmark(contentId);
      }
    } catch (error) {
      console.error("❌ toggleBookmark hatası:", error);
      return { success: false, error: error.message };
    }
  };

  /**
   * Bookmark durumunu kontrol et
   */
  /**
   * ✅ DÜZELTİLDİ: Debug loglama
   * Bookmark durumunu kontrol et
   */
  const isBookmarked = (contentId) => {
    const result = state.bookmarks[contentId] === true;

    // ✅ İlk 3 çağrıda logla (spam olmasın)
    if (Math.random() < 0.1) {
      // %10 ihtimalle logla
      console.log(`🔍 isBookmarked(${contentId}):`, result);
      console.log("📦 state.bookmarks:", state.bookmarks);
    }

    return result;
  };
  /**
   * Bookmark'lanmış içerikleri kategoriye göre getir
   */
  /**
   * ✅ DÜZELTİLDİ: Debug loglama
   * Bookmark'lanmış içerikleri kategoriye göre getir
   */
  const getBookmarkedContentsByCategory = (category) => {
    console.log("═══════════════════════════════════════");
    console.log("📚 getBookmarkedContentsByCategory ÇAĞRILDI");
    console.log("category:", category);

    const allContents = getContentsByCategory(category);
    console.log("📦 Toplam içerik:", allContents.length);

    console.log("📦 state.bookmarks:", state.bookmarks);
    console.log("📦 Bookmark keys:", Object.keys(state.bookmarks));
    console.log("📦 Bookmark values:", Object.values(state.bookmarks));

    const bookmarked = allContents.filter((content) => {
      const isBook = isBookmarked(content.id);
      console.log(
        `  🔍 Content ${content.id} "${content.title}": ${isBook ? "✅ BOOKMARKED" : "❌ NOT BOOKMARKED"}`,
      );
      return isBook;
    });

    console.log("✅ Bookmark'lanmış içerik:", bookmarked.length);
    console.log("═══════════════════════════════════════");

    return bookmarked;
  };
  // ============================================
  // NOTIFICATION FUNCTIONS
  // ============================================

  /**
   * Device token'ı backend'e kaydet (OneSignal)
   */
  const registerDeviceToken = async () => {
    try {
      if (!state.user || !state.user.id) {
        console.log("⚠️ registerDeviceToken: User ID yok");
        return { success: false, error: "Kullanıcı bulunamadı" };
      }

      const playerId = await getOneSignalPlayerId();

      if (!playerId) {
        console.log("⚠️ OneSignal Player ID alınamadı");
        return { success: false, error: "Player ID alınamadı" };
      }

      console.log("📱 Device token kaydediliyor:", playerId);

      const result = await notificationAPI.registerDeviceToken(
        playerId,
        Platform.OS,
      );

      if (result.success) {
        console.log("✅ Device token kaydedildi");

        await setExternalUserId(state.user.id);

        return { success: true };
      } else {
        console.error("❌ Device token kaydetme hatası:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ registerDeviceToken hatası:", error);
      return { success: false, error: error.message };
    }
  };

  /**
   * Backend'den bildirimleri çek
   */
  const fetchNotifications = async (unreadOnly = false) => {
    try {
      const result = await notificationAPI.getNotifications(unreadOnly);

      if (result.success && result.data) {
        const notificationList = result.data.notifications || [];

        console.log("✅ Bildirimler çekildi:", notificationList.length);

        await AsyncStorage.setItem(
          "notifications",
          JSON.stringify(notificationList),
        );
        dispatch({
          type: AUTH_ACTIONS.SET_NOTIFICATIONS,
          payload: notificationList,
        });

        return { success: true, notifications: notificationList };
      } else {
        console.error("❌ Bildirim çekme hatası:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ fetchNotifications hatası:", error);
      return { success: false, error: error.message };
    }
  };

  /**
   * Bildirimi okundu işaretle
   */
  const markNotificationAsRead = async (notificationId) => {
    try {
      const result = await notificationAPI.markAsRead(notificationId);

      if (result.success) {
        console.log("✅ Bildirim okundu:", notificationId);

        const updatedNotifications = state.notifications.map((n) =>
          n.id === notificationId ? { ...n, read: true } : n,
        );

        await AsyncStorage.setItem(
          "notifications",
          JSON.stringify(updatedNotifications),
        );
        dispatch({
          type: AUTH_ACTIONS.MARK_NOTIFICATION_READ,
          payload: notificationId,
        });

        return { success: true };
      } else {
        console.error("❌ Bildirim okundu işaretleme hatası:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ markNotificationAsRead hatası:", error);
      return { success: false, error: error.message };
    }
  };

  /**
   * Okunmamış bildirim sayısı
   */
  const getUnreadNotificationCount = () => {
    return state.notifications.filter((n) => !n.read).length;
  };

  const getBabyRecap = (babyId, months = 3) => {
    if (!babyId) return null;

    const now = new Date();
    const startDate = new Date(now);
    startDate.setMonth(startDate.getMonth() - months);

    const sleepRecords = state.sleepRecords.filter((record) => {
      if (record.babyId !== babyId) return false;
      const recordDate = new Date(record.startDate);
      return recordDate >= startDate && recordDate <= now;
    });
    const totalSleepMinutes = sleepRecords.reduce((sum, record) => {
      const start = new Date(record.startDate);
      const end = new Date(record.endDate);
      return sum + Math.floor((end - start) / (1000 * 60));
    }, 0);

    const nutritionRecords = state.nutritionRecords.filter((record) => {
      if (record.babyId !== babyId) return false;
      const recordDate = new Date(record.createdAt);
      return recordDate >= startDate && recordDate <= now;
    });

    const growthRecords = state.growthRecords[babyId] || {
      boy: [],
      kilo: [],
      bas: [],
    };

    const getGrowthChange = (records) => {
      if (!records || records.length < 2) return 0;
      const sorted = [...records].sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
      );
      const oldest = sorted[0];
      const newest = sorted[sorted.length - 1];
      return newest.value - oldest.value;
    };

    return {
      period: `${months} ay`,
      sleep: {
        totalMinutes: totalSleepMinutes,
        totalHours: Math.floor(totalSleepMinutes / 60),
        recordCount: sleepRecords.length,
        averagePerDay:
          sleepRecords.length > 0
            ? Math.round(totalSleepMinutes / (months * 30))
            : 0,
      },
      nutrition: {
        totalFeedings: nutritionRecords.length,
        breastfeedingCount: nutritionRecords.filter(
          (r) => r.type === "breastfeeding",
        ).length,
        bottleCount: nutritionRecords.filter((r) => r.type === "bottle").length,
      },
      growth: {
        heightChange: getGrowthChange(growthRecords.boy),
        weightChange: getGrowthChange(growthRecords.kilo),
        headChange: getGrowthChange(growthRecords.bas),
      },
    };
  };

  // Mock content functions (local)
  const getMockContents = () => [
    {
      id: "baby_1",
      category: "baby",
      title: "Kırmızı Başlıklı Kız",
      subtitle: "Klasik Masal",
      description: "Çocuklar için klasik bir masal",
      image: "Story1",
      readingTime: 5,
      fullContent: "...",
    },
    {
      id: "baby_2",
      category: "baby",
      title: "Rapunzel Masalı",
      subtitle: "Prenses Hikayesi",
      description: "Uzun saçlı prensesin hikayesi",
      image: "Story2",
      readingTime: 6,
      fullContent: "...",
    },
    {
      id: "baby_3",
      category: "baby",
      title: "Çocuk Hikayeleri",
      subtitle: "Eğitici Hikayeler",
      description: "Çocuklar için eğitici hikayeler koleksiyonu",
      image: "Story3",
      readingTime: 4,
      fullContent: "...",
    },
    {
      id: "parent_1",
      category: "parent",
      title: "İlk Banyo",
      subtitle: "Bebek Bakımı Rehberi",
      description: "Bebeğinizin ilk banyosu için ipuçları",
      image: "Img1",
      readingTime: 3,
      fullContent: "...",
    },
    {
      id: "parent_2",
      category: "parent",
      title: "Bebek Bakımı",
      subtitle: "Günlük Bakım Rutini",
      description: "Günlük bebek bakımı için temel bilgiler",
      image: "Img2",
      readingTime: 4,
      fullContent: "...",
    },
    {
      id: "parent_3",
      category: "parent",
      title: "Uyku Rutini",
      subtitle: "Sağlıklı Uyku Alışkanlıkları",
      description: "Bebeğiniz için sağlıklı uyku rutini oluşturma",
      image: "Img3",
      readingTime: 5,
      fullContent: "...",
    },
    {
      id: "parent_4",
      category: "parent",
      title: "Banyoyu Sevdirme",
      subtitle: "Eğlenceli Banyo Zamanı",
      description: "Bebeğinize banyoyu sevdirmenin yolları",
      image: "Img4",
      readingTime: 3,
      fullContent: "...",
    },
    {
      id: "parent_5",
      category: "parent",
      title: "Emzirme Hakkında",
      subtitle: "Anne Sütü ve Emzirme",
      description: "Emzirme hakkında bilmeniz gerekenler",
      image: "Img5",
      readingTime: 6,
      fullContent: "...",
    },
  ];

  const clearBookmarks = async () => {
    await AsyncStorage.removeItem("bookmarks");
    dispatch({ type: AUTH_ACTIONS.SET_BOOKMARKS, payload: {} });
    return { success: true };
  };

  // ============================================
  // CALENDAR/EVENT FUNCTIONS - BACKEND ENTEGRASYONu
  // ============================================

  /**
   * ✅ YENİ: Hatırlatma ekle (Backend)
   */
  const addReminder = async (reminderData) => {
    try {
      // İlk bebeği al
      const babyId = state.babies[0]?.id;
      if (!babyId) {
        return { success: false, error: "Bebek bulunamadı" };
      }

      // UTC formatına çevir
      const dateTime = `${reminderData.date}T${reminderData.time}:00Z`;

      const result = await eventsAPI.createReminder({
        babyId: babyId,
        title: reminderData.title,
        notes: reminderData.note || "",
        date: dateTime,
      });

      if (result.success) {
        console.log("✅ Hatırlatma eklendi:", result.data);

        // State'i güncelle (calendar refresh için)
        dispatch({
          type: AUTH_ACTIONS.ADD_CALENDAR_EVENT,
          payload: {
            eventType: "reminders",
            event: {
              id: result.data.id,
              type: "hatirlatma",
              title: result.data.title,
              note: result.data.notes,
              date: reminderData.date,
              time: reminderData.time,
              createdAt: new Date().toISOString(),
            },
          },
        });

        return { success: true, reminder: result.data };
      } else {
        console.error("❌ Hatırlatma ekleme hatası:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ addReminder hatası:", error);
      return { success: false, error: error.message };
    }
  };

  /**
   * ✅ YENİ: Randevu ekle (Backend)
   */
  // AuthContext.js - addAppointment

  const addAppointment = async (appointmentData) => {
    try {
      const babyId = state.babies[0]?.id;
      if (!babyId) {
        return { success: false, error: "Bebek bulunamadı" };
      }

      const localDateTime = new Date(
        `${appointmentData.date}T${appointmentData.time}:00`,
      );
      const utcDateTime = localDateTime.toISOString();

      console.log("═══════════════════════════════════════");
      console.log("📅 APPOINTMENT OLUŞTURULUYOR:");
      console.log("  Baby ID:", babyId);
      console.log("  Title:", appointmentData.title);
      console.log(
        "  Date (Local):",
        `${appointmentData.date}T${appointmentData.time}:00`,
      );
      console.log("  Date (UTC):", utcDateTime);
      console.log("═══════════════════════════════════════");

      const result = await eventsAPI.createAppointment({
        babyId: babyId,
        title: appointmentData.title,
        notes: appointmentData.note || "",
        date: utcDateTime,
      });

      if (result.success) {
        console.log("═══════════════════════════════════════");
        console.log("✅ BACKEND RESPONSE:");
        console.log(JSON.stringify(result.data, null, 2));
        console.log("═══════════════════════════════════════");

        dispatch({
          type: AUTH_ACTIONS.ADD_CALENDAR_EVENT,
          payload: {
            eventType: "appointments",
            event: {
              id: result.data.id,
              type: "randevu",
              title: result.data.title,
              note: result.data.notes,
              date: appointmentData.date,
              time: appointmentData.time,
              createdAt: new Date().toISOString(),
            },
          },
        });

        return { success: true, appointment: result.data };
      } else {
        console.error("❌ Randevu ekleme hatası:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ addAppointment hatası:", error);
      return { success: false, error: error.message };
    }
  };
  /**
   * ✅ YENİ: Event güncelle (Backend)
   */
  const updateCalendarEvent = async (eventType, eventId, updatedData) => {
    try {
      // UTC formatına çevir
      const dateTime = `${updatedData.date}T${updatedData.time}:00Z`;

      const result = await eventsAPI.updateEvent(eventId, {
        title: updatedData.title,
        notes: updatedData.note || "",
        date: dateTime,
      });

      if (result.success) {
        console.log("✅ Event güncellendi:", result.data);

        // State'i güncelle
        dispatch({
          type: AUTH_ACTIONS.UPDATE_CALENDAR_EVENT,
          payload: {
            eventType,
            eventId,
            updatedData: {
              title: result.data.title,
              note: result.data.notes,
              date: updatedData.date,
              time: updatedData.time,
            },
          },
        });

        return { success: true };
      } else {
        console.error("❌ Event güncelleme hatası:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ updateCalendarEvent hatası:", error);
      return { success: false, error: error.message };
    }
  };

  /**
   * ✅ YENİ: Event sil (Backend)
   */
  const deleteCalendarEvent = async (eventType, eventId) => {
    try {
      const result = await eventsAPI.deleteEvent(eventId);

      if (result.success) {
        console.log("✅ Event silindi");

        // State'i güncelle
        dispatch({
          type: AUTH_ACTIONS.DELETE_CALENDAR_EVENT,
          payload: { eventType, eventId },
        });

        return { success: true };
      } else {
        console.error("❌ Event silme hatası:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ deleteCalendarEvent hatası:", error);
      return { success: false, error: error.message };
    }
  };

  /**
   * ✅ YENİ: Tarihe göre event'leri getir (Backend - Calendar API)
   */
  const getEventsByDate = (dateString) => {
    // Backend'den çekilecek, şimdilik local state kullan
    // TODO: calendarAPI.getDailySummary() ile değiştir

    const allEvents = [];

    if (state.calendarEvents?.reminders) {
      state.calendarEvents.reminders.forEach((reminder) => {
        if (reminder.date === dateString)
          allEvents.push({ ...reminder, eventType: "reminders" });
      });
    }

    if (state.calendarEvents?.appointments) {
      state.calendarEvents.appointments.forEach((appointment) => {
        if (appointment.date === dateString)
          allEvents.push({ ...appointment, eventType: "appointments" });
      });
    }

    return allEvents;
  };

  /**
   * ✅ DÜZELTİLDİ: Backend scheduler bildirimleri otomatik gönderiyor
   * Bu fonksiyon sadece backend'den çeker
   */
  const generateCalendarNotifications = async () => {
    try {
      console.log("📬 Backend'den bildirimler çekiliyor...");

      const result = await fetchNotifications();

      if (result.success) {
        console.log(
          "✅ Bildirimler güncellendi:",
          result.notifications?.length || 0,
        );
        return { success: true };
      } else {
        console.error("❌ Bildirim çekme hatası:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ generateCalendarNotifications hatası:", error);
      return { success: false, error: error.message };
    }
  };

  /**
   * ✅ DÜZELTİLDİ: Tüm bildirimleri backend'de okundu işaretle
   * Backend'de toplu endpoint yok, tek tek işaretliyoruz
   */
  const markAllNotificationsAsRead = async () => {
    try {
      console.log("📬 Tüm bildirimler okundu işaretleniyor...");

      const unreadNotifications = state.notifications.filter((n) => !n.read);

      if (unreadNotifications.length === 0) {
        console.log("ℹ️ Okunmamış bildirim yok");
        return { success: true };
      }

      // ✅ Her birini backend'e gönder
      const promises = unreadNotifications.map((notif) =>
        notificationAPI.markAsRead(notif.id),
      );

      const results = await Promise.all(promises);

      const failedCount = results.filter((r) => !r.success).length;

      if (failedCount > 0) {
        console.warn(`⚠️ ${failedCount} bildirim işaretlenemedi`);
      }

      // ✅ Local state güncelle
      dispatch({ type: AUTH_ACTIONS.MARK_ALL_NOTIFICATIONS_READ });

      console.log("✅ Tüm bildirimler okundu işaretlendi");
      return { success: true };
    } catch (error) {
      console.error("❌ markAllNotificationsAsRead hatası:", error);
      return { success: false, error: error.message };
    }
  };

  /**
   * ✅ DÜZELTİLDİ: Local bildirimleri temizle
   * Backend'deki bildirimler korunur, sadece local cache temizlenir
   */
  const clearNotifications = async () => {
    try {
      console.log("🗑️ Local bildirimler temizleniyor...");

      await AsyncStorage.removeItem("notifications");
      dispatch({ type: AUTH_ACTIONS.CLEAR_NOTIFICATIONS });

      console.log("✅ Local bildirimler temizlendi");
      console.log("ℹ️ Backend'deki bildirimler korundu");

      return { success: true };
    } catch (error) {
      console.error("❌ clearNotifications hatası:", error);
      return { success: false, error: error.message };
    }
  };
  // ============================================
  // 1️⃣ SLEEP TRACKING FUNCTIONS (5 adet)
  // ============================================

  /**
   * Uyku takibi başlat (timer)
   */
  /**
   * ✅ DÜZELTİLDİ: AsyncStorage string formatı
   * Uyku takibi başlat (timer)
   */
  const startSleepTracking = async (babyId, startedAt) => {
    try {
      console.log("💤 Starting sleep tracking:", { babyId, startedAt });

      const result = await trackingAPI.startSleep(babyId, startedAt);

      // ✅ Retry guard
      if (!result.success && result.error?.includes("Unauthorized")) {
        console.log("🔄 startSleepTracking: Token yenileniyor...");
        return await handleUnauthorizedError(
          result.error,
          () => startSleepTracking(babyId, startedAt),
          `startSleepTracking_${babyId}`,
        );
      }

      if (result.success) {
        console.log("✅ Sleep tracking started:", result.data);

        // ✅ YENİ: ID'yi STRING'e çevir!
        const sleepId = String(result.data.id); // ← BURAYI EKLE
        await AsyncStorage.setItem("currentSleepId", sleepId);
        await AsyncStorage.setItem("timerStartTime", startedAt);

        return { success: true, data: result.data };
      } else {
        console.error("❌ Sleep tracking start failed:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ AuthContext - Start sleep tracking error:", error);
      return { success: false, error: error.message };
    }
  };
  /**
   * Uyku takibi bitir (timer)
   */
  const endSleepTracking = async (sleepId, endedAt) => {
    try {
      console.log("🛌 Ending sleep tracking:", { sleepId, endedAt });

      const result = await trackingAPI.endSleep(sleepId, endedAt);

      if (result.success) {
        // Timer ID'sini temizle
        await AsyncStorage.removeItem("currentSleepId");
        await AsyncStorage.removeItem("sleepStartTime");
        console.log("✅ Sleep tracking ended, storage cleared");
      }

      return result;
    } catch (error) {
      console.error("❌ AuthContext - End sleep tracking error:", error);
      return {
        success: false,
        error: error.message || "Uyku takibi sonlandırılamadı",
      };
    }
  };

  /**
   * Manuel uyku kaydı ekle
   */
  const addManualSleepTracking = async (babyId, startedAt, endedAt) => {
    try {
      console.log("🛌 Adding manual sleep tracking:", {
        babyId,
        startedAt,
        endedAt,
      });

      const result = await trackingAPI.addSleepManual(
        babyId,
        startedAt,
        endedAt,
      );

      if (result.success) {
        console.log("✅ Manual sleep tracking added");
      }

      return result;
    } catch (error) {
      console.error("❌ AuthContext - Add manual sleep tracking error:", error);
      return {
        success: false,
        error: error.message || "Manuel uyku kaydı eklenemedi",
      };
    }
  };

  /**
   * Belirli tarihin uyku kayıtlarını getir
   */
  const getSleepTrackingByDate = async (babyId, date) => {
    try {
      console.log("🛌 Fetching sleep tracking for date:", { babyId, date });

      const result = await trackingAPI.getSleepTracking(babyId, date);

      if (result.success) {
        console.log(
          "✅ Sleep tracking by date fetched:",
          result.records?.length || 0,
        );
        return { success: true, records: result.records || [] };
      }

      return result;
    } catch (error) {
      console.error(
        "❌ AuthContext - Get sleep tracking by date error:",
        error,
      );
      return {
        success: false,
        error: error.message || "Günlük uyku kayıtları alınamadı",
      };
    }
  };

  /**
   * Uyku kaydı sil
   */
  const deleteSleepTracking = async (sleepId) => {
    try {
      console.log("🛌 Deleting sleep tracking:", sleepId);

      const result = await trackingAPI.deleteSleepTracking(sleepId);

      if (result.success) {
        console.log("✅ Sleep tracking deleted");
      }

      return result;
    } catch (error) {
      console.error("❌ AuthContext - Delete sleep tracking error:", error);
      return {
        success: false,
        error: error.message || "Uyku kaydı silinemedi",
      };
    }
  };

  // ============================================
  // 2️⃣ NUTRITION TRACKING FUNCTIONS (6 adet)
  // ============================================

  /**
   * Emzirme başlat (timer)
   * @param {string} side - "LEFT" veya "RIGHT" (BÜYÜK HARF!)
   */
  const startBreastfeeding = async (babyId, startedAt, side) => {
    try {
      // Side'ı uppercase yap (backend LEFT/RIGHT bekliyor)
      const upperSide = side.toUpperCase();
      console.log("🍼 Starting breastfeeding:", {
        babyId,
        startedAt,
        side: upperSide,
      });

      const result = await trackingAPI.startBreastFeeding(
        babyId,
        startedAt,
        upperSide,
      );

      if (result.success) {
        // ✅ STRING'e çevir ve AYNI KEY'leri kullan
        const feedingId = String(result.data.id);
        await AsyncStorage.setItem("currentNutritionId", feedingId); // ✅ DOĞRU KEY
        await AsyncStorage.setItem("nutritionStartTime", startedAt); // ✅ DOĞRU KEY
        await AsyncStorage.setItem("nutritionSide", upperSide); // ✅ DOĞRU KEY
        console.log("✅ Breastfeeding started, ID saved:", result.data.id);
      }

      return result;
    } catch (error) {
      console.error("❌ AuthContext - Start breastfeeding error:", error);
      return {
        success: false,
        error: error.message || "Emzirme takibi başlatılamadı",
      };
    }
  };

  /**
   * Emzirme bitir (timer)
   */
  const endBreastfeeding = async (nutritionId, endedAt) => {
    try {
      console.log("🍼 Ending breastfeeding:", { nutritionId, endedAt });

      const result = await trackingAPI.endBreastFeeding(nutritionId, endedAt);

      if (result.success) {
        // ✅ AYNI KEY'leri temizle
        await AsyncStorage.removeItem("currentNutritionId"); // ✅ DOĞRU KEY
        await AsyncStorage.removeItem("nutritionStartTime"); // ✅ DOĞRU KEY
        await AsyncStorage.removeItem("nutritionSide"); // ✅ DOĞRU KEY
        console.log("✅ Breastfeeding ended, storage cleared");
      }

      return result;
    } catch (error) {
      console.error("❌ AuthContext - End breastfeeding error:", error);
      return {
        success: false,
        error: error.message || "Emzirme takibi sonlandırılamadı",
      };
    }
  };

  /**
   * Manuel emzirme kaydı ekle
   * @param {string} side - "LEFT" veya "RIGHT" (BÜYÜK HARF!)
   */
  const addManualBreastfeeding = async (babyId, startedAt, endedAt, side) => {
    try {
      const upperSide = side.toUpperCase();
      console.log("🍼 Adding manual breastfeeding:", {
        babyId,
        startedAt,
        endedAt,
        side: upperSide,
      });

      const result = await trackingAPI.addBreastFeedingManual(
        babyId,
        startedAt,
        endedAt,
        upperSide,
      );

      if (result.success) {
        console.log("✅ Manual breastfeeding added");
      }

      return result;
    } catch (error) {
      console.error("❌ AuthContext - Add manual breastfeeding error:", error);
      return {
        success: false,
        error: error.message || "Manuel emzirme kaydı eklenemedi",
      };
    }
  };

  /**
   * Biberon kaydı ekle
   * @param {number} amountMl - Miktar (ml)
   */
  const addBottleFeeding = async (babyId, startedAt, amountMl) => {
    try {
      console.log("🍼 Adding bottle feeding:", { babyId, startedAt, amountMl });

      const result = await trackingAPI.addBottleFeeding(
        babyId,
        startedAt,
        amountMl,
      );

      if (result.success) {
        console.log("✅ Bottle feeding added");
      }

      return result;
    } catch (error) {
      console.error("❌ AuthContext - Add bottle feeding error:", error);
      return {
        success: false,
        error: error.message || "Biberon kaydı eklenemedi",
      };
    }
  };

  /**
   * Belirli tarihin beslenme kayıtlarını getir
   */
  const getNutritionTrackingByDate = async (babyId, date) => {
    try {
      console.log("🍼 Fetching nutrition tracking for date:", { babyId, date });

      const result = await trackingAPI.getNutritionTracking(babyId, date);

      if (result.success) {
        console.log(
          "✅ Nutrition tracking by date fetched:",
          result.records?.length || 0,
        );
        return { success: true, records: result.records || [] };
      }

      return result;
    } catch (error) {
      console.error(
        "❌ AuthContext - Get nutrition tracking by date error:",
        error,
      );
      return {
        success: false,
        error: error.message || "Günlük beslenme kayıtları alınamadı",
      };
    }
  };

  /**
   * Beslenme kaydı sil
   */
  const deleteNutritionTracking = async (nutritionId) => {
    try {
      console.log("🍼 Deleting nutrition tracking:", nutritionId);

      const result = await trackingAPI.deleteNutritionTracking(nutritionId);

      if (result.success) {
        console.log("✅ Nutrition tracking deleted");
      }

      return result;
    } catch (error) {
      console.error("❌ AuthContext - Delete nutrition tracking error:", error);
      return {
        success: false,
        error: error.message || "Beslenme kaydı silinemedi",
      };
    }
  };

  // ============================================
  // 3️⃣ DIAPER TRACKING FUNCTIONS (3 adet)
  // ============================================

  /**
   * Bez değişimi kaydı ekle
   */
  const addDiaperTracking = async (babyId, date) => {
    try {
      console.log("🧷 Adding diaper tracking:", { babyId, date });

      const result = await trackingAPI.addDiaperTracking(babyId, date);

      if (result.success) {
        console.log("✅ Diaper tracking added");
      }

      return result;
    } catch (error) {
      console.error("❌ AuthContext - Add diaper tracking error:", error);
      return {
        success: false,
        error: error.message || "Bez değişimi kaydı eklenemedi",
      };
    }
  };

  /**
   * Belirli tarihin bez kayıtlarını getir
   */
  const getDiaperTrackingByDate = async (babyId, date) => {
    try {
      console.log("🧷 Fetching diaper tracking for date:", { babyId, date });

      const result = await trackingAPI.getDiaperTracking(babyId, date);

      if (result.success) {
        console.log(
          "✅ Diaper tracking by date fetched:",
          result.records?.length || 0,
        );
        return { success: true, records: result.records || [] };
      }

      return result;
    } catch (error) {
      console.error(
        "❌ AuthContext - Get diaper tracking by date error:",
        error,
      );
      return {
        success: false,
        error: error.message || "Günlük bez değişimi kayıtları alınamadı",
      };
    }
  };

  /**
   * Bez kaydı sil
   */
  const deleteDiaperTracking = async (diaperId) => {
    try {
      console.log("🧷 Deleting diaper tracking:", diaperId);

      const result = await trackingAPI.deleteDiaperTracking(diaperId);

      if (result.success) {
        console.log("✅ Diaper tracking deleted");
      }

      return result;
    } catch (error) {
      console.error("❌ AuthContext - Delete diaper tracking error:", error);
      return {
        success: false,
        error: error.message || "Bez değişimi kaydı silinemedi",
      };
    }
  };

  // ============================================
  // 4️⃣ GROWTH TRACKING FUNCTIONS (9 adet)
  // ============================================

  /**
   * Boy ölçümü ekle
   * @param {number} height - Boy (cm)
   */
  const addHeightMeasurement = async (babyId, height, heightDate) => {
    try {
      console.log("📏 Adding height measurement:", {
        babyId,
        height,
        heightDate,
      });

      const result = await trackingAPI.addHeight(babyId, height, heightDate);

      if (result.success) {
        console.log("✅ Height measurement added");
      }

      return result;
    } catch (error) {
      console.error("❌ AuthContext - Add height measurement error:", error);
      return {
        success: false,
        error: error.message || "Boy ölçümü eklenemedi",
      };
    }
  };

  /**
   * ⚠️ KRİTİK: Kilo ölçümü ekle - GRAM CİNSİNDEN!
   * @param {number} weight - Kilo (GRAM! 4500 = 4.5kg)
   */
  const addWeightMeasurement = async (babyId, weight, weightDate) => {
    try {
      console.log("⚖️ Adding weight measurement (GRAM):", {
        babyId,
        weight,
        weightDate,
      });
      console.warn("⚠️ Weight must be in GRAMS! Example: 4500 = 4.5kg");

      const result = await trackingAPI.addWeight(babyId, weight, weightDate);

      if (result.success) {
        console.log("✅ Weight measurement added");
      }

      return result;
    } catch (error) {
      console.error("❌ AuthContext - Add weight measurement error:", error);
      return {
        success: false,
        error: error.message || "Kilo ölçümü eklenemedi",
      };
    }
  };

  /**
   * Baş çevresi ölçümü ekle
   * @param {number} headCircumference - Baş çevresi (cm)
   */
  const addHeadCircumferenceMeasurement = async (
    babyId,
    headCircumference,
    headCircumferenceDate,
  ) => {
    try {
      console.log("👶 Adding head circumference measurement:", {
        babyId,
        headCircumference,
        headCircumferenceDate,
      });

      const result = await trackingAPI.addHeadCircumference(
        babyId,
        headCircumference,
        headCircumferenceDate,
      );

      if (result.success) {
        console.log("✅ Head circumference measurement added");
      }

      return result;
    } catch (error) {
      console.error(
        "❌ AuthContext - Add head circumference measurement error:",
        error,
      );
      return {
        success: false,
        error: error.message || "Baş çevresi ölçümü eklenemedi",
      };
    }
  };

  /**
   * Boy ölçümlerini getir
   */
  const getHeightMeasurements = async (babyId) => {
    try {
      console.log("📏 Fetching height measurements for baby:", babyId);

      const result = await trackingAPI.getHeights(babyId);

      // ✅ YENİ: 400 hatası = kayıt yok, bu NORMAL bir durum
      if (!result.success) {
        if (
          result.error?.includes("400") ||
          result.error?.includes("No height records found")
        ) {
          console.log(`ℹ️ Bebek ${babyId} için henüz boy kaydı yok`);
          return { success: true, records: [] };
        }
        return result;
      }

      if (result.success) {
        console.log(
          "✅ Height measurements fetched:",
          result.records?.length || 0,
        );
        return { success: true, records: result.records || [] };
      }

      return result;
    } catch (error) {
      console.error("❌ AuthContext - Get height measurements error:", error);
      return {
        success: false,
        error: error.message || "Boy ölçümleri alınamadı",
      };
    }
  };
  /**
   * ⚠️ KRİTİK: Kilo ölçümlerini getir - GRAM CİNSİNDEN DÖNER!
   * Frontend'de gösterirken: (weight / 1000).toFixed(1) + " kg"
   */
  const getWeightMeasurements = async (babyId) => {
    try {
      console.log("⚖️ Fetching weight measurements (GRAM) for baby:", babyId);

      const result = await trackingAPI.getWeights(babyId);

      // ✅ YENİ: 400 hatası = kayıt yok, bu NORMAL bir durum
      if (!result.success) {
        if (
          result.error?.includes("400") ||
          result.error?.includes("No weight records found")
        ) {
          console.log(`ℹ️ Bebek ${babyId} için henüz kilo kaydı yok`);
          return { success: true, records: [] };
        }
        return result;
      }

      if (result.success) {
        console.log(
          "✅ Weight measurements fetched (GRAM):",
          result.records?.length || 0,
        );
        // console.warn(
        //   "⚠️ Weights are in GRAMS! Convert to kg: (weight / 1000).toFixed(1)",
        // );
        return { success: true, records: result.records || [] };
      }

      return result;
    } catch (error) {
      console.error("❌ AuthContext - Get weight measurements error:", error);
      return {
        success: false,
        error: error.message || "Kilo ölçümleri alınamadı",
      };
    }
  };

  /**
   * Baş çevresi ölçümlerini getir
   */
  const getHeadCircumferenceMeasurements = async (babyId) => {
    try {
      console.log(
        "👶 Fetching head circumference measurements for baby:",
        babyId,
      );

      const result = await trackingAPI.getHeadCircumferences(babyId);

      // ✅ YENİ: 400 hatası = kayıt yok, bu NORMAL bir durum
      if (!result.success) {
        if (
          result.error?.includes("400") ||
          result.error?.includes("No head circumference records found")
        ) {
          console.log(`ℹ️ Bebek ${babyId} için henüz baş çevresi kaydı yok`);
          return { success: true, records: [] };
        }
        return result;
      }

      if (result.success) {
        console.log(
          "✅ Head circumference measurements fetched:",
          result.records?.length || 0,
        );
        return { success: true, records: result.records || [] };
      }

      return result;
    } catch (error) {
      console.error(
        "❌ AuthContext - Get head circumference measurements error:",
        error,
      );
      return {
        success: false,
        error: error.message || "Baş çevresi ölçümleri alınamadı",
      };
    }
  };

  /**
   * Boy ölçümü sil
   */
  const deleteHeightMeasurement = async (heightId) => {
    try {
      console.log("📏 Deleting height measurement:", heightId);

      const result = await trackingAPI.deleteHeight(heightId);

      if (result.success) {
        console.log("✅ Height measurement deleted");
      }

      return result;
    } catch (error) {
      console.error("❌ AuthContext - Delete height measurement error:", error);
      return {
        success: false,
        error: error.message || "Boy ölçümü silinemedi",
      };
    }
  };

  /**
   * Kilo ölçümü sil
   */
  const deleteWeightMeasurement = async (weightId) => {
    try {
      console.log("⚖️ Deleting weight measurement:", weightId);

      const result = await trackingAPI.deleteWeight(weightId);

      if (result.success) {
        console.log("✅ Weight measurement deleted");
      }

      return result;
    } catch (error) {
      console.error("❌ AuthContext - Delete weight measurement error:", error);
      return {
        success: false,
        error: error.message || "Kilo ölçümü silinemedi",
      };
    }
  };

  /**
   * Baş çevresi ölçümü sil
   */
  const deleteHeadCircumferenceMeasurement = async (headId) => {
    try {
      console.log("👶 Deleting head circumference measurement:", headId);

      const result = await trackingAPI.deleteHeadCircumference(headId);

      if (result.success) {
        console.log("✅ Head circumference measurement deleted");
      }

      return result;
    } catch (error) {
      console.error(
        "❌ AuthContext - Delete head circumference measurement error:",
        error,
      );
      return {
        success: false,
        error: error.message || "Baş çevresi ölçümü silinemedi",
      };
    }
  };
  // AuthContext.js - deleteHeadCircumferenceMeasurement'tan SONRA

  /**
   * Bebeğin tüm growth kayıtlarını çek ve state'e ekle
   */
  const fetchGrowthRecords = async (babyId) => {
    try {
      console.log("📊 Fetching all growth records for baby:", babyId);

      const [heightResult, weightResult, headResult] = await Promise.all([
        getHeightMeasurements(babyId),
        getWeightMeasurements(babyId),
        getHeadCircumferenceMeasurements(babyId),
      ]);

      if (heightResult.success && weightResult.success && headResult.success) {
        const growthData = {
          [babyId]: {
            boy: heightResult.records || [],
            kilo: weightResult.records || [],
            bas: headResult.records || [],
          },
        };

        dispatch({
          type: AUTH_ACTIONS.SET_GROWTH_RECORDS,
          payload: growthData,
        });

        console.log("✅ Growth records fetched and stored");
        return { success: true };
      } else {
        console.error("❌ Growth records fetch failed");
        return { success: false, error: "Growth records alınamadı" };
      }
    } catch (error) {
      console.error("❌ fetchGrowthRecords hatası:", error);
      return { success: false, error: error.message };
    }
  };

  // ============================================
  // 5️⃣ HEALTH TRACKING FUNCTIONS (9 adet)
  // ============================================

  // ====================================
  // HEALTH TRACKING FONKSİYONLARI
  // ====================================

  /**
   * ✅ Sağlık kaydı ekle (Diş, Ateş, Aşı, İlaç)
   */
  const addHealthRecord = async (
    babyId,
    category,
    trackingDate,
    notes = "",
  ) => {
    try {
      console.log("💉 Sağlık kaydı ekleniyor:", {
        babyId,
        category,
        trackingDate,
        notes,
      });

      const result = await healthAPI.addHealthRecord(
        babyId,
        category,
        trackingDate,
        notes,
      );

      // ✅ Retry guard ekle
      if (!result.success && result.error?.includes("Unauthorized")) {
        console.log("🔄 addHealthRecord: Token yenileniyor...");
        return await handleUnauthorizedError(
          result.error,
          () => addHealthRecord(babyId, category, trackingDate, notes),
          `addHealthRecord_${babyId}_${category}`,
        );
      }

      if (result.success) {
        console.log("✅ Sağlık kaydı eklendi:", result.data);
        return { success: true, data: result.data };
      } else {
        console.error("❌ Sağlık kaydı eklenemedi:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ addHealthRecord hatası:", error);
      return { success: false, error: error.message };
    }
  };

  /**
   * ✅ Bebeğin tüm sağlık kayıtlarını getir
   */
  const getHealthRecordsByBaby = async (babyId) => {
    try {
      console.log("🛌 Fetching health records for baby:", babyId);

      const result = await healthAPI.getHealthRecordsByBaby(babyId);

      // ✅ Retry guard ekle
      if (!result.success && result.error?.includes("Unauthorized")) {
        console.log("🔄 getHealthRecordsByBaby: Token yenileniyor...");
        return await handleUnauthorizedError(
          result.error,
          () => getHealthRecordsByBaby(babyId),
          `getHealthRecordsByBaby_${babyId}`,
        );
      }

      if (result.success) {
        console.log("✅ Health records fetched:", result.data?.length || 0);
        return { success: true, records: result.data };
      } else {
        console.error("❌ Health records fetch failed:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ getHealthRecordsByBaby hatası:", error);
      return { success: false, error: error.message };
    }
  };

  /**
   * ✅ Kategoriye göre sağlık kayıtlarını getir
   */
  const getHealthRecordsByCategory = async (babyId, category) => {
    try {
      console.log("🛌 Fetching health records by category:", {
        babyId,
        category,
      });

      const result = await healthAPI.getHealthRecordsByCategory(
        babyId,
        category,
      );

      // ✅ Retry guard ekle
      if (!result.success && result.error?.includes("Unauthorized")) {
        console.log("🔄 getHealthRecordsByCategory: Token yenileniyor...");
        return await handleUnauthorizedError(
          result.error,
          () => getHealthRecordsByCategory(babyId, category),
          `getHealthRecordsByCategory_${babyId}_${category}`,
        );
      }

      if (result.success) {
        console.log(
          "✅ Health records by category fetched:",
          result.data?.length || 0,
        );
        return { success: true, records: result.data };
      } else {
        console.error(
          "❌ Health records by category fetch failed:",
          result.error,
        );
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ getHealthRecordsByCategory hatası:", error);
      return { success: false, error: error.message };
    }
  };

  /**
   * ✅ Sağlık kaydı sil
   */
  const deleteHealthRecord = async (recordId) => {
    try {
      console.log("🗑️ Deleting health record:", recordId);

      const result = await healthAPI.deleteHealthRecord(recordId);

      // ✅ Retry guard ekle
      if (!result.success && result.error?.includes("Unauthorized")) {
        console.log("🔄 deleteHealthRecord: Token yenileniyor...");
        return await handleUnauthorizedError(
          result.error,
          () => deleteHealthRecord(recordId),
          `deleteHealthRecord_${recordId}`,
        );
      }

      if (result.success) {
        console.log("✅ Health record deleted");
        return { success: true };
      } else {
        console.error("❌ Health record deletion failed:", result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("❌ deleteHealthRecord hatası:", error);
      return { success: false, error: error.message };
    }
  };
  // ============================================
  // 6️⃣ FIRST MOMENTS FUNCTIONS (3 adet)
  // ============================================

  /**
   * İlk an kaydı ekle (Fotoğraf yükleme ile - MULTIPART!)
   * @param {object} photoFile - { uri, name, type }
   */
  /**
   * ✅ DÜZELTİLDİ: Photo upload kontrolü
   * İlk an kaydı ekle (Fotoğraf yükleme ile - MULTIPART!)
   */
  /**
   * ✅ İlk an kaydı ekle (Fotoğraf yükleme ile)
   */
  const addFirstMoment = async (babyId, title, date, description, photo) => {
    try {
      console.log("═══════════════════════════════════════");
      console.log("📸 ADD FIRST MOMENT BAŞLADI");
      console.log("  babyId:", babyId);
      console.log("  title:", title);
      console.log("  date:", date);
      console.log("  description:", description);
      console.log("  photo URI:", photo);
      console.log("  photo type:", typeof photo);
      console.log("═══════════════════════════════════════");

      // ✅ Photo kontrolü
      if (!photo) {
        console.error("❌ Photo bulunamadı!");
        return { success: false, error: "Fotoğraf seçilmedi" };
      }

      // ✅ Photo URI kontrolü
      if (!photo.startsWith("file://")) {
        console.error("❌ Photo URI hatalı:", photo);
        return { success: false, error: "Geçersiz fotoğraf URI" };
      }

      // ✅ Photo file object oluştur
      const filename = photo.split("/").pop() || `moment_${Date.now()}.jpg`;
      const photoFile = {
        uri: photo,
        name: filename,
        type: "image/jpeg",
      };

      console.log("📤 Photo file object:", JSON.stringify(photoFile, null, 2));

      // ✅ API çağrısı
      const result = await firstMomentsAPI.addFirstMoment(
        babyId,
        title,
        date,
        description,
        photoFile, // ← photoFile objesini gönder
      );

      console.log("═══════════════════════════════════════");
      console.log("📥 BACKEND RESPONSE:");
      console.log(JSON.stringify(result, null, 2));
      console.log("═══════════════════════════════════════");

      if (result.success) {
        console.log("✅ First moment added");
        console.log("📸 Photo URL:", result.data?.photo);
        return result;
      }

      return result;
    } catch (error) {
      console.error("❌ addFirstMoment hatası:", error);
      return { success: false, error: error.message };
    }
  };
  /**
   * ✅ YENİ: İlk an güncelle
   */
  // AuthContext.js - addFirstMoment'tan SONRA EKLE

  /**
   * ✅ YENİ: İlk an güncelle
   */
  /**
   * ✅ İlk an güncelle - FOTOĞRAF KORUNMALI!
   */
  const updateFirstMoment = async (momentId, updateData) => {
    try {
      console.log("═══════════════════════════════════════");
      console.log("✏️ UPDATE FIRST MOMENT BAŞLADI");
      console.log("  momentId:", momentId);
      console.log("  updateData:", updateData);
      console.log("═══════════════════════════════════════");

      // ✅ Photo kontrolü
      let photoToSend = null;

      if (updateData.photo) {
        // Yeni fotoğraf seçilmiş mi?
        if (updateData.photo.startsWith("file://")) {
          console.log("📸 Yeni fotoğraf seçildi");

          const filename =
            updateData.photo.split("/").pop() || `moment_${Date.now()}.jpg`;
          photoToSend = {
            uri: updateData.photo,
            name: filename,
            type: "image/jpeg",
          };
        } else if (updateData.photo.startsWith("http")) {
          console.log("ℹ️ Mevcut fotoğraf korunuyor:", updateData.photo);
          // Mevcut URL - backend'e göndermeye gerek yok, backend zaten biliyor
          photoToSend = null;
        }
      }

      console.log("📤 Photo to send:", photoToSend);

      const result = await firstMomentsAPI.updateFirstMoment(momentId, {
        title: updateData.title,
        date: updateData.date,
        notes: updateData.notes,
        photo: photoToSend, // ← null veya yeni file object
      });

      console.log("═══════════════════════════════════════");
      console.log("📥 UPDATE RESPONSE:");
      console.log(JSON.stringify(result, null, 2));
      console.log("═══════════════════════════════════════");

      if (result.success) {
        console.log("✅ First moment updated");
        return result;
      }

      return result;
    } catch (error) {
      console.error("❌ updateFirstMoment hatası:", error);
      return { success: false, error: error.message };
    }
  };
  /**
   * İlk anları getir
   */
  // AuthContext.js - getFirstMoments

  // AuthContext.js - getFirstMoments fonksiyonunu BUL ve TAMAMEN DEĞİŞTİR

  /**
   * ✅ DÜZELTİLDİ: Backend format - { babyId, data: [...] }
   * İlk anları getir
   */
  const getFirstMoments = async (babyId) => {
    try {
      console.log("📸 Fetching first moments for baby:", babyId);

      const result = await firstMomentsAPI.getFirstMoments(babyId);

      if (result.success) {
        console.log("✅ First moments RAW:", JSON.stringify(result, null, 2));

        // ✅ Backend format: { babyId, data: [...] }
        const rawData = result.data || {};
        const records = rawData.data || [];

        console.log("✅ First moments parsed:", records.length);

        // ✅ DETAYLI LOGLAMA
        records.forEach((moment, index) => {
          console.log(`📋 Moment ${index + 1}:`, {
            id: moment.id,
            title: moment.title,
            date: moment.date,
            photo: moment.photo, // ← BURAYI KONTROL ET!
          });
        });

        // ✅ Map to frontend format
        const moments = records.map((moment) => ({
          id: moment.id,
          babyId: rawData.babyId || babyId,
          title: moment.title,
          notes: moment.notes || "",
          date: moment.date,
          photo: moment.photo, // ✅ Backend field'ı direkt kullan
          createdAt: moment.createdAt,
        }));

        console.log("✅ First moments mapped:", moments.length);

        return { success: true, moments };
      }

      return result;
    } catch (error) {
      console.error("❌ getFirstMoments hatası:", error);
      return { success: false, error: error.message };
    }
  };
  /**
   * İlk an kaydı sil
   */
  const deleteFirstMoment = async (momentId) => {
    try {
      console.log("📸 Deleting first moment:", momentId);

      const result = await firstMomentsAPI.deleteFirstMoment(momentId);

      if (result.success) {
        console.log("✅ First moment deleted");
      }

      return result;
    } catch (error) {
      console.error("❌ AuthContext - Delete first moment error:", error);
      return {
        success: false,
        error: error.message || "İlk an kaydı silinemedi",
      };
    }
  };

  // AuthContext.js - clearAllTrackingData fonksiyonunu düzelt

  const clearAllTrackingData = async () => {
    await AsyncStorage.multiRemove([
      "babies",
      "sleepRecords",
      "nutritionRecords",
      "diaperRecords",
      "healthTrackingRecords",
      "growthRecords",
      "firstMomentRecords",
      "bookmarks",
      "calendarEvents",
      "notifications",
    ]);

    dispatch({ type: AUTH_ACTIONS.SET_BABIES, payload: [] });
    dispatch({ type: AUTH_ACTIONS.CLEAR_SLEEP_RECORDS });
    dispatch({ type: AUTH_ACTIONS.CLEAR_NUTRITION_RECORDS });
    dispatch({ type: AUTH_ACTIONS.CLEAR_DIAPER_RECORDS });
    dispatch({ type: AUTH_ACTIONS.CLEAR_GROWTH_RECORDS });
    dispatch({ type: AUTH_ACTIONS.CLEAR_HEALTH_TRACKING_RECORDS });
    dispatch({ type: AUTH_ACTIONS.CLEAR_FIRST_MOMENT_RECORDS });
    dispatch({ type: AUTH_ACTIONS.SET_BOOKMARKS, payload: {} });
    dispatch({ type: AUTH_ACTIONS.CLEAR_CALENDAR_EVENTS });
    dispatch({ type: AUTH_ACTIONS.CLEAR_NOTIFICATIONS });

    return { success: true };
  };

  // ```

  // ---

  // ## 🧪 Test Senaryosu

  // Şimdi test edin:

  // 1. **AsyncStorage'ı temizleyin**
  // 2. **Eski email/şifre ile login yapın**
  // 3. **Konsol loglarına bakın:**
  // ```
  // 👶 ========== checkHasBabies BAŞLADI ==========
  // 📦 AsyncStorage babies: YOK
  // 🔍 AsyncStorage'da baby yok, backend kontrol ediliyor...
  // 👤 User ID: 123
  // 📞 Backend'e fetchBabies çağrısı yapılıyor...
  // 📥 Backend sonucu: { success: true, babyCount: 2 }
  // ✅ Backend'de 2 bebek var!

  // AuthContext.js - clearAllTrackingData'dan SONRA ekle

  const checkHasBabies = async () => {
    try {
      console.log("👶 ========== checkHasBabies BAŞLADI ==========");

      // 1. AsyncStorage'da kontrol et
      const babiesData = await AsyncStorage.getItem("babies");
      console.log("📦 AsyncStorage babies:", babiesData ? "VAR" : "YOK");

      if (babiesData) {
        const babies = JSON.parse(babiesData);
        console.log("📦 AsyncStorage'da", babies.length, "bebek bulundu");

        if (babies.length > 0) {
          return true;
        }
      }

      // 2. AsyncStorage'da yok, backend'den kontrol et
      console.log("🔍 AsyncStorage'da baby yok, backend kontrol ediliyor...");

      const userData = await AsyncStorage.getItem("userData");

      if (userData) {
        const user = JSON.parse(userData);
        console.log("👤 User ID:", user.id);

        if (user.id) {
          console.log("📞 Backend'e fetchBabies çağrısı yapılıyor...");
          const result = await fetchBabies();

          console.log("📥 Backend sonucu:", {
            success: result.success,
            babyCount: result.babies?.length || 0,
          });

          if (result.success && result.babies?.length > 0) {
            console.log("✅ Backend'de", result.babies.length, "bebek var!");
            return true;
          } else {
            console.log("⚠️ Backend'de baby yok");
            return false;
          }
        } else {
          console.log("⚠️ User ID bulunamadı");
          return false;
        }
      } else {
        console.log("⚠️ userData bulunamadı");
        return false;
      }
    } catch (error) {
      console.error("❌ checkHasBabies hatası:", error);
      return false;
    }
  };
  // AuthContext.js - checkHasBabies'ten SONRA, value'dan ÖNCE

  const getGrowthRecordsByBaby = (babyId) => {
    const records = state.growthRecords[babyId] || {
      boy: [],
      kilo: [],
      bas: [],
    };

    console.log(`📊 Growth records for baby ${babyId}:`, {
      boy: records.boy?.length || 0,
      kilo: records.kilo?.length || 0,
      bas: records.bas?.length || 0,
    });

    return records;
  };

  const value = {
    ...state,
    login,
    register,
    updateUser,
    changePassword,
    forgotPassword, // ✅ EKLE
    resetPassword, // ✅ EKLE
    fetchUserProfile, // ✅ EKLE
    updateUserProfile,
    logout,
    clearError,
    dispatch,
    fetchBabies,
    addBaby,
    updateBaby,
    deleteBaby,
    clearBabies,
    // Content
    fetchAllContent,
    fetchContentByCategory,
    searchContent,
    getContentsByCategory,
    getMockContents,
    // Bookmarks
    fetchReadingList,
    addBookmark,
    removeBookmark,
    toggleBookmark,
    isBookmarked,
    getBookmarkedContentsByCategory,
    clearBookmarks,
    // Notifications
    registerDeviceToken,
    fetchNotifications,
    markNotificationAsRead,
    getUnreadNotificationCount,
    generateCalendarNotifications,
    markAllNotificationsAsRead,
    clearNotifications,

    // 🛌 Sleep Tracking (5 adet)
    startSleepTracking,
    endSleepTracking,
    addManualSleepTracking,
    getSleepTrackingByDate,
    deleteSleepTracking,

    // 🍼 Nutrition Tracking (6 adet)
    startBreastfeeding,
    endBreastfeeding,
    addManualBreastfeeding,
    addBottleFeeding,
    getNutritionTrackingByDate,
    deleteNutritionTracking,

    // 🧷 Diaper Tracking (3 adet)
    addDiaperTracking,
    getDiaperTrackingByDate,
    deleteDiaperTracking,

    // 📏 Growth Tracking (9 adet)
    addHeightMeasurement,
    addWeightMeasurement, // ⚠️ GRAM!
    addHeadCircumferenceMeasurement,
    getHeightMeasurements,
    getWeightMeasurements, // ⚠️ GRAM döner!
    getHeadCircumferenceMeasurements,
    deleteHeightMeasurement,
    deleteWeightMeasurement,
    deleteHeadCircumferenceMeasurement,

    // ✅ Health Tracking
    addHealthRecord,
    getHealthRecordsByBaby,
    getHealthRecordsByCategory,
    deleteHealthRecord,

    // 📸 First Moments (3 adet)
    addFirstMoment, // ⚠️ MULTIPART!
    getFirstMoments,
    deleteFirstMoment,
    updateFirstMoment,
    // Recap
    getBabyRecap,

    // ✅ Calendar/Event functions (güncellendi)
    addReminder,
    addAppointment,
    updateCalendarEvent,
    deleteCalendarEvent,
    getEventsByDate,
    clearAllTrackingData,

    checkHasBabies,

    fetchGrowthRecords, // ✅ EKLE
    getGrowthRecordsByBaby, // ✅ EKLE (önceki hata)
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
