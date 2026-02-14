// screens/CalendarScreen.js
// ✅ FIX 1: ExpandableCalendar'a onDayPress eklendi — asıl sorun buydu
//    Gün tıklanınca selectedDate state güncelleniyor
// ✅ FIX 2: CalendarProvider date={selectedDate} tam senkron
// ✅ FIX 3: renderSectionHeader — section.title değil selectedDate kullanır
// ✅ FIX 4: Event PUT payload — time "HH:MM:SS", note/notes her ikisi
// ✅ FIX 5: AGENDA_ORDER sıralaması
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

const CalendarScreen = ({ navigation }) => {
  const { babies, addReminder, addAppointment } = useAuth();
  const todayStr = getTodayString();

  // ✅ FIX 1 & 2: Tek selectedDate state — her şeyi yönetir
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [calendarCache, setCalendarCache] = useState({});
  const [showEventTypeModal, setShowEventTypeModal] = useState(false);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [showEventDetailModal, setShowEventDetailModal] = useState(false);
  const [selectedEventType, setSelectedEventType] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [editEventData, setEditEventData] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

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

  const getCalendarPeriods = useCallback(
    (ds) => {
      const d = calendarCache[ds];
      if (!d?.items?.length) return [];
      const items = d.items
        .filter((i) => i?.category && PREVIEW_CATEGORIES.includes(i.category))
        .sort(
          (a, b) =>
            PREVIEW_CATEGORIES.indexOf(a.category) -
            PREVIEW_CATEGORIES.indexOf(b.category),
        );
      if (!items.length) return [];
      const visible = items.slice(0, 3);
      const periods = visible.map((i) => ({
        startingDay: true,
        endingDay: true,
        color: CATEGORY_COLORS[i.category] || "#9CA3AF",
      }));
      if (items.length > 3)
        periods.push({ startingDay: true, endingDay: true, color: "#D1D5DB" });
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

  // ✅ FIX 5
  const agendaItems = useMemo(() => {
    const dayData = calendarCache[selectedDate];
    if (!dayData?.items?.length) return [];
    const sorted = [...dayData.items].sort((a, b) => {
      const ai = AGENDA_ORDER.indexOf(a.category);
      const bi = AGENDA_ORDER.indexOf(b.category);
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    });
    const items = [];
    sorted.forEach((item) => {
      if (!item?.category) return;
      const { category, lines = [], events = [] } = item;
      if (
        (category === "REMINDER" || category === "APPOINTMENT") &&
        events.length
      ) {
        events.forEach((ev) => {
          if (!ev?.id) return;
          const time = ev.time || formatTimeFromISO(ev.date) || "";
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
      } else if (
        [
          "GROWTH",
          "DIAPER",
          "NUTRITION",
          "SLEEP",
          "HEALTH",
          "FIRST_MOMENT",
        ].includes(category)
      ) {
        items.push({
          id: `${category}_${selectedDate}`,
          category,
          title: CATEGORY_LABELS[category] || category,
          subtitle: lines.slice(1).join("\n"),
          color: CATEGORY_COLORS[category] || "#9CA3AF",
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

  const renderHeader = useCallback(
    (date) => (
      <View style={styles.calendarHeader}>
        <Text style={styles.calendarHeaderTitle}>
          {date ? `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}` : ""}
        </Text>
      </View>
    ),
    [],
  );

  // ✅ FIX 1: onDayPress — gün tıklanınca selectedDate güncellenir
  const handleDayPress = useCallback(
    (day) => {
      const ds = day.dateString;
      console.log("📅 onDayPress:", ds);
      if (ds && ds !== selectedDate) {
        setSelectedDate(ds);
      }
    },
    [selectedDate],
  );

  // onDateChanged da desteklenir (scroll'dan tetiklenebilir)
  const handleDateChanged = useCallback(
    (date) => {
      if (date && date !== selectedDate) {
        setSelectedDate(date);
      }
    },
    [selectedDate],
  );

  // ✅ FIX 3: renderSectionHeader — kesinlikle selectedDate kullanır
  const renderSectionHeader = useCallback(
    (section) => {
      try {
        const dateStr =
          typeof section === "string"
            ? section
            : section?.title || selectedDate;
        const [, month, day] = dateStr.split("-");
        const monthNum = parseInt(month, 10);
        const dayNum = parseInt(day, 10);
        if (isNaN(monthNum) || isNaN(dayNum)) return null;
        return (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionDay}>{dayNum}</Text>
            <Text style={styles.sectionMonth}>{MONTH_NAMES[monthNum - 1]}</Text>
          </View>
        );
      } catch {
        return null;
      }
    },
    [selectedDate],
  );

  const renderItem = useCallback(
    ({ item }) => {
      if (item.isEmpty)
        return (
          <View
            testID="calendar_empty_day"
            accessibilityLabel="calendar_empty_day"
            style={styles.emptyDay}
          >
            <Text style={styles.emptyDayText}>Bu gün için etkinlik yok</Text>
          </View>
        );
      return (
        <TouchableOpacity
          testID={`calendar_event_item_${item.id}`}
          accessibilityLabel={`calendar_event_item_${item.id}`}
          style={styles.agendaItem}
          activeOpacity={0.7}
          onPress={() => {
            const isEditable =
              item.category === "REMINDER" || item.category === "APPOINTMENT";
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
                      item.title?.replace(/^Hatırlatma - /, ""),
                  }
                : {
                    id: item.id,
                    category: item.category,
                    type: item.category.toLowerCase(),
                    title: item.title,
                    subtitle: item.subtitle,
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
            {item.subtitle ? (
              <Text style={styles.agendaItemSubtitle}>{item.subtitle}</Text>
            ) : null}
            {item.note ? (
              <Text style={styles.agendaItemSubtitle}>{item.note}</Text>
            ) : null}
          </View>
        </TouchableOpacity>
      );
    },
    [selectedDate],
  );

  // ✅ FIX 4: PUT payload düzeltmesi
  const handleSaveEvent = useCallback(
    async (eventData) => {
      try {
        if (eventData.isEdit && eventData.id) {
          const [hh = "00", mm = "00"] = (eventData.time || "00:00").split(":");
          const timeFormatted = `${hh}:${mm}:00`;
          const noteValue =
            eventData.note != null ? String(eventData.note) : "";
          const payload = {
            title: eventData.title || "",
            date: eventData.date,
            time: timeFormatted,
            note: noteValue,
            notes: noteValue,
          };
          console.log("📤 PUT payload:", JSON.stringify(payload));
          const result = await eventsAPI.updateEvent(eventData.id, payload);
          if (!result.success)
            console.error("❌ Güncelleme hatası:", result.error);
        } else {
          const babyId = babies?.[0]?.id;
          const payload = {
            title: eventData.title,
            note: eventData.note || "",
            notes: eventData.note || "",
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
        console.error("Save error:", e);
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

      {/* ✅ FIX 2: date={selectedDate} her zaman senkron */}
      <CalendarProvider date={selectedDate} onDateChanged={handleDateChanged}>
        <ExpandableCalendar
          renderHeader={renderHeader}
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
        {/* ✅ FIX 3: Header doğrudan selectedDate'den render edilir */}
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
          contentContainerStyle={styles.agendaListContentNoHeader}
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
    color: palette.gray200,
    marginTop: 2,
    lineHeight: 16,
    fontSize: moderateScale(12),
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
  agendaListContent: { paddingTop: VerticalSpacing.sm },
  agendaListContentNoHeader: { paddingTop: 0 },
});
