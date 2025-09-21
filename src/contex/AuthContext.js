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

        // Babies data varsa yükle
        if (babiesData) {
          const babies = JSON.parse(babiesData);
          dispatch({
            type: AUTH_ACTIONS.SET_BABIES,
            payload: babies,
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
        phone: userData.phone,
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

  // Login function
  const login = async (email, password) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

      // Simulated API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mock validation
      if (email && password.length >= 6) {
        const mockUser = {
          id: "user_123",
          name: "Test User",
          email: email,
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
          payload: "Geçersiz email veya şifre",
        });
        return { success: false, error: "Geçersiz bilgiler" };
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
  const fetchBabies = async () => {
    try {
      // Mock data for testing - Gerçek API ile değiştirin
      const mockBabies = [
        {
          id: "baby_1",
          name: "Azra",
          birthDate: "2024-06-20",
          gender: "female",
          photo: "https://via.placeholder.com/60",
          parentId: state.user?.id,
          createdAt: "2024-01-15T10:00:00Z",
        },
        {
          id: "baby_2",
          name: "Kaan",
          birthDate: "2023-03-15",
          gender: "male",
          photo: "https://via.placeholder.com/60",
          parentId: state.user?.id,
          createdAt: "2024-01-15T10:00:00Z",
        },
      ];

      // AsyncStorage'a kaydet
      await AsyncStorage.setItem("babiesData", JSON.stringify(mockBabies));

      dispatch({ type: AUTH_ACTIONS.SET_BABIES, payload: mockBabies });
    } catch (error) {
      console.error("Fetch babies error:", error);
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
