import React, { createContext, useContext, useReducer, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Initial State
const initialState = {
  user: null,
  babies: [],
  bookmarks: {}, // Bookmark state'i
  contents: [], // İçerik state'i eklendi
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
  SET_BOOKMARKS: "SET_BOOKMARKS",
  TOGGLE_BOOKMARK: "TOGGLE_BOOKMARK",
  SET_CONTENTS: "SET_CONTENTS", // İçerik action'ı eklendi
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
        bookmarks: {}, // Logout olurken bookmark'ları da temizle
        contents: [], // Logout olurken contents'i de temizle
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

    case AUTH_ACTIONS.SET_BOOKMARKS:
      return {
        ...state,
        bookmarks: action.payload,
      };

    case AUTH_ACTIONS.TOGGLE_BOOKMARK:
      return {
        ...state,
        bookmarks: {
          ...state.bookmarks,
          [action.payload]: !state.bookmarks[action.payload],
        },
      };

    case AUTH_ACTIONS.SET_CONTENTS:
      return {
        ...state,
        contents: action.payload,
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
      const bookmarksData = await AsyncStorage.getItem("bookmarksData");
      const contentsData = await AsyncStorage.getItem("contentsData"); // İçerik verisi eklendi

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

        // Bookmarks data varsa yükle, yoksa boş object
        if (bookmarksData) {
          const bookmarks = JSON.parse(bookmarksData);
          dispatch({
            type: AUTH_ACTIONS.SET_BOOKMARKS,
            payload: bookmarks,
          });
        } else {
          dispatch({
            type: AUTH_ACTIONS.SET_BOOKMARKS,
            payload: {},
          });
        }

        // Contents data varsa yükle, yoksa default içerikleri oluştur
        if (contentsData) {
          const contents = JSON.parse(contentsData);
          dispatch({
            type: AUTH_ACTIONS.SET_CONTENTS,
            payload: contents,
          });
        } else {
          // İlk defa açılıyorsa default içerikleri oluştur
          await initializeDefaultContents();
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
        password: userData.password, // şifreyi kaydediyoruz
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
      await new Promise((r) => setTimeout(r, 1000));

      const existingUserData = await AsyncStorage.getItem("userData");
      if (!existingUserData) return { success: false, error: "USER_NOT_FOUND" };

      const existingUser = JSON.parse(existingUserData);

      if (existingUser.email !== email)
        return { success: false, error: "USER_NOT_FOUND" };
      if (existingUser.password !== password)
        return { success: false, error: "WRONG_PASSWORD" };

      const mockToken = "mock_token_" + Date.now();
      await AsyncStorage.setItem("userToken", mockToken);

      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: { user: existingUser, token: mockToken },
      });

      return { success: true, user: existingUser };
    } catch (error) {
      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,
        payload: "Giriş sırasında bir hata oluştu.",
      });
      return { success: false, error: "Giriş başarısız" };
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem("userToken");
    await AsyncStorage.removeItem("userData");
    await AsyncStorage.removeItem("babiesData");
    await AsyncStorage.removeItem("bookmarksData");
    await AsyncStorage.removeItem("contentsData"); // Contents'i de temizle
    dispatch({ type: AUTH_ACTIONS.LOGOUT });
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

  const changePassword = async (currentPassword, newPassword) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

      const userDataStr = await AsyncStorage.getItem("userData");
      if (!userDataStr) {
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
        return { success: false, error: "Kullanıcı bulunamadı" };
      }

      const userData = JSON.parse(userDataStr);

      if (currentPassword !== userData.password) {
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
        return { success: false, error: "Mevcut şifre hatalı" };
      }

      const updatedUser = { ...userData, password: newPassword };
      await AsyncStorage.setItem("userData", JSON.stringify(updatedUser));
      dispatch({ type: AUTH_ACTIONS.SET_USER, payload: updatedUser });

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

      // Önce AsyncStorage'dan güncel veriyi oku
      const babiesData = await AsyncStorage.getItem("babiesData");
      let currentBabies = [];

      if (babiesData) {
        currentBabies = JSON.parse(babiesData);
      }

      // Yeni bebeği listeye ekle
      const updatedBabies = [...currentBabies, newBaby];

      // AsyncStorage'a kaydet
      await AsyncStorage.setItem("babiesData", JSON.stringify(updatedBabies));

      // State'i güncelle
      dispatch({ type: AUTH_ACTIONS.ADD_BABY, payload: newBaby });

      console.log("Baby added successfully:", newBaby);
      return { success: true, baby: newBaby };
    } catch (error) {
      console.error("Add baby error:", error);
      return { success: false, error: "Bebek eklenirken hata oluştu" };
    }
  };

  const updateBaby = async (babyData) => {
    try {
      // Önce AsyncStorage'dan güncel veriyi oku
      const babiesData = await AsyncStorage.getItem("babiesData");
      let currentBabies = [];

      if (babiesData) {
        currentBabies = JSON.parse(babiesData);
      }

      // Güncellenmiş bebek listesini oluştur
      const updatedBabies = currentBabies.map((baby) =>
        baby.id === babyData.id ? babyData : baby
      );

      // AsyncStorage'a kaydet
      await AsyncStorage.setItem("babiesData", JSON.stringify(updatedBabies));

      // State'i güncelle
      dispatch({ type: AUTH_ACTIONS.UPDATE_BABY, payload: babyData });

      console.log("Baby updated successfully:", babyData);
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

  // Content Management Functions - Yeni eklenen
  const initializeDefaultContents = async () => {
    try {
      // Default içerikleri tanımla
      const defaultContents = [
        // Bebek İçerikleri
        {
          id: "story1",
          title: "Kırmızı Başlıklı Kız",
          description:
            "Kırmızı başlığıyla ormanda yürüyen sevimli kızın masalı.",
          image: "Story1", // Resim path'i string olarak
          category: "baby",
          createdAt: new Date().toISOString(),
        },
        {
          id: "story2",
          title: "Rapunzel Masalı",
          description:
            "Uzun saçlarıyla kulede yaşayan Rapunzel'in özgürlüğe yolculuğu.",
          image: "Story2",
          category: "baby",
          createdAt: new Date().toISOString(),
        },
        {
          id: "story3",
          title: "Çocuk Hikayeleri",
          description: "Uykudan önce dinlenecek tatlı bir masal.",
          image: "Story3",
          category: "baby",
          createdAt: new Date().toISOString(),
        },
        // Ebeveyn İçerikleri
        {
          id: "img1",
          title: "İlk Banyo",
          description:
            "İlk banyo deneyiminde dikkat etmeniz gereken temel noktalar.",
          image: "Img1",
          category: "parent",
          createdAt: new Date().toISOString(),
        },
        {
          id: "img2",
          title: "Bebek Bakımı",
          description: "Günlük bebek bakımını kolaylaştıracak pratik öneriler.",
          image: "Img2",
          category: "parent",
          createdAt: new Date().toISOString(),
        },
        {
          id: "img3",
          title: "Uyku Rutini",
          description:
            "Bebeğinizin rahat bir şekilde uykuya dalmasına yardımcı ipuçları.",
          image: "Img3",
          category: "parent",
          createdAt: new Date().toISOString(),
        },
        {
          id: "img4",
          title: "Banyoyu Sevdirme",
          description:
            "Bebeğinizin banyoyu keyifli bir deneyim olarak görmesine yardımcı ipuçları.",
          image: "Img4",
          category: "parent",
          createdAt: new Date().toISOString(),
        },
        {
          id: "img5",
          title: "Emzirme Hakkında",
          description:
            "Bebeğinizin ihtiyaçlarını anlamak ve emzirme rutinini kolaylaştırmak için bilgiler.",
          image: "Img5",
          category: "parent",
          createdAt: new Date().toISOString(),
        },
      ];

      // AsyncStorage'a kaydet
      await AsyncStorage.setItem(
        "contentsData",
        JSON.stringify(defaultContents)
      );

      // State'i güncelle
      dispatch({
        type: AUTH_ACTIONS.SET_CONTENTS,
        payload: defaultContents,
      });

      console.log("Default contents initialized");
    } catch (error) {
      console.error("Initialize default contents error:", error);
    }
  };

  const getContents = () => {
    return state.contents;
  };

  const getContentsByCategory = (category) => {
    return state.contents.filter((content) => content.category === category);
  };

  const getBookmarkedContents = () => {
    const bookmarkedIds = getBookmarkedItems();
    return state.contents.filter((content) =>
      bookmarkedIds.includes(content.id)
    );
  };

  const getBookmarkedContentsByCategory = (category) => {
    const bookmarkedIds = getBookmarkedItems();
    return state.contents.filter(
      (content) =>
        bookmarkedIds.includes(content.id) && content.category === category
    );
  };

  // Bookmark Functions - Yeni eklenen
  const toggleBookmark = async (itemId) => {
    try {
      // State'i güncelle
      dispatch({ type: AUTH_ACTIONS.TOGGLE_BOOKMARK, payload: itemId });

      // Güncellenmiş bookmark durumunu hesapla
      const newBookmarkState = !state.bookmarks[itemId];
      const updatedBookmarks = {
        ...state.bookmarks,
        [itemId]: newBookmarkState,
      };

      // AsyncStorage'a kaydet
      await AsyncStorage.setItem(
        "bookmarksData",
        JSON.stringify(updatedBookmarks)
      );

      console.log(
        `Bookmark ${newBookmarkState ? "added" : "removed"} for item:`,
        itemId
      );
      return { success: true, bookmarked: newBookmarkState };
    } catch (error) {
      console.error("Toggle bookmark error:", error);
      return { success: false, error: "Bookmark güncellenirken hata oluştu" };
    }
  };

  const getBookmarkedItems = () => {
    // Bookmark'lanmış itemların ID'lerini döndür
    return Object.keys(state.bookmarks).filter(
      (itemId) => state.bookmarks[itemId]
    );
  };

  const isBookmarked = (itemId) => {
    return !!state.bookmarks[itemId];
  };

  const fetchBookmarks = async () => {
    try {
      const bookmarksData = await AsyncStorage.getItem("bookmarksData");

      if (bookmarksData) {
        const bookmarks = JSON.parse(bookmarksData);
        dispatch({ type: AUTH_ACTIONS.SET_BOOKMARKS, payload: bookmarks });
      } else {
        dispatch({ type: AUTH_ACTIONS.SET_BOOKMARKS, payload: {} });
      }
    } catch (error) {
      console.error("Fetch bookmarks error:", error);
      dispatch({ type: AUTH_ACTIONS.SET_BOOKMARKS, payload: {} });
    }
  };

  const clearBookmarks = async () => {
    try {
      await AsyncStorage.removeItem("bookmarksData");
      dispatch({ type: AUTH_ACTIONS.SET_BOOKMARKS, payload: {} });
      return { success: true };
    } catch (error) {
      console.error("Clear bookmarks error:", error);
      return {
        success: false,
        error: "Bookmark'lar temizlenirken hata oluştu",
      };
    }
  };
  // Backup/Restore Functions - clearBookmarks fonksiyonundan sonra ekleyin
  const backupData = async () => {
    try {
      const backupObject = {
        user: state.user,
        babies: state.babies,
        bookmarks: state.bookmarks,
        contents: state.contents,
        timestamp: new Date().toISOString(),
      };

      // Bu veriyi konsola yazdırın ve kopyalayın
      console.log("=== BACKUP DATA START ===");
      console.log(JSON.stringify(backupObject));
      console.log("=== BACKUP DATA END ===");

      return { success: true, backupData: JSON.stringify(backupObject) };
    } catch (error) {
      console.error("Backup error:", error);
      return { success: false, error: "Backup oluşturulurken hata oluştu" };
    }
  };

  const restoreData = async (backupString) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });

      const backupObject = JSON.parse(backupString);

      // AsyncStorage'a kaydet
      if (backupObject.user) {
        await AsyncStorage.setItem(
          "userData",
          JSON.stringify(backupObject.user)
        );
        await AsyncStorage.setItem("userToken", "restored_token_" + Date.now());
      }

      if (backupObject.babies) {
        await AsyncStorage.setItem(
          "babiesData",
          JSON.stringify(backupObject.babies)
        );
      }

      if (backupObject.bookmarks) {
        await AsyncStorage.setItem(
          "bookmarksData",
          JSON.stringify(backupObject.bookmarks)
        );
      }

      if (backupObject.contents) {
        await AsyncStorage.setItem(
          "contentsData",
          JSON.stringify(backupObject.contents)
        );
      }

      // State'i güncelle
      if (backupObject.user) {
        dispatch({ type: AUTH_ACTIONS.SET_USER, payload: backupObject.user });
      }

      if (backupObject.babies) {
        dispatch({
          type: AUTH_ACTIONS.SET_BABIES,
          payload: backupObject.babies,
        });
      }

      if (backupObject.bookmarks) {
        dispatch({
          type: AUTH_ACTIONS.SET_BOOKMARKS,
          payload: backupObject.bookmarks,
        });
      }

      if (backupObject.contents) {
        dispatch({
          type: AUTH_ACTIONS.SET_CONTENTS,
          payload: backupObject.contents,
        });
      }

      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });

      console.log("Veriler başarıyla geri yüklendi!");
      return { success: true };
    } catch (error) {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
      console.error("Restore error:", error);
      return {
        success: false,
        error: "Veriler geri yüklenirken hata oluştu: " + error.message,
      };
    }
  };
  const value = {
    // State
    user: state.user,
    babies: state.babies,
    bookmarks: state.bookmarks,
    contents: state.contents, // Contents eklendi
    isAuthenticated: state.isAuthenticated,
    loading: state.loading,
    error: state.error,

    // Actions
    login,
    register,
    logout,
    clearError,
    updateUser,
    changePassword,

    // Baby actions
    fetchBabies,
    addBaby,
    updateBaby,
    deleteBaby,

    // Content actions - Yeni eklenen
    getContents,
    getContentsByCategory,
    getBookmarkedContents,
    getBookmarkedContentsByCategory,

    // Bookmark actions
    toggleBookmark,
    getBookmarkedItems,
    isBookmarked,
    fetchBookmarks,
    clearBookmarks,

    // Backup/Restore actions - BURAYI EKLEYİN
    backupData,
    restoreData,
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
