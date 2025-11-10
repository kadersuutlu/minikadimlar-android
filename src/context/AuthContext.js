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

  const loadStoredData = async () => {
    try {
      const [
        userData,
        babiesData,
        sleepData,
        nutritionData,
        diaperData,
        growthData,
        healthTrackingData,
        bookmarksData,
      ] = await Promise.all([
        AsyncStorage.getItem("userData"),
        AsyncStorage.getItem("babies"),
        AsyncStorage.getItem("sleepRecords"),
        AsyncStorage.getItem("nutritionRecords"),
        AsyncStorage.getItem("diaperRecords"),
        AsyncStorage.getItem("growthRecords"),
        AsyncStorage.getItem("healthTrackingRecords"),
        AsyncStorage.getItem("bookmarks"),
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
    } catch (err) {
      console.error("Auth Load Error:", err);
    } finally {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
    }
  };

  // ==================== AUTH FUNCTIONS ====================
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
      ]);
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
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

    let totalBreastfeedingMs = 0; // milisaniye
    let totalBottle = 0; // ml
    let totalSolidFood = 0; // adet

    todayRecords.forEach((record) => {
      if (record.type === "breastfeeding" || record.type === "annesütü") {
        // Emzirme - startDate ve endDate'den milisaniye cinsinden hesapla
        if (record.startDate && record.endDate) {
          const start = new Date(record.startDate).getTime();
          const end = new Date(record.endDate).getTime();
          totalBreastfeedingMs += end - start;
        } else if (record.duration) {
          // Fallback: duration varsa kullan (dakika cinsinden)
          totalBreastfeedingMs += record.duration * 60 * 1000;
        }
      } else if (record.type === "bottle" || record.type === "biberon") {
        // Biberon - ml cinsinden
        totalBottle += record.amount || 0;
      } else if (record.type === "solid" || record.type === "katıgıda") {
        // Katı gıda - adet
        totalSolidFood += 1;
      }
    });

    // Milisaniyeyi saat ve dakikaya çevir
    const totalMinutes = Math.floor(totalBreastfeedingMs / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return {
      hours: hours,
      minutes: minutes,
      breastfeeding: totalMinutes, // Geriye dönük uyumluluk için dakika cinsinden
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
        : {
            boy: [],
            kilo: [],
            bas: [],
          };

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

  // Mock içerik verisi - Gerçek uygulamada API'den gelecek
  const getMockContents = () => {
    return [
      // Baby contents
      {
        id: "baby1",
        category: "baby",
        title: "Bebek Gelişimi",
        description: "Bebeğinizin ilk yılındaki gelişim aşamaları",
        image: "Story1",
      },
      {
        id: "baby2",
        category: "baby",
        title: "Beslenme İpuçları",
        description: "Sağlıklı beslenme alışkanlıkları kazandırma",
        image: "Story2",
      },
      {
        id: "baby3",
        category: "baby",
        title: "Uyku Eğitimi",
        description: "Bebek uyku düzenini oluşturma yöntemleri",
        image: "Story3",
      },
      // Parent contents
      {
        id: "parent1",
        category: "parent",
        title: "Anne Sağlığı",
        description: "Doğum sonrası bakım ve sağlık önerileri",
        image: "Img1",
      },
      {
        id: "parent2",
        category: "parent",
        title: "Ebeveynlik Rehberi",
        description: "İlk kez ebeveyn olanlar için pratik bilgiler",
        image: "Img2",
      },
      {
        id: "parent3",
        category: "parent",
        title: "Stres Yönetimi",
        description: "Ebeveynlik stresiyle başa çıkma teknikleri",
        image: "Img3",
      },
      {
        id: "parent4",
        category: "parent",
        title: "Çift İlişkisi",
        description: "Bebek sonrası ilişkinizi güçlendirme",
        image: "Img4",
      },
      {
        id: "parent5",
        category: "parent",
        title: "Zaman Yönetimi",
        description: "Ebeveynlik ve iş hayatını dengeleme",
        image: "Img5",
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

      return {
        success: true,
        bookmarked: newBookmarks[contentId],
      };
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
      ]);

      dispatch({ type: AUTH_ACTIONS.SET_BABIES, payload: [] });
      dispatch({ type: AUTH_ACTIONS.CLEAR_SLEEP_RECORDS });
      dispatch({ type: AUTH_ACTIONS.CLEAR_NUTRITION_RECORDS });
      dispatch({ type: AUTH_ACTIONS.CLEAR_DIAPER_RECORDS });
      dispatch({ type: AUTH_ACTIONS.CLEAR_GROWTH_RECORDS });
      dispatch({ type: AUTH_ACTIONS.CLEAR_HEALTH_TRACKING_RECORDS });
      dispatch({ type: AUTH_ACTIONS.SET_BOOKMARKS, payload: {} });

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
    // Clear All
    clearAllTrackingData,
    addFirstMomentRecord,
    clearFirstMomentRecords,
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
