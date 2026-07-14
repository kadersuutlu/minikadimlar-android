// App.js - INSTAGRAM MANTIĞI - DOĞRU AKIŞ
// FIX: Notification type matching büyük/küçük harf esnek
//  FIX: data string parse mantığı (parseNotificationData helper kullanılıyor)
// FIX: Foreground'da bildirim alınca AppState'i takip eden bir bayrak set edilir
//        (NotificationsScreen focus olunca otomatik refresh çalışacak — kendi kodunda zaten var)

// Production modda tüm console loglarını kapatarak performansı maksimize et
if (!__DEV__) {
  console.log = () => {};
  console.warn = () => {};
  console.error = () => {};
  console.info = () => {};
}

import { DefaultTheme } from "@react-navigation/native";
import React, { useState, useEffect, useRef } from "react";
import { View, Text, ActivityIndicator, Linking } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as Font from "expo-font";
import { NavigationContainer, useNavigation } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { GestureHandlerRootView } from "react-native-gesture-handler";

// ✅ OneSignal Service Import — yeni helper'larla
import {
  initializeOneSignal,
  setNotificationClickHandler,
  setNotificationReceivedHandler,
  normalizeNotificationType,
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
import RecapScreen from "./src/screens/QuarterlyRecapScreen.jsx";
import AIChatSelectionScreen from "./src/screens/AIChatSelectionScreen";
import AIChatScreen from "./src/screens/AIChatScreen";
import PremiumScreen from "./src/screens/PremiumScreen";
import PremiumSuccessScreen from "./src/screens/PremiumSuccessScreen";
import ActiveSubscriptionScreen from "./src/screens/ActiveSubscriptionScreen";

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
      MagicLinkScreen: {
        path: "reset-password",
        parse: {
          token: (token) => token,
        },
      },
      CreateNewPasswordScreen: "create-new-password",
    },
  },
};

