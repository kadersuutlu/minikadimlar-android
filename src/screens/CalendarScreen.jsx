import React, { useCallback, useMemo, useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar as RNStatusBar,
  LogBox,
  Alert,
  Platform,
  Linking,
} from "react-native";
import {
  Swipeable,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import {
  Calendar,
  LocaleConfig,
} from "react-native-calendars";
import { useAuth } from "../context/AuthContext";
import { useFocusEffect } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import { calendarAPI, eventsAPI } from "../services/api";
import {
  toLocalISOString,
  getLocalDayFromBackend,
} from "../utils/dateValidation";
import { buildHealthLinesFromRecords } from "../utils/calendarHealthLines";
import {
  checkNotificationPermission,
  requestNotificationPermission,
} from "../services/oneSignalService";
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing } from "../constants/Spacing";
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
} from "../utils/responsive";
import EventTypeModal from "../components/EventTypeModal";
import AddEventModal from "../components/AddEventModal";
import EventDetailModal from "../components/EventDetailModal";
import Notification from "../../assets/icons/Notification.svg";
import PlusIcon from "../../assets/icons/LargeButtonDegrade.svg";

const CATEGORY_COLORS = {
  REMINDER: "#DFE9FF",
  APPOINTMENT: "#FADEE3",
  DIAPER: "#D3C9C5",
  NUTRITION: "#D9B9DF",
  SLEEP: "#A5BFF3",
  GROWTH: "#9FA9F9",
  HEALTH: "#BFD9D3",
  FIRST_MOMENT: "#EEC093",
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

const PREVIEW_CATEGORIES = [
  "REMINDER",
  "APPOINTMENT",
  "GROWTH",
  "HEALTH",
  "FIRST_MOMENT",
];

const AGENDA_ORDER = [
  "REMINDER",
  "APPOINTMENT",
  "GROWTH",
  "HEALTH",
  "FIRST_MOMENT",
  "SLEEP",
  "NUTRITION",
  "DIAPER",
];

const HEALTH_TEXT_MAP = {
  tooth: "Bebeğimin dişi çıktı",
  fever: "Bebeğimin ateşi çıktı",
  vaccine: "Bebeğim aşı oldu",
  medicine: "Bebeğim ilaca başladı",
  aşı: "Bebeğim aşı oldu",
  ateş: "Bebeğimin ateşi çıktı",
  diş: "Bebeğimin dişi çıktı",
  ilaç: "Bebeğim ilaca başladı",
  "bebeğim ilacını aldı": "Bebeğim ilaca başladı",
};

const isHealthCategory = (category) => {
  if (!category) return false;
  const upper = String(category).toUpperCase().trim();
  return (
    upper === "HEALTH" ||
    upper === "HEALTH_TRACKING" ||
    upper === "MEDICINE" ||
    upper === "VACCINE" ||
    upper === "TOOTH" ||
    upper === "FEVER" ||
    upper === "AŞI" ||
    upper === "İLAÇ" ||
    upper === "DİŞ" ||
    upper === "ATEŞ"
  );
};

const normalizeCategory = (category) => {
  if (!category) return "";
  const upper = String(category).toUpperCase().trim();
  if (isHealthCategory(upper)) return "HEALTH";
  return upper;
};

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

LogBox.ignoreLogs(["VirtualizedLists should never be nested"]);

LocaleConfig.locales["tr"] = {
  monthNames: MONTH_NAMES,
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

const getTodayString = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

const formatTimeFromISO = (isoString) => {
  try {
    if (!isoString) return "";
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return "";
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  } catch {
    return "";
  }
};

const parseNutritionLine = (line) => {
  if (!line) return line;
  const breastMatch = line.match(/Total\s+(\d+)\s+minutes?\s+breast/i);
  if (breastMatch) return `Toplam ${breastMatch[1]} dakika emzirildi`;
  const bottleMatch = line.match(/Total\s+(\d+(?:[.,]\d+)?)\s*ml\s+bottle/i);
  if (bottleMatch) return `Toplam ${bottleMatch[1]} ml biberonla beslendi`;
  const breastTrMatch = line.match(/Emzirme:\s*(\d+)\s*(dk|dak|min)/i);
  if (breastTrMatch) return `Toplam ${breastTrMatch[1]} dakika emzirildi`;
  const bottleTrMatch = line.match(/Biberon:\s*(\d+)\s*ml/i);
  if (bottleTrMatch) return `Toplam ${bottleTrMatch[1]} ml biberonla beslendi`;
  return line;
};

const parseSleepLine = (line) => {
  if (!line) return line;
  const sleepMatch = line.match(/(\d+)\s*h\s*(\d+)?\s*min(?:\s+slept)?/i);
  if (sleepMatch) {
    const hours = sleepMatch[1];
    const mins = sleepMatch[2] || "0";
    return `Toplam ${hours} saat ${mins} dakika uyudu`;
  }
  const hoursOnlyMatch = line.match(/(\d+)\s*h(?:\s+slept)?/i);
  if (hoursOnlyMatch) return `Toplam ${hoursOnlyMatch[1]} saat uyudu`;
  const minsOnlyMatch = line.match(/(\d+)\s*min(?:\s+slept)?/i);
  if (minsOnlyMatch) return `Toplam ${minsOnlyMatch[1]} dakika uyudu`;
  const cleaned = line.replace(/^Toplam:\s*/i, "").trim();
  return cleaned ? `Toplam ${cleaned} uyudu` : line;
};

const parseGrowthLine = (line) => {
  if (!line) return line;
  const weightMatch = line.match(/Weight:\s*([\d.,]+)\s*kg/i);
  if (weightMatch) return `Ağırlık: ${weightMatch[1]} kg`;
  const heightMatch = line.match(/Height:\s*([\d.,]+)\s*cm/i);
  if (heightMatch) return `Boy: ${heightMatch[1]} cm`;
  const headMatch = line.match(/Head\s+circumference:\s*([\d.,]+)\s*cm/i);
  if (headMatch) return `Baş çevresi: ${headMatch[1]} cm`;
  return line;
};

const parseHealthLine = (line) => {
  if (!line) return "";
  const lower = line.toLowerCase().trim();
  if (HEALTH_TEXT_MAP[lower]) return HEALTH_TEXT_MAP[lower];
  if (lower.includes("tooth") || lower.includes("diş"))
    return HEALTH_TEXT_MAP.tooth;
  if (lower.includes("fever") || lower.includes("ateş"))
    return HEALTH_TEXT_MAP.fever;
  if (
    lower.includes("vaccine") ||
    lower.includes("vaccin") ||
    lower.includes("aşı")
  )
    return HEALTH_TEXT_MAP.vaccine;
  if (
    lower.includes("medicine") ||
    lower.includes("ilaç") ||
    lower.includes("ilac") ||
    lower.includes("drug")
  )
    return HEALTH_TEXT_MAP.medicine;
  return line;
};

const LeftArrow = () => (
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
const RightArrow = () => (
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

const DeleteIcon = ({ size = 24, color = "#FFFFFF" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 5.98C17.67 5.65 14.32 5.48 10.98 5.48C9 5.48 7.02 5.58 5.04 5.78L3 5.98"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M8.5 4.97L8.72 3.66C8.88 2.71 9 2 10.69 2H13.31C15 2 15.13 2.75 15.28 3.67L15.5 4.97"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M18.85 9.14L18.2 19.21C18.09 20.78 18 22 15.21 22H8.79C6 22 5.91 20.78 5.8 19.21L5.15 9.14"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M10.33 16.5H13.66"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M9.5 12.5H14.5"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const EditIcon = ({ size = 22, color = "#FFFFFF" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M13.26 3.6L5.05 12.29C4.74 12.62 4.44 13.27 4.38 13.72L4.01 16.96C3.88 18.13 4.72 18.93 5.88 18.73L9.1 18.18C9.55 18.1 10.18 17.77 10.49 17.43L18.7 8.74C20.12 7.24 20.76 5.53 18.55 3.44C16.35 1.37 14.68 2.1 13.26 3.6Z"
      stroke={color}
      strokeWidth="1.5"
      strokeMiterlimit="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M11.89 5.05C12.32 7.81 14.56 9.92 17.34 10.2"
      stroke={color}
      strokeWidth="1.5"
      strokeMiterlimit="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M3 22H21"
      stroke={color}
      strokeWidth="1.5"
      strokeMiterlimit="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CALENDAR_THEME = {
  backgroundColor: "#FFFFFF",
  calendarBackground: "#FFFFFF",
  selectedDayBackgroundColor: "#DFE9FF",
  selectedDayTextColor: "#363F48",
  todayTextColor: "#6781F5",
  arrowColor: "#6781F5",
  monthTextColor: "#363F48",
  textDayFontWeight: "400",
  textMonthFontWeight: "600",
  textDayHeaderFontWeight: "500",
  textDayFontSize: 14,
  textMonthFontSize: 16,
  textDayHeaderFontSize: 12,
  dayTextColor: "#363F48",
  textSectionTitleColor: "#868C91",
};

const CalendarScreen = ({ navigation }) => {
  const {
    babies,
    activeBabyId,
    activeBaby,
    selectBaby,
    addReminder,
    addAppointment,
    deleteCalendarEvent,
    getUnreadNotificationCount,
    getHealthRecordsByBaby,
    registerDeviceToken,
  } = useAuth();
  const todayStr = getTodayString();

  const currentBaby = activeBaby || babies?.[0] || null;
  const currentBabyId = currentBaby?.id;

  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [calendarCache, setCalendarCache] = useState({});
  const [healthRecordsMap, setHealthRecordsMap] = useState({});
  const [showEventTypeModal, setShowEventTypeModal] = useState(false);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [showEventDetailModal, setShowEventDetailModal] = useState(false);
  const [selectedEventType, setSelectedEventType] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [detailInitialConfirmDelete, setDetailInitialConfirmDelete] = useState(false);
  const [editEventData, setEditEventData] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [calendarErrorDates, setCalendarErrorDates] = useState({});
  const swipeableRefs = useRef({});

  const loadHealthRecords = useCallback(async () => {
    if (!currentBabyId || !getHealthRecordsByBaby) return;
    try {
      const res = await getHealthRecordsByBaby(currentBabyId);
      if (res?.success && Array.isArray(res.records)) {
        let list = res.records;
        if (list[0]?.data && Array.isArray(list[0].data)) {
          list = list[0].data;
        }
        const map = {};
        list.forEach((rec) => {
          if (!rec?.trackingDate) return;
          // UTC gününü değil lokal günü al (9 Ekim kaydı 8 Ekim'e düşmesin)
          const ds = getLocalDayFromBackend(String(rec.trackingDate));
          if (!ds) return;
          if (!map[ds]) map[ds] = [];
          map[ds].push(rec);
        });
        setHealthRecordsMap(map);
      }
    } catch (e) {
      console.warn("⚠️ Takvim sağlık kayıtları alınamadı:", e);
    }
  }, [currentBabyId, getHealthRecordsByBaby]);

  const loadDate = useCallback(
    async (dateStr, forceRefresh = false) => {
      if (!currentBabyId) return;
      if (!forceRefresh && calendarCache[dateStr + "_loaded"]) return;
      try {
        const result = await calendarAPI.getDailySummary(currentBabyId, dateStr);
        if (result.success && result.data) {
          setCalendarCache((prev) => ({
            ...prev,
            [dateStr]: result.data,
            [dateStr + "_loaded"]: true,
          }));
          setCalendarErrorDates((prev) => {
            const n = { ...prev };
            delete n[dateStr];
            return n;
          });
        } else {
          setCalendarCache((prev) => ({
            ...prev,
            [dateStr]: { items: [] },
            [dateStr + "_loaded"]: true,
          }));
          setCalendarErrorDates((prev) => ({ ...prev, [dateStr]: true }));
          console.warn("⚠️ Takvim verileri alınamadı:", result?.error);
        }
      } catch (e) {
        setCalendarCache((prev) => ({
          ...prev,
          [dateStr]: { items: [] },
          [dateStr + "_loaded"]: true,
        }));
        setCalendarErrorDates((prev) => ({ ...prev, [dateStr]: true }));
        console.warn("⚠️ loadDate exception:", e);
      }
    },
    [currentBabyId, calendarCache],
  );

  useEffect(() => {
    setCalendarCache({});
    setHealthRecordsMap({});
  }, [currentBabyId]);

  useEffect(() => {
    loadDate(selectedDate);
    loadHealthRecords();
  }, [selectedDate, refreshKey, loadHealthRecords, currentBabyId]);

  useFocusEffect(
    useCallback(() => {
      loadDate(selectedDate, true);
      loadHealthRecords();
    }, [selectedDate, loadHealthRecords, currentBabyId]),
  );

  const prefetchMonth = useCallback(
    async (monthDate) => {
      if (!currentBabyId) return;
      const year = monthDate.getFullYear();
      const month = monthDate.getMonth();
      const days = new Date(year, month + 1, 0).getDate();
      const promises = [];
      for (let i = 1; i <= days; i++) {
        const ds = `${year}-${String(month + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`;
        if (!calendarCache[ds + "_loaded"]) {
          promises.push(
            calendarAPI
              .getDailySummary(currentBabyId, ds)
              .then((r) => ({
                ds,
                data: r.success && r.data ? r.data : { items: [] },
              }))
              .catch(() => ({ ds, data: { items: [] } })),
          );
        }
      }
      const results = await Promise.all(promises);
      const entries = {};
      results.forEach(({ ds, data }) => {
        entries[ds] = data;
        entries[ds + "_loaded"] = true;
      });
      setCalendarCache((prev) => ({ ...prev, ...entries }));
    },
    [currentBabyId, calendarCache],
  );

  const getCalendarDots = useCallback(
    (ds) => {
      const d = calendarCache[ds];
      let items = (d?.items || [])
        .filter((i) => {
          const cat = normalizeCategory(i?.category);
          return PREVIEW_CATEGORIES.includes(cat);
        })
        .sort(
          (a, b) =>
            AGENDA_ORDER.indexOf(normalizeCategory(a.category)) -
            AGENDA_ORDER.indexOf(normalizeCategory(b.category)),
        );

      const hasHealthInBackend = items.some((i) =>
        isHealthCategory(i?.category),
      );
      if (!hasHealthInBackend && healthRecordsMap[ds]?.length) {
        items = [...items, { category: "HEALTH" }];
      }

      if (!items.length) return [];

      return items.slice(0, 3).map((i, idx) => {
        const cat = normalizeCategory(i.category);
        return {
          key: `${cat}_${idx}`,
          color: CATEGORY_COLORS[cat] || "#9CA3AF",
        };
      });
    },
    [calendarCache, healthRecordsMap],
  );

  const markedDates = useMemo(() => {
    const m = {};
    Object.keys(calendarCache).forEach((k) => {
      if (k.endsWith("_loaded")) return;
      const dots = getCalendarDots(k);
      if (dots.length) m[k] = { dots };
    });
    // healthRecordsMap içindeki günleri de ekle (backend yüklenmemiş veya boş olsa bile dot çıksın)
    Object.keys(healthRecordsMap).forEach((k) => {
      if (!m[k]) {
        const dots = getCalendarDots(k);
        if (dots.length) m[k] = { dots };
      }
    });
    m[selectedDate] = {
      ...(m[selectedDate] || {}),
      selected: true,
      selectedColor: "#DFE9FF",
      dots: m[selectedDate]?.dots || [],
    };
    return m;
  }, [calendarCache, selectedDate, getCalendarDots, healthRecordsMap]);

  const agendaItems = useMemo(() => {
    const dayData = calendarCache[selectedDate];
    const rawItems = dayData?.items || [];
    const localHealthRecords = healthRecordsMap[selectedDate] || [];

    if (!rawItems.length && !localHealthRecords.length) return [];

    const sorted = [...rawItems].sort((a, b) => {
      const ai = AGENDA_ORDER.indexOf(normalizeCategory(a.category));
      const bi = AGENDA_ORDER.indexOf(normalizeCategory(b.category));
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    });

    const items = [];
    sorted.forEach((item) => {
      if (!item?.category) return;
      const { category, lines = [], events = [] } = item;

      const cat = normalizeCategory(category);
      if (cat === "REMINDER" || cat === "APPOINTMENT") {
        events.forEach((ev) => {
          const evId = ev?.id || ev?.eventId || ev?._id;
          if (!evId) return;
          const time =
            ev.time && String(ev.time).length >= 4
              ? String(ev.time).slice(0, 5)
              : formatTimeFromISO(ev.date) || "";
          items.push({
            id: String(evId),
            category: cat,
            title:
              cat === "REMINDER"
                ? `Hatırlatma - ${ev.title || ""}`
                : `Randevu - ${ev.title || "Randevu"}`,
            time,
            note: ev.note || ev.notes || "",
            color: CATEGORY_COLORS[cat],
            eventData: { ...ev, id: evId },
          });
        });
      } else if (category === "GROWTH") {
        items.push({
          id: `GROWTH_${selectedDate}`,
          category,
          title: CATEGORY_LABELS.GROWTH,
          subtitleLines: lines.slice(1).filter(Boolean).map(parseGrowthLine),
          color: CATEGORY_COLORS.GROWTH,
        });
      } else if (category === "DIAPER") {
        const match = (lines[1] || "").match(/(\d+)/);
        items.push({
          id: `DIAPER_${selectedDate}`,
          category,
          title: CATEGORY_LABELS.DIAPER,
          subtitleLines: match ? [`${match[1]} kere bez değiştirildi`] : [],
          color: CATEGORY_COLORS.DIAPER,
        });
      } else if (category === "NUTRITION") {
        items.push({
          id: `NUTRITION_${selectedDate}`,
          category,
          title: CATEGORY_LABELS.NUTRITION,
          subtitleLines: lines.slice(1).filter(Boolean).map(parseNutritionLine),
          color: CATEGORY_COLORS.NUTRITION,
        });
      } else if (category === "SLEEP") {
        const d = lines[1] ? parseSleepLine(lines[1]) : null;
        items.push({
          id: `SLEEP_${selectedDate}`,
          category,
          title: CATEGORY_LABELS.SLEEP,
          subtitleLines: d ? [d] : [],
          color: CATEGORY_COLORS.SLEEP,
        });
      } else if (isHealthCategory(category)) {
        let subtitleLines = [];
        if (lines.length > 1) {
          subtitleLines = lines.slice(1).filter(Boolean).map(parseHealthLine);
        } else if (lines.length === 1) {
          subtitleLines = lines.filter(Boolean).map(parseHealthLine);
        }
        // Saat kart başlığında değil, ait olduğu satırın altında gösterilir
        // (tek bir kart saati hangi kayda ait olduğu belli olmuyordu).
        if (events.length > 0) {
          events.forEach((ev) => {
            const text = ev.title || ev.note || ev.notes || ev.category;
            if (text) subtitleLines.push(parseHealthLine(text));
            const t = ev.time || formatTimeFromISO(ev.date);
            if (t && t !== "00:00") subtitleLines.push(`Saat: ${t}`);
          });
        }
        items.push({
          id: `HEALTH_${selectedDate}`,
          category: "HEALTH",
          title: CATEGORY_LABELS.HEALTH,
          time: "",
          subtitleLines: Array.from(new Set(subtitleLines.filter(Boolean))),
          color: CATEGORY_COLORS.HEALTH,
        });
      } else if (category === "FIRST_MOMENT") {
        items.push({
          id: `FIRST_MOMENT_${selectedDate}`,
          category,
          title: CATEGORY_LABELS.FIRST_MOMENT,
          subtitleLines: lines.slice(1).filter(Boolean),
          color: CATEGORY_COLORS.FIRST_MOMENT,
        });
      }
    });

    // Sağlık takibi kayıtları (Aşı, İlaç vb.) ile takvim verilerini zenginleştir
    if (localHealthRecords.length > 0) {

      // DAYDETAIL-012..015: Kayıt bazlı (ID'li) liste varsa sağlık satırları
      // YALNIZCA ondan üretilir; takvim özet API'sinin aynı kayıtlar için
      // döndüğü satırlar eklenmez (aksi halde tek kayıt iki satır oluyordu).
      // Metin, kullanıcı notu değil kategorinin sabit log metnidir.
      const recordLines = buildHealthLinesFromRecords(
        localHealthRecords,
        (category) =>
          HEALTH_TEXT_MAP[String(category || "").toLowerCase()] ||
          "Sağlık Kaydı",
        // Saat yalnızca ilaç kaydında seçiliyor; diğer kategoriler 00:00 kaydedilir
        (record) => {
          if (String(record.category || "").toLowerCase() !== "medicine") {
            return null;
          }
          const t = formatTimeFromISO(record.trackingDate);
          return t ? `İlaç saati: ${t}` : null;
        },
      );

      const existingHealthIndex = items.findIndex(
        (i) => i.category === "HEALTH",
      );
      if (existingHealthIndex !== -1) {
        const existing = items[existingHealthIndex];
        items[existingHealthIndex] = {
          ...existing,
          time: "",
          subtitleLines: recordLines,
        };
      } else {
        items.push({
          id: `HEALTH_${selectedDate}`,
          category: "HEALTH",
          title: CATEGORY_LABELS.HEALTH,
          time: "",
          subtitleLines: recordLines,
          color: CATEGORY_COLORS.HEALTH,
        });
      }
    }

    return items;
  }, [calendarCache, selectedDate, healthRecordsMap]);

  const agendaSections = useMemo(
    () => [
      {
        title: selectedDate,
        data: agendaItems.length
          ? agendaItems
          : [{ id: "empty", isEmpty: true }],
      },
    ],
    [agendaItems, selectedDate],
  );

  const renderCalendarHeader = useCallback(
    (date) => (
      <View style={styles.calendarHeader}>
        <Text style={styles.calendarHeaderTitle}>
          {date ? `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}` : ""}
        </Text>
      </View>
    ),
    [],
  );

  const handleDayPress = useCallback(
    (day) => {
      const ds = day?.dateString;
      if (ds && ds !== selectedDate) setSelectedDate(ds);
    },
    [selectedDate],
  );

  const handleDateChanged = useCallback(
    (date) => {
      if (date && date !== selectedDate) setSelectedDate(date);
    },
    [selectedDate],
  );

  const handleEditEvent = useCallback((event) => {
    setSelectedEvent(null);
    setEditEventData({
      ...event,
      title: event.title?.replace(/^Hatırlatma - /, "") || "",
    });
    setSelectedEventType(
      event.type === "hatirlatma" ? "hatirlatma" : "randevu",
    );
    setTimeout(() => setShowAddEventModal(true), 100);
  }, []);

  const renderItem = useCallback(
    ({ item }) => {
      if (item.isEmpty) {
        return (
          <View
            testID="calendar_empty_day"
            accessibilityLabel="calendar_empty_day"
            style={styles.emptyDay}
          >
            {calendarErrorDates[selectedDate] ? (
              <>
                <Text style={styles.emptyDayText}>
                  Takvim verileri yüklenirken bir sorun oluştu
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setCalendarErrorDates((prev) => {
                      const n = { ...prev };
                      delete n[selectedDate];
                      return n;
                    });
                    setCalendarCache((prev) => {
                      const n = { ...prev };
                      delete n[selectedDate];
                      delete n[selectedDate + "_loaded"];
                      return n;
                    });
                    setRefreshKey((p) => p + 1);
                  }}
                  style={styles.retryButton}
                >
                  <Text style={styles.retryButtonText}>Tekrar Dene</Text>
                </TouchableOpacity>
              </>
            ) : (
              <Text style={styles.emptyDayText}>Bu gün için etkinlik yok</Text>
            )}
          </View>
        );
      }
      const itemCat = normalizeCategory(item.category);
      const isReminder = itemCat === "REMINDER";
      const isAppointment = itemCat === "APPOINTMENT";
      const isEditable = isReminder || isAppointment;
      const evId = item.eventData?.id || item.eventData?.eventId || item.id;
      const editableEventObj = isEditable
        ? {
            ...item.eventData,
            id: evId,
            type: isReminder ? "hatirlatma" : "randevu",
            date: selectedDate,
            time: item.time,
            note: item.note,
            title:
              item.eventData?.title ||
              item.title.replace(/^Hatırlatma - /, ""),
          }
        : null;

      const cardContent = (
        <TouchableOpacity
          testID={`calendar_event_item_${item.id}`}
          accessibilityLabel={`calendar_event_item_${item.id}`}
          style={styles.agendaItem}
          activeOpacity={0.7}
          onPress={() => {
            setDetailInitialConfirmDelete(false);
            setSelectedEvent(
              isEditable
                ? editableEventObj
                : {
                    id: item.id,
                    category: item.category,
                    type: item.category.toLowerCase(),
                    title: item.title,
                    subtitleLines: item.subtitleLines,
                    color: item.color,
                    date: selectedDate,
                    time: item.time,
                  },
            );
            setShowEventDetailModal(true);
          }}
        >
          <View
            style={[styles.agendaItemBar, { backgroundColor: item.color }]}
          />
          <View style={styles.agendaItemContent}>
            <Text style={styles.agendaItemTitle}>{item.title}</Text>
            {item.time ? (
              <Text style={styles.agendaItemTime}>{item.time}</Text>
            ) : null}
            {item.subtitleLines?.map((line, idx) => (
              <Text key={idx} style={styles.agendaItemSubtitle}>
                {line}
              </Text>
            ))}
            {item.note ? (
              <Text style={styles.agendaItemSubtitle}>{item.note}</Text>
            ) : null}
          </View>
        </TouchableOpacity>
      );

      if (!isEditable) {
        return cardContent;
      }

      return (
        <Swipeable
          ref={(ref) => {
            swipeableRefs.current[item.id] = ref;
          }}
          renderRightActions={() => (
            <View style={styles.rightActionsContainer}>
              <TouchableOpacity
                testID={`calendar_event_edit_button_${item.id}`}
                accessibilityLabel={`calendar_event_edit_button_${item.id}`}
                style={styles.editAction}
                activeOpacity={0.8}
                onPress={() => {
                  Object.values(swipeableRefs.current).forEach((r) =>
                    r?.close(),
                  );
                  handleEditEvent(editableEventObj);
                }}
              >
                <EditIcon size={scale(20)} color={palette.white} />
                <Text style={styles.actionText}>Düzenle</Text>
              </TouchableOpacity>
              <TouchableOpacity
                testID={`calendar_event_delete_button_${item.id}`}
                accessibilityLabel={`calendar_event_delete_button_${item.id}`}
                style={styles.deleteAction}
                activeOpacity={0.8}
                onPress={() => {
                  Object.values(swipeableRefs.current).forEach((r) =>
                    r?.close(),
                  );
                  setDetailInitialConfirmDelete(true);
                  setSelectedEvent(editableEventObj);
                  setShowEventDetailModal(true);
                }}
              >
                <DeleteIcon size={scale(20)} color={palette.white} />
                <Text style={styles.actionText}>Sil</Text>
              </TouchableOpacity>
            </View>
          )}
          rightThreshold={40}
          overshootRight={false}
        >
          {cardContent}
        </Swipeable>
      );
    },
    [selectedDate, handleEditEvent],
  );

  const handleSaveEvent = useCallback(
    async (eventData) => {
      try {
        let result;

        // eventData.date = "2026-03-05", eventData.time = "14:30"
        // Bunları LOCAL Date objesine çevir, sonra toLocalISOString ile
        // "+03:00" suffix'li ISO string'e dönüştür
        const [y, m, d] = eventData.date.split("-").map((n) => parseInt(n, 10));
        const [hh = "00", mm = "00"] = (eventData.time || "00:00").split(":");
        const localDt = new Date(
          y,
          m - 1,
          d,
          parseInt(hh, 10),
          parseInt(mm, 10),
          0,
          0,
        );
        const isoWithOffset = toLocalISOString(localDt);
        // → "2026-03-05T14:30:00+03:00"

        if (eventData.isEdit && eventData.id) {
          const noteValue = eventData.note?.trim() || "";
          const payload = {
            title: eventData.title || "",
            date: isoWithOffset, // ✅ +03:00 suffix ile
            ...(noteValue ? { notes: noteValue } : {}),
          };
          result = await eventsAPI.updateEvent(eventData.id, payload);
          if (!result.success) {
            console.error("❌ Güncelleme hatası:", result.error);
            Alert.alert(
              "Güncelleme Başarısız",
              result?.error || "Etkinlik güncellenirken bir hata oluştu.",
            );
            return;
          }
        } else {
          const babyId = currentBabyId || activeBabyId || babies?.[0]?.id;
          const noteValue = eventData.note?.trim() || "";

          // Artık date+time birleştirmeye gerek yok, isoWithOffset hazır
          // AuthContext helper'ına string olarak gönder
          const payload = {
            title: eventData.title,
            dateIso: isoWithOffset, // ✅ hazır ISO, AuthContext yeniden birleştirmesin
            babyId,
            ...(noteValue ? { note: noteValue } : {}),
          };

          if (selectedEventType === "randevu") {
            result = await addAppointment(payload);
          } else if (selectedEventType === "hatirlatma") {
            result = await addReminder(payload);
          }

          if (!result || !result.success) {
            console.error("❌ Kayıt hatası:", result?.error);
            Alert.alert(
              "Kayıt Başarısız",
              result?.error ||
                "Etkinlik kaydedilirken bir hata oluştu. Lütfen tekrar deneyin.",
            );
            return;
          }
        }

        const oldEditDate = editEventData?.date;
        setEditEventData(null);

        try {
          const targetBabyId = currentBabyId || activeBabyId || babies?.[0]?.id;
          if (oldEditDate && oldEditDate !== eventData.date) {
            const oldCalResult = await calendarAPI.getDailySummary(
              targetBabyId,
              oldEditDate,
            );
            if (oldCalResult.success && oldCalResult.data) {
              setCalendarCache((prev) => ({
                ...prev,
                [oldEditDate]: oldCalResult.data,
                [oldEditDate + "_loaded"]: true,
              }));
            }
          }
          const calResult = await calendarAPI.getDailySummary(
            targetBabyId,
            eventData.date,
          );
          if (calResult.success && calResult.data) {
            setCalendarCache((prev) => ({
              ...prev,
              [eventData.date]: calResult.data,
              [eventData.date + "_loaded"]: true,
            }));
            // selectedDate güncellenmiş veriyi hemen görsün
            setRefreshKey((p) => p + 1);
          } else {
            setCalendarCache((prev) => {
              const n = { ...prev };
              delete n[eventData.date];
              delete n[eventData.date + "_loaded"];
              return n;
            });
            setRefreshKey((p) => p + 1);
            Alert.alert(
              "Kayıt Eklendi",
              "Etkinliğiniz başarıyla kaydedildi ancak takvim verileri şu an güncellenemedi. Sayfayı yenilemek için başka bir tarihe gidip gelebilirsiniz.",
            );
          }
        } catch (calError) {
          setCalendarCache((prev) => {
            const n = { ...prev };
            delete n[eventData.date];
            delete n[eventData.date + "_loaded"];
            return n;
          });
          setRefreshKey((p) => p + 1);
          Alert.alert(
            "Kayıt Eklendi",
            "Etkinliğiniz başarıyla kaydedildi ancak takvim verileri şu an güncellenemedi. Sayfayı yenilemek için başka bir tarihe gidip gelebilirsiniz.",
          );
        }
        if (
          selectedEventType === "hatirlatma" ||
          selectedEventType === "randevu"
        ) {
          try {
            const hasPermission = await checkNotificationPermission();
            if (!hasPermission) {
              Alert.alert(
                "Bildirim İzni Gerekli",
                "Hatırlatıcı zamanında bildirim alabilmek için bildirim iznine ihtiyaç var. İzin verilmezse etkinlik kaydedilir ancak cihazınıza bildirim iletilmez.",
                [
                  {
                    text: "Bildirimsiz Kaydet",
                    style: "cancel",
                    onPress: () => {
                      Alert.alert(
                        "Hatırlatıcı Kaydedildi (Bildirimsiz)",
                        "Bildirim izni verilmediği için cihazınıza bildirim iletilmeyecektir. Etkinliğinizi takvimden takip edebilir, dilediğiniz zaman Profil > Bildirim Ayarları'ndan izni açabilirsiniz.",
                        [
                          { text: "Tamam", style: "cancel" },
                          {
                            text: "Ayarları Aç",
                            onPress: () => Linking.openSettings(),
                          },
                        ],
                      );
                    },
                  },
                  {
                    text: "İzin Ver",
                    onPress: async () => {
                      const granted = await requestNotificationPermission();
                      if (granted) {
                        await registerDeviceToken();
                      } else {
                        Alert.alert(
                          "Bildirim İzni Verilmedi",
                          "Bildirim izni kapalı olduğu için cihazınıza bildirim gönderilemeyecektir. Ayarlar ekranından dilediğiniz zaman bildirim iznini açabilirsiniz.",
                          [
                            { text: "Tamam", style: "cancel" },
                            {
                              text: "Ayarları Aç",
                              onPress: () => Linking.openSettings(),
                            },
                          ],
                        );
                      }
                    },
                  },
                ],
              );
            } else {
              registerDeviceToken().catch(() => {});
            }
          } catch (permError) {
            console.warn("Bildirim izni kontrol hatası:", permError);
          }
        }
      } catch (e) {
        console.error("handleSaveEvent exception:", e);
        Alert.alert(
          "Hata",
          "Etkinlik kaydedilirken beklenmeyen bir hata oluştu.",
        );
      }
    },
    [selectedEventType, addAppointment, addReminder, babies, currentBabyId, activeBabyId],
  );

  // Hatırlatma / Randevu silme: backend'den silinir, AuthContext state'i güncellenir,
  // ardından gün detayı ve ay önizlemesi (calendarCache) yeniden oluşturulur.
  const handleDeleteEvent = useCallback(
    async (event) => {
      const eventId = event?.id || event?.eventId;
      if (!eventId) return false;
      const eventType = event.type === "hatirlatma" ? "reminders" : "appointments";
      const dateStr = event.date;

      const result = await deleteCalendarEvent(eventType, eventId);
      if (!result?.success) {
        Alert.alert(
          "Silme Başarısız",
          result?.error || "Etkinlik silinirken bir hata oluştu.",
        );
        return false;
      }

      // Önce cache'ten kaldır → gün detayı ve önizleme noktaları hemen güncellenir
      setCalendarCache((prev) => {
        const day = prev[dateStr];
        if (!day?.items) return prev;
        const items = day.items
          .map((item) => {
            const cat = normalizeCategory(item.category);
            return cat === "REMINDER" || cat === "APPOINTMENT"
              ? {
                  ...item,
                  events: (item.events || []).filter(
                    (ev) => String(ev.id || ev.eventId) !== String(eventId),
                  ),
                }
              : item;
          })
          .filter((item) => {
            const cat = normalizeCategory(item.category);
            return !(
              (cat === "REMINDER" || cat === "APPOINTMENT") &&
              (item.events || []).length === 0
            );
          });
        return { ...prev, [dateStr]: { ...day, items } };
      });
      setRefreshKey((p) => p + 1);

      // Sonra backend'deki güncel özet ile senkronize et (başarısızsa yerel sonuç kalır)
      try {
        const calResult = await calendarAPI.getDailySummary(
          currentBabyId || babies[0]?.id,
          dateStr,
        );
        if (calResult.success && calResult.data) {
          // Gelen yanıttan da silinen etkinliği filtrele (backend gecikmesi/cache'i varsa geri gelmesin)
          const sanitizedItems = (calResult.data.items || [])
            .map((item) => {
              const cat = normalizeCategory(item.category);
              return cat === "REMINDER" || cat === "APPOINTMENT"
                ? {
                    ...item,
                    events: (item.events || []).filter(
                      (ev) => String(ev.id || ev.eventId) !== String(eventId),
                    ),
                  }
                : item;
            })
            .filter((item) => {
              const cat = normalizeCategory(item.category);
              return !(
                (cat === "REMINDER" || cat === "APPOINTMENT") &&
                (item.events || []).length === 0
              );
            });

          setCalendarCache((prev) => ({
            ...prev,
            [dateStr]: { ...calResult.data, items: sanitizedItems },
            [dateStr + "_loaded"]: true,
          }));
          setRefreshKey((p) => p + 1);
        }
      } catch (e) {
        console.warn("⚠️ Silme sonrası takvim yenilenemedi:", e);
      }
      return true;
    },
    [babies, currentBabyId, deleteCalendarEvent],
  );

  return (
    <GestureHandlerRootView style={styles.container}>
      <RNStatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />

      <LinearGradient
        colors={palette.gradients?.gradient4 || ["#FDE0FF", "#D6E4FF"]}
        style={styles.gradientContainer}
        start={{ x: 0.84, y: 0 }}
        end={{ x: 0.61, y: 1 }}
      >
        <SafeAreaView edges={["top"]} style={styles.safeAreaTop}>
          <View style={styles.header}>
            <View style={styles.headerCenterContent}>
              <Text
                testID="calendar_title"
                accessibilityLabel="calendar_title"
                style={styles.headerTitle}
              >
                Takvim
              </Text>
              {currentBaby && (
                <View style={styles.activeBabyTag}>
                  <Text style={styles.activeBabyTagText}>
                    {currentBaby.name}
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity
              testID="calendar_notification_button"
              accessibilityLabel="calendar_notification_button"
              style={styles.notificationButton}
              activeOpacity={0.7}
              onPress={() => navigation.navigate("Notifications")}
            >
              <View style={{ position: "relative" }}>
                <Notification width={scale(32)} height={scale(32)} />
                {getUnreadNotificationCount() > 0 && (
                  <LinearGradient
                    colors={palette.gradients.gradient1}
                    style={styles.notificationBadge}
                  />
                )}
              </View>
            </TouchableOpacity>
          </View>

          {/* Birden fazla bebek varsa: Takvimde Bebek Seçici Pill'ler */}
          {babies && babies.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.babySelectorContent}
              style={styles.babySelectorScroll}
            >
              {babies.map((b) => {
                const isSelected = b.id === currentBabyId;
                return (
                  <TouchableOpacity
                    key={b.id}
                    onPress={() => selectBaby(b.id)}
                    activeOpacity={0.75}
                    style={[
                      styles.babyPill,
                      isSelected && styles.activeBabyPill,
                    ]}
                  >
                    <Text
                      style={[
                        styles.babyPillText,
                        isSelected && styles.activeBabyPillText,
                      ]}
                    >
                      {b.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.calendarCard}>
          <Calendar
            key={currentBabyId || "calendar"}
            current={selectedDate}
            onDayPress={handleDayPress}
            onMonthChange={(month) =>
              prefetchMonth(new Date(month.year, month.month - 1, 1))
            }
            markedDates={markedDates}
            markingType="multi-dot"
            firstDay={1}
            enableSwipeMonths={true}
            renderArrow={(dir) =>
              dir === "left" ? <LeftArrow /> : <RightArrow />
            }
            theme={CALENDAR_THEME}
            style={styles.calendar}
          />
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionDay}>
            {parseInt(selectedDate.split("-")[2], 10)}
          </Text>
          <Text style={styles.sectionMonth}>
            {MONTH_NAMES[parseInt(selectedDate.split("-")[1], 10) - 1]}
          </Text>
        </View>

        <View style={styles.agendaListContent}>
          {agendaItems.length === 0 ? (
            <View
              testID="calendar_empty_day"
              accessibilityLabel="calendar_empty_day"
              style={styles.emptyDay}
            >
              {calendarErrorDates[selectedDate] ? (
                <>
                  <Text style={styles.emptyDayText}>
                    Takvim verileri yüklenirken bir sorun oluştu
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      setCalendarErrorDates((prev) => {
                        const n = { ...prev };
                        delete n[selectedDate];
                        return n;
                      });
                      setCalendarCache((prev) => {
                        const n = { ...prev };
                        delete n[selectedDate];
                        delete n[selectedDate + "_loaded"];
                        return n;
                      });
                      setRefreshKey((p) => p + 1);
                    }}
                    style={styles.retryButton}
                  >
                    <Text style={styles.retryButtonText}>Tekrar Dene</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <Text style={styles.emptyDayText}>Bu gün için etkinlik yok</Text>
              )}
            </View>
          ) : (
            agendaItems.map((item, idx) => (
              <React.Fragment key={item?.id || `item-${idx}`}>
                {renderItem({ item })}
              </React.Fragment>
            ))
          )}
        </View>
      </ScrollView>

      <TouchableOpacity
        testID="calendar_add_event_button"
        accessibilityLabel="calendar_add_event_button"
        style={styles.fab}
        activeOpacity={0.8}
        onPress={() => {
          setEditEventData(null);
          setShowEventTypeModal(true);
        }}
      >
        <PlusIcon width={scale(56)} height={scale(56)} />
      </TouchableOpacity>

      <EventTypeModal
        visible={showEventTypeModal}
        onClose={() => setShowEventTypeModal(false)}
        onSelectType={(type) => {
          setSelectedEventType(type);
          setShowEventTypeModal(false);
          setTimeout(
            () => setShowAddEventModal(true),
            Platform.OS === "ios" ? 600 : 100,
          );
        }}
      />
      <AddEventModal
        visible={showAddEventModal}
        onClose={() => {
          setShowAddEventModal(false);
          setSelectedEventType(null);
          setEditEventData(null);
        }}
        onSave={handleSaveEvent}
        onDelete={handleDeleteEvent}
        eventType={selectedEventType}
        editData={editEventData}
        initialDate={selectedDate}
        babyName={currentBaby?.name}
      />
      <EventDetailModal
        visible={showEventDetailModal}
        onClose={() => {
          setShowEventDetailModal(false);
          setSelectedEvent(null);
          setDetailInitialConfirmDelete(false);
        }}
        event={selectedEvent}
        onEdit={handleEditEvent}
        onDelete={handleDeleteEvent}
        initialConfirmDelete={detailInitialConfirmDelete}
      />
      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
    </GestureHandlerRootView>
  );
};

export default CalendarScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.background50 || "#FAFAFA" },
  gradientContainer: {
    width: "100%",
    paddingBottom: VerticalSpacing.xl,
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: scale(20),
  },
  safeAreaTop: { flex: 0 },
  bottomSafeArea: {
    flex: 0,
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: HorizontalSpacing.md,
    paddingVertical: VerticalSpacing.xs,
    position: "relative",
  },
  headerCenterContent: {
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { ...TextStyles.h5SemiBold, color: palette.gray500 },
  activeBabyTag: {
    backgroundColor: "rgba(255, 255, 255, 0.75)",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(12),
    marginTop: verticalScale(3),
  },
  activeBabyTagText: {
    fontSize: moderateScale(12),
    fontFamily: "Poppins-Medium",
    color: "#394396",
  },
  babySelectorScroll: {
    marginTop: verticalScale(6),
    marginBottom: verticalScale(2),
  },
  babySelectorContent: {
    paddingHorizontal: HorizontalSpacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8),
  },
  babyPill: {
    backgroundColor: "rgba(255, 255, 255, 0.6)",
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(5),
    borderRadius: moderateScale(16),
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.9)",
  },
  activeBabyPill: {
    backgroundColor: "#6781F5",
    borderColor: "#54A2FE",
  },
  babyPillText: {
    fontSize: moderateScale(12),
    fontFamily: "Poppins-Medium",
    color: palette.gray500,
  },
  activeBabyPillText: {
    fontFamily: "Poppins-SemiBold",
    color: palette.white,
  },
  notificationButton: {
    padding: HorizontalSpacing.xs,
    position: "absolute",
    right: HorizontalSpacing.md,
    top: VerticalSpacing.xs,
  },
  scrollView: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 100 },
  // Kart görünümü dış View'da: Calendar'ın iç container'ı köşeleri/gölgeyi
  // kırpıp alt kenarı kesik gösteriyordu.
  calendarCard: {
    backgroundColor: palette.white,
    borderRadius: scale(16),
    marginHorizontal: HorizontalSpacing.sm,
    marginTop: VerticalSpacing.xs,
    marginBottom: VerticalSpacing.xs,
    borderWidth: 1,
    borderColor: "#EEF0F4",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  calendar: {
    backgroundColor: "transparent",
    borderRadius: scale(16),
    overflow: "hidden",
    paddingBottom: VerticalSpacing.sm,
  },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: VerticalSpacing.sm,
    marginTop: VerticalSpacing.xs,
  },
  calendarHeaderTitle: { ...TextStyles.h6Medium, color: palette.gray500 },
  sectionContainer: {
    backgroundColor: palette.background50 || "#FAFAFA",
    paddingTop: VerticalSpacing.md,
    paddingBottom: VerticalSpacing.sm,
    paddingLeft: HorizontalSpacing.md,
  },
  sectionDay: { ...TextStyles.h6Medium, color: palette.gray400 },
  sectionMonth: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    marginTop: 2,
  },
  agendaListContent: { paddingTop: 0 },
  agendaItem: {
    flexDirection: "row",
    backgroundColor: palette.background50 || "#FAFAFA",
    marginHorizontal: HorizontalSpacing.sm,
    paddingVertical: VerticalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  rightActionsContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: HorizontalSpacing.sm,
  },
  editAction: {
    backgroundColor: "#6781F5",
    justifyContent: "center",
    alignItems: "center",
    width: scale(72),
    height: "100%",
  },
  deleteAction: {
    backgroundColor: "#FF5A5F",
    justifyContent: "center",
    alignItems: "center",
    width: scale(72),
    height: "100%",
    borderTopRightRadius: scale(8),
    borderBottomRightRadius: scale(8),
  },
  actionText: {
    ...TextStyles.labelSmallMedium,
    color: palette.white,
    marginTop: verticalScale(2),
  },
  agendaItemBar: {
    width: scale(3),
    marginRight: HorizontalSpacing.sm,
    alignSelf: "stretch",
    minHeight: verticalScale(32),
    borderRadius: scale(2),
  },
  agendaItemContent: { flex: 1 },
  agendaItemTitle: { ...TextStyles.bodyMediumMedium, color: palette.gray500 },
  agendaItemTime: {
    ...TextStyles.bodySmallRegular,
    color: palette.gray200,
    marginTop: 2,
  },
  agendaItemSubtitle: {
    ...TextStyles.bodySmallRegular,
    fontSize: moderateScale(12),
    color: palette.gray200 || "#9CA3AF",
    marginTop: 2,
    lineHeight: 16,
  },
  emptyDay: {
    paddingVertical: VerticalSpacing.lg,
    paddingHorizontal: HorizontalSpacing.md,
    alignItems: "center",
  },
  emptyDayText: { ...TextStyles.bodyMediumRegular, color: palette.gray200 },
  retryButton: {
    marginTop: VerticalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.xl,
    paddingVertical: VerticalSpacing.xs,
    backgroundColor: "#6781F5",
    borderRadius: scale(20),
  },
  retryButtonText: {
    ...TextStyles.bodySmallMedium,
    color: palette.white,
  },
  fab: {
    position: "absolute",
    right: HorizontalSpacing.lg,
    bottom: VerticalSpacing.xl + scale(8),
    width: scale(56),
    height: scale(56),
    borderRadius: scale(28),
    justifyContent: "center",
    alignItems: "center",
    // Opak arka plan: Android elevation gölgesi şeffaf view'da kenarda tırtıklı halka çiziyordu
    backgroundColor: "#5E92FA",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  notificationBadge: {
    position: "absolute",
    top: scale(6),
    right: scale(6),
    width: scale(12),
    height: scale(12),
    borderRadius: scale(6),
    elevation: 4,
  },
});
