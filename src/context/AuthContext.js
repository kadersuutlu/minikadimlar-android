import React, { createContext, useContext, useReducer, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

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
  growthRecords: {}, // { babyId: { boy: [], kilo: [], bas: [] } }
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
              record.value !== undefined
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
          baby.id === action.payload.id ? action.payload : baby
        ),
      };
    case AUTH_ACTIONS.DELETE_BABY:
      return {
        ...state,
        babies: state.babies.filter((baby) => baby.id !== action.payload),
      };
    case AUTH_ACTIONS.SET_BOOKMARKS:
      return { ...state, bookmarks: action.payload };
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
          (record) => record.id !== action.payload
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
          (record) => record.id !== action.payload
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
          (record) => record.id !== action.payload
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
              (r) => r.id !== growthRecordId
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
          (record) => record.id !== action.payload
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
          (record) => record.id !== action.payload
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
            e.id === eventId ? { ...e, ...updatedData } : e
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
            (e) => e.id !== deleteId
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
          n.id === action.payload ? { ...n, isRead: true } : n
        ),
      };
    case AUTH_ACTIONS.MARK_ALL_NOTIFICATIONS_READ:
      return {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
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
      const todayStr = today.toISOString().split("T")[0];

      // loadMockData fonksiyonundaki mockReminders ve mockAppointments'a note alanı eklendi:

      const mockReminders = [
        {
          id: "reminder_1",
          type: "hatirlatma",
          title: "Yeni bez alınacak",
          note: "Molfix 4 numaralı bez alınacak", // EKLENDİ
          date: todayStr,
          time: "08:00",
          createdAt: new Date().toISOString(),
        },
        {
          id: "reminder_2",
          type: "hatirlatma",
          title: "Vitamin zamanı",
          note: "D vitamini damla verilecek", // EKLENDİ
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
          note: "Çocuk doktoru kontrolü", // EKLENDİ
          date: todayStr,
          time: "12:00",
          createdAt: new Date().toISOString(),
        },
        {
          id: "appointment_2",
          type: "randevu",
          title: "Aşı Randevusu",
          note: "2. doz aşı yapılacak", // EKLENDİ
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
        })
      );
      console.log("✅ Mock data loaded!");
    } catch (error) {
      console.error("Error loading mock data:", error);
    }
  };

  const loadStoredData = async () => {
    try {
      const hasData = await AsyncStorage.getItem("calendarEvents");
      if (!hasData) await loadMockData();

      const [
        userData,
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
        AsyncStorage.getItem("userData"),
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

      if (userData)
        dispatch({
          type: AUTH_ACTIONS.SET_USER,
          payload: JSON.parse(userData),
        });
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

  // AUTH FUNCTIONS
  const register = async (userData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const mockUser = {
        id: Date.now().toString(),
        name: userData.name,
        email: userData.email,
        phone: userData.phone || "",
        createdAt: new Date().toISOString(),
      };
      const mockToken = "mock_token_" + Date.now();
      await AsyncStorage.setItem("userToken", mockToken);
      await AsyncStorage.setItem("userData", JSON.stringify(mockUser));
      dispatch({
        type: AUTH_ACTIONS.REGISTER_SUCCESS,
        payload: { user: mockUser, token: mockToken },
      });
      return { success: true, user: mockUser };
    } catch (error) {
      dispatch({
        type: AUTH_ACTIONS.REGISTER_FAILURE,
        payload: "Kayıt sırasında bir hata oluştu.",
      });
      return { success: false, error: "Kayıt başarısız" };
    }
  };

  const login = async (email, password) => {
    dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
    try {
      const response = await new Promise((resolve) =>
        setTimeout(
          () =>
            resolve({
              user: { id: "1", email, name: "Test User" },
              token: "dummy-token",
            }),
          1000
        )
      );
      await AsyncStorage.setItem("userData", JSON.stringify(response.user));
      await AsyncStorage.setItem("userToken", response.token);
      dispatch({ type: AUTH_ACTIONS.LOGIN_SUCCESS, payload: response });
      return { success: true };
    } catch (error) {
      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,
        payload: error.message || "Login failed",
      });
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.multiRemove([
        "userData",
        "userToken",
        "babies",
        "sleepRecords",
        "nutritionRecords",
        "diaperRecords",
        "growthRecords",
        "healthTrackingRecords",
        "firstMomentRecords",
        "bookmarks",
        "calendarEvents",
        "notifications",
      ]);
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
    } catch (error) {
      console.error("Logout error:", error);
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

  const changePassword = async (currentPassword, newPassword) => {
    dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
    await new Promise((resolve) => setTimeout(resolve, 1000));
    if (currentPassword !== "123456") {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
      return { success: false, error: "Mevcut şifre hatalı" };
    }
    dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
    return { success: true };
  };

  // BABY MANAGEMENT
  const fetchBabies = async () => {
    try {
      const storedBabies = await AsyncStorage.getItem("babies");
      if (storedBabies) {
        const babies = JSON.parse(storedBabies);
        dispatch({ type: AUTH_ACTIONS.SET_BABIES, payload: babies });
        return { success: true, babies };
      }
      return { success: true, babies: [] };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const addBaby = async (babyData) => {
    try {
      const newBaby = {
        id: `baby_${Date.now()}`,
        ...babyData,
        createdAt: new Date().toISOString(),
      };
      const storedBabies = await AsyncStorage.getItem("babies");
      const currentBabies = storedBabies ? JSON.parse(storedBabies) : [];
      const updatedBabies = [...currentBabies, newBaby];
      await AsyncStorage.setItem("babies", JSON.stringify(updatedBabies));
      dispatch({ type: AUTH_ACTIONS.ADD_BABY, payload: newBaby });
      return { success: true, baby: newBaby };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const updateBaby = async (babyData) => {
    try {
      const babyId = babyData.id; // ID'yi babyData'dan al
      if (!babyId) {
        return { success: false, error: "Bebek ID gerekli" };
      }
      const storedBabies = await AsyncStorage.getItem("babies");
      const currentBabies = storedBabies ? JSON.parse(storedBabies) : [];
      const updatedBabies = currentBabies.map((baby) =>
        baby.id === babyId
          ? { ...baby, ...babyData, updatedAt: new Date().toISOString() }
          : baby
      );
      await AsyncStorage.setItem("babies", JSON.stringify(updatedBabies));
      const updatedBaby = updatedBabies.find((b) => b.id === babyId);
      dispatch({ type: AUTH_ACTIONS.UPDATE_BABY, payload: updatedBaby });
      return { success: true, baby: updatedBaby };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const deleteBaby = async (babyId) => {
    try {
      const storedBabies = await AsyncStorage.getItem("babies");
      const currentBabies = storedBabies ? JSON.parse(storedBabies) : [];
      const updatedBabies = currentBabies.filter((baby) => baby.id !== babyId);
      await AsyncStorage.setItem("babies", JSON.stringify(updatedBabies));
      dispatch({ type: AUTH_ACTIONS.DELETE_BABY, payload: babyId });
      return { success: true };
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
  // SLEEP TRACKING FUNCTIONS (with babyId)
  // ============================================
  const addSleepRecord = async (recordData) => {
    try {
      if (!recordData.babyId) {
        return { success: false, error: "Bebek ID gerekli" };
      }
      const newRecord = {
        id: `sleep_${Date.now()}`,
        ...recordData,
        createdAt: new Date().toISOString(),
      };
      const storedData = await AsyncStorage.getItem("sleepRecords");
      const current = storedData ? JSON.parse(storedData) : [];
      current.push(newRecord);
      await AsyncStorage.setItem("sleepRecords", JSON.stringify(current));
      dispatch({ type: AUTH_ACTIONS.ADD_SLEEP_RECORD, payload: newRecord });
      return { success: true, record: newRecord };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const deleteSleepRecord = async (recordId) => {
    try {
      const storedData = await AsyncStorage.getItem("sleepRecords");
      const current = storedData ? JSON.parse(storedData) : [];
      const updated = current.filter((record) => record.id !== recordId);
      await AsyncStorage.setItem("sleepRecords", JSON.stringify(updated));
      dispatch({ type: AUTH_ACTIONS.DELETE_SLEEP_RECORD, payload: recordId });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getTodaySleepRecords = (babyId) => {
    if (!babyId) return [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return state.sleepRecords.filter((record) => {
      if (record.babyId !== babyId) return false;
      const recordDate = new Date(record.startDate);
      return recordDate >= today && recordDate < tomorrow;
    });
  };

  const calculateTotalSleep = (babyId) => {
    const todayRecords = getTodaySleepRecords(babyId);
    const totalMinutes = todayRecords.reduce((sum, record) => {
      const start = new Date(record.startDate);
      const end = new Date(record.endDate);
      return sum + Math.floor((end - start) / (1000 * 60));
    }, 0);
    return { hours: Math.floor(totalMinutes / 60), minutes: totalMinutes % 60 };
  };

  const clearSleepRecords = async () => {
    await AsyncStorage.removeItem("sleepRecords");
    dispatch({ type: AUTH_ACTIONS.CLEAR_SLEEP_RECORDS });
    return { success: true };
  };

  // ============================================
  // NUTRITION TRACKING FUNCTIONS (with babyId)
  // ============================================
  const addNutritionRecord = async (recordData) => {
    try {
      if (!recordData.babyId) {
        return { success: false, error: "Bebek ID gerekli" };
      }
      const newRecord = {
        id: `nutrition_${Date.now()}`,
        ...recordData,
        createdAt: new Date().toISOString(),
      };
      const storedData = await AsyncStorage.getItem("nutritionRecords");
      const current = storedData ? JSON.parse(storedData) : [];
      current.push(newRecord);
      await AsyncStorage.setItem("nutritionRecords", JSON.stringify(current));
      dispatch({ type: AUTH_ACTIONS.ADD_NUTRITION_RECORD, payload: newRecord });
      return { success: true, record: newRecord };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const deleteNutritionRecord = async (recordId) => {
    try {
      const storedData = await AsyncStorage.getItem("nutritionRecords");
      const current = storedData ? JSON.parse(storedData) : [];
      const updated = current.filter((record) => record.id !== recordId);
      await AsyncStorage.setItem("nutritionRecords", JSON.stringify(updated));
      dispatch({
        type: AUTH_ACTIONS.DELETE_NUTRITION_RECORD,
        payload: recordId,
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getTodayNutritionRecords = (babyId) => {
    if (!babyId) return [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return state.nutritionRecords.filter((record) => {
      if (record.babyId !== babyId) return false;
      const recordDate = new Date(record.createdAt);
      return recordDate >= today && recordDate < tomorrow;
    });
  };

  const calculateTotalFeeding = (babyId) => {
    const todayRecords = getTodayNutritionRecords(babyId);
    let totalBreastfeedingMs = 0,
      totalBottle = 0,
      totalSolidFood = 0;
    todayRecords.forEach((record) => {
      if (record.type === "breastfeeding" || record.type === "annesütü") {
        if (record.startDate && record.endDate) {
          totalBreastfeedingMs +=
            new Date(record.endDate).getTime() -
            new Date(record.startDate).getTime();
        }
      } else if (record.type === "bottle" || record.type === "biberon") {
        totalBottle += record.amount || 0;
      } else if (record.type === "solid") {
        totalSolidFood += 1;
      }
    });
    const totalMinutes = Math.floor(totalBreastfeedingMs / (1000 * 60));
    return {
      hours: Math.floor(totalMinutes / 60),
      minutes: totalMinutes % 60,
      breastfeeding: totalMinutes,
      bottle: totalBottle,
      solidFood: totalSolidFood,
      totalRecords: todayRecords.length,
    };
  };

  const clearNutritionRecords = async () => {
    await AsyncStorage.removeItem("nutritionRecords");
    dispatch({ type: AUTH_ACTIONS.CLEAR_NUTRITION_RECORDS });
    return { success: true };
  };

  // ============================================
  // DIAPER TRACKING FUNCTIONS (with babyId)
  // ============================================
  const addDiaperRecord = async (recordData) => {
    try {
      if (!recordData.babyId) {
        return { success: false, error: "Bebek ID gerekli" };
      }
      const newRecord = {
        id: `diaper_${Date.now()}`,
        ...recordData,
        createdAt: new Date().toISOString(),
      };
      const storedData = await AsyncStorage.getItem("diaperRecords");
      const current = storedData ? JSON.parse(storedData) : [];
      current.push(newRecord);
      await AsyncStorage.setItem("diaperRecords", JSON.stringify(current));
      dispatch({ type: AUTH_ACTIONS.ADD_DIAPER_RECORD, payload: newRecord });
      return { success: true, record: newRecord };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const deleteDiaperRecord = async (recordId) => {
    try {
      const storedData = await AsyncStorage.getItem("diaperRecords");
      const current = storedData ? JSON.parse(storedData) : [];
      const updated = current.filter((record) => record.id !== recordId);
      await AsyncStorage.setItem("diaperRecords", JSON.stringify(updated));
      dispatch({ type: AUTH_ACTIONS.DELETE_DIAPER_RECORD, payload: recordId });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getTodayDiaperRecords = (babyId) => {
    if (!babyId) return [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return state.diaperRecords.filter((record) => {
      if (record.babyId !== babyId) return false;
      const recordDate = new Date(record.createdAt);
      return recordDate >= today && recordDate < tomorrow;
    });
  };

  const clearDiaperRecords = async () => {
    await AsyncStorage.removeItem("diaperRecords");
    dispatch({ type: AUTH_ACTIONS.CLEAR_DIAPER_RECORDS });
    return { success: true };
  };

  // ============================================
  // GROWTH TRACKING FUNCTIONS (already has babyId)
  // ============================================
  const addGrowthRecord = async (babyId, type, recordData) => {
    if (!babyId) return { success: false, error: "Bebek ID gerekli" };
    if (!["boy", "kilo", "bas"].includes(type))
      return { success: false, error: "Geçersiz tip" };
    const newRecord = {
      id: `growth_${type}_${Date.now()}`,
      value: Number(recordData.value),
      date: String(recordData.date),
      createdAt: new Date().toISOString(),
    };
    const storedData = await AsyncStorage.getItem("growthRecords");
    const current = storedData
      ? validateGrowthRecords(JSON.parse(storedData))
      : {};
    const babyRecords = current[babyId] || { boy: [], kilo: [], bas: [] };
    babyRecords[type] = [newRecord, ...(babyRecords[type] || [])];
    current[babyId] = babyRecords;
    await AsyncStorage.setItem("growthRecords", JSON.stringify(current));
    dispatch({
      type: AUTH_ACTIONS.ADD_GROWTH_RECORD,
      payload: { babyId, type, record: newRecord },
    });
    return { success: true, record: newRecord };
  };

  const getGrowthRecordsByBaby = (babyId) => {
    if (!babyId) return { boy: [], kilo: [], bas: [] };
    return state.growthRecords[babyId] || { boy: [], kilo: [], bas: [] };
  };

  const deleteGrowthRecord = async (babyId, type, recordId) => {
    try {
      if (!babyId) return { success: false, error: "Bebek ID gerekli" };
      if (!["boy", "kilo", "bas"].includes(type))
        return { success: false, error: "Geçersiz tip" };

      const storedData = await AsyncStorage.getItem("growthRecords");
      const current = storedData
        ? validateGrowthRecords(JSON.parse(storedData))
        : {};

      if (current[babyId] && current[babyId][type]) {
        current[babyId][type] = current[babyId][type].filter(
          (record) => record.id !== recordId
        );
        await AsyncStorage.setItem("growthRecords", JSON.stringify(current));
      }

      dispatch({
        type: AUTH_ACTIONS.DELETE_GROWTH_RECORD,
        payload: { babyId, type, recordId },
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const clearGrowthRecords = async () => {
    await AsyncStorage.removeItem("growthRecords");
    dispatch({ type: AUTH_ACTIONS.CLEAR_GROWTH_RECORDS });
    return { success: true };
  };

  // ============================================
  // HEALTH TRACKING FUNCTIONS (with babyId)
  // ============================================
  const addHealthTrackingRecord = async (recordData) => {
    try {
      if (!recordData.babyId) {
        return { success: false, error: "Bebek ID gerekli" };
      }
      const newRecord = {
        id: `health_${Date.now()}`,
        ...recordData,
        createdAt: new Date().toISOString(),
      };
      const storedData = await AsyncStorage.getItem("healthTrackingRecords");
      const current = storedData ? JSON.parse(storedData) : [];
      current.push(newRecord);
      await AsyncStorage.setItem(
        "healthTrackingRecords",
        JSON.stringify(current)
      );
      dispatch({
        type: AUTH_ACTIONS.ADD_HEALTH_TRACKING_RECORD,
        payload: newRecord,
      });
      return { success: true, record: newRecord };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const deleteHealthTrackingRecord = async (recordId) => {
    try {
      const storedData = await AsyncStorage.getItem("healthTrackingRecords");
      const current = storedData ? JSON.parse(storedData) : [];
      const updated = current.filter((record) => record.id !== recordId);
      await AsyncStorage.setItem(
        "healthTrackingRecords",
        JSON.stringify(updated)
      );
      dispatch({
        type: AUTH_ACTIONS.DELETE_HEALTH_TRACKING_RECORD,
        payload: recordId,
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getTodayHealthTrackingRecords = (babyId) => {
    if (!babyId) return [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return state.healthTrackingRecords.filter((record) => {
      if (record.babyId !== babyId) return false;
      const recordDate = new Date(record.createdAt);
      return recordDate >= today && recordDate < tomorrow;
    });
  };

  const getHealthTrackingRecordsByBaby = (babyId) => {
    if (!babyId) return [];
    return state.healthTrackingRecords.filter(
      (record) => record.babyId === babyId
    );
  };

  const clearHealthTrackingRecords = async () => {
    await AsyncStorage.removeItem("healthTrackingRecords");
    dispatch({ type: AUTH_ACTIONS.CLEAR_HEALTH_TRACKING_RECORDS });
    return { success: true };
  };

  // ============================================
  // FIRST MOMENT FUNCTIONS (with babyId)
  // ============================================
  const addFirstMomentRecord = async (recordData) => {
    try {
      if (!recordData.babyId) {
        return { success: false, error: "Bebek ID gerekli" };
      }
      const newRecord = {
        id: `first_${Date.now()}`,
        ...recordData,
        createdAt: new Date().toISOString(),
      };
      const storedData = await AsyncStorage.getItem("firstMomentRecords");
      const current = storedData ? JSON.parse(storedData) : [];
      current.push(newRecord);
      await AsyncStorage.setItem("firstMomentRecords", JSON.stringify(current));
      dispatch({
        type: AUTH_ACTIONS.ADD_FIRST_MOMENT_RECORD,
        payload: newRecord,
      });
      return { success: true, record: newRecord };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const deleteFirstMomentRecord = async (recordId) => {
    try {
      const storedData = await AsyncStorage.getItem("firstMomentRecords");
      const current = storedData ? JSON.parse(storedData) : [];
      const updated = current.filter((record) => record.id !== recordId);
      await AsyncStorage.setItem("firstMomentRecords", JSON.stringify(updated));
      dispatch({
        type: AUTH_ACTIONS.DELETE_FIRST_MOMENT_RECORD,
        payload: recordId,
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getFirstMomentRecordsByBaby = (babyId) => {
    if (!babyId) return [];
    return state.firstMomentRecords.filter(
      (record) => record.babyId === babyId
    );
  };

  const clearFirstMomentRecords = async () => {
    await AsyncStorage.removeItem("firstMomentRecords");
    dispatch({ type: AUTH_ACTIONS.CLEAR_FIRST_MOMENT_RECORDS });
    return { success: true };
  };

  // ============================================
  // RECAP FUNCTIONS (for 3-month summary)
  // ============================================
  const getBabyRecap = (babyId, months = 3) => {
    if (!babyId) return null;

    const now = new Date();
    const startDate = new Date(now);
    startDate.setMonth(startDate.getMonth() - months);

    // Sleep summary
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

    // Nutrition summary
    const nutritionRecords = state.nutritionRecords.filter((record) => {
      if (record.babyId !== babyId) return false;
      const recordDate = new Date(record.createdAt);
      return recordDate >= startDate && recordDate <= now;
    });

    // Growth summary
    const growthRecords = state.growthRecords[babyId] || {
      boy: [],
      kilo: [],
      bas: [],
    };

    const getGrowthChange = (records) => {
      if (!records || records.length < 2) return 0;
      const sorted = [...records].sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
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
          (r) => r.type === "breastfeeding"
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

  // CONTENT & BOOKMARKS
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

  const getContentsByCategory = (category) =>
    getMockContents().filter((content) => content.category === category);
  const isBookmarked = (contentId) => state.bookmarks[contentId] === true;

  const toggleBookmark = async (contentId) => {
    const newBookmarks = {
      ...state.bookmarks,
      [contentId]: !state.bookmarks[contentId],
    };
    await AsyncStorage.setItem("bookmarks", JSON.stringify(newBookmarks));
    dispatch({ type: AUTH_ACTIONS.TOGGLE_BOOKMARK, payload: contentId });
    return { success: true, bookmarked: newBookmarks[contentId] };
  };

  const getBookmarkedContentsByCategory = (category) =>
    getMockContents().filter(
      (content) =>
        content.category === category && state.bookmarks[content.id] === true
    );

  const clearBookmarks = async () => {
    await AsyncStorage.removeItem("bookmarks");
    dispatch({ type: AUTH_ACTIONS.SET_BOOKMARKS, payload: {} });
    return { success: true };
  };

  // CALENDAR EVENTS
  const addReminder = async (reminderData) => {
    const newReminder = {
      id: `reminder_${Date.now()}`,
      type: "hatirlatma",
      ...reminderData,
      createdAt: new Date().toISOString(),
    };
    const storedData = await AsyncStorage.getItem("calendarEvents");
    const current = storedData
      ? JSON.parse(storedData)
      : { reminders: [], appointments: [] };
    current.reminders.push(newReminder);
    await AsyncStorage.setItem("calendarEvents", JSON.stringify(current));
    dispatch({
      type: AUTH_ACTIONS.ADD_CALENDAR_EVENT,
      payload: { eventType: "reminders", event: newReminder },
    });
    return { success: true, reminder: newReminder };
  };

  const addAppointment = async (appointmentData) => {
    const newAppointment = {
      id: `appointment_${Date.now()}`,
      type: "randevu",
      ...appointmentData,
      createdAt: new Date().toISOString(),
    };
    const storedData = await AsyncStorage.getItem("calendarEvents");
    const current = storedData
      ? JSON.parse(storedData)
      : { reminders: [], appointments: [] };
    current.appointments.push(newAppointment);
    await AsyncStorage.setItem("calendarEvents", JSON.stringify(current));
    dispatch({
      type: AUTH_ACTIONS.ADD_CALENDAR_EVENT,
      payload: { eventType: "appointments", event: newAppointment },
    });
    return { success: true, appointment: newAppointment };
  };

  const updateCalendarEvent = async (eventType, eventId, updatedData) => {
    const storedData = await AsyncStorage.getItem("calendarEvents");
    const current = storedData
      ? JSON.parse(storedData)
      : { reminders: [], appointments: [] };
    current[eventType] = current[eventType].map((event) =>
      event.id === eventId ? { ...event, ...updatedData } : event
    );
    await AsyncStorage.setItem("calendarEvents", JSON.stringify(current));
    dispatch({
      type: AUTH_ACTIONS.UPDATE_CALENDAR_EVENT,
      payload: { eventType, eventId, updatedData },
    });
    return { success: true };
  };

  const deleteCalendarEvent = async (eventType, eventId) => {
    const storedData = await AsyncStorage.getItem("calendarEvents");
    const current = storedData
      ? JSON.parse(storedData)
      : { reminders: [], appointments: [] };
    current[eventType] = current[eventType].filter((e) => e.id !== eventId);
    await AsyncStorage.setItem("calendarEvents", JSON.stringify(current));
    dispatch({
      type: AUTH_ACTIONS.DELETE_CALENDAR_EVENT,
      payload: { eventType, eventId },
    });
    return { success: true };
  };

  const getEventsByDate = (date) => {
    const dateString =
      typeof date === "string" ? date : date.toISOString().split("T")[0];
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

  const clearCalendarEvents = async () => {
    await AsyncStorage.removeItem("calendarEvents");
    dispatch({ type: AUTH_ACTIONS.CLEAR_CALENDAR_EVENTS });
    return { success: true };
  };

  // NOTIFICATION FUNCTIONS
  const generateCalendarNotifications = async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStr = today.toISOString().split("T")[0];
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split("T")[0];
      const weekLater = new Date(today);
      weekLater.setDate(weekLater.getDate() + 7);
      const weekLaterStr = weekLater.toISOString().split("T")[0];

      const newNotifications = [];
      const storedData = await AsyncStorage.getItem("notifications");
      const existingNotifications = storedData ? JSON.parse(storedData) : [];
      const existingIds = new Set(existingNotifications.map((n) => n.sourceId));

      if (state.calendarEvents?.appointments) {
        state.calendarEvents.appointments.forEach((appointment) => {
          if (
            appointment.date === todayStr &&
            !existingIds.has(`appointment_today_${appointment.id}`)
          ) {
            newNotifications.push({
              id: `notif_${Date.now()}_${Math.random()
                .toString(36)
                .substr(2, 9)}`,
              sourceId: `appointment_today_${appointment.id}`,
              type: "appointment",
              prefix: "Bugün gerçekleşecek randevunuz - ",
              highlight: appointment.title,
              isRead: false,
              createdAt: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
              relatedId: appointment.id,
            });
          }
          if (
            appointment.date === tomorrowStr &&
            !existingIds.has(`appointment_tomorrow_${appointment.id}`)
          ) {
            newNotifications.push({
              id: `notif_${Date.now()}_${Math.random()
                .toString(36)
                .substr(2, 9)}`,
              sourceId: `appointment_tomorrow_${appointment.id}`,
              type: "appointment",
              prefix: "Yarın gerçekleşecek randevunuz - ",
              highlight: appointment.title,
              isRead: false,
              createdAt: new Date(
                Date.now() - 3 * 60 * 60 * 1000
              ).toISOString(),
              relatedId: appointment.id,
            });
          }
          if (
            appointment.date > tomorrowStr &&
            appointment.date <= weekLaterStr &&
            !existingIds.has(`appointment_week_${appointment.id}`)
          ) {
            newNotifications.push({
              id: `notif_${Date.now()}_${Math.random()
                .toString(36)
                .substr(2, 9)}`,
              sourceId: `appointment_week_${appointment.id}`,
              type: "appointment",
              prefix: "7 gün içerisinde gerçekleşecek randevunuz - ",
              highlight: appointment.title,
              isRead: false,
              createdAt: new Date(
                Date.now() - 6 * 24 * 60 * 60 * 1000
              ).toISOString(),
              relatedId: appointment.id,
            });
          }
        });
      }

      if (state.calendarEvents?.reminders) {
        state.calendarEvents.reminders.forEach((reminder) => {
          if (
            reminder.date === todayStr &&
            !existingIds.has(`reminder_today_${reminder.id}`)
          ) {
            newNotifications.push({
              id: `notif_${Date.now()}_${Math.random()
                .toString(36)
                .substr(2, 9)}`,
              sourceId: `reminder_today_${reminder.id}`,
              type: "reminder",
              prefix: "Bugün gerçekleşecek hatırlatmanız - ",
              highlight: reminder.title,
              isRead: false,
              createdAt: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
              relatedId: reminder.id,
            });
          }
          if (
            reminder.date === tomorrowStr &&
            !existingIds.has(`reminder_tomorrow_${reminder.id}`)
          ) {
            newNotifications.push({
              id: `notif_${Date.now()}_${Math.random()
                .toString(36)
                .substr(2, 9)}`,
              sourceId: `reminder_tomorrow_${reminder.id}`,
              type: "reminder",
              prefix: "Yarın gerçekleşecek hatırlatmanız - ",
              highlight: reminder.title,
              isRead: false,
              createdAt: new Date(
                Date.now() - 3 * 60 * 60 * 1000
              ).toISOString(),
              relatedId: reminder.id,
            });
          }
          if (
            reminder.date > tomorrowStr &&
            reminder.date <= weekLaterStr &&
            !existingIds.has(`reminder_week_${reminder.id}`)
          ) {
            newNotifications.push({
              id: `notif_${Date.now()}_${Math.random()
                .toString(36)
                .substr(2, 9)}`,
              sourceId: `reminder_week_${reminder.id}`,
              type: "reminder",
              prefix: "7 gün içerisinde gerçekleşecek hatırlatmanız - ",
              highlight: reminder.title,
              isRead: false,
              createdAt: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
              relatedId: reminder.id,
            });
          }
        });
      }

      const encouragements = [
        {
          sourceId: "encourage_growth",
          prefix:
            "Bebeğin gelişimini kaydetmeyi unutma, kolayca ekleyebilirsin! 😊",
        },
        {
          sourceId: "encourage_health",
          prefix:
            "Bebeğin sağlık verilerini girmeyi unutma, hep güncel kalsın! 🌿",
        },
        {
          sourceId: "encourage_firsts",
          prefix:
            "Küçük anılar büyük hatıralara dönüşür. Bebeğin ilklerini kaydetmeyi unutma! 💛",
        },
        {
          sourceId: "encourage_content",
          prefix: "Sevebileceğini düşündüğümüz yeni içerikler ekledik!",
        },
      ];

      encouragements.forEach((enc) => {
        if (!existingIds.has(enc.sourceId)) {
          newNotifications.push({
            id: `notif_${Date.now()}_${Math.random()
              .toString(36)
              .substr(2, 9)}`,
            sourceId: enc.sourceId,
            type: "encouragement",
            prefix: enc.prefix,
            highlight: null,
            isRead: false,
            createdAt: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
          });
        }
      });

      if (newNotifications.length > 0) {
        const allNotifications = [
          ...newNotifications,
          ...existingNotifications,
        ];
        await AsyncStorage.setItem(
          "notifications",
          JSON.stringify(allNotifications)
        );
        dispatch({
          type: AUTH_ACTIONS.SET_NOTIFICATIONS,
          payload: allNotifications,
        });
      } else if (existingNotifications.length > 0) {
        dispatch({
          type: AUTH_ACTIONS.SET_NOTIFICATIONS,
          payload: existingNotifications,
        });
      }
      return { success: true };
    } catch (error) {
      console.error("Error generating notifications:", error);
      return { success: false, error: error.message };
    }
  };

  const markNotificationAsRead = async (notificationId) => {
    const storedData = await AsyncStorage.getItem("notifications");
    const notifications = storedData ? JSON.parse(storedData) : [];
    const updated = notifications.map((n) =>
      n.id === notificationId ? { ...n, isRead: true } : n
    );
    await AsyncStorage.setItem("notifications", JSON.stringify(updated));
    dispatch({
      type: AUTH_ACTIONS.MARK_NOTIFICATION_READ,
      payload: notificationId,
    });
    return { success: true };
  };

  const markAllNotificationsAsRead = async () => {
    const storedData = await AsyncStorage.getItem("notifications");
    const notifications = storedData ? JSON.parse(storedData) : [];
    const updated = notifications.map((n) => ({ ...n, isRead: true }));
    await AsyncStorage.setItem("notifications", JSON.stringify(updated));
    dispatch({ type: AUTH_ACTIONS.MARK_ALL_NOTIFICATIONS_READ });
    return { success: true };
  };

  const getUnreadNotificationCount = () =>
    state.notifications.filter((n) => !n.isRead).length;

  const clearNotifications = async () => {
    await AsyncStorage.removeItem("notifications");
    dispatch({ type: AUTH_ACTIONS.CLEAR_NOTIFICATIONS });
    return { success: true };
  };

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

  const value = {
    ...state,
    login,
    register,
    updateUser,
    changePassword,
    logout,
    clearError,
    dispatch,
    fetchBabies,
    addBaby,
    updateBaby,
    deleteBaby,
    clearBabies,
    // Sleep
    addSleepRecord,
    deleteSleepRecord,
    getTodaySleepRecords,
    calculateTotalSleep,
    clearSleepRecords,
    // Nutrition
    addNutritionRecord,
    deleteNutritionRecord,
    getTodayNutritionRecords,
    calculateTotalFeeding,
    clearNutritionRecords,
    // Diaper
    addDiaperRecord,
    deleteDiaperRecord,
    getTodayDiaperRecords,
    clearDiaperRecords,
    // Growth
    addGrowthRecord,
    getGrowthRecordsByBaby,
    deleteGrowthRecord,
    clearGrowthRecords,
    // Health
    addHealthTrackingRecord,
    deleteHealthTrackingRecord,
    getTodayHealthTrackingRecords,
    getHealthTrackingRecordsByBaby,
    clearHealthTrackingRecords,
    // First Moments
    addFirstMomentRecord,
    deleteFirstMomentRecord,
    getFirstMomentRecordsByBaby,
    clearFirstMomentRecords,
    // Recap
    getBabyRecap,
    // Content & Bookmarks
    getContentsByCategory,
    isBookmarked,
    toggleBookmark,
    getBookmarkedContentsByCategory,
    clearBookmarks,
    // Calendar
    addReminder,
    addAppointment,
    updateCalendarEvent,
    deleteCalendarEvent,
    getEventsByDate,
    clearCalendarEvents,
    // Notifications
    generateCalendarNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    getUnreadNotificationCount,
    clearNotifications,
    clearAllTrackingData,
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