// ============================================
// ✅ NOTIFICATION ROUTING HELPER
// Backend type'ları büyük harfli (APPOINTMENT, REMINDER) — bunu normalize edip
// doğru ekrana yönlendiriyoruz
// ============================================
const routeNotificationToScreen = (navigationRef, parsedData, notification) => {
  if (!navigationRef.current) {
    console.warn("⚠️ Navigation hazır değil, bildirim yönlendirmesi atlandı");
    return;
  }

  // Önce parse edilmiş data'dan eventType'ı al, yoksa notification.type'a bak
  const rawType =
    parsedData?.eventType || parsedData?.type || notification?.type || "";
  const type = normalizeNotificationType(rawType);

  console.log("🎯 Bildirim yönlendirmesi — type:", type);

  // Calendar'a yönlendirilecekler: appointment, reminder, event
  if (type === "appointment" || type === "reminder" || type === "event") {
    navigationRef.current.navigate("Main", {
      screen: "Calendar",
      params: { screen: "CalendarMain" },
    });
    return;
  }

  // Diğer her şey (encouragement, generic, vs.) Home'a
  navigationRef.current.navigate("Main", {
    screen: "Home",
    params: { screen: "HomeMain" },
  });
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
// ✅ INITIAL ROUTE CHECKER
// ============================================
function InitialRouteChecker() {
  const navigation = useNavigation();
  const { isAuthenticated, checkHasBabies, loading, fetchNotifications } =
    useAuth();
  const [initialRoute, setInitialRoute] = useState(null);
  const [isChecking, setIsChecking] = useState(true);

  const prevAuth = useRef(isAuthenticated);

  useEffect(() => {
    if (!loading && !isAuthenticated && prevAuth.current === true) {
      console.log("🚪 Kullanıcı çıkış yaptı, login ekranına resetleniyor...");
      navigation.reset({
        index: 0,
        routes: [{ name: "SignUpSignIn" }],
      });
    }
    prevAuth.current = isAuthenticated;
  }, [loading, isAuthenticated]);

  useEffect(() => {
    if (!loading) {
      checkInitialRoute();
    }
  }, [loading, isAuthenticated]);

  // ✅ FOREGROUND BİLDİRİM ALINDIĞINDA notification listesini güncelle
  // useAuth hook'u bu component içinde olduğu için fetchNotifications burada erişilebilir
  useEffect(() => {
    if (!isAuthenticated) return;

    // Bu listener, oneSignalService'teki "foregroundWillDisplay" event'iyle
    // tetiklenir. Yeni bildirim gelince listeyi yenileyelim ki kullanıcı
    // NotificationsScreen'e gidince güncel datayı görsün.
    const refreshHandler = (notification, parsedData) => {
      console.log("🔄 Foreground bildirim — liste yenileniyor");
      fetchNotifications().catch((e) =>
        console.warn("⚠️ Notification refresh hatası:", e),
      );
    };

    setNotificationReceivedHandler(refreshHandler);
  }, [isAuthenticated, fetchNotifications]);

  const checkInitialRoute = async () => {
    try {
      console.log("🔍 ========== INITIAL ROUTE KONTROLÜ ==========");
      console.log("🔐 isAuthenticated:", isAuthenticated);

      if (isAuthenticated) {
        console.log("✅ Kullanıcı login, baby kontrolü yapılıyor...");
        const hasBabies = await checkHasBabies();
        console.log("👶 Baby var mı?", hasBabies);

        if (hasBabies) {
          console.log("📌 ✅ Yönlendirme: MAIN (Kullanıcı + Baby var)");
          setInitialRoute("Main");
          setIsChecking(false);
          return;
        } else {
          console.log("📌 Yönlendirme: AddYourFirstBaby (Login var, Baby yok)");
          setInitialRoute("AddYourFirstBaby");
          setIsChecking(false);
          return;
        }
      }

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

      console.log("📌 Yönlendirme: SignUpSignIn (Onboarding tamam, Login yok)");
      setInitialRoute("SignUpSignIn");
      setIsChecking(false);
    } catch (error) {
      console.error("❌ Initial route kontrolü hatası:", error);
      setInitialRoute("Onboarding");
      setIsChecking(false);
    }
  };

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
        options={{ presentation: "card", headerShown: false }}
      />
      <Stack.Screen
        name="MagicLinkScreen"
        component={MagicLinkScreen}
        options={{
          presentation: "card",
          headerShown: false,
          gestureEnabled: false,
          animation: "fade",
        }}
      />

      <Stack.Screen
        name="Recap"
        component={RecapScreen}
        options={{
          presentation: "fullScreenModal",
          headerShown: false,
          gestureEnabled: false,
          animation: "fade",
        }}
      />

      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="SignUpSignIn" component={SignUpSignInScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      <Stack.Screen name="SignIn" component={SignInScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen
        name="EmailSentSuccessMessage"
        component={EmailSentSuccessMessage}
      />

      <Stack.Screen
        name="AddYourFirstBaby"
        component={AddYourFirstBabyScreen}
        options={{
          presentation: "card",
          headerShown: false,
          gestureEnabled: true,
        }}
      />

      <Stack.Screen name="Main" component={TabNavigator} />

      <Stack.Screen
        name="AddYourFirstBabyModal"
        component={AddYourFirstBabyScreen}
        options={{
          presentation: "modal",
          headerShown: false,
          gestureEnabled: true,
        }}
      />

      <Stack.Screen name="Notifications" component={NotificationsScreen} />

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
      <Stack.Screen
        name="AIChatSelection"
        component={AIChatSelectionScreen}
        options={{
          presentation: "transparentModal",
          headerShown: false,
          gestureEnabled: true,
          animation: "fade",
        }}
      />
      <Stack.Screen
        name="AIChat"
        component={AIChatScreen}
        options={{
          presentation: "card",
          headerShown: false,
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="Premium"
        component={PremiumScreen}
        options={{
          presentation: "card",
          headerShown: false,
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="PremiumSuccess"
        component={PremiumSuccessScreen}
        options={{
          presentation: "card",
          headerShown: false,
          gestureEnabled: false,
          animation: "fade",
        }}
      />
      <Stack.Screen
        name="ActiveSubscription"
        component={ActiveSubscriptionScreen}
        options={{
          presentation: "card",
          headerShown: false,
          gestureEnabled: true,
        }}
      />
    </Stack.Navigator>
  );
}

// ============================================
// MAIN APP COMPONENT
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
        "Wittgenstein-Bold": require("./assets/fonts/Wittgenstein-Bold.ttf"),
        "Inter-SemiBold": require("./assets/fonts/Inter-SemiBold.ttf"),
        "Inter-Regular": require("./assets/fonts/Inter-Regular.ttf"),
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

  useEffect(() => {
    if (fontsLoaded) {
      const timer = setTimeout(() => setShowSplash(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [fontsLoaded]);

  // Deep Link Handler
  useEffect(() => {
    if (!isNavigationReady) return;
    const handleDeepLink = async (event) => {
      const url = event.url;
      console.log("🔗 Deep Link alındı:", url);

      if (url.includes("reset-password")) {
        const tokenMatch = url.match(/[?&]token=([^&]+)/);
        const token = tokenMatch ? tokenMatch[1] : null;

        console.log("🎫 Token:", token);

        if (token && navigationRef.current) {
          navigationRef.current.navigate("MagicLinkScreen", { token });
        }
      }
    };

    Linking.getInitialURL().then((url) => {
      if (url) {
        console.log("📲 Initial URL:", url);
        handleDeepLink({ url });
      }
    });

    const subscription = Linking.addEventListener("url", handleDeepLink);
    return () => subscription.remove();
  }, [isNavigationReady]);

  // ============================================
  // ✅ ONESIGNAL INITIALIZATION + HANDLERS
  // ============================================
  useEffect(() => {
    console.log("🔔 OneSignal başlatılıyor...");
    initializeOneSignal();

    // ✅ Click handler — bildirime tıklandığında (uygulama açık/kapalı fark etmez)
    setNotificationClickHandler((notification, parsedData) => {
      console.log("🔔 Bildirim tıklandı:", notification);
      console.log("📦 Parse edilmiş data:", parsedData);

      // Navigation hazır değilse biraz bekle, sonra yönlendir
      // (uygulama tamamen kapalıyken açılırsa, navigation hazır olana
      //  kadar bekleyelim — kapalı app senaryosu)
      const tryRoute = (retries = 10) => {
        if (navigationRef.current) {
          routeNotificationToScreen(navigationRef, parsedData, notification);
        } else if (retries > 0) {
          setTimeout(() => tryRoute(retries - 1), 500);
        } else {
          console.warn(
            "⚠️ Navigation hazır olmadı, bildirim yönlendirmesi atlandı",
          );
        }
      };

      tryRoute();
    });

    console.log("✅ OneSignal handlers ayarlandı");
  }, []);

  if (showSplash) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <SplashScreen />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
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
    </GestureHandlerRootView>
  );
}
