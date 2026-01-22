// App.js - OneSignal entegrasyonu ve tam güncellenmiş versiyon

import { DefaultTheme } from "@react-navigation/native";
import React, { useState, useEffect } from "react";
import { View, Text } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as Font from "expo-font";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { AuthProvider } from "./src/context/AuthContext";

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

// ============================================
// NAVIGATION STACKS
// ============================================

// Home Tab Stack Navigator
function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
}

// Baby Tab Stack Navigator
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

// Saved Tab Stack Navigator
function SavedStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SavedMain" component={ReadingListScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
}

// Calendar Tab Stack Navigator
function CalendarStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CalendarMain" component={CalendarScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
}

// Main Tab Navigator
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
// MAIN APP COMPONENT
// ============================================

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const navigationRef = React.useRef(null);

  // ============================================
  // FONT LOADING
  // ============================================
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

  // ============================================
  // SPLASH SCREEN TIMER
  // ============================================
  useEffect(() => {
    if (fontsLoaded) {
      const timer = setTimeout(() => setShowSplash(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [fontsLoaded]);

  // ============================================
  // ONESIGNAL INITIALIZATION
  // ============================================
  useEffect(() => {
    console.log("🔔 OneSignal başlatılıyor...");

    // OneSignal'i başlat
    initializeOneSignal();

    // Bildirim tıklama handler'ı
    setNotificationClickHandler((notification, data) => {
      console.log("🔔 Bildirim tıklandı:", notification);
      console.log("📦 Bildirim data:", data);

      // Bildirim tipine göre yönlendirme
      if (data?.type === "appointment" || data?.type === "reminder") {
        // Calendar ekranına yönlendir
        if (navigationRef.current) {
          navigationRef.current.navigate("Main", {
            screen: "Calendar",
            params: { screen: "CalendarMain" },
          });
        }
      } else if (data?.type === "encouragement") {
        // Ana sayfaya yönlendir
        if (navigationRef.current) {
          navigationRef.current.navigate("Main", {
            screen: "Home",
            params: { screen: "HomeMain" },
          });
        }
      }
    });

    // Bildirim alındığında handler'ı (uygulama açıkken)
    setNotificationReceivedHandler((notification) => {
      console.log("🔔 Bildirim alındı (app açık):", notification);

      // İsterseniz burada local state güncellemesi yapabilirsiniz
      // Örnek: Badge sayısını artır, bildirim listesine ekle
    });

    console.log("✅ OneSignal handlers ayarlandı");
  }, []);

  // ============================================
  // SPLASH SCREEN
  // ============================================
  if (showSplash) {
    return (
      <SafeAreaProvider>
        <SplashScreen />
      </SafeAreaProvider>
    );
  }

  // ============================================
  // MAIN APP
  // ============================================
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar translucent backgroundColor="transparent" style="dark" />
        <NavigationContainer theme={AppTheme} ref={navigationRef}>
          <Stack.Navigator
            initialRouteName="Onboarding"
            screenOptions={{
              headerShown: false,
              gestureEnabled: true,
              animationDuration: 800,
              contentStyle: { backgroundColor: "#F5F5F5" },
            }}
          >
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
            <Stack.Screen
              name="ForgotPassword"
              component={ForgotPasswordScreen}
            />
            <Stack.Screen
              name="EmailSentSuccessMessage"
              component={EmailSentSuccessMessage}
            />
            <Stack.Screen
              name="CreateNewPasswordScreen"
              component={CreateNewPasswordScreen}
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

            {/* 
              =====================================================
              NOTIFICATIONS - Root Stack'te tanımlı (TabBar olmadan)
              Bu sayede tüm ekranlardan erişilebilir
              =====================================================
            */}
            <Stack.Screen
              name="Notifications"
              component={NotificationsScreen}
            />

            {/* Modal/Full Screen Pages (TabBar OLMADAN) */}
            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ presentation: "modal" }}
            />
            <Stack.Screen name="PersonalInfo" component={PersonalInfoScreen} />
            <Stack.Screen name="Babies" component={BabiesScreen} />
            <Stack.Screen
              name="ChangePassword"
              component={ChangePasswordScreen}
            />
            <Stack.Screen
              name="UserAgreement"
              component={UserAgreementScreen}
            />
            <Stack.Screen
              name="PrivacyPolicy"
              component={PrivacyPolicyScreen}
            />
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
            <Stack.Screen
              name="MyBabyToothTracking"
              component={MyBabyHealthTrackingDetailScreen}
            />
            <Stack.Screen
              name="MyBabyFeverTracking"
              component={MyBabyHealthTrackingDetailScreen}
            />
            <Stack.Screen
              name="MyBabyVaccineTracking"
              component={MyBabyHealthTrackingDetailScreen}
            />
            <Stack.Screen
              name="MyBabyMedicineTracking"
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
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
