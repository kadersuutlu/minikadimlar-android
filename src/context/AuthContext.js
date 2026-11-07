// src/context/AuthContext.js
// ✅ FIX 1: updateUserProfile - phoneNumber backend'e gönderilir
// ✅ FIX 2: updateBaby - relationship API dokümanında yok, kaldırıldı
// ✅ FIX 3: handleUnauthorizedError KALDIRILDI — api.js interceptor hallediyor
// ✅ FIX 4: fetchBabies, fetchAllContent, fetchContentByCategory, startSleepTracking,
//           deleteSleepTracking, addHealthRecord, getHealthRecordsByBaby,
//           getHealthRecordsByCategory, deleteHealthRecord — comment'ten çıkarıldı
// ✅ FIX 5: Quarterly Recap fonksiyonları eklendi (checkRecapEligibility,
//           markRecapAsShown, fetchQuarterlyRecap) — duplicate'ler kaldırıldı

import React, { createContext, useContext, useReducer, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { resetRecapTriggerFlag } from "../hooks/recapTriggerFlag";
import { trackingAPI, firstMomentsAPI, BASE_URL } from "../services/api";
import {
  authAPI,
  babyAPI,
  contentAPI,
  readingListAPI,
  notificationAPI,
  healthAPI,
  tokenManager,
  usersAPI,
  eventsAPI,
  calendarAPI,
  recapAPI,
} from "../services/api";
import {
  getOneSignalPlayerId,
  setExternalUserId,
  getPlayerIdWithRetry,
  clearExternalUserId,
} from "../services/oneSignalService";
import { toLocalISOString } from "../utils/dateValidation";
import {
  ACTIVE_TIMER_TYPES,
  getAllActiveTimers,
  clearAllActiveTimers,
} from "../utils/activeTimerStorage";

const initialState = {
  user: null,
  babies: [],
  activeBabyId: null,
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
  SET_ACTIVE_BABY: "SET_ACTIVE_BABY",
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
    case AUTH_ACTIONS.SET_ACTIVE_BABY:
      return { ...state, activeBabyId: action.payload };
    case AUTH_ACTIONS.SET_BABIES: {
      const babies = Array.isArray(action.payload) ? action.payload : [];
      const currentActiveStillValid =
        state.activeBabyId &&
        babies.some(
          (b) =>
            b.id === state.activeBabyId ||
            String(b.id) === String(state.activeBabyId),
        );
      return {
        ...state,
        babies,
        activeBabyId: currentActiveStillValid
          ? state.activeBabyId
          : babies[0]?.id || null,
      };
    }
    case AUTH_ACTIONS.ADD_BABY:
      return {
        ...state,
        babies: [...state.babies, action.payload],
        activeBabyId: action.payload?.id || state.activeBabyId,
      };
    case AUTH_ACTIONS.UPDATE_BABY:
      return {
        ...state,
        babies: state.babies.map((baby) =>
          baby.id === action.payload.id ? action.payload : baby,
        ),
      };
    case AUTH_ACTIONS.DELETE_BABY: {
      const remainingBabies = state.babies.filter(
        (baby) => baby.id !== action.payload,
      );
      const isDeletedActive =
        state.activeBabyId === action.payload ||
        String(state.activeBabyId) === String(action.payload);
      return {
        ...state,
        babies: remainingBabies,
        activeBabyId: isDeletedActive
          ? remainingBabies[0]?.id || null
          : state.activeBabyId,
      };
    }
    case AUTH_ACTIONS.SET_BOOKMARKS:
      return { ...state, bookmarks: action.payload };
    case AUTH_ACTIONS.SET_READING_LIST:
      const { list, audience } = action.payload;
      const currentBookmarks = { ...state.bookmarks };
      if (Array.isArray(list)) {
        list.forEach((item) => {
          if (item && item.contentId) {
            currentBookmarks[item.contentId] = true;
          }
        });
      }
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
          [deleteType]: (state.calendarEvents?.[deleteType] || []).filter(
            (e) => String(e.id || e.eventId) !== String(deleteId),
          ),
        },
      };
    case AUTH_ACTIONS.CLEAR_CALENDAR_EVENTS:
      return { ...state, calendarEvents: { reminders: [], appointments: [] } };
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
      const accessToken = await AsyncStorage.getItem("accessToken");
      const userData = await AsyncStorage.getItem("userData");

      if (accessToken && userData) {
        const user = JSON.parse(userData);
        dispatch({ type: AUTH_ACTIONS.SET_USER, payload: user });
        console.log("✅ Kullanıcı oturumu devam ediyor:", user.email);

        setTimeout(async () => {
          await fetchAllContent();
          await fetchReadingList("baby");
          await fetchReadingList("parent");
          try {
            await registerDeviceToken();
          } catch (e) {
            console.warn("⚠️ Startup device token register hatası:", e);
          }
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
        activeBabyIdData,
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
        AsyncStorage.getItem("active_baby_id"),
      ]);

      if (babiesData) {
        const parsedBabies = JSON.parse(babiesData);
        dispatch({
          type: AUTH_ACTIONS.SET_BABIES,
          payload: parsedBabies,
        });
        if (activeBabyIdData && Array.isArray(parsedBabies)) {
          const parsedId = isNaN(Number(activeBabyIdData))
            ? activeBabyIdData
            : Number(activeBabyIdData);
          if (
            parsedBabies.some(
              (b) =>
                b.id === parsedId ||
                String(b.id) === String(activeBabyIdData),
            )
          ) {
            dispatch({
              type: AUTH_ACTIONS.SET_ACTIVE_BABY,
              payload: parsedId,
            });
          }
        }
      }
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
  // AUTH FUNCTIONS
  // ============================================

  const completeAuthSession = async (authData, userData = {}) => {
    const { accessToken, refreshToken } = authData || {};
    if (!accessToken) {
      return { success: false, error: "Oturum bilgisi alınamadı." };
    }
    await tokenManager.saveTokens(accessToken, refreshToken);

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

      const user = {
        id: decoded.userId || decoded.id || decoded.sub,
        email: userData.email || decoded.email || "",
        name: decoded.userName || decoded.name || userData.name || "",
        phone: userData.phone || "",
        createdAt: new Date().toISOString(),
      };

      await AsyncStorage.setItem("userData", JSON.stringify(user));
      dispatch({ type: AUTH_ACTIONS.REGISTER_SUCCESS, payload: { user } });

      setTimeout(async () => {
        await fetchUserProfile();
        await registerDeviceToken();
        await fetchReadingList("baby");
        await fetchReadingList("parent");
      }, 1000);

      console.log("✅ Oturum başlatıldı:", user.email);
      return { success: true, user };
    } catch (decodeError) {
      console.error("❌ Token decode hatası:", decodeError);
      const user = {
        email: userData.email || "",
        name: userData.name || "",
        phone: userData.phone || "",
        createdAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem("userData", JSON.stringify(user));
      dispatch({ type: AUTH_ACTIONS.REGISTER_SUCCESS, payload: { user } });
      return { success: true, user };
    }
  };

  const register = async (userData) => {
    try {
      console.log("🚀 Register başlıyor...");
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

      console.log("🚀 Register API çağrısı yapılıyor:", userData.email);

      const result = await authAPI.register({
        userName: userData.name,
        email: userData.email,
        password: userData.password,
        phoneNumber:
          userData.phone && userData.phone.trim() ? userData.phone.trim() : null,
      });

      if (result.success) {
        // Doğrulama kodu girilene kadar kullanıcıyı henüz oturum açmış (isAuthenticated = true)
        // olarak işaretlemiyoruz. Böylece kullanıcı geri dönüp bilgilerini düzeltebilir
        // veya uygulamayı kapatsa bile bebek ekleme ekranında mahsur kalmaz.
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
        console.log("✅ Kayıt isteği başarılı, e-posta doğrulaması bekleniyor:", userData.email);
        return {
          success: true,
          requiresVerification: true,
          email: userData.email,
          pendingAuthData: result.data || null,
        };
      } else {
        let err = result.error || "Kayıt işlemi başarısız oldu.";
        let errs = result.errors ? { ...result.errors } : {};
        const lower = typeof err === "string" ? err.toLowerCase() : "";
        const isDuplicateError =
          lower.includes("zaten mevcut") ||
          lower.includes("already exists") ||
          lower.includes("kullanımda") ||
          lower.includes("kayıtlı") ||
          lower.includes("mevcut");

        if (
          lower.includes("telefon") ||
          lower.includes("phone") ||
          (lower.includes("numara") && !lower.includes("posta"))
        ) {
          if (isDuplicateError) {
            err = "Bu telefon numarası zaten kullanımda.";
          }
          errs.number = err;
        } else if (
          lower.includes("email") ||
          lower.includes("e-posta") ||
          lower.includes("posta") ||
          lower.includes("mail") ||
          isDuplicateError
        ) {
          if (isDuplicateError) {
            err = "Bu e-mail adresi zaten kullanımda.";
          }
          errs.email = err;
        }
        dispatch({
          type: AUTH_ACTIONS.REGISTER_FAILURE,
          payload: err,
        });
        return { success: false, error: err, errors: errs };
      }
    } catch (error) {
      dispatch({
        type: AUTH_ACTIONS.REGISTER_FAILURE,
        payload: "Kayıt sırasında bir hata oluştu.",
      });
      return { success: false, error: error.message };
    }
  };

  const verifyEmail = async (email, code, userData = {}, pendingAuthData = null) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      const result = await authAPI.verifyEmail(email, code);

      if (result.success) {
        const authData =
          result.data && result.data.accessToken ? result.data : pendingAuthData;
        if (authData && authData.accessToken) {
          return await completeAuthSession(authData, {
            ...userData,
            email,
          });
        }
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
        return { success: true };
      } else {
        const err = result.error || "Doğrulama kodu geçersiz veya süresi dolmuş.";
        const lower = typeof err === "string" ? err.toLowerCase() : "";
        // Eğer backend'de doğrulama henüz kapalıysa ve "zaten doğrulanmış" dönüyorsa,
        // elimizdeki pendingAuthData ile oturumu tamamlayabiliriz:
        if (
          (lower.includes("zaten doğrulanmış") ||
            lower.includes("already verified")) &&
          pendingAuthData &&
          pendingAuthData.accessToken
        ) {
          return await completeAuthSession(pendingAuthData, {
            ...userData,
            email,
          });
        }
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
        return { success: false, error: err, errors: result.errors || null };
      }
    } catch (error) {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
      return {
        success: false,
        error: error.message || "Doğrulama sırasında bir hata oluştu.",
      };
    }
  };

  const resendVerificationCode = async (email) => {
    try {
      const result = await authAPI.resendVerificationCode(email);
      if (result.success) {
        return {
          success: true,
          message:
            result.data?.message || "Doğrulama kodu tekrar gönderildi.",
        };
      }
      return {
        success: false,
        error: result.error || "Doğrulama kodu gönderilemedi.",
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || "Kod gönderilirken bir hata oluştu.",
      };
    }
  };

  const login = async (email, password) => {
    dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

    try {
      const result = await authAPI.login(email, password);

      if (result.success) {
        const { accessToken, refreshToken } = result.data;
        await tokenManager.saveTokens(accessToken, refreshToken);
        console.log("✅ Token kaydedildi");

        let existingUserName = "";
        try {
          const oldUserData = await AsyncStorage.getItem("userData");
          if (oldUserData) {
            const oldUser = JSON.parse(oldUserData);
            existingUserName = oldUser.name || "";
          }
        } catch (storageError) {
          console.log("⚠️ AsyncStorage okuma hatası:", storageError);
        }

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

          const user = {
            id: userId,
            email: decoded.email || decoded.mail || email,
            name: userName,
            phone: decoded.phoneNumber || decoded.phone || "",
            createdAt: new Date().toISOString(),
          };

          await AsyncStorage.setItem("userData", JSON.stringify(user));
          dispatch({ type: AUTH_ACTIONS.LOGIN_SUCCESS, payload: { user } });

          setTimeout(async () => {
            console.log("🚀 Backend veriler çekiliyor...");
            await fetchUserProfile();
            await registerDeviceToken();

            const babiesResult = await fetchBabies();
            if (babiesResult.success && babiesResult.babies) {
              for (const baby of babiesResult.babies) {
                await fetchGrowthRecords(baby.id);
              }
            }

            await fetchNotifications();
            console.log("📚 İçerikler çekiliyor...");
            await fetchContentByCategory("baby");
            await fetchContentByCategory("parent");
            console.log("✅ İçerikler çekildi");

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
          dispatch({ type: AUTH_ACTIONS.LOGIN_SUCCESS, payload: { user } });
          return { success: true };
        }
      } else {
        dispatch({ type: AUTH_ACTIONS.LOGIN_FAILURE, payload: result.error });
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

  const logout = async () => {
    try {
      console.log("🚪 Logout başlatılıyor...");

      // ✅ Recap tetikleme flag'ini sıfırla
      resetRecapTriggerFlag();

      // ✅ OneSignal external user ID'yi temizle
      // Bir sonraki kullanıcı login olduğunda eski kullanıcının bildirimlerini almasın
      try {
        await clearExternalUserId();
      } catch (oneSignalError) {
        console.warn("⚠️ OneSignal logout hatası:", oneSignalError.message);
        // OneSignal hatası logout'u durdurmasın
      }

      // ✅ Aktif uyku / emzirme sayaçları varsa token silinmeden önce backend'de sonlandır
      try {
        const activeTimers = await getAllActiveTimers();
        const endedAtIso = toLocalISOString(new Date());
        for (const timer of activeTimers) {
          if (!timer?.id) continue;
          const timerId = isNaN(Number(timer.id)) ? timer.id : Number(timer.id);
          if (timer.type === ACTIVE_TIMER_TYPES.SLEEP) {
            const startMs = timer.startedAt
              ? new Date(timer.startedAt).getTime()
              : 0;
            const durationMs = startMs ? Date.now() - startMs : 1000;
            if (durationMs < 1000) {
              await trackingAPI.deleteSleepTracking(timerId);
            } else {
              await trackingAPI.endSleep(timerId, endedAtIso);
            }
          } else if (timer.type === ACTIVE_TIMER_TYPES.NUTRITION) {
            await trackingAPI.endBreastFeeding(timerId, endedAtIso);
          }
        }
      } catch (timerEndError) {
        console.warn("⚠️ Logout sırasında aktif sayaç sonlandırma hatası:", timerEndError?.message);
      }

      await tokenManager.clearTokens();
      await AsyncStorage.removeItem("userData");
      await AsyncStorage.removeItem("babies");
      await AsyncStorage.removeItem("active_baby_id");
      await AsyncStorage.removeItem("currentSleepId");
      await AsyncStorage.removeItem("timerStartTime");
      await AsyncStorage.removeItem("currentNutritionId");
      await AsyncStorage.removeItem("nutritionStartTime");
      await AsyncStorage.removeItem("nutritionSide");
      await AsyncStorage.removeItem("notifications");
      // Bebek bazlı aktif sayaçlar (uyku / emzirme)
      await clearAllActiveTimers();

      console.log("✅ Tüm veriler temizlendi");
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
      console.log("✅ Logout başarılı");
      return { success: true };
    } catch (error) {
      console.error("❌ Logout hatası:", error);
      return { success: false, error: error.message };
    }
  };

  const deleteAccount = async () => {
    try {
      console.log("🗑️ Hesap silme başlatılıyor...");

      const result = await usersAPI.deleteAccount();
      if (!result.success) {
        console.error("❌ Hesap silme API hatası:", result.error);
        return { success: false, error: result.error };
      }

      try {
        await clearExternalUserId();
      } catch (oneSignalError) {
        console.warn("⚠️ OneSignal logout hatası:", oneSignalError.message);
      }

      // Tüm local verileri temizle
      // ✅ Aktif uyku / emzirme sayaçları varsa token silinmeden önce backend'de sonlandır
      try {
        const activeTimers = await getAllActiveTimers();
        const endedAtIso = toLocalISOString(new Date());
        for (const timer of activeTimers) {
          if (!timer?.id) continue;
          const timerId = isNaN(Number(timer.id)) ? timer.id : Number(timer.id);
          if (timer.type === ACTIVE_TIMER_TYPES.SLEEP) {
            const startMs = timer.startedAt
              ? new Date(timer.startedAt).getTime()
              : 0;
            const durationMs = startMs ? Date.now() - startMs : 1000;
            if (durationMs < 1000) {
              await trackingAPI.deleteSleepTracking(timerId);
            } else {
              await trackingAPI.endSleep(timerId, endedAtIso);
            }
          } else if (timer.type === ACTIVE_TIMER_TYPES.NUTRITION) {
            await trackingAPI.endBreastFeeding(timerId, endedAtIso);
          }
        }
      } catch (timerEndError) {
        console.warn("⚠️ Logout sırasında aktif sayaç sonlandırma hatası:", timerEndError?.message);
      }

      await tokenManager.clearTokens();
      await AsyncStorage.multiRemove([
        "userData",
        "babies",
        "active_baby_id",
        "sleepRecords",
        "nutritionRecords",
        "diaperRecords",
        "growthRecords",
        "healthTrackingRecords",
        "firstMomentRecords",
        "bookmarks",
        "calendarEvents",
        "notifications",
        "onboardingCompleted",
      ]);
      await clearAllActiveTimers();

      console.log("✅ Hesap silindi, tüm veriler temizlendi");
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
      return { success: true };
    } catch (error) {
      console.error("❌ Hesap silme hatası:", error);
      return { success: false, error: error.message };
    }
  };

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
      }
      return { success: false, error: result.error };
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

  const forgotPassword = async (email) => {
    try {
      const result = await authAPI.forgotPassword(email);
      if (result.success) return { success: true };
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const resetPassword = async (token, newPassword, confirmPassword) => {
    try {
      const result = await authAPI.resetPassword(
        token,
        newPassword,
        confirmPassword,
      );
      if (result.success) return { success: true };
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const fetchUserProfile = async () => {
    try {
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
        return { success: true, user: userData };
      }
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const updateUserProfile = async (userData) => {
    try {
      const updateData = {};
      if (userData.name) updateData.userName = userData.name;
      if (userData.email) updateData.email = userData.email;
      if (userData.phone !== undefined) updateData.phoneNumber = userData.phone;

      const result = await usersAPI.updateProfile(updateData);
      if (result.success) {
        const updatedUser = {
          ...state.user,
          name: result.data.userName,
          email: result.data.email,
          phone: result.data.phoneNumber || state.user?.phone || "",
        };
        await AsyncStorage.setItem("userData", JSON.stringify(updatedUser));
        dispatch({ type: AUTH_ACTIONS.SET_USER, payload: updatedUser });
        console.log("✅ Profil başarıyla güncellendi:", updatedUser);
        return { success: true, user: updatedUser };
      }
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // ============================================
  // BABY MANAGEMENT
  // ============================================

  const fetchBabies = async () => {
    try {
      const userData = await AsyncStorage.getItem("userData");
      if (!userData) return { success: false, error: "Kullanıcı bulunamadı" };

      const user = JSON.parse(userData);

      if (!user.id || user.id === "undefined" || user.id === "null") {
        console.error("❌ fetchBabies: Geçersiz User ID:", user.id);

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
            return { success: false, error: "User ID alınamadı" };
          }
        } else {
          return { success: false, error: "Token bulunamadı" };
        }
      }

      console.log("📞 fetchBabies API çağrısı yapılıyor, userId:", user.id);
      const result = await babyAPI.getBabiesByUser(user.id);

      if (result.success) {
        const currentBabies = state.babies || [];
        const babies = result.data.map((baby) => {
          const existing = currentBabies.find((b) => b.id === baby.id);
          return {
            id: baby.id,
            name: baby.name,
            gender: baby.gender.toLowerCase(),
            birthDate: baby.birthDate,
            photo: baby.photo || existing?.photo || null,
            relationship: baby.relationship
              ? baby.relationship.toLowerCase()
              : "",
            createdAt: baby.createdAt || existing?.createdAt || null,
          };
        });
        await AsyncStorage.setItem("babies", JSON.stringify(babies));
        dispatch({ type: AUTH_ACTIONS.SET_BABIES, payload: babies });

        const storedActiveId = await AsyncStorage.getItem("active_baby_id");
        if (storedActiveId) {
          const match = babies.find(
            (b) => String(b.id) === String(storedActiveId),
          );
          if (match) {
            dispatch({ type: AUTH_ACTIONS.SET_ACTIVE_BABY, payload: match.id });
          } else if (babies.length > 0) {
            await AsyncStorage.setItem("active_baby_id", String(babies[0].id));
            dispatch({
              type: AUTH_ACTIONS.SET_ACTIVE_BABY,
              payload: babies[0].id,
            });
          }
        } else if (babies.length > 0) {
          await AsyncStorage.setItem("active_baby_id", String(babies[0].id));
          dispatch({
            type: AUTH_ACTIONS.SET_ACTIVE_BABY,
            payload: babies[0].id,
          });
        }

        return { success: true, babies };
      }
      return { success: false, error: result.error };
    } catch (error) {
      console.error("❌ fetchBabies hatası:", error);
      return { success: false, error: error.message };
    }
  };

  const addBaby = async (babyData) => {
    try {
      const relationshipMap = {
        mother: "MOTHER",
        father: "FATHER",
        caregiver: "CAREGIVER",
        other: "OTHER",
      };
      const genderMap = { female: "FEMALE", male: "MALE" };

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
        // Test 17 (iOS): POST /api/baby/addBaby backend'de başarıyla oluşturuluyor
        // ama response body boş/eksik gelebiliyor (bkz. parseResponseBody → text boşsa
        // null döner). Önceki kod result.data.gender.toLowerCase() ile doğrudan erişiyordu;
        // data null ya da gender/name/birthDate eksikse burada TypeError fırlatıp dışarıdaki
        // catch'e düşüyor, böylece backend'de bebek GERÇEKTEN oluşmuşken kullanıcıya "hata
        // oluştu" gösteriliyordu ve handleBabyModalSave'deki fetchBabies() hiç çalışmadığı
        // için liste de o an güncellenmiyordu (bebek yalnızca sonraki bir fetch'te görünüyordu).
        // updateBaby zaten bu şekilde (result.data?.… || babyData.…) savunmacı yazılmıştı;
        // addBaby da aynı desene getirildi.
        const newBaby = {
          id: result.data?.id,
          userId: result.data?.userId,
          name: result.data?.name || babyData.name,
          gender: (result.data?.gender || babyData.gender).toLowerCase(),
          birthDate: result.data?.birthDate || babyData.birthDate,
          photo: result.data?.photo || babyData.photo,
          createdAt: new Date().toISOString(),
        };

        const userData = await AsyncStorage.getItem("userData");
        if (userData && result.data?.userId) {
          const user = JSON.parse(userData);
          if (!user.id || typeof user.id === "string") {
            user.id = result.data.userId;
            await AsyncStorage.setItem("userData", JSON.stringify(user));
            dispatch({ type: AUTH_ACTIONS.SET_USER, payload: user });
          }
        }

        const storedBabies = await AsyncStorage.getItem("babies");
        const currentBabies = storedBabies ? JSON.parse(storedBabies) : [];
        const updatedBabies = [...currentBabies, newBaby];
        await AsyncStorage.setItem("babies", JSON.stringify(updatedBabies));
        dispatch({ type: AUTH_ACTIONS.ADD_BABY, payload: newBaby });

        if (newBaby.id) {
          await AsyncStorage.setItem("active_baby_id", String(newBaby.id));
          dispatch({
            type: AUTH_ACTIONS.SET_ACTIVE_BABY,
            payload: newBaby.id,
          });
        }

        // ✅ Recap kontrolü için bebek eklenme tarihini ayrıca kaydet
        // Backend createdAt döndürmese bile bu tarih her zaman mevcut olacak
        await AsyncStorage.setItem(
          `baby_added_date_${newBaby.id}`,
          new Date().toISOString()
        );

        console.log("✅ Bebek eklendi:", newBaby.name);
        return { success: true, baby: newBaby };
      }
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const updateBaby = async (babyData) => {
    try {
      const babyId = babyData.id;
      if (!babyId) return { success: false, error: "Bebek ID gerekli" };

      const currentBaby = state.babies.find((b) => b.id === babyData.id);
      const relationship =
        babyData.relationship || currentBaby?.relationship || "other";

      const updateData = {
        name: babyData.name,
        birthDate: babyData.birthDate,
        gender: babyData.gender.toUpperCase(),
        photo: babyData.photo,
        relationship,
      };

      const result = await babyAPI.updateBaby(babyId, updateData);

      if (result.success) {
        const updatedBaby = {
          ...babyData,
          ...(result.data || {}),
          gender: (result.data?.gender || babyData.gender).toLowerCase(),
          photo: result.data?.photo || babyData.photo,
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
      }
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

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

        if (
          state.activeBabyId === babyId ||
          String(state.activeBabyId) === String(babyId)
        ) {
          const nextBabyId = updatedBabies[0]?.id || null;
          if (nextBabyId) {
            await AsyncStorage.setItem("active_baby_id", String(nextBabyId));
            dispatch({
              type: AUTH_ACTIONS.SET_ACTIVE_BABY,
              payload: nextBabyId,
            });
          } else {
            await AsyncStorage.removeItem("active_baby_id");
            dispatch({ type: AUTH_ACTIONS.SET_ACTIVE_BABY, payload: null });
          }
        }

        return { success: true };
      }
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const selectBaby = async (babyId) => {
    try {
      if (!babyId) return { success: false, error: "Bebek ID gerekli" };
      await AsyncStorage.setItem("active_baby_id", String(babyId));
      dispatch({ type: AUTH_ACTIONS.SET_ACTIVE_BABY, payload: babyId });
      console.log("👶 Aktif bebek seçildi:", babyId);
      return { success: true, babyId };
    } catch (error) {
      console.error("❌ selectBaby hatası:", error);
      return { success: false, error: error.message };
    }
  };

  const clearBabies = async () => {
    try {
      await AsyncStorage.removeItem("babies");
      await AsyncStorage.removeItem("active_baby_id");
      dispatch({ type: AUTH_ACTIONS.SET_BABIES, payload: [] });
      dispatch({ type: AUTH_ACTIONS.SET_ACTIVE_BABY, payload: null });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // ============================================
  // CONTENT FUNCTIONS
  // ============================================

  const fetchAllContent = async () => {
    try {
      const result = await contentAPI.getAllContent();
      if (result.success && result.data) {
        let rawContents = [];
        if (Array.isArray(result.data) && result.data[0]?.data) {
          rawContents = result.data[0].data;
        } else if (Array.isArray(result.data)) {
          rawContents = result.data;
        } else if (result.data.data && Array.isArray(result.data.data)) {
          rawContents = result.data.data;
        }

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

        dispatch({ type: AUTH_ACTIONS.SET_CONTENTS, payload: contentList });
        return { success: true, contents: contentList };
      }
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const fetchContentByCategory = async (category) => {
    try {
      const audience = category.toUpperCase();
      console.log(`🔍 fetchContentByCategory çağrıldı: ${audience}`);

      const result = await contentAPI.getContentByAudience(audience);

      if (result.success && result.data) {
        let rawContents = [];
        if (Array.isArray(result.data) && result.data[0]?.data) {
          rawContents = result.data[0].data;
        } else if (Array.isArray(result.data)) {
          rawContents = result.data;
        } else if (result.data.data && Array.isArray(result.data.data)) {
          rawContents = result.data.data;
        } else {
          return { success: false, error: "Invalid response format" };
        }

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

        const currentContents = state.contents || [];
        const otherCategoryContents = currentContents.filter(
          (c) => c.contentAudience?.toUpperCase() !== audience,
        );
        const updatedContents = [...otherCategoryContents, ...contentList];

        dispatch({ type: AUTH_ACTIONS.SET_CONTENTS, payload: updatedContents });
        console.log(`✅ ${audience} içerikleri yüklendi:`, contentList.length);
        return { success: true, contents: contentList };
      }
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const searchContent = async (keyword) => {
    try {
      if (!keyword || keyword.trim() === "")
        return { success: true, contents: [] };

      const result = await contentAPI.searchContent(keyword.trim());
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
        return { success: true, contents: contentList };
      }
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getContentsByCategory = (category) => {
    if (state.contents.length === 0) fetchAllContent();
    return state.contents.filter(
      (content) =>
        content.contentAudience?.toLowerCase() === category.toLowerCase(),
    );
  };

  // ============================================
  // READING LIST / BOOKMARK FUNCTIONS
  // ============================================

  const fetchReadingList = async (audience = null) => {
    try {
      const result = await readingListAPI.getReadingList(audience);

      if (result.success) {
        let list = [];
        if (result.data && Array.isArray(result.data.data)) {
          list = result.data.data;
        } else if (Array.isArray(result.data)) {
          list = result.data;
        }

        const storageKey = audience
          ? `readingList_${audience.toLowerCase()}`
          : "readingList";
        await AsyncStorage.setItem(storageKey, JSON.stringify(list));

        dispatch({
          type: AUTH_ACTIONS.SET_READING_LIST,
          payload: { list, audience: audience?.toLowerCase() },
        });

        return { success: true, list };
      }
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const addBookmark = async (contentId) => {
    try {
      dispatch({ type: AUTH_ACTIONS.TOGGLE_BOOKMARK, payload: contentId });
      const result = await readingListAPI.addToReadingList(contentId);

      if (result.success) {
        return { success: true, bookmarked: true };
      } else {
        dispatch({ type: AUTH_ACTIONS.TOGGLE_BOOKMARK, payload: contentId });
        return { success: false, error: result.error };
      }
    } catch (error) {
      dispatch({ type: AUTH_ACTIONS.TOGGLE_BOOKMARK, payload: contentId });
      return { success: false, error: error.message };
    }
  };

  const removeBookmark = async (contentId) => {
    try {
      dispatch({ type: AUTH_ACTIONS.TOGGLE_BOOKMARK, payload: contentId });
      const result = await readingListAPI.removeFromReadingList(contentId);

      if (result.success) {
        return { success: true, bookmarked: false };
      } else {
        dispatch({ type: AUTH_ACTIONS.TOGGLE_BOOKMARK, payload: contentId });
        return { success: false, error: result.error };
      }
    } catch (error) {
      dispatch({ type: AUTH_ACTIONS.TOGGLE_BOOKMARK, payload: contentId });
      return { success: false, error: error.message };
    }
  };

  const toggleBookmark = async (contentId) => {
    try {
      if (!contentId) return { success: false, error: "Content ID gerekli" };
      const isCurrentlyBookmarked = isBookmarked(contentId);
      if (isCurrentlyBookmarked) return await removeBookmark(contentId);
      return await addBookmark(contentId);
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const isBookmarked = (contentId) => {
    return state.bookmarks[contentId] === true;
  };

  const getBookmarkedContentsByCategory = (category) => {
    const allContents = getContentsByCategory(category);
    return allContents.filter((content) => isBookmarked(content.id));
  };

  const clearBookmarks = async () => {
    await AsyncStorage.removeItem("bookmarks");
    dispatch({ type: AUTH_ACTIONS.SET_BOOKMARKS, payload: {} });
    return { success: true };
  };

  // ============================================
  // NOTIFICATION FUNCTIONS
  // ============================================

  const registerDeviceToken = async () => {
    console.log("📲 ====== registerDeviceToken BAŞLADI ======");

    try {
      // ✅ 1. ADIM: User ID'yi AsyncStorage'dan al (stale state sorunu çözülür)
      const userData = await AsyncStorage.getItem("userData");
      if (!userData) {
        console.warn("⚠️ registerDeviceToken: AsyncStorage'da userData yok");
        return { success: false, error: "Kullanıcı bulunamadı" };
      }

      const user = JSON.parse(userData);
      if (!user || !user.id) {
        console.warn("⚠️ registerDeviceToken: User ID yok", user);
        return { success: false, error: "Kullanıcı ID bulunamadı" };
      }

      console.log("📲 User ID:", user.id);

      // ✅ 1. ADIM: External User ID'yi set et (OneSignal kullanıcı eşleştirme)
      console.log("📲 External User ID set ediliyor:", user.id);
      await setExternalUserId(user.id);

      // ✅ 2. ADIM: Player ID'yi RETRY ile al (SDK hazır olana kadar bekle)
      console.log("📲 Player ID alınıyor (retry ile, max 5 deneme)...");
      const playerId = await getPlayerIdWithRetry(5, 1500);

      if (!playerId) {
        console.warn("⚠️ registerDeviceToken: Player ID alınamadı (timeout)");
        console.warn(
          "⚠️ Sebepler: bildirim izni reddedildi, OneSignal config hatası, veya FCM eksik",
        );
        return { success: false, error: "Player ID alınamadı" };
      }

      console.log("✅ Player ID alındı:", playerId);

      // ✅ 3. ADIM: Backend'e device token register et
      console.log("📲 Backend'e device token register ediliyor...");
      const result = await notificationAPI.registerDeviceToken(
        playerId,
        Platform.OS,
      );

      if (result.success) {
        console.log("✅ Device token başarıyla register edildi");
        console.log("✅ ====== registerDeviceToken TAMAMLANDI ======");
        return { success: true };
      }

      console.error("❌ Backend register başarısız:", result.error);
      return { success: false, error: result.error };
    } catch (error) {
      console.error("❌ registerDeviceToken exception:", error);
      return { success: false, error: error.message };
    }
  };
  const fetchNotifications = async (unreadOnly = false) => {
    try {
      const result = await notificationAPI.getNotifications(unreadOnly);
      if (result.success && result.data) {
        const notificationList = result.data.notifications || [];
        await AsyncStorage.setItem(
          "notifications",
          JSON.stringify(notificationList),
        );
        dispatch({
          type: AUTH_ACTIONS.SET_NOTIFICATIONS,
          payload: notificationList,
        });
        return { success: true, notifications: notificationList };
      }
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const markNotificationAsRead = async (notificationId) => {
    try {
      const result = await notificationAPI.markAsRead(notificationId);
      if (result.success) {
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
      }
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getUnreadNotificationCount = () => {
    return state.notifications.filter((n) => !n.read).length;
  };

  const generateCalendarNotifications = async () => {
    try {
      const result = await fetchNotifications();
      if (result.success) return { success: true };
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      const unreadNotifications = state.notifications.filter((n) => !n.read);
      if (unreadNotifications.length === 0) return { success: true };

      const promises = unreadNotifications.map((notif) =>
        notificationAPI.markAsRead(notif.id),
      );
      await Promise.all(promises);

      dispatch({ type: AUTH_ACTIONS.MARK_ALL_NOTIFICATIONS_READ });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const clearNotifications = async () => {
    try {
      await AsyncStorage.removeItem("notifications");
      dispatch({ type: AUTH_ACTIONS.CLEAR_NOTIFICATIONS });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // ============================================
  // CALENDAR/EVENT FUNCTIONS
  // ============================================

  const buildEventIsoDate = (dateStr, timeStr) => {
    try {
      const [y, m, d] = dateStr.split("-").map((n) => parseInt(n, 10));
      const [hh = "00", mm = "00"] = (timeStr || "00:00").split(":");
      const local = new Date(
        y,
        m - 1,
        d,
        parseInt(hh, 10),
        parseInt(mm, 10),
        0,
        0,
      );
      if (isNaN(local.getTime())) return null;
      return local.toISOString();
    } catch {
      return null;
    }
  };

  const addReminder = async (reminderData) => {
    try {
      const babyId =
        reminderData?.babyId ||
        state.activeBabyId ||
        state.babies?.[0]?.id;
      if (!babyId) return { success: false, error: "Bebek bulunamadı" };

      let isoDate = reminderData.dateIso;
      if (!isoDate && reminderData.date && reminderData.time) {
        isoDate = `${reminderData.date}T${reminderData.time}:00`;
        console.warn("⚠️ addReminder: dateIso yok, eski format kullanılıyor");
      }
      if (!isoDate) return { success: false, error: "Geçersiz tarih/saat" };

      const notesValue = reminderData.note?.trim();
      const payload = {
        babyId,
        title: reminderData.title,
        date: isoDate,
        ...(notesValue ? { notes: notesValue } : {}),
      };

      console.log("📅 addReminder payload:", payload);
      const result = await eventsAPI.createReminder(payload);

      if (result.success) {
        dispatch({
          type: AUTH_ACTIONS.ADD_CALENDAR_EVENT,
          payload: {
            eventType: "reminders",
            event: {
              id: result.data.id,
              babyId,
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
      }
      console.error("❌ addReminder başarısız:", result.error);
      return { success: false, error: result.error };
    } catch (error) {
      console.error("❌ addReminder exception:", error);
      return { success: false, error: error.message };
    }
  };

  const addAppointment = async (appointmentData) => {
    try {
      const babyId =
        appointmentData?.babyId ||
        state.activeBabyId ||
        state.babies?.[0]?.id;
      if (!babyId) return { success: false, error: "Bebek bulunamadı" };

      let isoDate = appointmentData.dateIso;
      if (!isoDate && appointmentData.date && appointmentData.time) {
        isoDate = `${appointmentData.date}T${appointmentData.time}:00`;
        console.warn(
          "⚠️ addAppointment: dateIso yok, eski format kullanılıyor",
        );
      }
      if (!isoDate) return { success: false, error: "Geçersiz tarih/saat" };

      const notesValue = appointmentData.note?.trim();
      const payload = {
        babyId,
        title: appointmentData.title,
        date: isoDate,
        ...(notesValue ? { notes: notesValue } : {}),
      };

      console.log("📅 addAppointment payload:", payload);
      const result = await eventsAPI.createAppointment(payload);

      if (result.success) {
        dispatch({
          type: AUTH_ACTIONS.ADD_CALENDAR_EVENT,
          payload: {
            eventType: "appointments",
            event: {
              id: result.data.id,
              babyId,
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
      }
      console.error("❌ addAppointment başarısız:", result.error);
      return { success: false, error: result.error };
    } catch (error) {
      console.error("❌ addAppointment exception:", error);
      return { success: false, error: error.message };
    }
  };

  const updateCalendarEvent = async (eventType, eventId, updatedData) => {
    try {
      let isoDate = updatedData.dateIso;
      if (!isoDate && updatedData.date && updatedData.time) {
        const [y, m, d] = updatedData.date
          .split("-")
          .map((n) => parseInt(n, 10));
        const [hh = "00", mm = "00"] = updatedData.time.split(":");
        const localDt = new Date(
          y,
          m - 1,
          d,
          parseInt(hh, 10),
          parseInt(mm, 10),
          0,
          0,
        );
        isoDate = toLocalISOString(localDt);
      }
      if (!isoDate) return { success: false, error: "Geçersiz tarih/saat" };

      const noteValue = updatedData.note?.trim();
      const payload = {
        title: updatedData.title,
        date: isoDate,
        ...(noteValue ? { notes: noteValue } : {}),
      };

      console.log("📅 updateCalendarEvent payload:", payload);
      const result = await eventsAPI.updateEvent(eventId, payload);

      if (result.success) {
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
      }
      console.error("❌ updateCalendarEvent başarısız:", result.error);
      return { success: false, error: result.error };
    } catch (error) {
      console.error("❌ updateCalendarEvent exception:", error);
      return { success: false, error: error.message };
    }
  };

  const deleteCalendarEvent = async (eventType, eventId) => {
    try {
      const result = await eventsAPI.deleteEvent(eventId);
      if (result.success) {
        dispatch({
          type: AUTH_ACTIONS.DELETE_CALENDAR_EVENT,
          payload: { eventType, eventId },
        });
        return { success: true };
      }
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getEventsByDate = (dateString) => {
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

  // ============================================
  // SLEEP TRACKING FUNCTIONS
  // ============================================

  const startSleepTracking = async (babyId, startedAt) => {
    try {
      console.log("💤 Starting sleep tracking:", { babyId, startedAt });
      const result = await trackingAPI.startSleep(babyId, startedAt);

      if (result.success) {
        // Aktif sayaç state'i (id + başlangıç) ekranda bebek bazlı saklanır
        // (utils/activeTimerStorage) — global AsyncStorage anahtarı KULLANILMAZ.
        console.log("✅ Sleep tracking started:", result.data);
        return { success: true, data: result.data };
      }
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Uyku takibi başlatılamadı",
      };
    }
  };

  const endSleepTracking = async (sleepId, endedAt) => {
    try {
      const result = await trackingAPI.endSleep(sleepId, endedAt);
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Uyku takibi sonlandırılamadı",
      };
    }
  };

  const addManualSleepTracking = async (babyId, startedAt, endedAt) => {
    try {
      const result = await trackingAPI.addSleepManual(
        babyId,
        startedAt,
        endedAt,
      );
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Manuel uyku kaydı eklenemedi",
      };
    }
  };

  const getSleepTracking = async (babyId) => {
    try {
      const result = await trackingAPI.getSleepTracking(babyId, null);
      if (result.success)
        return { success: true, records: result.records || [] };
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Uyku kayıtları alınamadı",
      };
    }
  };

  const getSleepTrackingByDate = async (babyId, date) => {
    try {
      const result = await trackingAPI.getSleepTracking(babyId, date);
      if (result.success)
        return { success: true, records: result.records || [] };
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Günlük uyku kayıtları alınamadı",
      };
    }
  };

  const deleteSleepTracking = async (sleepId) => {
    try {
      console.log("🛌 Deleting sleep tracking:", sleepId);
      const result = await trackingAPI.deleteSleepTracking(sleepId);

      if (result.success) console.log("✅ Sleep tracking deleted");
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Uyku kaydı silinemedi",
      };
    }
  };

  // ============================================
  // NUTRITION TRACKING FUNCTIONS
  // ============================================

  const startBreastfeeding = async (babyId, startedAt, side) => {
    try {
      const upperSide = side.toUpperCase();
      const result = await trackingAPI.startBreastFeeding(
        babyId,
        startedAt,
        upperSide,
      );
      // Aktif sayaç state'i ekranda bebek bazlı saklanır (utils/activeTimerStorage)
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Emzirme takibi başlatılamadı",
      };
    }
  };

  const endBreastfeeding = async (nutritionId, endedAt) => {
    try {
      const result = await trackingAPI.endBreastFeeding(nutritionId, endedAt);
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Emzirme takibi sonlandırılamadı",
      };
    }
  };

  const addManualBreastfeeding = async (babyId, startedAt, endedAt, side) => {
    try {
      const result = await trackingAPI.addBreastFeedingManual(
        babyId,
        startedAt,
        endedAt,
        side.toUpperCase(),
      );
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Manuel emzirme kaydı eklenemedi",
      };
    }
  };

  const addBottleFeeding = async (babyId, startedAt, amountMl) => {
    try {
      const result = await trackingAPI.addBottleFeeding(
        babyId,
        startedAt,
        amountMl,
      );
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Biberon kaydı eklenemedi",
      };
    }
  };

  const getNutritionTrackingByDate = async (babyId, date) => {
    try {
      const result = await trackingAPI.getNutritionTracking(babyId, date);
      if (result.success)
        return { success: true, records: result.records || [] };
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Günlük beslenme kayıtları alınamadı",
      };
    }
  };

  const deleteNutritionTracking = async (nutritionId) => {
    try {
      const result = await trackingAPI.deleteNutritionTracking(nutritionId);
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Beslenme kaydı silinemedi",
      };
    }
  };

  const updateNutritionTracking = async (
    nutritionId,
    updatedData,
    originalRecord = null,
  ) => {
    try {
      const result = await trackingAPI.updateNutritionTracking(
        nutritionId,
        updatedData,
        originalRecord,
      );
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Beslenme kaydı güncellenemedi",
      };
    }
  };

  // ============================================
  // DIAPER TRACKING FUNCTIONS
  // ============================================

  const addDiaperTracking = async (babyId, date) => {
    try {
      const result = await trackingAPI.addDiaperTracking(babyId, date);
      console.log("addDiaperTracking RESPONSE:", result);
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Bez değişimi kaydı eklenemedi",
      };
    }
  };

  const getDiaperTrackingByDate = async (babyId, date) => {
    try {
      const result = await trackingAPI.getDiaperTracking(babyId, date);
      if (result.success)
        return { success: true, records: result.records || [] };
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Günlük bez değişimi kayıtları alınamadı",
      };
    }
  };

  const deleteDiaperTracking = async (diaperId) => {
    try {
      const result = await trackingAPI.deleteDiaperTracking(diaperId);
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Bez değişimi kaydı silinemedi",
      };
    }
  };

  // ============================================
  // GROWTH TRACKING FUNCTIONS
  // ============================================

  const addHeightMeasurement = async (babyId, height, heightDate) => {
    try {
      const result = await trackingAPI.addHeight(babyId, height, heightDate);
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Boy ölçümü eklenemedi",
      };
    }
  };

  const addWeightMeasurement = async (babyId, weight, weightDate) => {
    try {
      const result = await trackingAPI.addWeight(babyId, weight, weightDate);
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Kilo ölçümü eklenemedi",
      };
    }
  };

  const addHeadCircumferenceMeasurement = async (
    babyId,
    headCircumference,
    headCircumferenceDate,
  ) => {
    try {
      const result = await trackingAPI.addHeadCircumference(
        babyId,
        headCircumference,
        headCircumferenceDate,
      );
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "Baş çevresi ölçümü eklenemedi",
      };
    }
  };

  const getHeightMeasurements = async (babyId) => {
    try {
      const result = await trackingAPI.getHeights(babyId);
      if (!result.success) {
        if (
          result.error?.includes("400") ||
          result.error?.includes("No height records found")
        ) {
          return { success: true, records: [] };
        }
        return result;
      }
      return { success: true, records: result.records || [] };
    } catch (error) {
      return {
        success: false,
        error: error.message || "Boy ölçümleri alınamadı",
      };
    }
  };

  const getWeightMeasurements = async (babyId) => {
    try {
      const result = await trackingAPI.getWeights(babyId);
      if (!result.success) {
        if (
          result.error?.includes("400") ||
          result.error?.includes("No weight records found")
        ) {
          return { success: true, records: [] };
        }
        return result;
      }
      return { success: true, records: result.records || [] };
    } catch (error) {
      return {
        success: false,
        error: error.message || "Kilo ölçümleri alınamadı",
      };
    }
  };

  const getHeadCircumferenceMeasurements = async (babyId) => {
    try {
      const result = await trackingAPI.getHeadCircumferences(babyId);
      if (!result.success) {
        if (
          result.error?.includes("400") ||
          result.error?.includes("No head circumference records found")
        ) {
          return { success: true, records: [] };
        }
        return result;
      }
      return { success: true, records: result.records || [] };
    } catch (error) {
      return {
        success: false,
        error: error.message || "Baş çevresi ölçümleri alınamadı",
      };
    }
  };

  const deleteHeightMeasurement = async (heightId) => {
    try {
      return await trackingAPI.deleteHeight(heightId);
    } catch (error) {
      return {
        success: false,
        error: error.message || "Boy ölçümü silinemedi",
      };
    }
  };

  const deleteWeightMeasurement = async (weightId) => {
    try {
      return await trackingAPI.deleteWeight(weightId);
    } catch (error) {
      return {
        success: false,
        error: error.message || "Kilo ölçümü silinemedi",
      };
    }
  };

  const deleteHeadCircumferenceMeasurement = async (headId) => {
    try {
      return await trackingAPI.deleteHeadCircumference(headId);
    } catch (error) {
      return {
        success: false,
        error: error.message || "Baş çevresi ölçümü silinemedi",
      };
    }
  };

  const updateHeightMeasurement = async (
    heightId,
    height,
    heightDate,
    babyId = null,
    originalRecord = null,
  ) => {
    try {
      return await trackingAPI.updateHeight(
        heightId,
        height,
        heightDate,
        babyId,
        originalRecord,
      );
    } catch (error) {
      return {
        success: false,
        error: error.message || "Boy ölçümü güncellenemedi",
      };
    }
  };

  const updateWeightMeasurement = async (
    weightId,
    weight,
    weightDate,
    babyId = null,
    originalRecord = null,
  ) => {
    try {
      return await trackingAPI.updateWeight(
        weightId,
        weight,
        weightDate,
        babyId,
        originalRecord,
      );
    } catch (error) {
      return {
        success: false,
        error: error.message || "Kilo ölçümü güncellenemedi",
      };
    }
  };

  const updateHeadCircumferenceMeasurement = async (
    headId,
    headCircumference,
    headCircumferenceDate,
    babyId = null,
    originalRecord = null,
  ) => {
    try {
      return await trackingAPI.updateHeadCircumference(
        headId,
        headCircumference,
        headCircumferenceDate,
        babyId,
        originalRecord,
      );
    } catch (error) {
      return {
        success: false,
        error: error.message || "Baş çevresi ölçümü güncellenemedi",
      };
    }
  };

  const fetchGrowthRecords = async (babyId) => {
    try {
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
        return { success: true };
      }
      return { success: false, error: "Growth records alınamadı" };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getGrowthRecordsByBaby = (babyId) => {
    return state.growthRecords[babyId] || { boy: [], kilo: [], bas: [] };
  };

  // ============================================
  // HEALTH TRACKING FUNCTIONS
  // ============================================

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

      if (result.success) {
        console.log("✅ Sağlık kaydı eklendi:", result.data);
        return { success: true, data: result.data };
      }
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getHealthRecordsByBaby = async (babyId) => {
    try {
      const result = await healthAPI.getHealthRecordsByBaby(babyId);

      if (result.success) {
        let records = [];
        if (Array.isArray(result.data)) {
          records = result.data;
        } else if (result.data?.data && Array.isArray(result.data.data)) {
          records = result.data.data;
        } else if (result.data && typeof result.data === "object") {
          records = [result.data];
        }
        return { success: true, records };
      }
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getHealthRecordsByCategory = async (babyId, category) => {
    try {
      const result = await healthAPI.getHealthRecordsByCategory(
        babyId,
        category,
      );

      if (result.success) {
        let records = [];
        if (Array.isArray(result.data)) {
          records = result.data;
        } else if (result.data?.data && Array.isArray(result.data.data)) {
          records = result.data.data;
        } else if (result.data && typeof result.data === "object") {
          records = [result.data];
        }
        return { success: true, records };
      }
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const deleteHealthRecord = async (recordId) => {
    try {
      const result = await healthAPI.deleteHealthRecord(recordId);

      if (result.success) return { success: true };
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // ============================================
  // FIRST MOMENTS FUNCTIONS
  // ============================================

  const addFirstMoment = async (babyId, title, date, description, photo) => {
    try {
      let photoFile = null;
      if (photo && photo.startsWith("file://")) {
        const filename = photo.split("/").pop() || `moment_${Date.now()}.jpg`;
        photoFile = { uri: photo, name: filename, type: "image/jpeg" };
      }

      const result = await firstMomentsAPI.addFirstMoment(
        babyId,
        title,
        date,
        description,
        photoFile,
      );
      return result;
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const updateFirstMoment = async (momentId, updateData) => {
    try {
      let photoToSend = null;
      if (updateData.photo) {
        if (updateData.photo.startsWith("file://")) {
          const filename =
            updateData.photo.split("/").pop() || `moment_${Date.now()}.jpg`;
          photoToSend = {
            uri: updateData.photo,
            name: filename,
            type: "image/jpeg",
          };
        }
      }

      const result = await firstMomentsAPI.updateFirstMoment(momentId, {
        title: updateData.title,
        date: updateData.date,
        notes: updateData.notes,
        photo: photoToSend,
      });
      return result;
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getFirstMoments = async (babyId) => {
    try {
      const result = await firstMomentsAPI.getFirstMoments(babyId);
      if (result.success) {
        const rawData = result.data || {};
        let records = [];
        if (Array.isArray(rawData)) {
          records = rawData;
        } else if (rawData.data && Array.isArray(rawData.data)) {
          records = rawData.data;
        }

        const moments = records.map((moment) => {
          let photoUrl =
            moment.photo || moment.photoUrl || moment.photo_url || null;
          if (photoUrl && typeof photoUrl === "string") {
            if (
              !photoUrl.startsWith("http://") &&
              !photoUrl.startsWith("https://") &&
              !photoUrl.startsWith("file://")
            ) {
              photoUrl = `${BASE_URL}${photoUrl.startsWith("/") ? "" : "/"}${photoUrl}`;
            }
          }
          return {
            id: moment.id,
            babyId: rawData.babyId || babyId,
            title: moment.title,
            notes: moment.notes || "",
            date: moment.date,
            photo: photoUrl,
            createdAt: moment.createdAt,
          };
        });
        return { success: true, moments };
      }
      return result;
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const deleteFirstMoment = async (momentId) => {
    try {
      const result = await firstMomentsAPI.deleteFirstMoment(momentId);
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || "İlk an kaydı silinemedi",
      };
    }
  };

  // ============================================
  // MISC
  // ============================================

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
      return sorted[sorted.length - 1].value - sorted[0].value;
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

  // ============================================
  // QUARTERLY RECAP FUNCTIONS
  // ============================================

  // Helper: iki tarih arası kaç tam ay geçtiğini döndürür
  const monthsBetween = (fromDate, toDate) => {
    const years = toDate.getFullYear() - fromDate.getFullYear();
    const months = toDate.getMonth() - fromDate.getMonth();
    let total = years * 12 + months;
    // Gün ayarı: 14 Ocak doğan, 14 Nisan'da TAM 3 ayını doldurur
    if (toDate.getDate() < fromDate.getDate()) total -= 1;
    return total;
  };

  /**
   * Bir bebeğin recap görmeye hak kazanıp kazanmadığını kontrol eder.
   * Kural:
   *  - Bebek en az 3 aylık olmuş olmalı
   *  - Daha önce hiç gösterilmemiş VEYA son gösterimden bu yana 3 ay geçmiş olmalı
   *
   * Birden fazla bebek hak kazanırsa: ilk hak kazanan bebeği döndürür (kuyruk mantığı,
   * diğeri bir sonraki Home açılışında değerlendirilir).
   *
   * @returns {Object|null} { babyId, babyName } veya null
   */
  // AuthContext.js içindeki checkRecapEligibility fonksiyonunu BUNUNLA DEĞİŞTİR

  const checkRecapEligibility = async () => {
    try {
      console.log("🔬 [Eligibility] Başladı");

      if (!state.babies || state.babies.length === 0) {
        console.log("🔬 [Eligibility] state.babies boş, null dönüyor");
        return null;
      }

      const now = new Date();
      console.log("🔬 [Eligibility] Bugün:", now.toISOString());
      console.log("🔬 [Eligibility] state.babies.length:", state.babies.length);

      for (const baby of state.babies) {
        console.log("🔬 [Eligibility] === Bebek:", baby.name, "===");
        console.log("🔬 [Eligibility] baby.id:", baby.id);
        console.log("🔬 [Eligibility] baby.birthDate (raw):", baby.birthDate);
        console.log(
          "🔬 [Eligibility] baby.birthDate (type):",
          typeof baby.birthDate,
        );

        if (!baby.birthDate) {
          console.log("🔬 [Eligibility] birthDate yok, atlanıyor");
          continue;
        }

        const birth = new Date(baby.birthDate);
        console.log(
          "🔬 [Eligibility] Parsed birth:",
          birth.toISOString(),
          "isValid:",
          !isNaN(birth.getTime()),
        );

        if (isNaN(birth.getTime())) {
          console.log("🔬 [Eligibility] Geçersiz tarih, atlanıyor");
          continue;
        }

        const ageInMonths = monthsBetween(birth, now);
        console.log("🔬 [Eligibility] ageInMonths:", ageInMonths);

        // ── Bebek eklenme tarihi kontrolü ──
        // Backend'den gelen createdAt, AsyncStorage'daki yerel kayıt, veya hiçbiri
        let createdDate = baby.createdAt ? new Date(baby.createdAt) : null;
        
        // Backend'den createdAt gelmediyse, AsyncStorage'daki yerel kaydı kontrol et
        if (!createdDate || isNaN(createdDate.getTime())) {
          try {
            const localAddedStr = await AsyncStorage.getItem(`baby_added_date_${baby.id}`);
            if (localAddedStr) {
              createdDate = new Date(localAddedStr);
              console.log("🔬 [Eligibility] AsyncStorage'dan baby_added_date bulundu:", localAddedStr);
            }
          } catch (e) {
            console.warn("🔬 [Eligibility] baby_added_date okuma hatası:", e);
          }
        }

        const isTestBaby = baby.name && baby.name.toLowerCase().includes("test");

        if (isTestBaby) {
          console.log("🔬 [Eligibility] 🧪 Test bebeği algılandı (" + baby.name + "), eklenme tarihi kontrolü bypass ediliyor.");
        } else if (createdDate && !isNaN(createdDate.getTime())) {
          const monthsSinceCreation = monthsBetween(createdDate, now);
          console.log("🔬 [Eligibility] monthsSinceCreation:", monthsSinceCreation);
          if (monthsSinceCreation < 3) {
            console.log(
              "🔬 [Eligibility] ❌ Bebek sisteme ekleneli henüz 3 ay olmamış (" +
                monthsSinceCreation +
                " ay), atlanıyor"
            );
            continue;
          }
        } else {
          // createdAt hiçbir şekilde bulunamadı — güvenli tarafta kal, recap gösterme
          // Böylece yeni eklenmiş ama createdAt'i kaybolmuş bebeklere haksız recap açılmaz
          console.log(
            "🔬 [Eligibility] ❌ createdAt/baby_added_date bulunamadı, güvenli tarafta kalınıyor, atlanıyor"
          );
          continue;
        }

        if (ageInMonths < 3) {
          console.log(
            "🔬 [Eligibility] ❌ 3 aydan küçük (" +
              ageInMonths +
              "), atlanıyor",
          );
          continue;
        }

        // 3'ün katı kontrolü: Bebeğin yaşı değil, SON RECAP'TEN bu yana 3 ay geçmiş mi?
        // Eski mantık (ageInMonths % 3 !== 0) kaldırıldı çünkü 2000 doğumlu bir bebek
        // 312. ayda → 312 % 3 === 0 → haksız yere recap açılıyordu.
        // Yeni mantık: lastRecapShown kontrolüne bırakıyoruz (aşağıda).

        const lastShownStr = await AsyncStorage.getItem(
          `lastRecapShown_${baby.id}`,
        );
        console.log(
          "🔬 [Eligibility] AsyncStorage lastRecapShown_" + baby.id + ":",
          lastShownStr,
        );

        if (isTestBaby) {
          console.log(
            "🔬 [Eligibility] 🧪 Test bebeği algılandı, lastRecapShown kontrolü bypass ediliyor."
          );
          return { babyId: baby.id, babyName: baby.name };
        }

        if (!lastShownStr) {
          console.log(
            "🔬 [Eligibility] ✅✅✅ Hiç gösterilmemiş → HAK KAZANDI:",
            baby.name,
          );
          return { babyId: baby.id, babyName: baby.name };
        }

        const lastShown = new Date(lastShownStr);
        if (isNaN(lastShown.getTime())) {
          console.log(
            "🔬 [Eligibility] ✅ Geçersiz lastShown → HAK KAZANDI:",
            baby.name,
          );
          return { babyId: baby.id, babyName: baby.name };
        }

        const monthsSinceLastShown = monthsBetween(lastShown, now);
        console.log(
          "🔬 [Eligibility] monthsSinceLastShown:",
          monthsSinceLastShown,
        );

        if (monthsSinceLastShown >= 3) {
          console.log(
            "🔬 [Eligibility] ✅ 3+ ay geçmiş → HAK KAZANDI:",
            baby.name,
          );
          return { babyId: baby.id, babyName: baby.name };
        }

        console.log("🔬 [Eligibility] ❌ Henüz 3 ay olmamış");
      }

      console.log("🔬 [Eligibility] Hiçbiri hak kazanmadı, null dönüyor");
      return null;
    } catch (error) {
      console.error("❌ checkRecapEligibility hatası:", error);
      return null;
    }
  };

  /**
   * Recap gösterildikten sonra çağrılır — bir sonraki 3 ay için tarih atar.
   */
  const markRecapAsShown = async (babyId) => {
    try {
      await AsyncStorage.setItem(
        `lastRecapShown_${babyId}`,
        new Date().toISOString(),
      );
      return { success: true };
    } catch (error) {
      console.error("❌ markRecapAsShown hatası:", error);
      return { success: false, error: error.message };
    }
  };

  /**
   * Backend'den quarterly recap verilerini çeker.
   */
  const fetchQuarterlyRecap = async (babyId, months = 3) => {
    try {
      const result = await recapAPI.getQuarterlyRecap(babyId, months);
      if (result.success) {
        return { success: true, data: result.data };
      }
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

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

  const checkHasBabies = async () => {
    try {
      const babiesData = await AsyncStorage.getItem("babies");
      if (babiesData) {
        const babies = JSON.parse(babiesData);
        if (babies.length > 0) return true;
      }

      const userData = await AsyncStorage.getItem("userData");
      if (userData) {
        const user = JSON.parse(userData);
        if (user.id) {
          const result = await fetchBabies();
          if (result.success && result.babies?.length > 0) return true;
          return false;
        }
      }
      return false;
    } catch (error) {
      console.error("❌ checkHasBabies hatası:", error);
      return false;
    }
  };

  const activeBaby =
    (state.babies &&
      state.babies.find(
        (b) =>
          b.id === state.activeBabyId ||
          String(b.id) === String(state.activeBabyId),
      )) ||
    (state.babies && state.babies[0]) ||
    null;

  const value = {
    ...state,
    activeBaby,
    activeBabyId: activeBaby?.id || state.activeBabyId || null,
    selectBaby,
    setActiveBabyId: selectBaby,
    login,
    register,
    verifyEmail,
    resendVerificationCode,
    updateUser,
    changePassword,
    forgotPassword,
    resetPassword,
    fetchUserProfile,
    updateUserProfile,
    logout,
    deleteAccount,
    clearError,
    dispatch,
    fetchBabies,
    addBaby,
    updateBaby,
    deleteBaby,
    clearBabies,
    fetchAllContent,
    fetchContentByCategory,
    searchContent,
    getContentsByCategory,
    getMockContents,
    fetchReadingList,
    addBookmark,
    removeBookmark,
    toggleBookmark,
    isBookmarked,
    getBookmarkedContentsByCategory,
    clearBookmarks,
    registerDeviceToken,
    fetchNotifications,
    markNotificationAsRead,
    getUnreadNotificationCount,
    generateCalendarNotifications,
    markAllNotificationsAsRead,
    clearNotifications,
    startSleepTracking,
    endSleepTracking,
    addManualSleepTracking,
    getSleepTracking,
    getSleepTrackingByDate,
    deleteSleepTracking,
    startBreastfeeding,
    endBreastfeeding,
    addManualBreastfeeding,
    addBottleFeeding,
    getNutritionTrackingByDate,
    deleteNutritionTracking,
    updateNutritionTracking,
    addDiaperTracking,
    getDiaperTrackingByDate,
    deleteDiaperTracking,
    addHeightMeasurement,
    addWeightMeasurement,
    addHeadCircumferenceMeasurement,
    getHeightMeasurements,
    getWeightMeasurements,
    getHeadCircumferenceMeasurements,
    deleteHeightMeasurement,
    deleteWeightMeasurement,
    deleteHeadCircumferenceMeasurement,
    updateHeightMeasurement,
    updateWeightMeasurement,
    updateHeadCircumferenceMeasurement,
    addHealthRecord,
    getHealthRecordsByBaby,
    getHealthRecordsByCategory,
    deleteHealthRecord,
    addFirstMoment,
    getFirstMoments,
    deleteFirstMoment,
    updateFirstMoment,
    getBabyRecap,
    addReminder,
    addAppointment,
    updateCalendarEvent,
    deleteCalendarEvent,
    getEventsByDate,
    clearAllTrackingData,
    checkHasBabies,
    fetchGrowthRecords,
    getGrowthRecordsByBaby,
    // ✅ Quarterly Recap
    checkRecapEligibility,
    markRecapAsShown,
    fetchQuarterlyRecap,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

export default AuthContext;
