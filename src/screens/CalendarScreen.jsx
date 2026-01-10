// screens/CalendarScreen.js
import React, { useRef, useCallback, useMemo, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar as RNStatusBar,
  LogBox,
  useWindowDimensions,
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

// VirtualizedList warning'lerini kapat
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

const EVENT_COLORS = {
  hatirlatma: "#DFE9FF",
  randevu: "#FADEE3",
  bez: "#D3C9C5",
  beslenme: "#D9B9DF",
  uyku: "#A5BFF3",
  buyume: "#CFD4FC",
  saglik: "#BFD9D3",
  ilkler: "#EEC093",
};

const PERIOD_COLORS = {
  hatirlatma: "#DFE9FF",
  randevu: "#FADEE3",
  buyume: "#CFD4FC",
  saglik: "#BFD9D3",
  ilkler: "#EEC093",
};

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

const CalendarScreen = ({ navigation }) => {
  const { width, height } = useWindowDimensions();
  const { getEventsByDate, addReminder, addAppointment, updateCalendarEvent } =
    useAuth();
  const calendarRef = useRef(null);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [showEventTypeModal, setShowEventTypeModal] = useState(false);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [showEventDetailModal, setShowEventDetailModal] = useState(false);
  const [selectedEventType, setSelectedEventType] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [editEventData, setEditEventData] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useFocusEffect(useCallback(() => {}, []));

  const sortEventsByPriority = useCallback((events) => {
    const priority = {
      hatirlatma: 1,
      randevu: 2,
      buyume: 3,
      saglik: 4,
      ilkler: 5,
      uyku: 6,
      beslenme: 7,
      bez: 8,
    };
    return [...events].sort(
      (a, b) => (priority[a.type] || 99) - (priority[b.type] || 99)
    );
  }, []);

  const getCalendarPeriods = useCallback(
    (events) => {
      const showInCalendar = [
        "hatirlatma",
        "randevu",
        "buyume",
        "saglik",
        "ilkler",
      ];
      const filteredEvents = events.filter((e) =>
        showInCalendar.includes(e.type)
      );
      const sortedEvents = sortEventsByPriority(filteredEvents);
      const visibleEvents = sortedEvents.slice(0, 3);
      const extraCount = Math.max(0, sortedEvents.length - 3);
      const periods = visibleEvents.map((event) => ({
        startingDay: true,
        endingDay: true,
        color: PERIOD_COLORS[event.type] || "#DFE9FF",
      }));
      return { periods, extraCount: extraCount > 0 ? extraCount : undefined };
    },
    [sortEventsByPriority]
  );

  const markedDatesRef = useRef({});

  const markedDates = useMemo(() => {
    const marked = {};
    try {
      const today = new Date();
      const startDate = new Date(today.getFullYear(), today.getMonth() - 3, 1);
      const endDate = new Date(today.getFullYear(), today.getMonth() + 4, 0);
      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()))
        return markedDatesRef.current;

      const currentDate = new Date(startDate);
      let iterationCount = 0;
      const MAX_ITERATIONS = 365;

      while (currentDate <= endDate && iterationCount < MAX_ITERATIONS) {
        try {
          const year = currentDate.getFullYear();
          const month = String(currentDate.getMonth() + 1).padStart(2, "0");
          const day = String(currentDate.getDate()).padStart(2, "0");
          const dateString = `${year}-${month}-${day}`;
          const events = getEventsByDate(dateString);
          if (events && events.length > 0) {
            const { periods, extraCount } = getCalendarPeriods(events);
            if (periods.length > 0) {
              marked[dateString] = {
                periods: [...periods.map((p) => ({ ...p }))],
              };
              if (extraCount) marked[dateString].extraCount = extraCount;
            }
          }
          currentDate.setDate(currentDate.getDate() + 1);
          iterationCount++;
        } catch (innerError) {
          currentDate.setDate(currentDate.getDate() + 1);
          iterationCount++;
        }
      }

      if (selectedDate) {
        if (marked[selectedDate]) {
          marked[selectedDate] = {
            periods: marked[selectedDate].periods
              ? [...marked[selectedDate].periods.map((p) => ({ ...p }))]
              : [],
            extraCount: marked[selectedDate].extraCount,
            selected: true,
            selectedColor: "#DFE9FF",
          };
        } else {
          marked[selectedDate] = { selected: true, selectedColor: "#DFE9FF" };
        }
      }
      markedDatesRef.current = marked;
    } catch (error) {
      return markedDatesRef.current;
    }
    return marked;
  }, [selectedDate, getEventsByDate, getCalendarPeriods, refreshKey]);

  const formatEventForDisplay = useCallback((event) => {
    if (!event || !event.type) return null;
    try {
      switch (event.type) {
        case "hatirlatma":
          return {
            title: `Hatırlatma - ${event.title || ""}`,
            subtitle: event.time || "",
            color: EVENT_COLORS.hatirlatma,
          };
        case "randevu":
          return {
            title: event.title || "Randevu",
            subtitle: event.time || "",
            color: EVENT_COLORS.randevu,
          };
        case "buyume":
          const details = [];
          if (event.kilo) details.push(`Kilo: ${event.kilo} kg`);
          if (event.boy) details.push(`Boy: ${event.boy} cm`);
          if (event.bas) details.push(`Baş Çevresi: ${event.bas} cm`);
          return {
            title: "Büyüme Takibi",
            subtitle: details.join("\n"),
            color: EVENT_COLORS.buyume,
          };
        case "bez":
          return {
            title: "Bez Takibi",
            subtitle: `${event.count || 0} kere bez değiştirildi`,
            color: EVENT_COLORS.bez,
          };
        case "beslenme":
          const feedingDetails = [];
          if (event.breastfeedingMinutes)
            feedingDetails.push(
              `Toplam ${event.breastfeedingMinutes} dakika emzirildi`
            );
          if (event.bottleML)
            feedingDetails.push(
              `Toplam ${event.bottleML} ml biberonla beslendi`
            );
          return {
            title: "Beslenme Takibi",
            subtitle: feedingDetails.join("\n") || "Beslenme kaydı",
            color: EVENT_COLORS.beslenme,
          };
        case "uyku":
          const hours = Math.floor((event.totalMinutes || 0) / 60);
          const minutesVal = (event.totalMinutes || 0) % 60;
          return {
            title: "Uyku Takibi",
            subtitle: `Toplam ${hours} saat ${minutesVal} dakika uyudu`,
            color: EVENT_COLORS.uyku,
          };
        case "saglik":
          const healthTexts = {
            tooth: "Bebeğimin dişi çıktı",
            fever: "Bebeğimin ateşi çıktı",
            vaccine: "Bebeğim aşı oldu",
            medicine: "Bebeğim ilaca başladı",
          };
          return {
            title: "Sağlık Takibi",
            subtitle:
              healthTexts[event.subType] ||
              event.title ||
              event.description ||
              "Sağlık kaydı",
            color: EVENT_COLORS.saglik,
          };
        case "ilkler":
          return {
            title: "İlklerin Takibi",
            subtitle: event.title || "Özel an",
            color: EVENT_COLORS.ilkler,
          };
        default:
          return null;
      }
    } catch (error) {
      return null;
    }
  }, []);

  const agendaItems = useMemo(() => {
    const items = [];
    const processedDates = new Set();
    try {
      Object.keys(markedDates)
        .sort()
        .forEach((dateString) => {
          if (processedDates.has(dateString)) return;
          try {
            const events = getEventsByDate(dateString);
            if (events && events.length > 0) {
              const sortedEvents = sortEventsByPriority(events);
              const formattedEvents = sortedEvents
                .map((event) => {
                  const displayData = formatEventForDisplay(event);
                  return displayData ? { ...event, ...displayData } : null;
                })
                .filter((e) => e && e.title);
              if (formattedEvents.length > 0) {
                items.push({ title: dateString, data: formattedEvents });
                processedDates.add(dateString);
              }
            }
          } catch (dateError) {}
        });
    } catch (error) {}
    return items;
  }, [
    markedDates,
    getEventsByDate,
    sortEventsByPriority,
    formatEventForDisplay,
    refreshKey,
  ]);

  // Custom header
  const renderHeader = useCallback((date) => {
    const month = date ? MONTH_NAMES[date.getMonth()] : "";
    const year = date ? date.getFullYear() : "";
    return (
      <View style={styles.calendarHeader}>
        <Text style={styles.calendarHeaderTitle}>{`${month} ${year}`}</Text>
      </View>
    );
  }, []);

  // Custom arrow renderer
  const renderArrow = useCallback((direction) => {
    if (direction === "left") return <LeftArrowComponent />;
    return <RightArrowComponent />;
  }, []);

  const handleDateChanged = useCallback((date) => {
    if (date && typeof date === "string") setSelectedDate(date);
  }, []);

  const renderSectionHeader = useCallback((section) => {
    try {
      const dateString = section;
      if (!dateString || typeof dateString !== "string") return null;
      const parts = dateString.split("-");
      if (parts.length !== 3)
        return <Text style={styles.section}>{dateString}</Text>;
      const [year, month, day] = parts;
      const monthNum = parseInt(month, 10);
      const dayNum = parseInt(day, 10);
      if (isNaN(monthNum) || isNaN(dayNum))
        return <Text style={styles.section}>{dateString}</Text>;
      return (
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionDay}>{dayNum}</Text>
          <Text style={styles.sectionMonth}>{MONTH_NAMES[monthNum - 1]}</Text>
        </View>
      );
    } catch (error) {
      return <Text style={styles.section}>{String(section)}</Text>;
    }
  }, []);

  const renderItem = useCallback(({ item }) => {
    if (!item || !item.title) return null;
    const handleItemPress = () => {
      if (item.type === "hatirlatma" || item.type === "randevu") {
        // Orijinal event verisini sakla (formatEventForDisplay'den önceki hali)
        // item içinde orijinal veriler var, sadece display için title/subtitle eklenmiş
        setSelectedEvent({
          id: item.id,
          type: item.type,
          title:
            item.type === "hatirlatma"
              ? item.title.replace(/^Hatırlatma - /, "") || item.title
              : item.title,
          date: item.date,
          time: item.time,
          note: item.note,
          notes: item.notes,
          eventType: item.eventType,
          createdAt: item.createdAt,
        });
        setShowEventDetailModal(true);
      }
    };
    return (
      <TouchableOpacity onPress={handleItemPress} activeOpacity={0.7}>
        <View style={styles.agendaItem}>
          <View style={[styles.colorBar, { backgroundColor: item.color }]} />
          <View style={styles.itemContent}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            {item.subtitle && (
              <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  }, []);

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
        // Force calendar refresh
        setRefreshKey((prev) => prev + 1);
        setEditEventData(null);
      } catch (error) {
        console.error("Error saving event:", error);
      }
    },
    [selectedEventType, addAppointment, addReminder, updateCalendarEvent]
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

  // Edit handler - EventDetailModal'dan çağrılacak
  const handleEditEvent = useCallback((event) => {
    setSelectedEvent(null);
    setEditEventData(event);
    setSelectedEventType(event.type);
    setShowAddEventModal(true);
  }, []);

  // Hafta sonu günlerini kırmızı yapan theme
  const calendarThemeWithWeekend = useMemo(
    () => ({
      ...CALENDAR_THEME,
      "stylesheet.calendar.header": {
        dayTextAtIndex0: { color: "#E74C3C" },
        dayTextAtIndex5: { color: "#E74C3C" },
        dayTextAtIndex6: { color: "#E74C3C" },
      },
    }),
    []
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
          theme={calendarThemeWithWeekend}
          calendarStyle={styles.calendar}
          disableArrowLeft={false}
          disableArrowRight={false}
          hideKnob={true}
          disablePan={true}
        />
        <AgendaList
          sections={agendaItems}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          scrollEnabled={true}
          nestedScrollEnabled={true}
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
    paddingBottom: VerticalSpacing.xs,
    paddingHorizontal: HorizontalSpacing.md,
    alignItems: "flex-start",
  },
  sectionDay: {
    ...TextStyles.h6Medium,
    color: palette.gray400,
    lineHeight: moderateScale(24),
  },
  sectionMonth: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray400,
    lineHeight: moderateScale(20),
    marginTop: VerticalSpacing["2xs"],
  },
  agendaItem: {
    flexDirection: "row",
    backgroundColor: palette.white,
    borderRadius: scale(8),
    marginHorizontal: HorizontalSpacing.md,
    marginVertical: VerticalSpacing["2xs"],
    padding: HorizontalSpacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  colorBar: {
    width: scale(4),
    borderRadius: scale(2),
    marginRight: HorizontalSpacing.sm,
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray500,
    marginBottom: VerticalSpacing["2xs"],
  },
  itemSubtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray300,
    marginTop: VerticalSpacing["2xs"],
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
});
