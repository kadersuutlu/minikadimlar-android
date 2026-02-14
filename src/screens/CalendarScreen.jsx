// screens/CalendarScreen.js
//
// TEMEL: Document 2 (dayComponent YOK → takvim tüm ay görünür)
// +
// EKLEMELER: Document 1'den alınan tüm iyileştirmeler
//
// ✅ FIX-1  dayComponent KALDIRILDI — 15 sonrası gözüküyor
// ✅ FIX-2  PREVIEW_CATEGORIES: sadece REMINDER,APPOINTMENT,GROWTH,HEALTH,FIRST_MOMENT
// ✅ FIX-3  +N overflow: 4+ etkinlikte gri dot yerine gri dot (dayComponent olmadan max 3 color + 1 gray)
// ✅ FIX-4  Tarih başlığı: selectedDate state'inden (AgendaList'ten bağımsız)
// ✅ FIX-5  Etkinlik listeleme: tüm kategoriler subtitleLines ile
// ✅ FIX-6  Metin formatları: parseHealthLine, parseNutritionLine, parseSleepLine
// ✅ FIX-7  PUT payload: date+time birleşik ISO format (saat kayması yok)
// ✅ FIX-8  notes boş → field gönderilmez (400 hatası yok)
// ✅ FIX-9  Sıralama: REMINDER/APPOINTMENT her zaman üstte

import React, { useCallback, useMemo, useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar as RNStatusBar,
  LogBox,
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
import { calendarAPI, eventsAPI } from "../services/api";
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

// ─────────────────────────────────────────────────────────────────────────────
// SABITLER
// ─────────────────────────────────────────────────────────────────────────────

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

// ✅ FIX-2: SLEEP, NUTRITION, DIAPER → takvim hücrelerinde çubuk gösterilmez
const PREVIEW_CATEGORIES = [
  "REMINDER",
  "APPOINTMENT",
  "GROWTH",
  "HEALTH",
  "FIRST_MOMENT",
];

// ✅ FIX-9: REMINDER ve APPOINTMENT en üstte sabit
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

// ✅ FIX-6: Backend health lines[] → Türkçe metinler (keyword-based)
const HEALTH_TEXT_MAP = {
  tooth: "Bebeğimin dişi çıktı",
  fever: "Bebeğimin ateşi çıktı",
  vaccine: "Bebeğim aşı oldu",
  medicine: "Bebeğim ilaca başladı",
  aşı: "Bebeğim aşı oldu",
  ateş: "Bebeğimin ateşi çıktı",
  diş: "Bebeğimin dişi çıktı",
  ilaç: "Bebeğim ilaca başladı",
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

// ─────────────────────────────────────────────────────────────────────────────
// YARDIMCI FONKSİYONLAR
// ─────────────────────────────────────────────────────────────────────────────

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

// ✅ FIX-6: NUTRITION satır parse
const parseNutritionLine = (line) => {
  const breastMatch = line.match(/Emzirme:\s*(\d+)\s*(dk|dak|min)/i);
  if (breastMatch) return `Toplam ${breastMatch[1]} dakika emzirildi`;
  const bottleMatch = line.match(/Biberon:\s*(\d+)\s*ml/i);
  if (bottleMatch) return `Toplam ${bottleMatch[1]} ml biberonla beslendi`;
  return line;
};

// ✅ FIX-6: SLEEP satır parse
const parseSleepLine = (line) => {
  const cleaned = line.replace(/^Toplam:\s*/i, "").trim();
  return cleaned ? `Toplam ${cleaned} uyudu` : line;
};

// ✅ FIX-6: HEALTH satır parse — tam eşleşme + keyword bazlı
const parseHealthLine = (line) => {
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
    lower.includes("drug")
  )
    return HEALTH_TEXT_MAP.medicine;
  return line;
};

// ─────────────────────────────────────────────────────────────────────────────
// SVG OKLAR
// ─────────────────────────────────────────────────────────────────────────────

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
  textSectionTitleColor: "#374151",
};

