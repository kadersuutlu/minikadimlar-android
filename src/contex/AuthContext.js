import React, { createContext, useContext, useReducer, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Initial State
const initialState = {
  user: null,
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

      if (userToken && userData) {
        const user = JSON.parse(userData);
        dispatch({
          type: AUTH_ACTIONS.SET_USER,
          payload: user,
        });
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

  // Register function - Bebek uygulaması için
  const register = async (userData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

      // Simulated API call - gerçek API ile değiştirin
      // const response = await fetch('YOUR_API_ENDPOINT/register', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify(userData),
      // });

      // Simulated success response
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

  const value = {
    // State
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    loading: state.loading,
    error: state.error,

    // Actions
    login,
    register,
    logout,
    clearError,
    updateUser,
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
