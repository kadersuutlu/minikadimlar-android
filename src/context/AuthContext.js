import React, { createContext, useContext, useReducer, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Başlangıç state'i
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
  growthRecords: {
    boy: [],
    kilo: [],
    bas: [],
  },
  calendarEvents: {
    reminders: [],
    appointments: [],
  },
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
  SET_NUTRITION_RECORDS: "SET_NUTRITION_RECORDS",
  ADD_NUTRITION_RECORD: "ADD_NUTRITION_RECORD",
  SET_DIAPER_RECORDS: "SET_DIAPER_RECORDS",
  ADD_DIAPER_RECORD: "ADD_DIAPER_RECORD",
  ADD_GROWTH_RECORD: "ADD_GROWTH_RECORD",
  SET_GROWTH_RECORDS: "SET_GROWTH_RECORDS",
  CLEAR_GROWTH_RECORDS: "CLEAR_GROWTH_RECORDS",
  CLEAR_SLEEP_RECORDS: "CLEAR_SLEEP_RECORDS",
  CLEAR_NUTRITION_RECORDS: "CLEAR_NUTRITION_RECORDS",
  CLEAR_DIAPER_RECORDS: "CLEAR_DIAPER_RECORDS",
  SET_HEALTH_TRACKING_RECORDS: "SET_HEALTH_TRACKING_RECORDS",
  ADD_HEALTH_TRACKING_RECORD: "ADD_HEALTH_TRACKING_RECORD",
  CLEAR_HEALTH_TRACKING_RECORDS: "CLEAR_HEALTH_TRACKING_RECORDS",
  SET_FIRST_MOMENT_RECORDS: "SET_FIRST_MOMENT_RECORDS",
  ADD_FIRST_MOMENT_RECORD: "ADD_FIRST_MOMENT_RECORD",
  CLEAR_FIRST_MOMENT_RECORDS: "CLEAR_FIRST_MOMENT_RECORDS",
  SET_CALENDAR_EVENTS: "SET_CALENDAR_EVENTS",
  ADD_CALENDAR_EVENT: "ADD_CALENDAR_EVENT",
  UPDATE_CALENDAR_EVENT: "UPDATE_CALENDAR_EVENT",
  DELETE_CALENDAR_EVENT: "DELETE_CALENDAR_EVENT",
  CLEAR_CALENDAR_EVENTS: "CLEAR_CALENDAR_EVENTS",
  DELETE_NUTRITION_RECORD: "DELETE_NUTRITION_RECORD",
};

