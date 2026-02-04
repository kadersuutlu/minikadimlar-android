// screens/CalendarScreen.js - DÜZELTILMIŞ VERSİYON
// ✅ Backend Calendar API format'ına göre düzenlendi

import React, {
  useRef,
  useCallback,
  useMemo,
  useState,
  useEffect,
} from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar as RNStatusBar,
  LogBox,
  useWindowDimensions,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import {
  ExpandableCalendar,
  AgendaList,
  CalendarProvider,
  LocaleConfig,
} from "react-native-calendars";
import { useAuth } from "../context/AuthContext";
import { useFocusEffect } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import { calendarAPI } from "../services/api";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing } from "../constants/Spacing";

// Utils
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
} from "../utils/responsive";

// Modal imports
import EventTypeModal from "../components/EventTypeModal";
import AddEventModal from "../components/AddEventModal";
import EventDetailModal from "../components/EventDetailModal";

// Icons
import Notification from "../../assets/icons/Notification.svg";
import PlusIcon from "../../assets/icons/LargeButtonDegrade.svg";

// ============================================
// ✅ RENKLER - İSTEKLERE GÖRE
// ============================================
const CATEGORY_COLORS = {
  REMINDER: "#9B87F5", // Mor
  APPOINTMENT: "#60A5FA", // Mavi
  DIAPER: "#FCD34D", // Sarı (gösterilmez ama renk var)
  NUTRITION: "#34D399", // Yeşil (gösterilmez ama renk var)
  SLEEP: "#A78BFA", // Lila (gösterilmez ama renk var)
  GROWTH: "#F472B6", // Pembe
  HEALTH: "#FB923C", // Turuncu
  FIRST_MOMENT: "#FCA5A5", // Açık kırmızı
};

const CATEGORY_LABELS = {
  REMINDER: "Hatırlatma",
  APPOINTMENT: "Randevu",
  DIAPER: "Bez Takibi",
  NUTRITION: "Beslenme Takibi",
  SLEEP: "Uyku Takibi",
  GROWTH: "Büyüme Takibi",
  HEALTH: "Sağlık Takibi",
  FIRST_MOMENT: "İlklerin Takibi",
};

LogBox.ignoreLogs(["VirtualizedLists should never be nested"]);

const _warn = console.warn;
console.warn = (...args) => {
  const arg = args[0];
  if (
    typeof arg === "string" &&
    arg.includes("VirtualizedLists should never be nested")
  )
    return;
  _warn(...args);
};

// Türkçe dil ayarları
LocaleConfig.locales["tr"] = {
  monthNames: [
    "Ocak",
    "Şubat",
    "Mart",
    "Nisan",
    "Mayıs",
    "Haziran",
    "Temmuz",
    "Ağustos",
    "Eylül",
    "Ekim",
    "Kasım",
    "Aralık",
  ],
  monthNamesShort: [
    "Oca",
    "Şub",
    "Mar",
    "Nis",
    "May",
    "Haz",
    "Tem",
    "Ağu",
    "Eyl",
    "Eki",
    "Kas",
    "Ara",
  ],
  dayNames: [
    "Pazar",
    "Pazartesi",
    "Salı",
    "Çarşamba",
    "Perşembe",
    "Cuma",
    "Cumartesi",
  ],
  dayNamesShort: ["PZR", "PZT", "SAL", "ÇAR", "PER", "CUM", "CMT"],
  today: "Bugün",
};
LocaleConfig.defaultLocale = "tr";

const MONTH_NAMES = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];

// SVG Arrow Components
const LeftArrowComponent = () => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
    <Path
      d="M15 19L8 12L15 5"
      stroke="#6366F1"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const RightArrowComponent = () => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 5L16 12L9 19"
      stroke="#6366F1"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// CALENDAR THEME
