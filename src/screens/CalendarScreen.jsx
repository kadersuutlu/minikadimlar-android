// screens/CalendarScreen.js
import React, { useRef, useCallback, useMemo, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Animated,
  Easing,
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

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

// Modal imports
import EventTypeModal from "../components/EventTypeModal";
import AddEventModal from "../components/AddEventModal";
import EventDetailModal from "../components/EventDetailModal";

// Icons
import Notification from "../../assets/icons/Notification.svg";
import PlusIcon from "../../assets/icons/LargeButtonDegrade.svg";

const leftArrowIcon = require("../../assets/icons/ArrowLeft.svg");
const rightArrowIcon = require("../../assets/icons/ArrowRight.svg");
const chevronIcon = require("../../assets/icons/ArrowDown.svg");

// VirtualizedList warning'lerini tamamen kapat
LogBox.ignoreLogs(["VirtualizedLists should never be nested"]);

const _warn = console.warn;
console.warn = (...args) => {
  const arg = args[0];
  if (
    typeof arg === "string" &&
    arg.includes("VirtualizedLists should never be nested")
  ) {
    return;
  }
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

// Ay isimleri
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

// Etkinlik renkleri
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

// Takvim çubuk renkleri
const PERIOD_COLORS = {
  hatirlatma: "#DFE9FF",
  randevu: "#FADEE3",
  buyume: "#CFD4FC",
  saglik: "#BFD9D3",
  ilkler: "#EEC093",
};

const CalendarScreen = ({ navigation }) => {
  const { width, height } = useWindowDimensions();
  const { getEventsByDate, addReminder, addAppointment } = useAuth();
  const calendarRef = useRef(null);
  const rotation = useRef(new Animated.Value(1)).current;
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  // Modal states
  const [showEventTypeModal, setShowEventTypeModal] = useState(false);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [showEventDetailModal, setShowEventDetailModal] = useState(false);
  const [selectedEventType, setSelectedEventType] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Don't force re-mount on focus, just update selectedDate
  useFocusEffect(
    useCallback(() => {
      // Only reset rotation, don't change calendarKey
      rotation.setValue(1);
    }, [rotation])
  );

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

      return {
        periods: periods,
        extraCount: extraCount > 0 ? extraCount : undefined,
      };
    },
    [sortEventsByPriority]
  );

  // Memoize markedDates with stable reference
  const markedDatesRef = useRef({});

  const markedDates = useMemo(() => {
    const marked = {};
    try {
      const today = new Date();
      const startDate = new Date(today.getFullYear(), today.getMonth() - 3, 1);
      const endDate = new Date(today.getFullYear(), today.getMonth() + 4, 0);

      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        return markedDatesRef.current;
      }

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
              if (extraCount) {
                marked[dateString].extraCount = extraCount;
              }
            }
          }
          currentDate.setDate(currentDate.getDate() + 1);
          iterationCount++;
        } catch (innerError) {
          console.error("Error processing date:", innerError);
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
          marked[selectedDate] = {
            selected: true,
            selectedColor: "#DFE9FF",
          };
        }
      }

      markedDatesRef.current = marked;
    } catch (error) {
      console.error("Error creating marked dates:", error);
      return markedDatesRef.current;
    }
    return marked;
  }, [selectedDate, getEventsByDate, getCalendarPeriods]);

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
          if (event.breastfeedingMinutes) {
            feedingDetails.push(
              `Toplam ${event.breastfeedingMinutes} dakika emzirildi`
            );
          }
          if (event.bottleML) {
            feedingDetails.push(
              `Toplam ${event.bottleML} ml biberonla beslendi`
            );
          }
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
      console.error("Error formatting event:", event, error);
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
                  return displayData
                    ? {
                        ...event,
                        ...displayData,
                      }
                    : null;
                })
                .filter((e) => e && e.title);

              if (formattedEvents.length > 0) {
                items.push({
                  title: dateString,
                  data: formattedEvents,
                });
                processedDates.add(dateString);
              }
            }
          } catch (dateError) {
            console.error("Error processing date:", dateString, dateError);
          }
        });
    } catch (error) {
      console.error("Error creating agenda items:", error);
    }
    return items;
  }, [
    markedDates,
    getEventsByDate,
    sortEventsByPriority,
    formatEventForDisplay,
  ]);

  const toggleCalendarExpansion = useCallback(() => {
    const isOpen = calendarRef.current?.toggleCalendarPosition?.();
    Animated.timing(rotation, {
      toValue: isOpen ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
      easing: Easing.out(Easing.ease),
    }).start();
  }, [rotation]);

  const renderHeader = useCallback(
    (date) => {
      const rotationInDegrees = rotation.interpolate({
        inputRange: [0, 1],
        outputRange: ["0deg", "-180deg"],
      });

      const month = date ? MONTH_NAMES[date.getMonth()] : "";
      const year = date ? date.getFullYear() : "";

      return (
        <TouchableOpacity
          style={styles.calendarHeader}
          onPress={toggleCalendarExpansion}
        >
          <Text style={styles.calendarHeaderTitle}>{`${month} ${year}`}</Text>
          <Animated.Image
            source={chevronIcon}
            style={[
              styles.chevron,
              { transform: [{ rotate: rotationInDegrees }] },
            ]}
          />
        </TouchableOpacity>
      );
    },
    [toggleCalendarExpansion, rotation]
  );

  const onCalendarToggled = useCallback(
    (isOpen) => {
      rotation.setValue(isOpen ? 1 : 0);
    },
    [rotation]
  );

  const handleDateChanged = useCallback((date) => {
    if (date && typeof date === "string") {
      setSelectedDate(date);
    }
  }, []);

  const renderSectionHeader = useCallback((section) => {
    try {
      const dateString = section;
      if (!dateString || typeof dateString !== "string") {
        return null;
      }

      const parts = dateString.split("-");
      if (parts.length !== 3) {
        return <Text style={styles.section}>{dateString}</Text>;
      }

      const [year, month, day] = parts;
      const monthNum = parseInt(month, 10);
      const dayNum = parseInt(day, 10);

      if (isNaN(monthNum) || isNaN(dayNum)) {
        return <Text style={styles.section}>{dateString}</Text>;
      }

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
        setSelectedEvent({ ...item });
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
    setShowEventTypeModal(true);
  }, []);

  const handleEventTypeSelect = useCallback((type) => {
    setSelectedEventType(type);
    setShowEventTypeModal(false);
    setTimeout(() => {
      setShowAddEventModal(true);
    }, 100);
  }, []);

  const handleSaveEvent = useCallback(
    async (eventData) => {
      try {
        if (selectedEventType === "randevu") {
          await addAppointment(eventData);
        } else if (selectedEventType === "hatirlatma") {
          await addReminder(eventData);
        }
        // Force re-render by updating selectedDate
        setSelectedDate((prev) => prev);
      } catch (error) {
        console.error("Error saving event:", error);
      }
    },
    [selectedEventType, addAppointment, addReminder]
  );

  const handleCloseAddEventModal = useCallback(() => {
    setShowAddEventModal(false);
    setSelectedEventType(null);
  }, []);

  const handleCloseEventDetailModal = useCallback(() => {
    setShowEventDetailModal(false);
    setSelectedEvent(null);
  }, []);

  const handleCloseEventTypeModal = useCallback(() => {
    setShowEventTypeModal(false);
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
        theme={{
          todayButtonTextColor: palette.blue500 || "#6366F1",
        }}
      >
        <ExpandableCalendar
          renderHeader={renderHeader}
          ref={calendarRef}
          onCalendarToggled={onCalendarToggled}
          firstDay={1}
          markedDates={markedDates}
          markingType="multi-period"
          leftArrowImageSource={leftArrowIcon}
          rightArrowImageSource={rightArrowIcon}
          initialPosition={ExpandableCalendar.positions.OPEN}
          closeOnDayPress={false}
          theme={{
            backgroundColor: palette.white,
            calendarBackground: palette.background50 || "#FAFAFA",
            selectedDayBackgroundColor: "#DFE9FF",
            selectedDayTextColor: palette.gray400,
            todayTextColor: palette.blue500 || "#6366F1",
            arrowColor: palette.blue500 || "#6366F1",
            monthTextColor: palette.gray500,
            textDayFontWeight: "400",
            textMonthFontWeight: "bold",
            textDayHeaderFontWeight: "500",
            textDayFontSize: moderateScale(14),
            textMonthFontSize: moderateScale(18),
            textDayHeaderFontSize: moderateScale(12),
            dayTextColor: palette.gray400,
            textDayHeaderColor: palette.gray300,
            "stylesheet.calendar.header": {
              dayTextAtIndex5: {
                color: "#E74C3C",
                fontWeight: "500",
                fontSize: moderateScale(12),
              },
              dayTextAtIndex6: {
                color: "#E74C3C",
                fontWeight: "500",
                fontSize: moderateScale(12),
              },
              header: {
                flexDirection: "row",
                justifyContent: "space-between",
                paddingLeft: scale(10),
                paddingRight: scale(10),
                marginTop: verticalScale(6),
                alignItems: "center",
              },
              dayHeader: {
                marginTop: verticalScale(2),
                marginBottom: verticalScale(7),
                width: scale(32),
                textAlign: "center",
                fontSize: moderateScale(12),
                fontWeight: "500",
                color: palette.gray300,
              },
            },
            "stylesheet.day.basic": {
              base: {
                width: scale(32),
                height: scale(32),
                alignItems: "center",
                justifyContent: "center",
              },
              text: {
                marginTop: verticalScale(4),
                fontSize: moderateScale(14),
                fontWeight: "400",
                color: palette.gray400,
              },
              selected: {
                backgroundColor: "#DFE9FF",
                borderRadius: scale(16),
              },
              selectedText: {
                color: palette.gray400,
                fontWeight: "400",
              },
              today: {
                backgroundColor: "transparent",
              },
              todayText: {
                color: palette.blue500 || "#6366F1",
                fontWeight: "600",
              },
            },
            "stylesheet.marking": {
              period: {
                height: verticalScale(4),
                borderRadius: scale(2),
              },
            },
          }}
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
      />

      <EventDetailModal
        visible={showEventDetailModal}
        onClose={handleCloseEventDetailModal}
        event={selectedEvent}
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
    paddingBottom: verticalScale(24),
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

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
    position: "relative",
  },
  headerTitle: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
  },
  notificationButton: {
    padding: scale(8),
    marginRight: scale(-8),
    position: "absolute",
    right: scale(16),
  },

  // Calendar Header
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: verticalScale(12),
    marginTop: verticalScale(8),
  },
  calendarHeaderTitle: {
    ...TextStyles.h6Medium,
    marginLeft: scale(16),
    color: palette.gray500,
  },
  chevron: {
    width: scale(18),
    height: scale(18),
    tintColor: palette.blue500 || "#6366F1",
  },

  // Section Header
  section: {
    backgroundColor: "#f0f4f7",
    color: "#79838a",
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(8),
    paddingHorizontal: scale(16),
    fontSize: moderateScale(20),
    fontWeight: "bold",
  },
  sectionContainer: {
    backgroundColor: palette.background50 || "#FAFAFA",
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(8),
    paddingHorizontal: scale(16),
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
    marginTop: verticalScale(2),
  },

  // Agenda Item
  agendaItem: {
    flexDirection: "row",
    backgroundColor: palette.white,
    borderRadius: scale(8),
    marginHorizontal: scale(16),
    marginVertical: verticalScale(4),
    padding: scale(16),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  colorBar: {
    width: scale(4),
    borderRadius: scale(2),
    marginRight: scale(12),
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    ...TextStyles.bodyMediumMedium,
    color: palette.gray500,
    marginBottom: verticalScale(4),
  },
  itemSubtitle: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray300,
    marginTop: verticalScale(4),
  },

  // FAB
  fab: {
    position: "absolute",
    right: scale(20),
    bottom: verticalScale(24),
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