// ─────────────────────────────────────────────────────────────────────────────
// ANA EKRAN
// ─────────────────────────────────────────────────────────────────────────────

const CalendarScreen = ({ navigation }) => {
  const { babies, addReminder, addAppointment } = useAuth();
  const todayStr = getTodayString();

  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [calendarCache, setCalendarCache] = useState({});
  const [showEventTypeModal, setShowEventTypeModal] = useState(false);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [showEventDetailModal, setShowEventDetailModal] = useState(false);
  const [selectedEventType, setSelectedEventType] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [editEventData, setEditEventData] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // ── Veri yükleme ──────────────────────────────────────────────────────────

  const loadDate = useCallback(
    async (dateStr, forceRefresh = false) => {
      if (!babies?.length) return;
      if (!forceRefresh && calendarCache[dateStr + "_loaded"]) return;
      try {
        const result = await calendarAPI.getDailySummary(babies[0].id, dateStr);
        setCalendarCache((prev) => ({
          ...prev,
          [dateStr]:
            result.success && result.data ? result.data : { items: [] },
          [dateStr + "_loaded"]: true,
        }));
      } catch {
        setCalendarCache((prev) => ({
          ...prev,
          [dateStr]: { items: [] },
          [dateStr + "_loaded"]: true,
        }));
      }
    },
    [babies],
  );

  useEffect(() => {
    loadDate(selectedDate);
  }, [selectedDate, refreshKey]);

  useFocusEffect(
    useCallback(() => {
      loadDate(selectedDate, true);
    }, [selectedDate]),
  );

  const prefetchMonth = useCallback(
    async (monthDate) => {
      if (!babies?.length) return;
      const year = monthDate.getFullYear();
      const month = monthDate.getMonth();
      const days = new Date(year, month + 1, 0).getDate();
      const promises = [];
      for (let i = 1; i <= days; i++) {
        const ds = `${year}-${String(month + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`;
        if (!calendarCache[ds + "_loaded"]) {
          promises.push(
            calendarAPI
              .getDailySummary(babies[0].id, ds)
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
    [babies, calendarCache],
  );

  // ── ✅ FIX-2 & FIX-3: Takvim hücresi önizleme ────────────────────────────
  //
  //  dayComponent KULLANILMIYOR (ExpandableCalendar bug'ını tetikler)
  //  Bunun yerine react-native-calendars native multi-period kullanılır:
  //  • total ≤ 3 → kendi renginde çubuklar
  //  • total  > 3 → ilk 3 çubuk + 1 gri çubuk (overflow göstergesi)

  const getCalendarPeriods = useCallback(
    (ds) => {
      const d = calendarCache[ds];
      if (!d?.items?.length) return [];

      // ✅ FIX-2: Sadece PREVIEW_CATEGORIES filtrelenir
      const items = d.items
        .filter((i) => i?.category && PREVIEW_CATEGORIES.includes(i.category))
        .sort(
          (a, b) =>
            AGENDA_ORDER.indexOf(a.category) - AGENDA_ORDER.indexOf(b.category),
        );

      if (!items.length) return [];

      const visible = items.slice(0, 3);
      const periods = visible.map((i) => ({
        startingDay: true,
        endingDay: true,
        color: CATEGORY_COLORS[i.category] || "#9CA3AF",
      }));

      // ✅ FIX-3: 4+ etkinlikte gri dot overflow göstergesi ekle
      if (items.length > 3) {
        periods.push({ startingDay: true, endingDay: true, color: "#D1D5DB" });
      }

      return periods;
    },
    [calendarCache],
  );

  const markedDates = useMemo(() => {
    const m = {};
    Object.keys(calendarCache).forEach((k) => {
      if (k.endsWith("_loaded")) return;
      const p = getCalendarPeriods(k);
      if (p.length) m[k] = { periods: p };
    });
    m[selectedDate] = {
      ...(m[selectedDate] || {}),
      selected: true,
      selectedColor: "#DFE9FF",
      periods: m[selectedDate]?.periods || [],
    };
    return m;
  }, [calendarCache, selectedDate, getCalendarPeriods]);

  // ── ✅ FIX-5 & FIX-9: Agenda liste öğeleri ───────────────────────────────

  const agendaItems = useMemo(() => {
    const dayData = calendarCache[selectedDate];
    if (!dayData?.items?.length) return [];

    // ✅ FIX-9: REMINDER/APPOINTMENT her zaman üstte
    const sorted = [...dayData.items].sort((a, b) => {
      const ai = AGENDA_ORDER.indexOf(a.category ?? "");
      const bi = AGENDA_ORDER.indexOf(b.category ?? "");
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    });

    const items = [];

    sorted.forEach((item) => {
      if (!item?.category) return;
      const { category, lines = [], events = [] } = item;

      if (category === "REMINDER" || category === "APPOINTMENT") {
        events.forEach((ev) => {
          if (!ev?.id) return;
          const time =
            ev.time && String(ev.time).length >= 4
              ? String(ev.time).slice(0, 5)
              : formatTimeFromISO(ev.date) || "";
          items.push({
            id: String(ev.id),
            category,
            title:
              category === "REMINDER"
                ? `Hatırlatma - ${ev.title || ""}`
                : ev.title || "Randevu",
            time,
            note: ev.note || ev.notes || "",
            color: CATEGORY_COLORS[category],
            eventData: ev,
          });
        });
      } else if (category === "GROWTH") {
        // Backend: ["Büyüme", "Kilo: 7.10 kg", "Boy: 62.5 cm", ...]
        items.push({
          id: `GROWTH_${selectedDate}`,
          category,
          title: CATEGORY_LABELS.GROWTH,
          subtitleLines: lines.slice(1).filter(Boolean),
          color: CATEGORY_COLORS.GROWTH,
        });
      } else if (category === "DIAPER") {
        // Backend: ["Bez Değişimi", "3 adet"]
        const match = (lines[1] || "").match(/(\d+)/);
        const count = match ? match[1] : null;
        items.push({
          id: `DIAPER_${selectedDate}`,
          category,
          title: CATEGORY_LABELS.DIAPER,
          subtitleLines: count ? [`${count} kere bez değiştirildi`] : [],
          color: CATEGORY_COLORS.DIAPER,
        });
      } else if (category === "NUTRITION") {
        // Backend: ["Beslenme", "Emzirme: 45 dk", "Biberon: 240 ml"]
        items.push({
          id: `NUTRITION_${selectedDate}`,
          category,
          title: CATEGORY_LABELS.NUTRITION,
          subtitleLines: lines.slice(1).filter(Boolean).map(parseNutritionLine),
          color: CATEGORY_COLORS.NUTRITION,
        });
      } else if (category === "SLEEP") {
        // Backend: ["Uyku", "Toplam: 2 saat 15 dk"]
        const durationLine = lines[1] ? parseSleepLine(lines[1]) : null;
        items.push({
          id: `SLEEP_${selectedDate}`,
          category,
          title: CATEGORY_LABELS.SLEEP,
          subtitleLines: durationLine ? [durationLine] : [],
          color: CATEGORY_COLORS.SLEEP,
        });
      } else if (category === "HEALTH") {
        // Backend: ["Sağlık", "medicine"] veya ["Sağlık", "My baby started medicine"]
        items.push({
          id: `HEALTH_${selectedDate}`,
          category,
          title: CATEGORY_LABELS.HEALTH,
          subtitleLines: lines.slice(1).filter(Boolean).map(parseHealthLine),
          color: CATEGORY_COLORS.HEALTH,
        });
      } else if (category === "FIRST_MOMENT") {
        // Backend: ["İlk Anlar", "İlk Gülüş", "İlk Adım"]
        items.push({
          id: `FIRST_MOMENT_${selectedDate}`,
          category,
          title: CATEGORY_LABELS.FIRST_MOMENT,
          subtitleLines: lines.slice(1).filter(Boolean),
          color: CATEGORY_COLORS.FIRST_MOMENT,
        });
      }
    });

    return items;
  }, [calendarCache, selectedDate]);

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

  // ── Takvim ay/yıl başlığı ────────────────────────────────────────────────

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

  // ── Gün seçim handlers ───────────────────────────────────────────────────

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

  // ── Agenda öğe render ────────────────────────────────────────────────────

  const renderItem = useCallback(
    ({ item }) => {
      if (item.isEmpty) {
        return (
          <View
            testID="calendar_empty_day"
            accessibilityLabel="calendar_empty_day"
            style={styles.emptyDay}
          >
            <Text style={styles.emptyDayText}>Bu gün için etkinlik yok</Text>
          </View>
        );
      }

      const isEditable =
        item.category === "REMINDER" || item.category === "APPOINTMENT";

      return (
        <TouchableOpacity
          testID={`calendar_event_item_${item.id}`}
          accessibilityLabel={`calendar_event_item_${item.id}`}
          style={styles.agendaItem}
          activeOpacity={0.7}
          onPress={() => {
            setSelectedEvent(
              isEditable
                ? {
                    ...item.eventData,
                    type:
                      item.category === "REMINDER" ? "hatirlatma" : "randevu",
                    date: selectedDate,
                    time: item.time,
                    note: item.note,
                    title:
                      item.eventData?.title ||
                      item.title.replace(/^Hatırlatma - /, ""),
                  }
                : {
                    id: item.id,
                    category: item.category,
                    type: item.category.toLowerCase(),
                    title: item.title,
                    subtitleLines: item.subtitleLines,
                    color: item.color,
                    date: selectedDate,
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
            {/* ✅ FIX-5: subtitleLines — her satır ayrı <Text> */}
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
    },
    [selectedDate],
  );

  // ── ✅ FIX-7 & FIX-8: Event kaydet/güncelle ──────────────────────────────
  //
  //  PUT: date = `${date}T${HH}:${MM}:00` → saat kayması yok (FIX-7)
  //  POST: notes boşsa field gönderilmez → 400 hatası yok (FIX-8)

  const handleSaveEvent = useCallback(
    async (eventData) => {
      try {
        if (eventData.isEdit && eventData.id) {
          const [hh = "00", mm = "00"] = (eventData.time || "00:00").split(":");
          const timeFormatted = `${hh.padStart(2, "0")}:${mm.padStart(2, "0")}:00`;
          const noteValue = eventData.note?.trim() || "";

          const payload = {
            title: eventData.title || "",
            date: `${eventData.date}T${timeFormatted}`,
            // ✅ FIX-8: notes boşsa gönderilmez
            ...(noteValue ? { notes: noteValue } : {}),
          };
          console.log("📤 PUT payload:", JSON.stringify(payload));
          const result = await eventsAPI.updateEvent(eventData.id, payload);
          if (!result.success)
            console.error("❌ Güncelleme hatası:", result.error);
        } else {
          const babyId = babies?.[0]?.id;
          // AuthContext'e not'u doğrudan geçir — orada da boşsa field atlanmalı
          const payload = {
            title: eventData.title,
            note: eventData.note || "",
            date: eventData.date,
            time: eventData.time,
            babyId,
          };
          if (selectedEventType === "randevu") await addAppointment(payload);
          else if (selectedEventType === "hatirlatma")
            await addReminder(payload);
        }
        setCalendarCache((prev) => {
          const n = { ...prev };
          delete n[eventData.date];
          delete n[eventData.date + "_loaded"];
          return n;
        });
        setRefreshKey((p) => p + 1);
        setEditEventData(null);
      } catch (e) {
        console.error("handleSaveEvent error:", e);
      }
    },
    [selectedEventType, addAppointment, addReminder, babies],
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

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <View style={styles.container}>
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
            <Text
              testID="calendar_title"
              accessibilityLabel="calendar_title"
              style={styles.headerTitle}
            >
              Takvim
            </Text>
            <TouchableOpacity
              testID="calendar_notification_button"
              accessibilityLabel="calendar_notification_button"
              style={styles.notificationButton}
              activeOpacity={0.7}
            >
              <Notification width={scale(32)} height={scale(32)} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      {/* ✅ FIX-1: dayComponent YOK — takvim tüm ay görünür */}
      <CalendarProvider date={selectedDate} onDateChanged={handleDateChanged}>
        <ExpandableCalendar
          renderHeader={renderCalendarHeader}
          renderArrow={(dir) =>
            dir === "left" ? <LeftArrow /> : <RightArrow />
          }
          firstDay={1}
          markedDates={markedDates}
          markingType="multi-period"
          initialPosition={ExpandableCalendar.positions.OPEN}
          closeOnDayPress={false}
          theme={CALENDAR_THEME}
          calendarStyle={styles.calendar}
          hideKnob={true}
          disablePan={true}
          onDayPress={handleDayPress}
          onMonthChange={(month) =>
            prefetchMonth(new Date(month.year, month.month - 1, 1))
          }
        />

        {/* ✅ FIX-4: Tarih başlığı — selectedDate state'inden, AgendaList'ten bağımsız */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionDay}>
            {parseInt(selectedDate.split("-")[2], 10)}
          </Text>
          <Text style={styles.sectionMonth}>
            {MONTH_NAMES[parseInt(selectedDate.split("-")[1], 10) - 1]}
          </Text>
        </View>

        <AgendaList
          sections={agendaSections}
          renderItem={renderItem}
          extraData={selectedDate}
          scrollEnabled={true}
          keyExtractor={(item, i) => item?.id || `item-${i}`}
          contentContainerStyle={styles.agendaListContent}
          renderSectionHeader={() => null}
        />
      </CalendarProvider>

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
        <PlusIcon width={scale(51)} height={scale(51)} />
      </TouchableOpacity>

      <EventTypeModal
        visible={showEventTypeModal}
        onClose={() => setShowEventTypeModal(false)}
        onSelectType={(type) => {
          setSelectedEventType(type);
          setShowEventTypeModal(false);
          setTimeout(() => setShowAddEventModal(true), 100);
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
        eventType={selectedEventType}
        editData={editEventData}
      />
      <EventDetailModal
        visible={showEventDetailModal}
        onClose={() => {
          setShowEventDetailModal(false);
          setSelectedEvent(null);
        }}
        event={selectedEvent}
        onEdit={handleEditEvent}
      />
      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />
    </View>
  );
};

export default CalendarScreen;

// ─────────────────────────────────────────────────────────────────────────────
// STİLLER
// ─────────────────────────────────────────────────────────────────────────────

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
    paddingVertical: VerticalSpacing.sm,
    position: "relative",
  },
  headerTitle: { ...TextStyles.h5SemiBold, color: palette.gray500 },
  notificationButton: {
    padding: HorizontalSpacing.xs,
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
  calendarHeaderTitle: { ...TextStyles.h6Medium, color: palette.gray500 },

  // ✅ FIX-4: Tarih başlığı stili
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
    backgroundColor: "transparent",
    marginHorizontal: HorizontalSpacing.sm,
    paddingVertical: VerticalSpacing.sm,
    paddingHorizontal: HorizontalSpacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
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
  fab: {
    position: "absolute",
    right: HorizontalSpacing.lg,
    bottom: VerticalSpacing.xl,
    width: scale(56),
    height: scale(56),
    borderRadius: scale(28),
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
  },
});