const CALENDAR_THEME = {
  backgroundColor: "#FFFFFF",
  calendarBackground: "#FAFAFA",
  selectedDayBackgroundColor: "#DFE9FF",
  selectedDayTextColor: "#6B7280",
  todayTextColor: "#6366F1",
  arrowColor: "#6366F1",
  monthTextColor: "#374151",
  textDayFontWeight: "400",
  textMonthFontWeight: "600",
  textDayHeaderFontWeight: "500",
  textDayFontSize: 14,
  textMonthFontSize: 16,
  textDayHeaderFontSize: 12,
  dayTextColor: "#6B7280",
  textDayHeaderColor: "#9CA3AF",
  textSectionTitleColor: "#374151",
};

const PROVIDER_THEME = {
  todayButtonTextColor: "#6366F1",
};

/**
 * ✅ ISO string'den saat:dakika formatına çevir
 */
const formatTimeFromISO = (isoString) => {
  try {
    if (!isoString) return "";
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return "";
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
  } catch (error) {
    console.error("❌ formatTimeFromISO hatası:", error);
    return "";
  }
};

const CalendarScreen = ({ navigation }) => {
  const { width, height } = useWindowDimensions();
  const { babies, addReminder, addAppointment, updateCalendarEvent } =
    useAuth();
  const calendarRef = useRef(null);

  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [calendarCache, setCalendarCache] = useState({});
  const [isLoadingDate, setIsLoadingDate] = useState(false);
  const [showEventTypeModal, setShowEventTypeModal] = useState(false);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [showEventDetailModal, setShowEventDetailModal] = useState(false);
  const [selectedEventType, setSelectedEventType] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [editEventData, setEditEventData] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchDayData = useCallback(
    async (dateString) => {
      if (!babies || babies.length === 0) {
        console.log("⚠️ Bebek yok, veri çekilmiyor");
        return;
      }

      const babyId = babies[0].id;

      if (calendarCache[dateString]) {
        console.log(`📦 Cache'den alındı: ${dateString}`);
        return;
      }

      setIsLoadingDate(true);
      console.log(`📅 Backend'den veri çekiliyor: ${dateString}`);

      try {
        const result = await calendarAPI.getDailySummary(babyId, dateString);

        if (result.success && result.data) {
          setCalendarCache((prev) => ({
            ...prev,
            [dateString]: result.data,
          }));
          console.log(`✅ Veri cache'e eklendi: ${dateString}`);
        } else {
          setCalendarCache((prev) => ({
            ...prev,
            [dateString]: { items: [] },
          }));
        }
      } catch (error) {
        console.error(`❌ Veri çekme hatası: ${dateString}`, error);
        setCalendarCache((prev) => ({
          ...prev,
          [dateString]: { items: [] },
        }));
      } finally {
        setIsLoadingDate(false);
      }
    },
    [babies, calendarCache],
  );

  useEffect(() => {
    if (selectedDate) {
      fetchDayData(selectedDate);
    }
  }, [selectedDate, refreshKey]);

  const prefetchMonth = useCallback(
    async (monthDate) => {
      if (!babies || babies.length === 0) return;

      const babyId = babies[0].id;
      const year = monthDate.getFullYear();
      const month = monthDate.getMonth();

      const startDate = new Date(year, month, 1);
      const endDate = new Date(year, month + 1, 0);

      console.log(`📅 Ay yükleniyor: ${MONTH_NAMES[month]} ${year}`);

      const promises = [];
      for (
        let d = new Date(startDate);
        d <= endDate;
        d.setDate(d.getDate() + 1)
      ) {
        const dateString = d.toISOString().split("T")[0];

        if (!calendarCache[dateString]) {
          promises.push(
            calendarAPI
              .getDailySummary(babyId, dateString)
              .then((result) => {
                if (result.success && result.data) {
                  return { date: dateString, data: result.data };
                }
                return { date: dateString, data: { items: [] } };
              })
              .catch(() => ({ date: dateString, data: { items: [] } })),
          );
        }
      }

      const results = await Promise.all(promises);

      const newCache = { ...calendarCache };
      results.forEach(({ date, data }) => {
        newCache[date] = data;
      });

      setCalendarCache(newCache);
      console.log(`✅ ${promises.length} gün cache'e eklendi`);
    },
    [babies, calendarCache],
  );

  useFocusEffect(
    useCallback(() => {
      if (selectedDate) {
        setCalendarCache((prev) => {
          const newCache = { ...prev };
          delete newCache[selectedDate];
          return newCache;
        });
        fetchDayData(selectedDate);
      }
    }, [selectedDate]),
  );

  /**
   * ✅ TAKVİM ÖNİZLEME (Renkli Çubuklar)
   * - SADECE: REMINDER, APPOINTMENT, GROWTH, HEALTH, FIRST_MOMENT
   * - REMINDER ve APPOINTMENT her zaman önce
   * - Maksimum 3 çubuk + "+X" gösterimi
   */
  const getCalendarPeriods = useCallback(
    (dateString) => {
      const dayData = calendarCache[dateString];

      if (
        !dayData ||
        !dayData.items ||
        !Array.isArray(dayData.items) ||
        dayData.items.length === 0
      ) {
        return [];
      }

      // ✅ Sadece gösterilecek kategoriler
      const PREVIEW_CATEGORIES = [
        "REMINDER",
        "APPOINTMENT",
        "GROWTH",
        "HEALTH",
        "FIRST_MOMENT",
      ];

      const previewItems = dayData.items
        .filter(
          (item) =>
            item && item.category && PREVIEW_CATEGORIES.includes(item.category),
        )
        .sort((a, b) => {
          // ✅ REMINDER ve APPOINTMENT her zaman önce
          const order = [
            "REMINDER",
            "APPOINTMENT",
            "GROWTH",
            "HEALTH",
            "FIRST_MOMENT",
          ];
          return order.indexOf(a.category) - order.indexOf(b.category);
        });

      if (previewItems.length === 0) {
        return [];
      }

      // ✅ İlk 3 tanesi görünür çubuklar
      const visibleItems = previewItems.slice(0, 3);
      const extraCount = previewItems.length - 3;

      const periods = visibleItems.map((item) => ({
        startingDay: true,
        endingDay: true,
        color: CATEGORY_COLORS[item.category] || "#9CA3AF",
      }));

      // ✅ 3'ten fazla varsa "+X" için gri çubuk ekle
      if (extraCount > 0) {
        periods.push({
          startingDay: true,
          endingDay: true,
          color: "#E5E7EB",
        });
      }

      return periods;
    },
    [calendarCache],
  );

  const markedDates = useMemo(() => {
    const marked = {};

    try {
      Object.keys(calendarCache).forEach((dateString) => {
        try {
          const periods = getCalendarPeriods(dateString);

          if (periods && periods.length > 0) {
            marked[dateString] = {
              periods: periods,
              marked: true,
            };
          }
        } catch (dateError) {
          console.error(`❌ markedDates hatası (${dateString}):`, dateError);
        }
      });

      if (selectedDate) {
        if (marked[selectedDate]) {
          marked[selectedDate] = {
            ...marked[selectedDate],
            selected: true,
            selectedColor: "#DFE9FF",
          };
        } else {
          marked[selectedDate] = {
            selected: true,
            selectedColor: "#DFE9FF",
          };
        }
      }

      return marked;
    } catch (error) {
      console.error("❌ markedDates global hatası:", error);
      return {};
    }
  }, [calendarCache, selectedDate, getCalendarPeriods]);

  /**
   * ✅ AGENDA LİSTESİ (Günün Detayları)
   * Backend format:
   * {
   *   category: "REMINDER" | "APPOINTMENT" | "GROWTH" | ...
   *   lines: ["Başlık", "Detay 1", "Detay 2"]
   *   events: [{ id, eventType, title, notes, date }] // REMINDER ve APPOINTMENT için
   * }
   */
  const agendaItems = useMemo(() => {
    const dayData = calendarCache[selectedDate];

    if (!dayData || !dayData.items || !Array.isArray(dayData.items)) {
      console.log(`⚠️ agendaItems: ${selectedDate} için veri yok`);
      return [];
    }

    const items = [];

    dayData.items.forEach((item) => {
      if (!item || !item.category) return;

      const category = item.category;
      const lines = Array.isArray(item.lines) ? item.lines : [];
      const events = Array.isArray(item.events) ? item.events : [];

      // ============================================
      // 1️⃣ HATIRLATMA (REMINDER)
      // ============================================
      if (category === "REMINDER" && events.length > 0) {
        events.forEach((event) => {
          if (!event || !event.id) return;

          items.push({
            id: event.id,
            category: "REMINDER",
            title: `Hatırlatma - ${event.title || ""}`,
            time: formatTimeFromISO(event.date),
            color: CATEGORY_COLORS.REMINDER,
            eventData: event,
          });
        });
      }

      // ============================================
      // 2️⃣ RANDEVU (APPOINTMENT)
      // ============================================
      else if (category === "APPOINTMENT" && events.length > 0) {
        events.forEach((event) => {
          if (!event || !event.id) return;

          items.push({
            id: event.id,
            category: "APPOINTMENT",
            title: event.title || "Randevu",
            time: formatTimeFromISO(event.date),
            color: CATEGORY_COLORS.APPOINTMENT,
            eventData: event,
          });
        });
      }

      // ============================================
      // 3️⃣ BÜYÜME TAKİBİ (GROWTH)
      // Backend: lines = ["Büyüme", "Kilo: 7.10 kg", "Boy: 62.5 cm"]
      // ============================================
      else if (category === "GROWTH" && lines.length > 1) {
        items.push({
          id: `growth_${selectedDate}`,
          category: "GROWTH",
          title: CATEGORY_LABELS.GROWTH,
          subtitle: lines.slice(1).join("\n"), // İlk satırı atla
          color: CATEGORY_COLORS.GROWTH,
        });
      }

      // ============================================
      // 4️⃣ BEZ TAKİBİ (DIAPER)
      // Backend: lines = ["Bez Değişimi", "3 adet"]
      // ============================================
      else if (category === "DIAPER" && lines.length > 1) {
        items.push({
          id: `diaper_${selectedDate}`,
          category: "DIAPER",
          title: CATEGORY_LABELS.DIAPER,
          subtitle: lines[1] || "", // "3 kere bez değiştirildi"
          color: CATEGORY_COLORS.DIAPER,
        });
      }

      // ============================================
      // 5️⃣ BESLENME TAKİBİ (NUTRITION)
      // Backend: lines = ["Beslenme", "Emzirme: 45 dk", "Biberon: 240 ml"]
      // ============================================
      else if (category === "NUTRITION" && lines.length > 1) {
        items.push({
          id: `nutrition_${selectedDate}`,
          category: "NUTRITION",
          title: CATEGORY_LABELS.NUTRITION,
          subtitle: lines.slice(1).join("\n"), // İlk satırı atla
          color: CATEGORY_COLORS.NUTRITION,
        });
      }

      // ============================================
      // 6️⃣ UYKU TAKİBİ (SLEEP)
      // Backend: lines = ["Uyku", "Toplam: 2 saat 15 dk"]
      // ============================================
      else if (category === "SLEEP" && lines.length > 1) {
        items.push({
          id: `sleep_${selectedDate}`,
          category: "SLEEP",
          title: CATEGORY_LABELS.SLEEP,
          subtitle: lines[1] || "", // "Toplam: 2 saat 15 dk uyudu"
          color: CATEGORY_COLORS.SLEEP,
        });
      }

      // ============================================
      // 7️⃣ SAĞLIK TAKİBİ (HEALTH)
      // Backend: lines = ["Sağlık", "Aşı"]
      // ============================================
      else if (category === "HEALTH" && lines.length > 1) {
        items.push({
          id: `health_${selectedDate}`,
          category: "HEALTH",
          title: CATEGORY_LABELS.HEALTH,
          subtitle: lines[1] || "", // "Bebeğim aşı oldu" vb.
          color: CATEGORY_COLORS.HEALTH,
        });
      }

      // ============================================
      // 8️⃣ İLKLERİN TAKİBİ (FIRST_MOMENT)
      // Backend: lines = ["İlk Anlar", "İlk Gülüş"]
      // ============================================
      else if (category === "FIRST_MOMENT" && lines.length > 1) {
        items.push({
          id: `moment_${selectedDate}`,
          category: "FIRST_MOMENT",
          title: CATEGORY_LABELS.FIRST_MOMENT,
          subtitle: lines[1] || "", // "İlk Gülüş"
          color: CATEGORY_COLORS.FIRST_MOMENT,
        });
      }
    });

    console.log(`📋 agendaItems for ${selectedDate}:`, items.length, "items");
    return items;
  }, [calendarCache, selectedDate]);

  const agendaSections = useMemo(() => {
    return [
      {
        title: selectedDate,
        data: agendaItems || [],
      },
    ];
  }, [agendaItems, selectedDate]);

  const renderHeader = useCallback((date) => {
    const month = date ? MONTH_NAMES[date.getMonth()] : "";
    const year = date ? date.getFullYear() : "";
    return (
      <View style={styles.calendarHeader}>
        <Text style={styles.calendarHeaderTitle}>{`${month} ${year}`}</Text>
      </View>
    );
  }, []);

  const renderArrow = useCallback((direction) => {
    if (direction === "left") return <LeftArrowComponent />;
    return <RightArrowComponent />;
  }, []);

  const handleDateChanged = useCallback(
    (date) => {
      if (date && typeof date === "string") {
        console.log(`📅 Tarih değişti: ${date}`);
        setSelectedDate(date);

        if (babies && babies.length > 0) {
          fetchDayData(date);
        }
      }
    },
    [babies, fetchDayData],
  );

  const renderSectionHeader = useCallback(
    ({ section }) => {
      try {
        const dateString = section?.title || selectedDate;

        if (!dateString || typeof dateString !== "string") {
          return (
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionDay}>-</Text>
              <Text style={styles.sectionMonth}>-</Text>
            </View>
          );
        }

        const parts = dateString.split("-");

        if (parts.length !== 3) {
          return (
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionDay}>?</Text>
              <Text style={styles.sectionMonth}>?</Text>
            </View>
          );
        }

        const [year, month, day] = parts;
        const monthNum = parseInt(month, 10);
        const dayNum = parseInt(day, 10);

        if (isNaN(monthNum) || isNaN(dayNum) || monthNum < 1 || monthNum > 12) {
          return (
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionDay}>!</Text>
              <Text style={styles.sectionMonth}>!</Text>
            </View>
          );
        }

        return (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionDay}>{dayNum}</Text>
            <Text style={styles.sectionMonth}>{MONTH_NAMES[monthNum - 1]}</Text>
          </View>
        );
      } catch (error) {
        console.error("❌ renderSectionHeader hatası:", error);
        return (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionDay}>X</Text>
            <Text style={styles.sectionMonth}>Hata</Text>
          </View>
        );
      }
    },
    [selectedDate],
  );

  // CalendarScreen.js içinde renderItem fonksiyonunu BUL ve DEĞİŞTİR:

  const renderItem = ({ item }) => {
    // ✅ TÜM kategoriler artık tıklanabilir
    const isClickable = true; // Hepsi tıklanabilir

    return (
      <TouchableOpacity
        style={styles.agendaItem}
        onPress={() => {
          // ✅ REMINDER ve APPOINTMENT → EventDetailModal
          if (item.category === "REMINDER" || item.category === "APPOINTMENT") {
            setSelectedEvent({
              ...item.eventData,
              type: item.category === "REMINDER" ? "hatirlatma" : "randevu",
              date: selectedDate, // ✅ Tarih ekle
            });
            setShowEventDetailModal(true);
          }
          // ✅ Diğer kategoriler → EventDetailModal (farklı UI)
          else {
            setSelectedEvent({
              id: item.id,
              category: item.category,
              type: item.category.toLowerCase(), // growth, health, vb.
              title: item.title,
              subtitle: item.subtitle,
              color: item.color,
              date: selectedDate, // ✅ Tarih ekle
            });
            setShowEventDetailModal(true);
          }
        }}
        activeOpacity={0.7}
      >
        <View style={[styles.agendaItemBar, { backgroundColor: item.color }]} />
        <View style={styles.agendaItemContent}>
          <View style={styles.agendaItemTitleRow}>
            <Text style={styles.agendaItemTitle}>{item.title}</Text>
            {item.time && (
              <Text style={styles.agendaItemTime}>{item.time}</Text>
            )}
          </View>
          {item.subtitle && (
            <Text style={styles.agendaItemSubtitle}>{item.subtitle}</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };
  const handleAddEvent = useCallback(() => {
    setEditEventData(null);
    setShowEventTypeModal(true);
  }, []);

  const handleEventTypeSelect = useCallback((type) => {
    setSelectedEventType(type);
    setShowEventTypeModal(false);
    setTimeout(() => setShowAddEventModal(true), 100);
  }, []);

  const handleSaveEvent = useCallback(
    async (eventData) => {
      try {
        if (eventData.isEdit && eventData.id) {
          const eventType =
            selectedEventType === "randevu" ? "appointments" : "reminders";
          await updateCalendarEvent(eventType, eventData.id, {
            title: eventData.title,
            note: eventData.note,
            date: eventData.date,
            time: eventData.time,
          });
        } else {
          if (selectedEventType === "randevu") {
            await addAppointment({
              title: eventData.title,
              note: eventData.note,
              date: eventData.date,
              time: eventData.time,
            });
          } else if (selectedEventType === "hatirlatma") {
            await addReminder({
              title: eventData.title,
              note: eventData.note,
              date: eventData.date,
              time: eventData.time,
            });
          }
        }

        setCalendarCache((prev) => {
          const newCache = { ...prev };
          delete newCache[eventData.date];
          return newCache;
        });

        setRefreshKey((prev) => prev + 1);
        setEditEventData(null);
      } catch (error) {
        console.error("Error saving event:", error);
      }
    },
    [selectedEventType, addAppointment, addReminder, updateCalendarEvent],
  );

  const handleCloseAddEventModal = useCallback(() => {
    setShowAddEventModal(false);
    setSelectedEventType(null);
    setEditEventData(null);
  }, []);

  const handleCloseEventDetailModal = useCallback(() => {
    setShowEventDetailModal(false);
    setSelectedEvent(null);
  }, []);

  const handleCloseEventTypeModal = useCallback(() => {
    setShowEventTypeModal(false);
  }, []);

  const handleEditEvent = useCallback((event) => {
    setSelectedEvent(null);
    setEditEventData(event);
    setSelectedEventType(event.type);
    setShowAddEventModal(true);
  }, []);

  const calendarThemeWithWeekend = useMemo(
    () => ({
      ...CALENDAR_THEME,
      "stylesheet.calendar.header": {
        dayTextAtIndex0: { color: "#E74C3C" },
        dayTextAtIndex5: { color: "#E74C3C" },
        dayTextAtIndex6: { color: "#E74C3C" },
      },
    }),
    [],
  );

  return (
    <View style={styles.container}>
      <RNStatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <LinearGradient
        colors={palette.gradients.gradient4 || ["#FDE0FF", "#D6E4FF"]}
        style={styles.gradientContainer}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        <SafeAreaView edges={["top"]} style={styles.safeAreaTop}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Takvim</Text>
            <TouchableOpacity
              style={styles.notificationButton}
              activeOpacity={0.7}
            >
              <Notification width={scale(32)} height={scale(32)} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <CalendarProvider
        date={selectedDate}
        onDateChanged={handleDateChanged}
        showTodayButton
        theme={PROVIDER_THEME}
      >
        <ExpandableCalendar
          renderHeader={renderHeader}
          renderArrow={renderArrow}
          ref={calendarRef}
          firstDay={1}
          markedDates={markedDates}
          markingType="multi-period"
          initialPosition={ExpandableCalendar.positions.OPEN}
          closeOnDayPress={false}
          theme={{
            ...calendarThemeWithWeekend,
            stylesheet: {
              ...calendarThemeWithWeekend.stylesheet,
              day: {
                basic: {
                  width: 32,
                  height: 32,
                  alignItems: "center",
                  justifyContent: "center",
                },
                text: {
                  marginTop: Platform.OS === "android" ? 4 : 6,
                  fontSize: 16,
                  fontFamily: "System",
                },
              },
            },
          }}
          calendarStyle={styles.calendar}
          disableArrowLeft={false}
          disableArrowRight={false}
          hideKnob={true}
          disablePan={true}
          onMonthChange={(month) => {
            const monthDate = new Date(month.year, month.month - 1, 1);
            prefetchMonth(monthDate);
          }}
        />
        <AgendaList
          sections={agendaSections}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          scrollEnabled={true}
          nestedScrollEnabled={true}
          keyExtractor={(item, index) => item?.id || `item-${index}`}
          contentContainerStyle={styles.agendaListContent}
        />
      </CalendarProvider>

      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.8}
        onPress={handleAddEvent}
      >
        <PlusIcon width={scale(51)} height={scale(51)} />
      </TouchableOpacity>

      <EventTypeModal
        visible={showEventTypeModal}
        onClose={handleCloseEventTypeModal}
        onSelectType={handleEventTypeSelect}
      />
      <AddEventModal
        visible={showAddEventModal}
        onClose={handleCloseAddEventModal}
        onSave={handleSaveEvent}
        eventType={selectedEventType}
        editData={editEventData}
      />
      <EventDetailModal
        visible={showEventDetailModal}
        onClose={handleCloseEventDetailModal}
        event={selectedEvent}
        onEdit={handleEditEvent}
      />
      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
    </View>
  );
};

export default CalendarScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  gradientContainer: {
    width: "100%",
    paddingBottom: VerticalSpacing.xl,
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
  },
  safeAreaTop: {
    flex: 0,
  },
  bottomSafeArea: {
    flex: 0,
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.sm,
    position: "relative",
  },
  headerTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
  },
  notificationButton: {
    padding: HorizontalSpacing.xs,
    marginRight: -HorizontalSpacing.xs,
    position: "absolute",
    right: HorizontalSpacing.md,
  },
  calendar: {
    paddingHorizontal: isSmallDevice
      ? HorizontalSpacing.xs
      : HorizontalSpacing.sm,
  },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: VerticalSpacing.sm,
    marginTop: VerticalSpacing.xs,
  },
  calendarHeaderTitle: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
  },
  section: {
    backgroundColor: "#f0f4f7",
    color: "#79838a",
    paddingTop: VerticalSpacing.md,
    paddingBottom: VerticalSpacing.xs,
    paddingHorizontal: HorizontalSpacing.md,
    fontSize: moderateScale(20),
    fontWeight: "bold",
  },
  sectionContainer: {
    backgroundColor: palette.background50 || "#FAFAFA",
    paddingTop: VerticalSpacing.md,
    paddingBottom: VerticalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.sm,
    alignItems: "flex-start",
  },
  sectionDay: {
    ...TextStyles.h4SemiBold,
    color: palette.gray500,
    lineHeight: moderateScale(32),
    fontSize: moderateScale(24),
  },
  sectionMonth: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray400,
    lineHeight: moderateScale(16),
    marginTop: VerticalSpacing["3xs"] || 2,
    fontSize: moderateScale(13),
  },
  agendaItem: {
    flexDirection: "row",
    backgroundColor: "transparent",
    borderRadius: 0,
    marginHorizontal: HorizontalSpacing.sm,
    marginVertical: 0,
    paddingVertical: VerticalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  agendaItemBar: {
    width: scale(3),
    borderRadius: 0,
    marginRight: HorizontalSpacing.sm,
    alignSelf: "stretch",
  },
  agendaItemContent: {
    flex: 1,
  },
  agendaItemTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  agendaItemTitle: {
    ...TextStyles.bodyMediumSemiBold,
    color: palette.gray500,
    flex: 1,
    fontSize: moderateScale(15),
  },
  agendaItemTime: {
    ...TextStyles.bodySmallMedium,
    color: palette.gray400,
    marginLeft: HorizontalSpacing.sm,
    fontSize: moderateScale(13),
  },
  agendaItemSubtitle: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray300,
    marginTop: VerticalSpacing["3xs"] || 2,
    lineHeight: 16,
    fontSize: moderateScale(12),
  },
  fab: {
    position: "absolute",
    right: HorizontalSpacing.lg,
    bottom: VerticalSpacing.xl,
    width: scale(56),
    height: scale(56),
    borderRadius: scale(28),
    justifyContent: "center",
    alignItems: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  agendaListContent: {
    paddingTop: VerticalSpacing.lg,
  },
});
