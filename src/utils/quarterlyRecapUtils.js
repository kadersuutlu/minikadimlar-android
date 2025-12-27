// utils/quarterlyRecapUtils.js
import AsyncStorage from "@react-native-async-storage/async-storage";

const RECAP_SHOWN_KEY = "quarterly_recap_shown";

/**
 * Calculate the baby's age in months
 * @param {string} birthDate - Baby's birth date in ISO format
 * @returns {number} Age in months
 */
export const calculateAgeInMonths = (birthDate) => {
  const birth = new Date(birthDate);
  const now = new Date();

  let months = (now.getFullYear() - birth.getFullYear()) * 12;
  months += now.getMonth() - birth.getMonth();

  // Adjust if the day hasn't been reached yet this month
  if (now.getDate() < birth.getDate()) {
    months--;
  }

  return Math.max(0, months);
};

/**
 * Check if the baby has reached a quarterly milestone (3, 6, 9, 12... months)
 * @param {number} ageInMonths - Baby's age in months
 * @returns {number|null} The quarter month if it's a milestone, null otherwise
 */
export const getQuarterMilestone = (ageInMonths) => {
  // Check if age is exactly divisible by 3 (3, 6, 9, 12, 15, 18, 21, 24...)
  if (ageInMonths > 0 && ageInMonths % 3 === 0) {
    return ageInMonths;
  }
  return null;
};

/**
 * Check if the baby is exactly at a quarter milestone day
 * @param {string} birthDate - Baby's birth date in ISO format
 * @returns {number|null} The quarter month if today is the milestone day, null otherwise
 */
export const isQuarterMilestoneDay = (birthDate) => {
  const birth = new Date(birthDate);
  const now = new Date();

  // Check if today's date matches the birth day
  if (now.getDate() !== birth.getDate()) {
    return null;
  }

  const ageInMonths = calculateAgeInMonths(birthDate);
  return getQuarterMilestone(ageInMonths);
};

/**
 * Generate a unique key for storing recap shown status
 * @param {string} babyId - Baby's unique ID
 * @param {number} quarterMonth - The quarter month (3, 6, 9, etc.)
 * @returns {string} Unique storage key
 */
const getRecapStorageKey = (babyId, quarterMonth) => {
  return `${RECAP_SHOWN_KEY}_${babyId}_${quarterMonth}`;
};

/**
 * Check if the quarterly recap has already been shown for this baby and quarter
 * @param {string} babyId - Baby's unique ID
 * @param {number} quarterMonth - The quarter month (3, 6, 9, etc.)
 * @returns {Promise<boolean>} True if already shown
 */
export const hasRecapBeenShown = async (babyId, quarterMonth) => {
  try {
    const key = getRecapStorageKey(babyId, quarterMonth);
    const shown = await AsyncStorage.getItem(key);
    return shown === "true";
  } catch (error) {
    console.error("Error checking recap shown status:", error);
    return false;
  }
};

/**
 * Mark the quarterly recap as shown for this baby and quarter
 * @param {string} babyId - Baby's unique ID
 * @param {number} quarterMonth - The quarter month (3, 6, 9, etc.)
 */
export const markRecapAsShown = async (babyId, quarterMonth) => {
  try {
    const key = getRecapStorageKey(babyId, quarterMonth);
    await AsyncStorage.setItem(key, "true");
  } catch (error) {
    console.error("Error marking recap as shown:", error);
  }
};

/**
 * Reset recap shown status (for testing purposes)
 * @param {string} babyId - Baby's unique ID
 * @param {number} quarterMonth - The quarter month (3, 6, 9, etc.)
 */
export const resetRecapShown = async (babyId, quarterMonth) => {
  try {
    const key = getRecapStorageKey(babyId, quarterMonth);
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error("Error resetting recap shown status:", error);
  }
};

/**
 * Clear all recap shown statuses (for testing purposes)
 */
export const clearAllRecapStatuses = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const recapKeys = keys.filter((key) => key.startsWith(RECAP_SHOWN_KEY));
    await AsyncStorage.multiRemove(recapKeys);
  } catch (error) {
    console.error("Error clearing recap statuses:", error);
  }
};

/**
 * Check if quarterly recap should be shown for a baby
 * @param {Object} baby - Baby object with id and birthDate
 * @returns {Promise<{shouldShow: boolean, quarterMonth: number|null}>}
 */
export const shouldShowQuarterlyRecap = async (baby) => {
  if (!baby || !baby.birthDate || !baby.id) {
    return { shouldShow: false, quarterMonth: null };
  }

  // Check if today is a quarter milestone day
  const quarterMonth = isQuarterMilestoneDay(baby.birthDate);

  if (!quarterMonth) {
    return { shouldShow: false, quarterMonth: null };
  }

  // Check if recap has already been shown for this quarter
  const alreadyShown = await hasRecapBeenShown(baby.id, quarterMonth);

  if (alreadyShown) {
    return { shouldShow: false, quarterMonth };
  }

  return { shouldShow: true, quarterMonth };
};

export default {
  calculateAgeInMonths,
  getQuarterMilestone,
  isQuarterMilestoneDay,
  hasRecapBeenShown,
  markRecapAsShown,
  resetRecapShown,
  clearAllRecapStatuses,
  shouldShowQuarterlyRecap,
};
