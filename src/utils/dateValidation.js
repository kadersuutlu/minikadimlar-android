// utils/dateValidation.js
// ============================================================
// Shared date validation helpers for all tracking screens.
// Import these into Growth, Health, Sleep, Nutrition, Diaper screens.
// ============================================================

/**
 * Returns today's date as "YYYY-MM-DD" in LOCAL time.
 * Using toISOString() would give UTC date which can be 1 day off.
 */
export const getLocalDateString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

/**
 * Converts a Date object to a local ISO datetime string: "YYYY-MM-DDTHH:mm:ss"
 * WITHOUT UTC offset — safe to send to backend that stores as-is.
 * Use this instead of date.toISOString() to avoid 1-day offset bugs.
 */
export const toLocalISOString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
};

/**
 * Validates a tracking date (YYYY-MM-DD string) against:
 *   - must not be in the future
 *   - must not be before baby's birth date (if provided)
 *
 * @param {string} dateStr    - The date to validate "YYYY-MM-DD"
 * @param {string} [birthDate]- Baby's birth date "YYYY-MM-DD" (optional)
 * @returns {string|null}     - Error message string, or null if valid
 */
export const validateTrackingDate = (dateStr, birthDate) => {
  if (!dateStr) return "Lütfen bir tarih seçin.";

  const todayStr = getLocalDateString();

  if (dateStr > todayStr) {
    return "Gelecek bir tarih seçemezsiniz.";
  }

  if (birthDate && dateStr < birthDate) {
    return "Seçilen tarih bebeğin doğum tarihinden önce olamaz.";
  }

  return null; // valid
};

/**
 * Validates a full datetime (Date object or ISO string) used for
 * sleep/nutrition/diaper records.
 *
 * @param {Date|string} datetime  - The datetime to validate
 * @param {string} [birthDate]    - Baby's birth date "YYYY-MM-DD" (optional)
 * @returns {string|null}
 */
export const validateTrackingDatetime = (datetime, birthDate) => {
  const date = typeof datetime === "string" ? new Date(datetime) : datetime;
  if (!date || isNaN(date.getTime())) return "Geçersiz tarih/saat.";

  const now = new Date();
  if (date > now) {
    return "Gelecek bir zaman seçemezsiniz.";
  }

  if (birthDate) {
    const birth = new Date(birthDate + "T00:00:00");
    if (date < birth) {
      return "Seçilen tarih bebeğin doğum tarihinden önce olamaz.";
    }
  }

  return null; // valid
};
