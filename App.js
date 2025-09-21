import React, { useState, useEffect } from "react";
import { Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as Font from "expo-font";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AuthProvider } from "./src/contex/AuthContext";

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

const Stack = createNativeStackNavigator();

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [fontsLoaded, setFontsLoaded] = useState(false);

  const loadFonts = async () => {
    try {
      console.log("Font yükleme başladı...");
      await Font.loadAsync({
        "Montserrat-Regular": require("./assets/fonts/Montserrat-Regular.ttf"),
        "Montserrat-Medium": require("./assets/fonts/Montserrat-Medium.ttf"),
        "Montserrat-SemiBold": require("./assets/fonts/Montserrat-SemiBold.ttf"),
        "Montserrat-Bold": require("./assets/fonts/Montserrat-Bold.ttf"),
        "Montserrat-ExtraBold": require("./assets/fonts/Montserrat-ExtraBold.ttf"),
        "Montserrat-Light": require("./assets/fonts/Montserrat-Light.ttf"),
        "Montserrat-Black": require("./assets/fonts/Montserrat-Black.ttf"),
        "Gloria Hallelujah": require("./assets/fonts/GloriaHallelujah-Regular.ttf"),
      });
      console.log("Tüm fontlar başarıyla yüklendi!");
      setFontsLoaded(true);
    } catch (error) {
      console.log("Font yükleme hatası:", error);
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

  if (showSplash) {
    return (
      <SafeAreaProvider>
        <SplashScreen />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        {/* StatusBar tüm ekranlarda transparan ve dark-content */}
        <StatusBar translucent backgroundColor="transparent" style="dark" />
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Profile"
            screenOptions={{
              headerShown: false,
              gestureEnabled: true,
              animation: "slide_from_bottom",
              animationDuration: 800,
            }}
          >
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
              name="AddYourFirstBabyScreen"
              component={AddYourFirstBabyScreen}
            />
            {/* <Stack.Screen name="Home" component={HomeScreen} /> */}
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="PersonalInfo" component={PersonalInfoScreen} />
            <Stack.Screen name="Babies" component={BabiesScreen} />
            <Stack.Screen name="ReadingList" component={ReadingListScreen} />
            <Stack.Screen
              name="ChangePassword"
              component={ChangePasswordScreen}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
