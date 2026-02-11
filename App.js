// App.js - INSTAGRAM MANTIĞI - DOĞRU AKIŞ

import { DefaultTheme } from "@react-navigation/native";
import React, { useState, useEffect } from "react";
import { View, Text, ActivityIndicator, Linking } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as Font from "expo-font";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
// import * as Linking from "expo-linking";
// OneSignal Service Import
import {
  initializeOneSignal,
  setNotificationClickHandler,
  setNotificationReceivedHandler,
} from "./src/services/oneSignalService";

// Screens
import SplashScreen from "./src/screens/SplashScreen";
import OnboardingScreen from "./src/screens/OnboardingScreen";
import SignUpSignInScreen from "./src/screens/SignUpSignInScreen";
import SignUpScreen from "./src/screens/SignUpScreen";
import SignInScreen from "./src/screens/SignInScreen";
import ForgotPasswordScreen from "./src/screens/ForgotPasswordScreen";
import EmailSentSuccessMessage from "./src/screens/EmailSentSuccessMessage";
import MagicLinkScreen from "./src/screens/MagicLinkScreen";
import CreateNewPasswordScreen from "./src/screens/CreateNewPasswordScreen";
import AddYourFirstBabyScreen from "./src/screens/AddYourFirstBabyScreen";
import HomeScreen from "./src/screens/HomeScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import PersonalInfoScreen from "./src/screens/PersonalInfoScreen";
import BabiesScreen from "./src/screens/BabiesScreen";
import ReadingListScreen from "./src/screens/ReadingListScreen";
import ChangePasswordScreen from "./src/screens/ChangePasswordScreen";
import UserAgreementScreen from "./src/screens/UserAgreementScreen";
import PrivacyPolicyScreen from "./src/screens/PrivacyPolicyScreen";
import ReadingListSavedScreen from "./src/screens/ReadingListSavedScreen";
import BabySleepTrackingStartSleepScreen from "./src/screens/BabySleepTrackingStartSleepScreen";
import MyBabyMainScreen from "./src/screens/MyBabyMainScreen";
import CalendarScreen from "./src/screens/CalendarScreen";
import NotificationsScreen from "./src/screens/NotificationsScreen";

// Components
import TabBar from "./src/components/TabBar";
import RestoreComponent from "./src/components/RestoreComponent";
import MyBabySleepTrackingLoginSleepScreen from "./src/screens/MyBabySleepTrackingLoginSleepScreen";
import MyBabyNutritionTrackingBreastfeedingLoginScreen from "./src/screens/MyBabyNutritionTrackingBreastfeedingLoginScreen";
import MyBabyNutritionTrackingManualEntryScreen from "./src/screens/MyBabyNutritionTrackingManualEntryScreen";
import MyBabyDiaperTrackingEnterDiaperScreen from "./src/screens/MyBabyDiaperTrackingEnterDiaperScreen";
import MyBabyGrowthTrackingScreen from "./src/screens/MyBabyGrowthTrackingScreen";
import MyBabyHealthTrackingMainPageScreen from "./src/screens/MyBabyHealthTrackingMainPageScreen";
import MyBabyHealthTrackingDetailScreen from "./src/screens/MyBabyHealthTrackingDetailScreen";
import MyBabyKeepingUpFirstsMainScreen from "./src/screens/MyBabyKeepingUpFirstsMainScreen";
import MyBabyFirstMomentDetailScreen from "./src/screens/MyBabyFirstMomentDetailScreen";
import QuarterlyRecapScreen from "./src/screens/QuarterlyRecapScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const AppTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: "#F5F5F5",
  },
};
const linking = {
  prefixes: [
    "minikadimlar://",
    "https://minik-adimlar-backend-1096648943554.europe-west1.run.app",
  ],
  config: {
    screens: {
      // reset-password deep link'i artık MagicLinkScreen'e yönleniyor
      MagicLinkScreen: {
        path: "reset-password",
        parse: {
          token: (token) => token,
        },
      },
      // CreateNewPasswordScreen artık MagicLinkScreen'den navigate ile açılıyor
      CreateNewPasswordScreen: "create-new-password",
    },
  },
};
// ============================================
// NAVIGATION STACKS
// ============================================

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
}

function BabyStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MyBabyMain" component={MyBabyMainScreen} />
      <Stack.Screen
        name="BabySleepTrackingStartSleep"
        component={BabySleepTrackingStartSleepScreen}
      />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
}

function SavedStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SavedMain" component={ReadingListScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
}

function CalendarStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CalendarMain" component={CalendarScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
}

function TabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
      initialRouteName="Home"
    >
      <Tab.Screen
        name="Home"
        component={HomeStack}
        options={{ tabBarLabel: "Ana Sayfa" }}
      />
      <Tab.Screen
        name="Baby"
        component={BabyStack}
        options={{ tabBarLabel: "Bebeğim" }}
      />
      <Tab.Screen
        name="Saved"
        component={SavedStack}
        options={{ tabBarLabel: "İçerikler" }}
      />
      <Tab.Screen
        name="Calendar"
        component={CalendarStack}
        options={{ tabBarLabel: "Takvim" }}
      />
    </Tab.Navigator>
  );
}

// ============================================
// ✅ INITIAL ROUTE CHECKER - INSTAGRAM MANTIĞI
// ============================================
function InitialRouteChecker() {
  const { isAuthenticated, checkHasBabies, loading } = useAuth();
  const [initialRoute, setInitialRoute] = useState(null);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // AuthContext loading bitene kadar bekle
    if (!loading) {
      checkInitialRoute();
    }
  }, [loading, isAuthenticated]);

  const checkInitialRoute = async () => {
    try {
      console.log("🔍 ========== INITIAL ROUTE KONTROLÜ ==========");
      console.log("🔐 isAuthenticated:", isAuthenticated);

      // ✅ ÖNCE: Kullanıcı + Baby kontrolü (En önemli!)
      if (isAuthenticated) {
        console.log("✅ Kullanıcı login, baby kontrolü yapılıyor...");
        const hasBabies = await checkHasBabies();
        console.log("👶 Baby var mı?", hasBabies);

        if (hasBabies) {
          // ✅ Login + Baby var → DIREKT MAIN
          console.log("📌 ✅ Yönlendirme: MAIN (Kullanıcı + Baby var)");
          setInitialRoute("Main");
          setIsChecking(false);
          return;
        } else {
          // Login var ama baby yok → AddYourFirstBaby
          console.log("📌 Yönlendirme: AddYourFirstBaby (Login var, Baby yok)");
          setInitialRoute("AddYourFirstBaby");
          setIsChecking(false);
          return;
        }
      }

      // ✅ Kullanıcı login DEĞİL - Onboarding kontrolü
      const onboardingCompleted = await AsyncStorage.getItem(
        "onboardingCompleted",
      );
      console.log("📋 Onboarding tamamlandı mı?", onboardingCompleted);

      if (!onboardingCompleted) {
        console.log("📌 Yönlendirme: Onboarding (İlk açılış)");
        setInitialRoute("Onboarding");
        setIsChecking(false);
        return;
      }

      // Onboarding tamamlanmış ama login yok
      console.log("📌 Yönlendirme: SignUpSignIn (Onboarding tamam, Login yok)");
      setInitialRoute("SignUpSignIn");
      setIsChecking(false);
    } catch (error) {
      console.error("❌ Initial route kontrolü hatası:", error);
      setInitialRoute("Onboarding");
      setIsChecking(false);
    }
  };

  // Loading ekranı
  if (isChecking || !initialRoute) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#F5F5F5",
        }}
      >
        <ActivityIndicator size="large" color="#6B75C7" />
        <Text style={{ marginTop: 16, color: "#666", fontSize: 14 }}>
          Yükleniyor...
        </Text>
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={initialRoute}
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        animationDuration: 800,
        contentStyle: { backgroundColor: "#F5F5F5" },
      }}
    >
      <Stack.Screen
        name="CreateNewPasswordScreen"
        component={CreateNewPasswordScreen}
        options={{
          presentation: "card",
          headerShown: false,
        }}
      />
      {/* ↓ YENİ EKLE ↓ */}
      <Stack.Screen
        name="MagicLinkScreen"
        component={MagicLinkScreen}
        options={{
          presentation: "card",
          headerShown: false,
          gestureEnabled: false, // geri swipe kapatılıyor (token flow bozulmasın)
          animation: "fade",
        }}
      />
      {/* Quarterly Recap Modal */}
      <Stack.Screen
        name="QuarterlyRecap"
        component={QuarterlyRecapScreen}
        options={{
          presentation: "fullScreenModal",
          headerShown: false,
          gestureEnabled: false,
          animation: "fade",
        }}
      />
      {/* Auth Screens */}
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="SignUpSignIn" component={SignUpSignInScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      <Stack.Screen name="SignIn" component={SignInScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen
        name="EmailSentSuccessMessage"
        component={EmailSentSuccessMessage}
      />
      {/* ✅ AddYourFirstBaby - Resimde gördüğün ekran */}
      <Stack.Screen
        name="AddYourFirstBaby"
        component={AddYourFirstBabyScreen}
        options={{
          presentation: "card",
          headerShown: false,
          gestureEnabled: true,
        }}
      />
      {/* Main Tab Navigator */}
      <Stack.Screen name="Main" component={TabNavigator} />
      {/* Add Baby Modal */}
      <Stack.Screen
        name="AddYourFirstBabyModal"
        component={AddYourFirstBabyScreen}
        options={{
          presentation: "modal",
          headerShown: false,
          gestureEnabled: true,
        }}
      />
      {/* Notifications */}
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      {/* Modal/Full Screen Pages */}
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ presentation: "modal" }}
      />
      <Stack.Screen name="PersonalInfo" component={PersonalInfoScreen} />
      <Stack.Screen name="Babies" component={BabiesScreen} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
      <Stack.Screen name="UserAgreement" component={UserAgreementScreen} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
      <Stack.Screen
        name="ReadingListSaved"
        component={ReadingListSavedScreen}
      />
      <Stack.Screen name="Restore" component={RestoreComponent} />
      {/* Baby Tracking Screens */}
      <Stack.Screen
        name="MyBabySleepTrackingLoginSleep"
        component={MyBabySleepTrackingLoginSleepScreen}
      />
      <Stack.Screen
        name="NutritionTracking"
        component={MyBabyNutritionTrackingBreastfeedingLoginScreen}
      />
      <Stack.Screen
        name="MyBabyNutritionTrackingManualEntry"
        component={MyBabyNutritionTrackingManualEntryScreen}
      />
      <Stack.Screen
        name="DiaperTracking"
        component={MyBabyDiaperTrackingEnterDiaperScreen}
      />
      <Stack.Screen
        name="GrowthTracking"
        component={MyBabyGrowthTrackingScreen}
      />
      <Stack.Screen
        name="HealthTracking"
        component={MyBabyHealthTrackingMainPageScreen}
      />
      {/* ✅ YENİ: Health Tracking Detail ekranı */}
      <Stack.Screen
        name="MyBabyHealthTrackingDetail"
        component={MyBabyHealthTrackingDetailScreen}
      />
      <Stack.Screen
        name="FirstsTracking"
        component={MyBabyKeepingUpFirstsMainScreen}
      />
      <Stack.Screen
        name="MyBabyFirstMomentDetail"
        component={MyBabyFirstMomentDetailScreen}
      />
    </Stack.Navigator>
  );
}

