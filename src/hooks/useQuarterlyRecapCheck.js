// hooks/useQuarterlyRecapCheck.js
import { useEffect, useCallback } from "react";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Calculate the baby's age in months from birth date
 */
const calculateAgeInMonths = (birthDate) => {
  const birth = new Date(birthDate);
  const now = new Date();

  let months = (now.getFullYear() - birth.getFullYear()) * 12;
  months += now.getMonth() - birth.getMonth();

  if (now.getDate() < birth.getDate()) {
    months--;
  }

  return Math.max(0, months);
};

/**
 * Check if today is the exact day of a quarter milestone
 */
const isQuarterMilestoneDay = (birthDate) => {
  const birth = new Date(birthDate);
  const now = new Date();

  if (now.getDate() !== birth.getDate()) {
    return null;
  }

  const ageInMonths = calculateAgeInMonths(birthDate);

  if (ageInMonths > 0 && ageInMonths % 3 === 0) {
    return ageInMonths;
  }

  return null;
};

/**
 * Custom hook to check and navigate to quarterly recap if needed
 */
const useQuarterlyRecapCheck = (babies, currentBabyIndex) => {
  const navigation = useNavigation();

  const checkAndShowRecap = useCallback(async () => {
    // Safety checks - don't run if no babies
    if (!babies || babies.length === 0) {
      return;
    }

    const baby = babies[currentBabyIndex];

    if (!baby || !baby.birthDate || !baby.id) {
      return;
    }

    const quarterMonth = isQuarterMilestoneDay(baby.birthDate);

    if (!quarterMonth) {
      return;
    }

    const key = `quarterly_recap_shown_${baby.id}_${quarterMonth}`;

    try {
      const alreadyShown = await AsyncStorage.getItem(key);

      if (alreadyShown === "true") {
        return;
      }

      navigation.navigate("QuarterlyRecap", {
        babyIndex: currentBabyIndex,
        quarterMonth: quarterMonth,
      });
    } catch (error) {
      console.error("Error checking quarterly recap:", error);
    }
  }, [babies, currentBabyIndex, navigation]);

  useEffect(() => {
    // Only run if babies array is loaded and has items
    if (!babies || babies.length === 0) {
      return;
    }

    const timer = setTimeout(() => {
      checkAndShowRecap();
    }, 1000);

    return () => clearTimeout(timer);
  }, [checkAndShowRecap, babies]);

  return { checkAndShowRecap };
};

export default useQuarterlyRecapCheck;
