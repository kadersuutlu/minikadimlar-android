// screens/CalendarScreen.js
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
  const rotation = useRef(new Animated.Value(1));
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [calendarKey, setCalendarKey] = useState(0);

  // Modal states
  const [showEventTypeModal, setShowEventTypeModal] = useState(false);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [showEventDetailModal, setShowEventDetailModal] = useState(false);
  const [selectedEventType, setSelectedEventType] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useFocusEffect(
    useCallback(() => {
      setCalendarKey((prev) => prev + 1);
      rotation.current.setValue(1);
    }, [])
  );

  const sortEventsByPriority = (events) => {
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
    return [...events].sort((a, b) => priority[a.type] - priority[b.type]);
  };

  const getCalendarPeriods = (events) => {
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
      color: PERIOD_COLORS[event.type],
    }));

    return {
      periods: periods,
      extraCount: extraCount > 0 ? extraCount : undefined,
    };
  };

  const markedDates = useMemo(() => {
    const marked = {};
    try {
      const today = new Date();
      const startDate = new Date(today.getFullYear(), today.getMonth() - 3, 1);
      const endDate = new Date(today.getFullYear(), today.getMonth() + 4, 0);

      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        return {};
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
              marked[dateString] = { periods: periods };
              if (extraCount) {
                marked[dateString].extraCount = extraCount;
              }
            }
          }
          currentDate.setDate(currentDate.getDate() + 1);
          iterationCount++;
        } catch (innerError) {
          console.error("Error processing date:", innerError);
          break;
        }
      }

      if (selectedDate) {
        marked[selectedDate] = {
          ...marked[selectedDate],
          selected: true,
          selectedColor: "#DFE9FF",
        };
      }
    } catch (error) {
      console.error("Error creating marked dates:", error);
    }
    return marked;
  }, [selectedDate, getEventsByDate]);

  const formatEventForDisplay = (event) => {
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
  };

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
                .map((event) => ({
                  ...event,
                  ...formatEventForDisplay(event),
                }))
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
  }, [markedDates, getEventsByDate]);

  const toggleCalendarExpansion = useCallback(() => {
    const isOpen = calendarRef.current?.toggleCalendarPosition();
    Animated.timing(rotation.current, {
      toValue: isOpen ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
      easing: Easing.out(Easing.ease),
    }).start();
  }, []);

  const renderHeader = useCallback(
    (date) => {
      const rotationInDegrees = rotation.current.interpolate({
        inputRange: [0, 1],
        outputRange: ["0deg", "-180deg"],
      });

      const month = MONTH_NAMES[date?.getMonth()] || "";
      const year = date?.getFullYear() || "";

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
    [toggleCalendarExpansion]
  );

  const onCalendarToggled = useCallback((isOpen) => {
    rotation.current.setValue(isOpen ? 1 : 0);
  }, []);

  const renderSectionHeader = useCallback((section) => {
    try {
      const dateString = section;
      const [year, month, day] = dateString.split("-");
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
      return <Text style={styles.section}>{section}</Text>;
    }
  }, []);

  const renderItem = useCallback(({ item }) => {
    if (!item || !item.title) return null;

    const handleItemPress = () => {
      if (item.type === "hatirlatma" || item.type === "randevu") {
        setSelectedEvent(item);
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

  const handleAddEvent = () => {
    setShowEventTypeModal(true);
  };

  const handleEventTypeSelect = (type) => {
    setSelectedEventType(type);
    setShowEventTypeModal(false);
    setTimeout(() => {
      setShowAddEventModal(true);
    }, 100);
  };

  const handleSaveEvent = async (eventData) => {
    try {
      if (selectedEventType === "randevu") {
        await addAppointment(eventData);
      } else if (selectedEventType === "hatirlatma") {
        await addReminder(eventData);
      }
      setCalendarKey((prev) => prev + 1);
    } catch (error) {
      console.error("Error saving event:", error);
    }
  };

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
              <Notification width={32} height={32} style={styles.headerIcon} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <CalendarProvider
        key={calendarKey}
        date={selectedDate}
        onDateChanged={(date) => setSelectedDate(date)}
        showTodayButton
        theme={{
          todayButtonTextColor: palette.blue500,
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
            calendarBackground: palette.background50,
            selectedDayBackgroundColor: "#DFE9FF",
            selectedDayTextColor: palette.gray400,
            todayTextColor: palette.blue500,
            arrowColor: palette.blue500,
            monthTextColor: palette.gray500,
            textDayFontWeight: "400",
            textMonthFontWeight: "bold",
            textDayHeaderFontWeight: "500",
            textDayFontSize: 14,
            textMonthFontSize: 18,
            textDayHeaderFontSize: 12,
            dayTextColor: palette.gray400,
            textDayHeaderColor: palette.gray300,
            "stylesheet.calendar.header": {
              dayTextAtIndex5: {
                color: "#E74C3C",
                fontWeight: "500",
                fontSize: 12,
              },
              dayTextAtIndex6: {
                color: "#E74C3C",
                fontWeight: "500",
                fontSize: 12,
              },
              header: {
                flexDirection: "row",
                justifyContent: "space-between",
                paddingLeft: 10,
                paddingRight: 10,
                marginTop: 6,
                alignItems: "center",
              },
              dayHeader: {
                marginTop: 2,
                marginBottom: 7,
                width: 32,
                textAlign: "center",
                fontSize: 12,
                fontWeight: "500",
                color: palette.gray300,
              },
            },
            "stylesheet.day.basic": {
              base: {
                width: 32,
                height: 32,
                alignItems: "center",
                justifyContent: "center",
              },
              text: {
                marginTop: 4,
                fontSize: 14,
                fontWeight: "400",
                color: palette.gray400,
              },
              selected: {
                backgroundColor: "#DFE9FF",
                borderRadius: 16,
              },
              selectedText: {
                color: palette.gray400,
                fontWeight: "400",
              },
              today: {
                backgroundColor: "transparent",
              },
              todayText: {
                color: palette.blue500,
                fontWeight: "600",
              },
            },
            "stylesheet.marking": {
              period: {
                height: 4,
                borderRadius: 2,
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
        <PlusIcon width={51} height={51} />
      </TouchableOpacity>

      <EventTypeModal
        visible={showEventTypeModal}
        onClose={() => setShowEventTypeModal(false)}
        onSelectType={handleEventTypeSelect}
      />

      <AddEventModal
        visible={showAddEventModal}
        onClose={() => {
          setShowAddEventModal(false);
          setSelectedEventType(null);
        }}
        onSave={handleSaveEvent}
        eventType={selectedEventType}
      />

      <EventDetailModal
        visible={showEventDetailModal}
        onClose={() => {
          setShowEventDetailModal(false);
          setSelectedEvent(null);
        }}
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
  headerIcon: {
    tintColor: palette.gray500,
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
    tintColor: palette.blue500,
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