// ============================================
// MAIN APP COMPONENT
// ============================================
// ============================================
// MAIN APP COMPONENT - GÜNCELLENMIŞ
// ============================================
export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const navigationRef = React.useRef(null);
  const [isNavigationReady, setIsNavigationReady] = useState(false);

  // Font loading
  const loadFonts = async () => {
    try {
      await Font.loadAsync({
        "Montserrat-Regular": require("./assets/fonts/Montserrat-Regular.ttf"),
        "Montserrat-Medium": require("./assets/fonts/Montserrat-Medium.ttf"),
        "Montserrat-SemiBold": require("./assets/fonts/Montserrat-SemiBold.ttf"),
        "Montserrat-Bold": require("./assets/fonts/Montserrat-Bold.ttf"),
        "Montserrat-ExtraBold": require("./assets/fonts/Montserrat-ExtraBold.ttf"),
        "Montserrat-Light": require("./assets/fonts/Montserrat-Light.ttf"),
        "Montserrat-Black": require("./assets/fonts/Montserrat-Black.ttf"),
        "Gloria Hallelujah": require("./assets/fonts/GloriaHallelujah-Regular.ttf"),
        "Courgette-Regular": require("./assets/fonts/Courgette-Regular.ttf"),
      });
      setFontsLoaded(true);
      console.log("✅ Fontlar yüklendi");
    } catch (error) {
      console.error("❌ Font yükleme hatası:", error);
      setFontsLoaded(true);
    }
  };

  useEffect(() => {
    loadFonts();
  }, []);

  // Splash screen timer
  useEffect(() => {
    if (fontsLoaded) {
      const timer = setTimeout(() => setShowSplash(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [fontsLoaded]);

  // ✅ YENİ: Deep Link Handler
  useEffect(() => {
    if (!isNavigationReady) return;
    const handleDeepLink = async (event) => {
      const url = event.url;
      console.log("🔗 Deep Link alındı:", url);

      // ✅ reset-password içeren her URL'i yakala
      if (url.includes("reset-password")) {
        // Token'ı çıkar
        const tokenMatch = url.match(/[?&]token=([^&]+)/);
        const token = tokenMatch ? tokenMatch[1] : null;

        console.log("🎫 Token:", token);

        if (token && navigationRef.current) {
          navigationRef.current.navigate("MagicLinkScreen", { token });
        }
      }
    };

    // Initial URL (uygulama kapalıyken açıldıysa)
    Linking.getInitialURL().then((url) => {
      if (url) {
        console.log("📲 Initial URL:", url);
        handleDeepLink({ url });
      }
    });

    // URL değişikliklerini dinle (uygulama açıkken link gelirse)
    const subscription = Linking.addEventListener("url", handleDeepLink);

    return () => subscription.remove();
  }, [isNavigationReady]);

  // OneSignal initialization
  useEffect(() => {
    console.log("🔔 OneSignal başlatılıyor...");
    initializeOneSignal();

    setNotificationClickHandler((notification, data) => {
      console.log("🔔 Bildirim tıklandı:", notification);
      console.log("📦 Bildirim data:", data);

      if (data?.type === "appointment" || data?.type === "reminder") {
        if (navigationRef.current) {
          navigationRef.current.navigate("Main", {
            screen: "Calendar",
            params: { screen: "CalendarMain" },
          });
        }
      } else if (data?.type === "encouragement") {
        if (navigationRef.current) {
          navigationRef.current.navigate("Main", {
            screen: "Home",
            params: { screen: "HomeMain" },
          });
        }
      }
    });

    setNotificationReceivedHandler((notification) => {
      console.log("🔔 Bildirim alındı (app açık):", notification);
    });

    console.log("✅ OneSignal handlers ayarlandı");
  }, []);

  // Splash screen
  if (showSplash) {
    return (
      <SafeAreaProvider>
        <SplashScreen />
      </SafeAreaProvider>
    );
  }

  // Main App
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar translucent backgroundColor="transparent" style="dark" />
        <NavigationContainer
          theme={AppTheme}
          ref={navigationRef}
          linking={linking}
          onReady={() => {
            console.log("✅ Navigation hazır");
            setIsNavigationReady(true);
          }}
        >
          <InitialRouteChecker />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
// ```

// ---

// ## 🎯 Akış Tablosu (Instagram Mantığı)

// | Durum | Login? | Baby? | Akış |
// |-------|--------|-------|------|
// | **Eski Kullanıcı (Baby var)** | ✅ | ✅ | `Splash` → **`Main`** ✅ |
// | **Login var, Baby yok** | ✅ | ❌ | `Splash` → `AddYourFirstBaby` → `Main` |
// | **İlk açılış** | ❌ | ❌ | `Splash` → `Onboarding` → `SignUpSignIn` → `SignUp` → `SignIn` → `AddYourFirstBaby` → `Main` |
// | **Onboarding gördü, login yok** | ❌ | ❌ | `Splash` → `SignUpSignIn` |

// ---

// ## 🔍 Konsol Logları (Debug için)
// ```
// 🔍 ========== INITIAL ROUTE KONTROLÜ ==========
// 🔐 isAuthenticated: true
// ✅ Kullanıcı login, baby kontrolü yapılıyor...
// 👶 Baby var mı? true
// 📌 ✅ Yönlendirme: MAIN (Kullanıcı + Baby var)
// ```

// veya
// ```
// 🔍 ========== INITIAL ROUTE KONTROLÜ ==========
// 🔐 isAuthenticated: true
// ✅ Kullanıcı login, baby kontrolü yapılıyor...
// 👶 Baby var mı? false
// 📌 Yönlendirme: AddYourFirstBaby (Login var, Baby yok)