// Yardımcı fonksiyon: growthRecords'un geçerli olduğundan emin ol
const validateGrowthRecords = (records) => {
  const validRecords = { boy: [], kilo: [], bas: [] };

  if (!records || typeof records !== "object") {
    return validRecords;
  }

  ["boy", "kilo", "bas"].forEach((type) => {
    if (Array.isArray(records[type])) {
      validRecords[type] = records[type].filter(
        (record) =>
          record &&
          typeof record === "object" &&
          "value" in record &&
          record.value !== undefined &&
          record.value !== null
      );
    } else {
      validRecords[type] = [];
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

    case AUTH_ACTIONS.CLEAR_DIAPER_RECORDS:
      return { ...state, diaperRecords: [] };

    // Growth Records
    case AUTH_ACTIONS.SET_GROWTH_RECORDS:
      const validatedRecords = validateGrowthRecords(action.payload);
      return {
        ...state,
        growthRecords: validatedRecords,
      };

    case AUTH_ACTIONS.CLEAR_GROWTH_RECORDS:
      return {
        ...state,
        growthRecords: {
          boy: [],
          kilo: [],
          bas: [],
        },
      };

    case AUTH_ACTIONS.ADD_GROWTH_RECORD:
      const { type, record } = action.payload;

      if (!["boy", "kilo", "bas"].includes(type)) {
        console.warn("Invalid growth record type:", type);
        return state;
      }

      const currentRecords = state.growthRecords || {
        boy: [],
        kilo: [],
        bas: [],
      };
      const typeRecords = Array.isArray(currentRecords[type])
        ? currentRecords[type]
        : [];

      return {
        ...state,
        growthRecords: {
          ...currentRecords,
          [type]: [record, ...typeRecords],
        },
      };

    // Health Tracking Records
    case AUTH_ACTIONS.SET_HEALTH_TRACKING_RECORDS:
      return { ...state, healthTrackingRecords: action.payload };

    case AUTH_ACTIONS.ADD_HEALTH_TRACKING_RECORD:
      return {
        ...state,
        healthTrackingRecords: [...state.healthTrackingRecords, action.payload],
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
      return {
        ...state,
        calendarEvents: {
          reminders: [],
          appointments: [],
        },
      };

    case AUTH_ACTIONS.DELETE_NUTRITION_RECORD:
      return {
        ...state,
        nutritionRecords: state.nutritionRecords.filter(
          (record) => record.id !== action.payload
        ),
      };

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

  // Yardımcı fonksiyon: Bugünün belirli bir saatinde Date oluştur
  const createTodayDate = (hours, minutes = 0, seconds = 0) => {
    const date = new Date();
    date.setHours(hours, minutes, seconds, 0);
    return date;
  };

  // Mock data yükleme fonksiyonu - DÜZELTİLMİŞ
  const loadMockData = async () => {
    try {
      const today = new Date();
      const todayStr = today.toISOString().split("T")[0];

      // Mock veriler
      const mockReminders = [
        {
          id: "reminder_1",
          type: "hatirlatma",
          title: "Yeni bez alınacak",
          date: todayStr,
          time: "08:00",
          createdAt: new Date().toISOString(),
        },
        {
          id: "reminder_2",
          type: "hatirlatma",
          title: "Vitamin zamanı",
          date: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
          time: "10:00",
          createdAt: new Date().toISOString(),
        },
        {
          id: "reminder_3",
          type: "hatirlatma",
          title: "Mama hazırlığı",
          date: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
          time: "14:00",
          createdAt: new Date().toISOString(),
        },
      ];

      const mockAppointments = [
        {
          id: "appointment_1",
          type: "randevu",
          title: "Doktor Randevusu",
          date: todayStr,
          time: "12:00",
          createdAt: new Date().toISOString(),
        },
        {
          id: "appointment_2",
          type: "randevu",
          title: "Aşı Randevusu",
          date: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
          time: "09:30",
          createdAt: new Date().toISOString(),
        },
        {
          id: "appointment_3",
          type: "randevu",
          title: "Kontrol Muayenesi",
          date: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
          time: "15:00",
          createdAt: new Date().toISOString(),
        },
      ];

      // DÜZELTİLMİŞ: Her kayıt için yeni Date objesi oluştur
      const mockSleepRecords = [
        {
          id: "sleep_1",
          startDate: createTodayDate(1, 0, 0).toISOString(),
          endDate: createTodayDate(4, 30, 0).toISOString(),
          createdAt: today.toISOString(),
        },
        {
          id: "sleep_2",
          startDate: createTodayDate(14, 0, 0).toISOString(),
          endDate: createTodayDate(16, 0, 0).toISOString(),
          createdAt: today.toISOString(),
        },
        {
          id: "sleep_3",
          startDate: createTodayDate(20, 0, 0).toISOString(),
          endDate: createTodayDate(22, 30, 0).toISOString(),
          createdAt: today.toISOString(),
        },
      ];

      // DÜZELTİLMİŞ: Her kayıt için yeni Date objesi oluştur
      const mockNutritionRecords = [
        {
          id: "nutrition_1",
          type: "breastfeeding",
          startDate: createTodayDate(8, 0, 0).toISOString(),
          endDate: createTodayDate(8, 30, 0).toISOString(),
          createdAt: today.toISOString(),
        },
        {
          id: "nutrition_2",
          type: "bottle",
          amount: 150,
          createdAt: today.toISOString(),
        },
        {
          id: "nutrition_3",
          type: "breastfeeding",
          startDate: createTodayDate(12, 0, 0).toISOString(),
          endDate: createTodayDate(12, 20, 0).toISOString(),
          createdAt: today.toISOString(),
        },
      ];

      const mockDiaperRecords = [
        {
          id: "diaper_1",
          createdAt: today.toISOString(),
        },
        {
          id: "diaper_2",
          createdAt: new Date(
            today.getTime() - 3 * 60 * 60 * 1000
          ).toISOString(),
        },
        {
          id: "diaper_3",
          createdAt: new Date(
            today.getTime() - 6 * 60 * 60 * 1000
          ).toISOString(),
        },
      ];

      const mockGrowthRecords = {
        boy: [
          {
            id: "growth_boy_1",
            value: 57,
            date: todayStr,
            createdAt: today.toISOString(),
          },
        ],
        kilo: [
          {
            id: "growth_kilo_1",
            value: 4,
            date: todayStr,
            createdAt: today.toISOString(),
          },
        ],
        bas: [
          {
            id: "growth_bas_1",
            value: 35,
            date: todayStr,
            createdAt: today.toISOString(),
          },
        ],
      };

      const mockHealthRecords = [
        {
          id: "health_1",
          subType: "tooth",
          title: "Bebeğimin dişi çıktı",
          createdAt: today.toISOString(),
        },
        {
          id: "health_2",
          subType: "vaccine",
          title: "Bebeğim aşı oldu",
          createdAt: new Date(
            today.getTime() - 2 * 24 * 60 * 60 * 1000
          ).toISOString(),
        },
      ];

      const mockFirstMoments = [
        {
          id: "first_1",
          title: "Bebeğim ilk adımını attı",
          date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
          createdAt: today.toISOString(),
        },
        {
          id: "first_2",
          title: "İlk gülüşü",
          date: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
          createdAt: today.toISOString(),
        },
      ];

      // Verileri kaydet
      await AsyncStorage.setItem(
        "calendarEvents",
        JSON.stringify({
          reminders: mockReminders,
          appointments: mockAppointments,
        })
      );
      await AsyncStorage.setItem(
        "sleepRecords",
        JSON.stringify(mockSleepRecords)
      );
      await AsyncStorage.setItem(
        "nutritionRecords",
        JSON.stringify(mockNutritionRecords)
      );
      await AsyncStorage.setItem(
        "diaperRecords",
        JSON.stringify(mockDiaperRecords)
      );
      await AsyncStorage.setItem(
        "growthRecords",
        JSON.stringify(mockGrowthRecords)
      );
      await AsyncStorage.setItem(
        "healthTrackingRecords",
        JSON.stringify(mockHealthRecords)
      );
      await AsyncStorage.setItem(
        "firstMomentRecords",
        JSON.stringify(mockFirstMoments)
      );

      console.log("✅ Mock data loaded successfully!");
      console.log("📅 Today's date:", todayStr);
      console.log(
        "😴 Sleep records:",
        mockSleepRecords.map((r) => ({ id: r.id, start: r.startDate }))
      );
    } catch (error) {
      console.error("Error loading mock data:", error);
    }
  };

  const loadStoredData = async () => {
    try {
      // MOCK DATA YÜKLE - Sadece development için
      const hasData = await AsyncStorage.getItem("calendarEvents");
      if (!hasData) {
        await loadMockData();
      }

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
      ]);

      if (userData) {
        dispatch({
          type: AUTH_ACTIONS.SET_USER,
          payload: JSON.parse(userData),
        });
      }

      if (babiesData) {
        dispatch({
          type: AUTH_ACTIONS.SET_BABIES,
          payload: JSON.parse(babiesData),
        });
      }

      if (sleepData) {
        dispatch({
          type: AUTH_ACTIONS.SET_SLEEP_RECORDS,
          payload: JSON.parse(sleepData),
        });
      }

      if (nutritionData) {
        dispatch({
          type: AUTH_ACTIONS.SET_NUTRITION_RECORDS,
          payload: JSON.parse(nutritionData),
        });
      }

      if (diaperData) {
        dispatch({
          type: AUTH_ACTIONS.SET_DIAPER_RECORDS,
          payload: JSON.parse(diaperData),
        });
      }

      if (growthData) {
        try {
          const parsedData = JSON.parse(growthData);
          dispatch({
            type: AUTH_ACTIONS.SET_GROWTH_RECORDS,
            payload: parsedData,
          });
        } catch (parseError) {
          console.error("Error parsing growth data:", parseError);
          await AsyncStorage.removeItem("growthRecords");
        }
      }

      if (bookmarksData) {
        dispatch({
          type: AUTH_ACTIONS.SET_BOOKMARKS,
          payload: JSON.parse(bookmarksData),
        });
      }

      if (healthTrackingData) {
        dispatch({
          type: AUTH_ACTIONS.SET_HEALTH_TRACKING_RECORDS,
          payload: JSON.parse(healthTrackingData),
        });
      }

      const firstMomentData = await AsyncStorage.getItem("firstMomentRecords");
      if (firstMomentData) {
        dispatch({
          type: AUTH_ACTIONS.SET_FIRST_MOMENT_RECORDS,
          payload: JSON.parse(firstMomentData),
        });
      }

      if (calendarEventsData) {
        dispatch({
          type: AUTH_ACTIONS.SET_CALENDAR_EVENTS,
          payload: JSON.parse(calendarEventsData),
        });
      }
    } catch (err) {
      console.error("Auth Load Error:", err);
    } finally {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
    }
  };

  // ==================== AUTH FUNCTIONS ====================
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
        payload: "Kayıt sırasında bir hata oluştu. Lütfen tekrar deneyin.",
      });
      return { success: false, error: "Kayıt başarısız" };
    }
  };

  const login = async (email, password) => {
    dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
    try {
      const response = await new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            user: { id: "1", email, name: "Test User" },
            token: "dummy-token",
          });
        }, 1000);
      });

      await AsyncStorage.setItem("userData", JSON.stringify(response.user));
      await AsyncStorage.setItem("userToken", response.token);

      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: response,
      });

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
        "bookmarks",
        "calendarEvents",
      ]);
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  };

  const updateUser = async (userData) => {
    try {
      await AsyncStorage.setItem("userData", JSON.stringify(userData));
      dispatch({ type: AUTH_ACTIONS.SET_USER, payload: userData });
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

      await new Promise((resolve) => setTimeout(resolve, 1000));

      if (currentPassword !== "123456") {
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
        return { success: false, error: "Mevcut şifre hatalı" };
      }

      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
      return { success: true };
    } catch (error) {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
      return { success: false, error: "Şifre değiştirme hatası" };
    }
  };

  // ==================== SLEEP TRACKING FUNCTIONS ====================
  const addSleepRecord = async (recordData) => {
    try {
      const newRecord = {
        id: `sleep_${Date.now()}`,
        ...recordData,
        createdAt: new Date().toISOString(),
      };

      const storedData = await AsyncStorage.getItem("sleepRecords");
      const current = storedData ? JSON.parse(storedData) : [];
      current.push(newRecord);

      await AsyncStorage.setItem("sleepRecords", JSON.stringify(current));

      dispatch({
        type: AUTH_ACTIONS.ADD_SLEEP_RECORD,
        payload: newRecord,
      });

      return { success: true, record: newRecord };
    } catch (error) {
      console.error("Error adding sleep record:", error);
      return { success: false, error: error.message };
    }
  };

  const getTodaySleepRecords = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return state.sleepRecords.filter((record) => {
      const recordDate = new Date(record.startDate);
      return recordDate >= today && recordDate < tomorrow;
    });
  };

  const calculateTotalSleep = () => {
    const todayRecords = getTodaySleepRecords();
    const totalMinutes = todayRecords.reduce((sum, record) => {
      const start = new Date(record.startDate);
      const end = new Date(record.endDate);
      return sum + Math.floor((end - start) / (1000 * 60));
    }, 0);

    return {
      hours: Math.floor(totalMinutes / 60),
      minutes: totalMinutes % 60,
    };
  };

  const clearSleepRecords = async () => {
    try {
      await AsyncStorage.removeItem("sleepRecords");
      dispatch({ type: AUTH_ACTIONS.CLEAR_SLEEP_RECORDS });
      return { success: true };
    } catch (error) {
      console.error("Error clearing sleep records:", error);
      return { success: false, error: error.message };
    }
  };

  // ==================== NUTRITION TRACKING FUNCTIONS ====================
  const addNutritionRecord = async (recordData) => {
    try {
      const newRecord = {
        id: `nutrition_${Date.now()}`,
        ...recordData,
        createdAt: new Date().toISOString(),
      };

      const storedData = await AsyncStorage.getItem("nutritionRecords");
      const current = storedData ? JSON.parse(storedData) : [];
      current.push(newRecord);

      await AsyncStorage.setItem("nutritionRecords", JSON.stringify(current));

      dispatch({
        type: AUTH_ACTIONS.ADD_NUTRITION_RECORD,
        payload: newRecord,
      });

      return { success: true, record: newRecord };
    } catch (error) {
      console.error("Error adding nutrition record:", error);
      return { success: false, error: error.message };
    }
  };

  const getTodayNutritionRecords = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return state.nutritionRecords.filter((record) => {
      const recordDate = new Date(record.createdAt);
      return recordDate >= today && recordDate < tomorrow;
    });
  };

  const calculateTotalFeeding = () => {
    const todayRecords = getTodayNutritionRecords();

    let totalBreastfeedingMs = 0;
    let totalBottle = 0;
    let totalSolidFood = 0;

    todayRecords.forEach((record) => {
      if (record.type === "breastfeeding" || record.type === "annesütü") {
        if (record.startDate && record.endDate) {
          const start = new Date(record.startDate).getTime();
          const end = new Date(record.endDate).getTime();
          totalBreastfeedingMs += end - start;
        } else if (record.duration) {
          totalBreastfeedingMs += record.duration * 60 * 1000;
        }
      } else if (record.type === "bottle" || record.type === "biberon") {
        totalBottle += record.amount || 0;
      } else if (record.type === "solid" || record.type === "katıgıda") {
        totalSolidFood += 1;
      }
    });

    const totalMinutes = Math.floor(totalBreastfeedingMs / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return {
      hours: hours,
      minutes: minutes,
      breastfeeding: totalMinutes,
      bottle: totalBottle,
      solidFood: totalSolidFood,
      totalRecords: todayRecords.length,
    };
  };

  const clearNutritionRecords = async () => {
    try {
      await AsyncStorage.removeItem("nutritionRecords");
      dispatch({ type: AUTH_ACTIONS.CLEAR_NUTRITION_RECORDS });
      return { success: true };
    } catch (error) {
      console.error("Error clearing nutrition records:", error);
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
      console.error("Error deleting nutrition record:", error);
      return { success: false, error: error.message };
    }
  };

  // ==================== DIAPER TRACKING FUNCTIONS ====================
  const addDiaperRecord = async (recordData) => {
    try {
      const newRecord = {
        id: `diaper_${Date.now()}`,
        ...recordData,
        createdAt: new Date().toISOString(),
      };

      const storedData = await AsyncStorage.getItem("diaperRecords");
      const current = storedData ? JSON.parse(storedData) : [];
      current.push(newRecord);

      await AsyncStorage.setItem("diaperRecords", JSON.stringify(current));

      dispatch({
        type: AUTH_ACTIONS.ADD_DIAPER_RECORD,
        payload: newRecord,
      });

      return { success: true, record: newRecord };
    } catch (error) {
      console.error("Error adding diaper record:", error);
      return { success: false, error: error.message };
    }
  };

  const getTodayDiaperRecords = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return state.diaperRecords.filter((record) => {
      const recordDate = new Date(record.createdAt);
      return recordDate >= today && recordDate < tomorrow;
    });
  };

  const clearDiaperRecords = async () => {
    try {
      await AsyncStorage.removeItem("diaperRecords");
      dispatch({ type: AUTH_ACTIONS.CLEAR_DIAPER_RECORDS });
      return { success: true };
    } catch (error) {
      console.error("Error clearing diaper records:", error);
      return { success: false, error: error.message };
    }
  };

  // ==================== GROWTH TRACKING FUNCTIONS ====================
  const addGrowthRecord = async (type, recordData) => {
    if (!["boy", "kilo", "bas"].includes(type)) {
      console.error("Invalid type:", type);
      return { success: false, error: "Geçersiz tip" };
    }

    if (!recordData || typeof recordData !== "object") {
      console.error("Invalid record data:", recordData);
      return { success: false, error: "Geçersiz kayıt verisi" };
    }

    const { date, value } = recordData;

    if (!date || value === undefined || value === null) {
      console.error("Missing required fields:", { date, value });
      return { success: false, error: "Tarih ve değer gereklidir" };
    }

    const newRecord = {
      id: `growth_${type}_${Date.now()}`,
      value: Number(value),
      date: String(date),
      createdAt: new Date().toISOString(),
    };

    try {
      const storedData = await AsyncStorage.getItem("growthRecords");
      const current = storedData
        ? validateGrowthRecords(JSON.parse(storedData))
        : { boy: [], kilo: [], bas: [] };

      current[type] = [newRecord, ...(current[type] || [])];

      await AsyncStorage.setItem("growthRecords", JSON.stringify(current));

      dispatch({
        type: AUTH_ACTIONS.ADD_GROWTH_RECORD,
        payload: { type, record: newRecord },
      });

      return { success: true, record: newRecord };
    } catch (error) {
      console.error("Error saving growth record:", error);
      return { success: false, error: "Kayıt eklenirken hata oluştu" };
    }
  };

  const clearGrowthRecords = async () => {
    try {
      await AsyncStorage.removeItem("growthRecords");
      dispatch({ type: AUTH_ACTIONS.CLEAR_GROWTH_RECORDS });
      console.log("Tüm growth kayıtları temizlendi");
      return { success: true };
    } catch (error) {
      console.error("Error clearing growth records:", error);
      return { success: false, error: error.message };
    }
  };

  // ==================== HEALTH TRACKING FUNCTIONS ====================
  const addHealthTrackingRecord = async (recordData) => {
    try {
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
      console.error("Error adding health tracking record:", error);
      return { success: false, error: error.message };
    }
  };

  const getTodayHealthTrackingRecords = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return state.healthTrackingRecords.filter((record) => {
      const recordDate = new Date(record.createdAt);
      return recordDate >= today && recordDate < tomorrow;
    });
  };

  const clearHealthTrackingRecords = async () => {
    try {
      await AsyncStorage.removeItem("healthTrackingRecords");
      dispatch({ type: AUTH_ACTIONS.CLEAR_HEALTH_TRACKING_RECORDS });
      return { success: true };
    } catch (error) {
      console.error("Error clearing health tracking records:", error);
      return { success: false, error: error.message };
    }
  };

  // ==================== KeepingUpFirst ====================
  const addFirstMomentRecord = async (recordData) => {
    try {
      const newRecord = {
        id: `first_${Date.now()}`,
        ...recordData,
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
      console.error("Error adding first moment record:", error);
      return { success: false, error: error.message };
    }
  };

  const clearFirstMomentRecords = async () => {
    try {
      await AsyncStorage.removeItem("firstMomentRecords");
      dispatch({ type: AUTH_ACTIONS.CLEAR_FIRST_MOMENT_RECORDS });
      return { success: true };
    } catch (error) {
      console.error("Error clearing first moment records:", error);
      return { success: false, error: error.message };
    }
  };

  // ==================== BABY MANAGEMENT FUNCTIONS ====================
  const fetchBabies = async () => {
    try {
      const storedBabies = await AsyncStorage.getItem("babies");
      if (storedBabies) {
        const babies = JSON.parse(storedBabies);
        dispatch({
          type: AUTH_ACTIONS.SET_BABIES,
          payload: babies,
        });
        return { success: true, babies };
      }
      return { success: true, babies: [] };
    } catch (error) {
      console.error("Error fetching babies:", error);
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

      dispatch({
        type: AUTH_ACTIONS.ADD_BABY,
        payload: newBaby,
      });

      return { success: true, baby: newBaby };
    } catch (error) {
      console.error("Error adding baby:", error);
      return { success: false, error: error.message };
    }
  };

  const updateBaby = async (babyId, babyData) => {
    try {
      const storedBabies = await AsyncStorage.getItem("babies");
      const currentBabies = storedBabies ? JSON.parse(storedBabies) : [];

      const updatedBabies = currentBabies.map((baby) =>
        baby.id === babyId
          ? { ...baby, ...babyData, updatedAt: new Date().toISOString() }
          : baby
      );

      await AsyncStorage.setItem("babies", JSON.stringify(updatedBabies));

      const updatedBaby = updatedBabies.find((b) => b.id === babyId);

      dispatch({
        type: AUTH_ACTIONS.UPDATE_BABY,
        payload: updatedBaby,
      });

      return { success: true, baby: updatedBaby };
    } catch (error) {
      console.error("Error updating baby:", error);
      return { success: false, error: error.message };
    }
  };

  const deleteBaby = async (babyId) => {
    try {
      const storedBabies = await AsyncStorage.getItem("babies");
      const currentBabies = storedBabies ? JSON.parse(storedBabies) : [];

      const updatedBabies = currentBabies.filter((baby) => baby.id !== babyId);

      await AsyncStorage.setItem("babies", JSON.stringify(updatedBabies));

      dispatch({
        type: AUTH_ACTIONS.DELETE_BABY,
        payload: babyId,
      });

      return { success: true };
    } catch (error) {
      console.error("Error deleting baby:", error);
      return { success: false, error: error.message };
    }
  };

  const clearBabies = async () => {
    try {
      await AsyncStorage.removeItem("babies");
      dispatch({ type: AUTH_ACTIONS.SET_BABIES, payload: [] });
      return { success: true };
    } catch (error) {
      console.error("Error clearing babies:", error);
      return { success: false, error: error.message };
    }
  };

  // ==================== CONTENT & BOOKMARK FUNCTIONS ====================
  // AuthContext.js içindeki getMockContents fonksiyonunu bu şekilde güncelle:

  const getMockContents = () => {
    return [
      {
        id: "baby1",
        category: "baby",
        title: "Kırmızı Başlıklı Kız",
        subtitle:
          "Bir zamanlar, kırmızı peleriniyle herkesin tanıdığı sevimli bir kız varmış. Herkes ona Kırmızı Başlıklı Kız dermiş.",
        description: "Kırmızı başlığıyla ormanda yürüyen sevimli kızın masalı.",
        image: "Story1",
        readingTime: 4,
        fullContent: `Bir sabah annesi, ona bir sepet dolusu taze kek ve meyve verip demiş ki:
— Büyükannen biraz hasta, bu sepeti ona götür ama yolda oyalanma.

Kırmızı Başlıklı Kız sepeti almış, neşeyle ormana doğru yürümüş. Kuşlar şarkı söylüyor, kelebekler uçuşuyormuş. Yolda güzel çiçekler görmüş ve birkaç tanesini toplamak istemiş.

O sırada karşısına kocaman ama meraklı bir kurt çıkmış. Kurt kötü biri değilmiş, sadece büyükannenin nerede yaşadığını merak etmiş. Kırmızı Başlıklı Kız da büyük bir nezaketle tarif etmiş.

Kurt, Kırmızı Başlıklı Kız'dan önce büyükannenin evine gitmiş. Büyükannenin iyi olduğunu görünce ona yardım etmiş, evi süpürmüş, çiçekleri vazoya koymuş. Bir süre sonra Kırmızı Başlıklı Kız da gelmiş. Hep birlikte kekleri yemiş, gülüp sohbet etmişler.

O günden sonra kurt, büyükanne ve Kırmızı Başlıklı Kız en iyi arkadaş olmuşlar. Her hafta bir araya gelip güzel vakit geçirmişler.

Ve hepsi sonsuza dek mutlu yaşamışlar.

— Son —`,
      },
      {
        id: "baby2",
        category: "baby",
        title: "Rapunzel Masalı",
        subtitle:
          "Uzun altın sarısı saçlarıyla bir kulede yaşayan Rapunzel'in büyülü hikayesi başlıyor.",
        description:
          "Uzun saçlarıyla kulede yaşayan Rapunzel'in özgürlüğe yolculuğu.",
        image: "Story2",
        readingTime: 5,
        fullContent: `Çok uzun zaman önce, yüksek bir kulenin tepesinde Rapunzel adında güzel bir kız yaşarmış. Saçları o kadar uzunmuş ki, kulenin penceresinden aşağıya sarkıyormuş.

Rapunzel her gün pencereden dışarıya bakar, kuşlarla şarkı söyler, kelebekleri izlermiş. Ama dışarı çıkamadığı için biraz üzgünmüş.

Bir gün ormanı geçen bir prens, güzel bir ses duymuş. Sesin geldiği yere doğru gitmiş ve kuleyi görmüş. Yukarıda şarkı söyleyen Rapunzel'i fark etmiş.

Prens her gün gelip Rapunzel ile sohbet etmiş. Ona dış dünyadaki güzellikleri anlatmış: çiçek açan bahçeleri, akan dereleri, uçan kuşları...

Bir gün Rapunzel cesaretini toplamış ve saçlarından örülmüş bir merdiven yapmış. Prens'in yardımıyla kuleden inmiş ve özgürlüğüne kavuşmuş.

Rapunzel ilk kez çimlerde yürümüş, çiçekleri koklamış, güneşin sıcaklığını hissetmiş. O kadar mutluymuş ki!

Prens ve Rapunzel en iyi arkadaş olmuşlar ve birlikte güzel maceralar yaşamışlar.

— Son —`,
      },
      {
        id: "baby3",
        category: "baby",
        title: "Uyuyan Güzel",
        subtitle:
          "Bir prensesin büyülü uykusu ve onu bekleyen muhteşem sürpriz...",
        description: "Uykudan önce dinlenecek tatlı bir masal.",
        image: "Story3",
        readingTime: 3,
        fullContent: `Bir varmış bir yokmuş, uzak bir krallıkta küçük bir prenses doğmuş. Tüm krallık çok mutluymuş!

Prenses büyüdükçe güzelleşmiş, herkes onu çok sevmiş. Çiçeklerle oynamayı, kelebekleri izlemeyi çok severmiş.

Bir gün prenses bahçede oynarken, rengarenk bir kelebek görmüş. Kelebeğin peşinden koşmuş koşmuş, ta ki güzel bir çiçek bahçesine ulaşana kadar.

Çiçeklerin arasında yumuşacık bir çimenliğe uzanmış. Kuşların şarkısını, rüzgarın fısıltısını dinlemiş. Gözleri yavaş yavaş kapanmış ve tatlı bir uykuya dalmış.

Rüyasında bulutların üzerinde uçmuş, yıldızlarla dans etmiş, ayı selamlamış. Ne güzel bir rüyaymış!

Uyandığında güneş batıyormuş. Koşarak saraya dönmüş ve ailesine rüyasını anlatmış. O gece, en tatlı uykuya dalmış.

Ve her gece, güzel rüyalar görmüş.

— Son —`,
      },
      {
        id: "parent1",
        category: "parent",
        title: "İlk Banyo",
        subtitle:
          "Bebeğinizin ilk banyosu, hem sizin hem de onun için özel bir an!",
        description:
          "İlk banyo deneyiminde dikkat etmeniz gereken temel noktalar.",
        image: "Img1",
        readingTime: 2,
        fullContent: `İlk günlerde göbek bağı düşmeden tam banyo yapmak yerine sünger banyosu yeterlidir. Göbek bağı düştükten sonra bebeğinizi nazikçe yıkayabilirsiniz.

Nelere dikkat etmelisiniz?

• Oda sıcaklığının 24-26°C, su sıcaklığının ise 36-37°C olmasına özen gösterin.

• Suya bebek şampuanı veya sabun eklemeye gerek yoktur, sadece ılık su yeterlidir.

• Banyoyu kısa tutun (yaklaşık 5-10 dakika).

• Bebeğinizi sıkıca tutun, kaymasını önlemek için bir eliniz hep üzerinde olsun.

• Banyo sonrası yumuşak bir havluyla nazikçe kurulayın ve cildini nemlendirin.

Unutmayın, ilk banyolar bazen bebeğiniz için biraz stresli olabilir. Sakin bir ses tonu, yavaş hareketler ve sevgi dolu dokunuşlar onu rahatlatacaktır.

Banyo zamanını bebeğinizle bağ kurma fırsatı olarak değerlendirin. Göz teması kurun, şarkılar söyleyin ve bu anın tadını çıkarın.`,
      },
      {
        id: "parent2",
        category: "parent",
        title: "Bebek Bakımı",
        subtitle:
          "Günlük bebek bakımını kolaylaştıracak pratik öneriler ve ipuçları.",
        description: "Günlük bebek bakımını kolaylaştıracak pratik öneriler.",
        image: "Img2",
        readingTime: 3,
        fullContent: `Bebek bakımı ilk başta karmaşık görünebilir, ancak temel prensipleri öğrendikten sonra her şey kolaylaşır.

Beslenme
Yenidoğan bebekler genellikle her 2-3 saatte bir beslenir. Anne sütü bebeğiniz için en ideal besindir. Emzirme sırasında rahat bir pozisyon bulmak önemlidir.

Uyku
Bebekler günde 16-17 saat kadar uyuyabilir. Güvenli uyku için bebeğinizi sırt üstü yatırın ve yatak yumuşak olmamalıdır.

Bez Değişimi
Bezleri düzenli kontrol edin ve ıslak ya da kirli olduğunda hemen değiştirin. Bu, pişik oluşumunu önler.

Cilt Bakımı
Bebek cildi çok hassastır. Parfümsüz, hipoalerjenik ürünler kullanın. Kıvrım bölgelerini kuru tutun.

Bağ Kurma
Bebeğinizle göz teması kurun, ona şarkılar söyleyin ve bol bol sarılın. Fiziksel temas bebeğinizin gelişimi için çok önemlidir.

Kendinize de zaman ayırmayı unutmayın. Dinlenmiş bir ebeveyn, daha iyi bir bakım verir.`,
      },
      {
        id: "parent3",
        category: "parent",
        title: "Uyku Rutini",
        subtitle:
          "Bebeğinizin rahat bir şekilde uykuya dalmasına yardımcı olacak yöntemler.",
        description:
          "Bebeğinizin rahat bir şekilde uykuya dalmasına yardımcı ipuçları.",
        image: "Img3",
        readingTime: 3,
        fullContent: `Düzenli bir uyku rutini oluşturmak, bebeğinizin daha kolay ve kaliteli uyumasını sağlar.

Uyku Öncesi Rutin
Her gece aynı saatte başlayan bir rutin oluşturun:
• Ilık bir banyo
• Hafif bir masaj
• Loş ışıkta kitap okuma
• Ninni söyleme

Uyku Ortamı
• Oda sıcaklığı 18-22°C arasında olmalı
• Karanlık veya loş aydınlatma tercih edin
• Beyaz gürültü kullanabilirsiniz
• Yatak güvenli ve sade olmalı

Uyku Sinyalleri
Bebeğinizin uyku sinyallerini tanımayı öğrenin:
• Gözlerini ovuşturma
• Esneme
• Huysuzlanma
• Bakışların sabitlenmesi

Tutarlılık
En önemli nokta tutarlılıktır. Her gece aynı rutini izleyin. Bebeğiniz zamanla bu sinyalleri tanıyacak ve uykuya dalmak kolaylaşacaktır.

Sabırlı olun, her bebek farklıdır. Kendi bebeğinize en uygun rutini bulmak biraz zaman alabilir.`,
      },
      {
        id: "parent4",
        category: "parent",
        title: "Banyoyu Sevdirme",
        subtitle:
          "Bebeğinizin banyoyu keyifli bir deneyim olarak görmesi için öneriler.",
        description:
          "Bebeğinizin banyoyu keyifli bir deneyim olarak görmesine yardımcı ipuçları.",
        image: "Img4",
        readingTime: 2,
        fullContent: `Bazı bebekler banyoyu hemen sever, bazıları ise alışmak için zamana ihtiyaç duyar. İşte banyoyu sevdirmek için öneriler:

Ortamı Hazırlayın
• Banyo odasını önceden ısıtın
• Yumuşak müzik açın
• Tüm malzemeleri önceden hazırlayın
• Işığı yumuşak tutun

Suyu Sevdirin
• Ilık suyla başlayın
• Yavaş yavaş suya alıştırın
• Su oyuncakları kullanın
• Köpüklerle oynayın

Güvenli Hissettirin
• Bebeğinizi sıkıca tutun
• Göz teması kurun
• Sakin ve neşeli bir ses tonu kullanın
• Acele etmeyin

Eğlenceli Hale Getirin
• Şarkılar söyleyin
• Su sesleri çıkarın
• Renkli oyuncaklar ekleyin
• Köpük sakallar yapın

Olumlu Deneyim
• Ağlarsa zorlamayın
• Kısa tutun ve zamanla uzatın
• Her banyodan sonra sarılın
• Güzel sözler söyleyin

Zamanla bebeğiniz banyoyu günün en keyifli anlarından biri olarak görmeye başlayacaktır.`,
      },
      {
        id: "parent5",
        category: "parent",
        title: "Emzirme Rehberi",
        subtitle:
          "Bebeğinizin ihtiyaçlarını anlamak ve emzirme sürecini kolaylaştırmak için bilgiler.",
        description:
          "Bebeğinizin ihtiyaçlarını anlamak ve emzirme rutinini kolaylaştırmak için bilgiler.",
        image: "Img5",
        readingTime: 4,
        fullContent: `Emzirme, bebeğinizle kuracağınız en özel bağlardan biridir. İşte başarılı bir emzirme süreci için bilmeniz gerekenler:

İlk Günler
• Doğumdan sonraki ilk saat içinde emzirmeye başlamaya çalışın
• Kolostrumu (ilk süt) küçümsemeyin, çok değerlidir
• İlk günlerde sık emzirme normaldir

Doğru Pozisyon
• Rahat bir oturma pozisyonu bulun
• Bebeğinizin karnı karnınıza dönük olsun
• Meme ucunu değil, areolayı da kavramalı
• Emzirme sırasında ağrı olmamalı

Emzirme Sıklığı
• Yenidoğanlar günde 8-12 kez emebilir
• Bebeğinizin açlık işaretlerini izleyin
• Her iki memeyi de kullanın

Beslenme Belirtileri
Bebeğinizin yeterince beslendiğini gösteren işaretler:
• Günde 6-8 ıslak bez
• Düzenli kilo alımı
• Emzirme sonrası sakinlik
• Aktif ve uyanık dönemler

Kendinize Bakın
• Bol su için
• Dengeli beslenin
• Dinlenmeye çalışın
• Destek isteyin

Emzirme doğal bir süreç olsa da öğrenme gerektirir. Zorlandığınızda bir emzirme danışmanından destek almaktan çekinmeyin.`,
      },
    ];
  };

  const getContentsByCategory = (category) => {
    const allContents = getMockContents();
    return allContents.filter((content) => content.category === category);
  };

  const isBookmarked = (contentId) => {
    return state.bookmarks[contentId] === true;
  };

  const toggleBookmark = async (contentId) => {
    try {
      const newBookmarks = {
        ...state.bookmarks,
        [contentId]: !state.bookmarks[contentId],
      };

      await AsyncStorage.setItem("bookmarks", JSON.stringify(newBookmarks));

      dispatch({
        type: AUTH_ACTIONS.TOGGLE_BOOKMARK,
        payload: contentId,
      });

      return { success: true, bookmarked: newBookmarks[contentId] };
    } catch (error) {
      console.error("Error toggling bookmark:", error);
      return { success: false, error: error.message };
    }
  };

  const getBookmarkedContentsByCategory = (category) => {
    const allContents = getMockContents();
    return allContents.filter(
      (content) =>
        content.category === category && state.bookmarks[content.id] === true
    );
  };

  const clearBookmarks = async () => {
    try {
      await AsyncStorage.removeItem("bookmarks");
      dispatch({ type: AUTH_ACTIONS.SET_BOOKMARKS, payload: {} });
      return { success: true };
    } catch (error) {
      console.error("Error clearing bookmarks:", error);
      return { success: false, error: error.message };
    }
  };

  // ==================== CALENDAR EVENT FUNCTIONS ====================
  const addReminder = async (reminderData) => {
    try {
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
    } catch (error) {
      console.error("Error adding reminder:", error);
      return { success: false, error: error.message };
    }
  };

  const addAppointment = async (appointmentData) => {
    try {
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
    } catch (error) {
      console.error("Error adding appointment:", error);
      return { success: false, error: error.message };
    }
  };

  const updateCalendarEvent = async (eventType, eventId, updatedData) => {
    try {
      const storedData = await AsyncStorage.getItem("calendarEvents");
      const current = storedData
        ? JSON.parse(storedData)
        : { reminders: [], appointments: [] };

      current[eventType] = current[eventType].map((event) =>
        event.id === eventId
          ? { ...event, ...updatedData, updatedAt: new Date().toISOString() }
          : event
      );

      await AsyncStorage.setItem("calendarEvents", JSON.stringify(current));

      dispatch({
        type: AUTH_ACTIONS.UPDATE_CALENDAR_EVENT,
        payload: { eventType, eventId, updatedData },
      });

      return { success: true };
    } catch (error) {
      console.error("Error updating calendar event:", error);
      return { success: false, error: error.message };
    }
  };

  const deleteCalendarEvent = async (eventType, eventId) => {
    try {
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
    } catch (error) {
      console.error("Error deleting calendar event:", error);
      return { success: false, error: error.message };
    }
  };

  const getEventsByDate = (date) => {
    try {
      const dateString =
        typeof date === "string" ? date : date.toISOString().split("T")[0];

      const allEvents = [];

      // Hatırlatmaları ekle
      if (state.calendarEvents && state.calendarEvents.reminders) {
        state.calendarEvents.reminders.forEach((reminder) => {
          try {
            if (reminder.date === dateString) {
              allEvents.push({ ...reminder, eventType: "reminders" });
            }
          } catch (err) {
            console.error("Error processing reminder:", err);
          }
        });
      }

      // Randevuları ekle
      if (state.calendarEvents && state.calendarEvents.appointments) {
        state.calendarEvents.appointments.forEach((appointment) => {
          try {
            if (appointment.date === dateString) {
              allEvents.push({ ...appointment, eventType: "appointments" });
            }
          } catch (err) {
            console.error("Error processing appointment:", err);
          }
        });
      }

      // Uyku kayıtlarını ekle
      if (state.sleepRecords && Array.isArray(state.sleepRecords)) {
        const daySleepRecords = state.sleepRecords.filter((record) => {
          try {
            if (!record || !record.startDate) return false;
            const recordDate = new Date(record.startDate);
            if (isNaN(recordDate.getTime())) return false;
            const recordDateString = recordDate.toISOString().split("T")[0];
            return recordDateString === dateString;
          } catch (err) {
            return false;
          }
        });

        if (daySleepRecords.length > 0) {
          const totalMinutes = daySleepRecords.reduce((sum, record) => {
            try {
              const start = new Date(record.startDate);
              const end = new Date(record.endDate);
              if (isNaN(start.getTime()) || isNaN(end.getTime())) return sum;
              return sum + Math.floor((end - start) / (1000 * 60));
            } catch (err) {
              return sum;
            }
          }, 0);

          allEvents.push({
            id: `sleep_${dateString}`,
            type: "uyku",
            date: dateString,
            totalMinutes: totalMinutes,
            count: daySleepRecords.length,
          });
        }
      }

      // Beslenme kayıtlarını ekle
      if (state.nutritionRecords && Array.isArray(state.nutritionRecords)) {
        const dayNutritionRecords = state.nutritionRecords.filter((record) => {
          try {
            if (!record || !record.createdAt) return false;
            const recordDate = new Date(record.createdAt);
            if (isNaN(recordDate.getTime())) return false;
            const recordDateString = recordDate.toISOString().split("T")[0];
            return recordDateString === dateString;
          } catch (err) {
            return false;
          }
        });

        if (dayNutritionRecords.length > 0) {
          let totalBreastfeedingMs = 0;
          let totalBottle = 0;

          dayNutritionRecords.forEach((record) => {
            try {
              if (
                record.type === "breastfeeding" ||
                record.type === "annesütü"
              ) {
                if (record.startDate && record.endDate) {
                  const start = new Date(record.startDate).getTime();
                  const end = new Date(record.endDate).getTime();
                  if (!isNaN(start) && !isNaN(end)) {
                    totalBreastfeedingMs += end - start;
                  }
                }
              } else if (
                record.type === "bottle" ||
                record.type === "biberon"
              ) {
                totalBottle += record.amount || 0;
              }
            } catch (err) {
              console.error("Error processing nutrition data:", err);
            }
          });

          const totalMinutes = Math.floor(totalBreastfeedingMs / (1000 * 60));

          allEvents.push({
            id: `nutrition_${dateString}`,
            type: "beslenme",
            date: dateString,
            breastfeedingMinutes: totalMinutes,
            bottleML: totalBottle,
            count: dayNutritionRecords.length,
          });
        }
      }

      // Bez kayıtlarını ekle
      if (state.diaperRecords && Array.isArray(state.diaperRecords)) {
        const dayDiaperRecords = state.diaperRecords.filter((record) => {
          try {
            if (!record || !record.createdAt) return false;
            const recordDate = new Date(record.createdAt);
            if (isNaN(recordDate.getTime())) return false;
            const recordDateString = recordDate.toISOString().split("T")[0];
            return recordDateString === dateString;
          } catch (err) {
            return false;
          }
        });

        if (dayDiaperRecords.length > 0) {
          allEvents.push({
            id: `diaper_${dateString}`,
            type: "bez",
            date: dateString,
            count: dayDiaperRecords.length,
          });
        }
      }

      // Büyüme kayıtlarını ekle
      if (state.growthRecords) {
        const dayGrowthRecords = [];
        ["boy", "kilo", "bas"].forEach((type) => {
          try {
            const records = state.growthRecords[type];
            if (records && Array.isArray(records)) {
              const filteredRecords = records.filter((record) => {
                try {
                  if (!record || !record.date) return false;
                  const recordDate = new Date(record.date);
                  if (isNaN(recordDate.getTime())) return false;
                  const recordDateString = recordDate
                    .toISOString()
                    .split("T")[0];
                  return recordDateString === dateString;
                } catch (err) {
                  return false;
                }
              });
              if (filteredRecords.length > 0) {
                dayGrowthRecords.push(
                  ...filteredRecords.map((r) => ({ ...r, growthType: type }))
                );
              }
            }
          } catch (err) {
            console.error("Error processing growth type:", type, err);
          }
        });

        if (dayGrowthRecords.length > 0) {
          const growthData = {};
          dayGrowthRecords.forEach((record) => {
            try {
              growthData[record.growthType] = record.value;
            } catch (err) {
              console.error("Error mapping growth data:", err);
            }
          });

          allEvents.push({
            id: `growth_${dateString}`,
            type: "buyume",
            date: dateString,
            ...growthData,
          });
        }
      }

      // Sağlık kayıtlarını ekle
      if (
        state.healthTrackingRecords &&
        Array.isArray(state.healthTrackingRecords)
      ) {
        const dayHealthRecords = state.healthTrackingRecords.filter(
          (record) => {
            try {
              if (!record || !record.createdAt) return false;
              const recordDate = new Date(record.createdAt);
              if (isNaN(recordDate.getTime())) return false;
              const recordDateString = recordDate.toISOString().split("T")[0];
              return recordDateString === dateString;
            } catch (err) {
              return false;
            }
          }
        );

        dayHealthRecords.forEach((record) => {
          try {
            allEvents.push({ ...record, type: "saglik", date: dateString });
          } catch (err) {
            console.error("Error adding health record:", err);
          }
        });
      }

      // İlkler kayıtlarını ekle
      if (state.firstMomentRecords && Array.isArray(state.firstMomentRecords)) {
        const dayFirstMoments = state.firstMomentRecords.filter((record) => {
          try {
            if (!record || !record.date) return false;
            const recordDate = new Date(record.date);
            if (isNaN(recordDate.getTime())) return false;
            const recordDateString = recordDate.toISOString().split("T")[0];
            return recordDateString === dateString;
          } catch (err) {
            return false;
          }
        });

        dayFirstMoments.forEach((record) => {
          try {
            allEvents.push({ ...record, type: "ilkler", date: dateString });
          } catch (err) {
            console.error("Error adding first moment record:", err);
          }
        });
      }

      return allEvents;
    } catch (error) {
      console.error("Error in getEventsByDate:", error);
      return [];
    }
  };

  const clearCalendarEvents = async () => {
    try {
      await AsyncStorage.removeItem("calendarEvents");
      dispatch({ type: AUTH_ACTIONS.CLEAR_CALENDAR_EVENTS });
      return { success: true };
    } catch (error) {
      console.error("Error clearing calendar events:", error);
      return { success: false, error: error.message };
    }
  };

  // ==================== CLEAR ALL DATA ====================
  const clearAllTrackingData = async () => {
    try {
      await AsyncStorage.multiRemove([
        "babies",
        "sleepRecords",
        "nutritionRecords",
        "diaperRecords",
        "healthTrackingRecords",
        "growthRecords",
        "bookmarks",
        "calendarEvents",
      ]);

      dispatch({ type: AUTH_ACTIONS.SET_BABIES, payload: [] });
      dispatch({ type: AUTH_ACTIONS.CLEAR_SLEEP_RECORDS });
      dispatch({ type: AUTH_ACTIONS.CLEAR_NUTRITION_RECORDS });
      dispatch({ type: AUTH_ACTIONS.CLEAR_DIAPER_RECORDS });
      dispatch({ type: AUTH_ACTIONS.CLEAR_GROWTH_RECORDS });
      dispatch({ type: AUTH_ACTIONS.CLEAR_HEALTH_TRACKING_RECORDS });
      dispatch({ type: AUTH_ACTIONS.SET_BOOKMARKS, payload: {} });
      dispatch({ type: AUTH_ACTIONS.CLEAR_CALENDAR_EVENTS });

      console.log("Tüm takip verileri temizlendi");
      return { success: true };
    } catch (error) {
      console.error("Error clearing all tracking data:", error);
      return { success: false, error: error.message };
    }
  };

  const value = {
    ...state,
    // Auth
    login,
    register,
    updateUser,
    changePassword,
    logout,
    clearError,
    dispatch,
    // Baby Management
    fetchBabies,
    addBaby,
    updateBaby,
    deleteBaby,
    clearBabies,
    // Sleep
    addSleepRecord,
    getTodaySleepRecords,
    calculateTotalSleep,
    clearSleepRecords,
    // Nutrition
    addNutritionRecord,
    getTodayNutritionRecords,
    calculateTotalFeeding,
    clearNutritionRecords,
    // Diaper
    addDiaperRecord,
    getTodayDiaperRecords,
    clearDiaperRecords,
    // Growth
    addGrowthRecord,
    clearGrowthRecords,
    // Health Tracking
    addHealthTrackingRecord,
    getTodayHealthTrackingRecords,
    clearHealthTrackingRecords,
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
    // Clear All
    clearAllTrackingData,
    addFirstMomentRecord,
    clearFirstMomentRecords,
    deleteNutritionRecord,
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
