import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";

const CHANNEL_ID = "calendar-reminders";
const STORAGE_PREFIX = "calendarNotification:";

let initialized = false;

export const initializeCalendarNotifications = async () => {
  if (!initialized) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
    initialized = true;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Takvim Hatırlatıcıları",
      description: "Takvimde oluşturduğunuz hatırlatıcı ve randevular",
      importance: Notifications.AndroidImportance.HIGH,
      sound: "default",
      enableVibrate: true,
      vibrationPattern: [0, 250, 250, 250],
      showBadge: true,
    });
  }
};

export const ensureCalendarNotificationPermission = async () => {
  await initializeCalendarNotifications();

  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
};

export const cancelCalendarEventNotification = async (eventId) => {
  if (!eventId) return;

  const storageKey = `${STORAGE_PREFIX}${eventId}`;
  const notificationId = await AsyncStorage.getItem(storageKey);
  if (notificationId) {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    await AsyncStorage.removeItem(storageKey);
  }
};

export const scheduleCalendarEventNotification = async ({
  eventId,
  eventType,
  title,
  note,
  date,
}) => {
  try {
    const triggerDate = date instanceof Date ? date : new Date(date);
    if (!eventId || Number.isNaN(triggerDate.getTime())) {
      return { success: false, error: "Geçersiz bildirim bilgisi" };
    }
    if (triggerDate.getTime() <= Date.now()) {
      await cancelCalendarEventNotification(eventId);
      return { success: false, error: "Bildirim zamanı geçmişte" };
    }

    const hasPermission = await ensureCalendarNotificationPermission();
    if (!hasPermission) {
      return { success: false, error: "Bildirim izni verilmedi" };
    }

    await cancelCalendarEventNotification(eventId);

    const isAppointment =
      String(eventType).toLowerCase().includes("appointment") ||
      String(eventType).toLocaleLowerCase("tr-TR").includes("randevu");
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: isAppointment ? "Randevu zamanı" : "Hatırlatma zamanı",
        body: title || (isAppointment ? "Randevunuz var." : "Hatırlatıcınız var."),
        sound: "default",
        data: {
          eventId: String(eventId),
          eventType: isAppointment ? "APPOINTMENT" : "REMINDER",
          note: note || "",
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: Platform.OS === "android" ? CHANNEL_ID : undefined,
      },
    });

    await AsyncStorage.setItem(
      `${STORAGE_PREFIX}${eventId}`,
      notificationId,
    );
    return { success: true, notificationId };
  } catch (error) {
    console.warn("Takvim bildirimi planlanamadı:", error);
    return { success: false, error: error.message };
  }
};

