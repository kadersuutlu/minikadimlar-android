// components/CustomDatePicker.js
import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing } from "../constants/Spacing";

// Utils
import { scale } from "../utils/responsive";

const ITEM_HEIGHT = 50;
const SELECTED_COLOR = "#363F48"; // Koyu gri - Tailwind gray-700

const CustomDatePicker = ({ value, onChange }) => {
  const currentDate = value || new Date();

  const dayScrollRef = useRef(null);
  const monthScrollRef = useRef(null);
  const yearScrollRef = useRef(null);

  const months = [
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

  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

  const [selectedDay, setSelectedDay] = useState(currentDate.getDate());
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth());
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

  useEffect(() => {
    const timer = setTimeout(() => {
      const dayIndex = days.indexOf(selectedDay);
      dayScrollRef.current?.scrollTo({
        y: dayIndex * ITEM_HEIGHT,
        animated: false,
      });

      monthScrollRef.current?.scrollTo({
        y: selectedMonth * ITEM_HEIGHT,
        animated: false,
      });

      const yearIndex = years.indexOf(selectedYear);
      yearScrollRef.current?.scrollTo({
        y: (yearIndex >= 0 ? yearIndex : 5) * ITEM_HEIGHT,
        animated: false,
      });
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  const handleScrollEnd = (event, type) => {
    const y = event.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);

    if (type === "day") {
      const day = days[Math.min(Math.max(index, 0), days.length - 1)];
      if (day && day !== selectedDay) {
        setSelectedDay(day);
        onChange(new Date(selectedYear, selectedMonth, day));
      }
      dayScrollRef.current?.scrollTo({
        y: Math.min(Math.max(index, 0), days.length - 1) * ITEM_HEIGHT,
        animated: true,
      });
    } else if (type === "month") {
      const monthIndex = Math.min(Math.max(index, 0), 11);
      if (monthIndex !== selectedMonth) {
        setSelectedMonth(monthIndex);
        onChange(new Date(selectedYear, monthIndex, selectedDay));
      }
      monthScrollRef.current?.scrollTo({
        y: monthIndex * ITEM_HEIGHT,
        animated: true,
      });
    } else if (type === "year") {
      const year = years[Math.min(Math.max(index, 0), years.length - 1)];
      if (year && year !== selectedYear) {
        setSelectedYear(year);
        onChange(new Date(year, selectedMonth, selectedDay));
      }
      yearScrollRef.current?.scrollTo({
        y: Math.min(Math.max(index, 0), years.length - 1) * ITEM_HEIGHT,
        animated: true,
      });
    }
  };

  return (
    <View style={styles.container}>
      {/* Selection Box - Arkada */}
      <View style={styles.selectionBox} pointerEvents="none" />

      <View style={styles.row}>
        {/* Gün Kolonu */}
        <View style={styles.column}>
          <ScrollView
            ref={dayScrollRef}
            showsVerticalScrollIndicator={false}
            snapToInterval={ITEM_HEIGHT}
            decelerationRate="fast"
            onMomentumScrollEnd={(e) => handleScrollEnd(e, "day")}
            onScrollEndDrag={(e) => handleScrollEnd(e, "day")}
            scrollEventThrottle={16}
            contentContainerStyle={styles.scrollContent}
            nestedScrollEnabled={true}
          >
            {days.map((d) => (
              <View key={d} style={styles.item}>
                <Text
                  style={d === selectedDay ? styles.selectedDay : styles.day}
                >
                  {d}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Ay Kolonu */}
        <View style={[styles.column, styles.monthColumn]}>
          <ScrollView
            ref={monthScrollRef}
            showsVerticalScrollIndicator={false}
            snapToInterval={ITEM_HEIGHT}
            decelerationRate="fast"
            onMomentumScrollEnd={(e) => handleScrollEnd(e, "month")}
            onScrollEndDrag={(e) => handleScrollEnd(e, "month")}
            scrollEventThrottle={16}
            contentContainerStyle={styles.scrollContent}
            nestedScrollEnabled={true}
          >
            {months.map((m, i) => (
              <View key={i} style={styles.item}>
                <Text
                  style={
                    i === selectedMonth ? styles.selectedMonth : styles.month
                  }
                >
                  {m}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Yıl Kolonu */}
        <View style={styles.column}>
          <ScrollView
            ref={yearScrollRef}
            showsVerticalScrollIndicator={false}
            snapToInterval={ITEM_HEIGHT}
            decelerationRate="fast"
            onMomentumScrollEnd={(e) => handleScrollEnd(e, "year")}
            onScrollEndDrag={(e) => handleScrollEnd(e, "year")}
            scrollEventThrottle={16}
            contentContainerStyle={styles.scrollContent}
            nestedScrollEnabled={true}
          >
            {years.map((y) => (
              <View key={y} style={styles.item}>
                <Text
                  style={y === selectedYear ? styles.selectedYear : styles.year}
                >
                  {y}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: ITEM_HEIGHT * 3,
    position: "relative",
  },
  row: {
    flexDirection: "row",
    height: ITEM_HEIGHT * 3,
  },
  column: {
    flex: 1,
    height: ITEM_HEIGHT * 3,
    overflow: "hidden",
  },
  monthColumn: {
    flex: 1.5,
  },
  scrollContent: {
    paddingVertical: ITEM_HEIGHT,
  },
  item: {
    height: ITEM_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },

  // Gün stilleri
  day: {
    ...TextStyles.h7Medium,
    color: palette.gray300,
  },
  selectedDay: {
    ...TextStyles.h6Medium,
    color: SELECTED_COLOR,
  },

  // Ay stilleri
  month: {
    ...TextStyles.h6Medium,
    color: palette.gray300,
  },
  selectedMonth: {
    ...TextStyles.h5Medium,
    color: SELECTED_COLOR,
  },

  // Yıl stilleri
  year: {
    ...TextStyles.h6Medium,
    color: palette.gray300,
  },
  selectedYear: {
    ...TextStyles.h5Medium,
    color: SELECTED_COLOR,
  },

  selectionBox: {
    position: "absolute",
    top: ITEM_HEIGHT,
    left: HorizontalSpacing.sm,
    right: HorizontalSpacing.sm,
    height: ITEM_HEIGHT,
    backgroundColor: "rgba(243, 244, 246, 0.6)",
    borderRadius: scale(12),
    zIndex: -1,
  },
});

export default CustomDatePicker;
