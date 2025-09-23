import React, { createContext, useContext, useReducer, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Initial State
const initialState = {
  user: null,
  babies: [],
  isAuthenticated: false,
  loading: true,
  error: null,
};

// Action Types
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
};

// Reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: action.payload,
      };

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
      return {
        ...state,
        user: null,
        babies: [], // Logout olurken babies'i de temizle
        isAuthenticated: false,
        loading: false,
        error: null,
      };

    case AUTH_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };

    case AUTH_ACTIONS.SET_USER:
      return {
        ...state,
        user: action.payload,
        isAuthenticated: !!action.payload,
        loading: false,
      };

    case AUTH_ACTIONS.SET_BABIES:
      return {
        ...state,
        babies: action.payload,
      };

    case AUTH_ACTIONS.ADD_BABY:
      return {
        ...state,
        babies: [...state.babies, action.payload],
      };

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

    default:
      return state;
  }
};

// Context
const AuthContext = createContext();

// Provider Component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check if user is logged in on app start
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      // Geçici cache temizleme
      // await AsyncStorage.removeItem("babiesData");
      // console.log("Cache temizlendi");

      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

      const userToken = await AsyncStorage.getItem("userToken");
      const userData = await AsyncStorage.getItem("userData");
      const babiesData = await AsyncStorage.getItem("babiesData");

      if (userToken && userData) {
        const user = JSON.parse(userData);
        dispatch({
          type: AUTH_ACTIONS.SET_USER,
          payload: user,
        });

        // Babies data varsa yükle, yoksa boş array
        if (babiesData) {
          const babies = JSON.parse(babiesData);
          dispatch({
            type: AUTH_ACTIONS.SET_BABIES,
            payload: babies,
          });
        } else {
          dispatch({
            type: AUTH_ACTIONS.SET_BABIES,
            payload: [],
          });
        }
      } else {
        dispatch({
          type: AUTH_ACTIONS.SET_USER,
          payload: null,
        });
      }
    } catch (error) {
      console.error("Error checking auth status:", error);
      dispatch({
        type: AUTH_ACTIONS.SET_USER,
        payload: null,
      });
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

      // Simulated API call - gerçek API ile değiştirin
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const mockUser = {
        id: Date.now().toString(),
        name: userData.name,
        email: userData.email,
        phone: userData.phone || "", // Telefon yoksa boş string
        createdAt: new Date().toISOString(),
      };

      const mockToken = "mock_token_" + Date.now();

      // Store user data and token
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
  //login function
  const login = async (email, password) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      await new Promise((resolve) => setTimeout(resolve, 1000));

      if (email.trim() && password.trim()) {
        // Önce AsyncStorage'da bu email ile kayıtlı kullanıcı var mı kontrol et
        try {
          const existingUserData = await AsyncStorage.getItem("userData");
          if (existingUserData) {
            const existingUser = JSON.parse(existingUserData);

            // Eğer aynı email ile kayıtlı kullanıcı varsa onu kullan
            if (existingUser.email === email) {
              const mockToken = "mock_token_" + Date.now();
              await AsyncStorage.setItem("userToken", mockToken);

              dispatch({
                type: AUTH_ACTIONS.LOGIN_SUCCESS,
                payload: { user: existingUser, token: mockToken },
              });

              return { success: true, user: existingUser };
            }
          }
        } catch (storageError) {
          console.log("Storage okuma hatası:", storageError);
        }

        // Eğer kayıtlı kullanıcı yoksa varsayılan kullanıcı oluştur
        const mockUser = {
          id: "user_123",
          name: "Yeni Kullanıcı",
          email: email,
          phone: "", // ✅ Boş string - telefon yok
          createdAt: new Date().toISOString(),
        };

        const mockToken = "mock_token_" + Date.now();
        await AsyncStorage.setItem("userToken", mockToken);
        await AsyncStorage.setItem("userData", JSON.stringify(mockUser));

        dispatch({
          type: AUTH_ACTIONS.LOGIN_SUCCESS,
          payload: { user: mockUser, token: mockToken },
        });

        return { success: true, user: mockUser };
      } else {
        dispatch({
          type: AUTH_ACTIONS.LOGIN_FAILURE,
          payload: "Email ve şifre boş bırakılamaz",
        });
        return { success: false, error: "Email ve şifre gerekli" };
      }
    } catch (error) {
      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,
        payload: "Giriş sırasında bir hata oluştu.",
      });
      return { success: false, error: "Giriş başarısız" };
    }
  };
  // Logout function
  const logout = async () => {
    try {
      await AsyncStorage.removeItem("userToken");
      await AsyncStorage.removeItem("userData");
      await AsyncStorage.removeItem("babiesData");

      dispatch({ type: AUTH_ACTIONS.LOGOUT });
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  // Clear error function
  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  };

  // Update user profile
  const updateUser = async (userData) => {
    try {
      await AsyncStorage.setItem("userData", JSON.stringify(userData));
      dispatch({ type: AUTH_ACTIONS.SET_USER, payload: userData });
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };

  // Change password function
  const changePassword = async (currentPassword, newPassword) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

      // Mock validation for testing - gerçek API ile değiştirin
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Test için: mevcut şifre "123456" olarak kabul edilsin
      if (currentPassword !== "123456") {
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
        return { success: false, error: "Mevcut şifre hatalı" };
      }

      // Gerçek API call için:
      /*
      const token = await AsyncStorage.getItem("userToken");
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
        return { success: true };
      } else {
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
        return { success: false, error: result.message };
      }
      */

      // Mock success response
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
      return { success: true };
    } catch (error) {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
      return { success: false, error: "Şifre değiştirme hatası" };
    }
  };

  // Baby functions
  // AuthContext.js - fetchBabies düzeltilmiş versiyon
  const fetchBabies = async () => {
    try {
      // Önce AsyncStorage'dan gerçek veriyi oku
      const babiesData = await AsyncStorage.getItem("babiesData");

      if (babiesData) {
        // AsyncStorage'da bebek verisi varsa onu kullan
        const babies = JSON.parse(babiesData);
        dispatch({ type: AUTH_ACTIONS.SET_BABIES, payload: babies });
      } else {
        // Hiç veri yoksa boş array döndür
        dispatch({ type: AUTH_ACTIONS.SET_BABIES, payload: [] });
      }
    } catch (error) {
      console.error("Fetch babies error:", error);
      dispatch({ type: AUTH_ACTIONS.SET_BABIES, payload: [] });
    }
  };
  const addBaby = async (babyData) => {
    try {
      // Mock baby creation
      const newBaby = {
        id: "baby_" + Date.now(),
        ...babyData,
        parentId: state.user?.id,
        createdAt: new Date().toISOString(),
      };

      dispatch({ type: AUTH_ACTIONS.ADD_BABY, payload: newBaby });

      // AsyncStorage'a kaydet
      const updatedBabies = [...state.babies, newBaby];
      await AsyncStorage.setItem("babiesData", JSON.stringify(updatedBabies));

      return { success: true, baby: newBaby };
    } catch (error) {
      console.error("Add baby error:", error);
      return { success: false, error: "Bebek eklenirken hata oluştu" };
    }
  };

  const updateBaby = async (babyData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.UPDATE_BABY, payload: babyData });

      // AsyncStorage'a kaydet
      const updatedBabies = state.babies.map((baby) =>
        baby.id === babyData.id ? babyData : baby
      );
      await AsyncStorage.setItem("babiesData", JSON.stringify(updatedBabies));

      return { success: true, baby: babyData };
    } catch (error) {
      console.error("Update baby error:", error);
      return { success: false, error: "Bebek güncellenirken hata oluştu" };
    }
  };

  const deleteBaby = async (babyId) => {
    try {
      dispatch({ type: AUTH_ACTIONS.DELETE_BABY, payload: babyId });

      // AsyncStorage'a kaydet
      const updatedBabies = state.babies.filter((baby) => baby.id !== babyId);
      await AsyncStorage.setItem("babiesData", JSON.stringify(updatedBabies));

      return { success: true };
    } catch (error) {
      console.error("Delete baby error:", error);
      return { success: false, error: "Bebek silinirken hata oluştu" };
    }
  };

  const value = {
    // State
    user: state.user,
    babies: state.babies,
    isAuthenticated: state.isAuthenticated,
    loading: state.loading,
    error: state.error,

    // Actions
    login,
    register,
    logout,
    clearError,
    updateUser,
    changePassword, // Bu satır eksikti!

    // Baby actions
    fetchBabies,
    addBaby,
    updateBaby,
    deleteBaby,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
