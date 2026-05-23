// components/CustomDatePicker.js
import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";

import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing } from "../constants/Spacing";
import { scale } from "../utils/responsive";

const ITEM_HEIGHT = 50;
const SELECTED_COLOR = "#363F48";

const CustomDatePicker = ({ value, onChange }) => {
  const currentDate = value || new Date();

  const dayScrollRef = useRef(null);
  const monthScrollRef = useRef(null);
  const yearScrollRef = useRef(null);
  const isScrollingRef = useRef(false);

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
      isScrollingRef.current = true;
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
      setTimeout(() => {
        isScrollingRef.current = false;
      }, 100);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleScrollEnd = (e, type) => {
    if (isScrollingRef.current) return;

    const y = e.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);

    if (type === "day") {
      const day = days[Math.min(Math.max(index, 0), days.length - 1)];
      if (day && day !== selectedDay) {
        const maxDay = new Date(selectedYear, selectedMonth + 1, 0).getDate();
        const clampedDay = Math.min(day, maxDay);
        setSelectedDay(clampedDay);
        onChange(new Date(selectedYear, selectedMonth, clampedDay));
      }
      isScrollingRef.current = true;
      dayScrollRef.current?.scrollTo({
        y: Math.min(Math.max(index, 0), days.length - 1) * ITEM_HEIGHT,
        animated: true,
      });
      setTimeout(() => {
        isScrollingRef.current = false;
      }, 300);
    } else if (type === "month") {
      const monthIndex = Math.min(Math.max(index, 0), 11);
      if (monthIndex !== selectedMonth) {
        const maxDay = new Date(selectedYear, monthIndex + 1, 0).getDate();
        const clampedDay = Math.min(selectedDay, maxDay);
        setSelectedMonth(monthIndex);
        if (clampedDay !== selectedDay) {
          setSelectedDay(clampedDay);
          isScrollingRef.current = true;
          dayScrollRef.current?.scrollTo({
            y: (clampedDay - 1) * ITEM_HEIGHT,
            animated: true,
          });
        }
        onChange(new Date(selectedYear, monthIndex, clampedDay));
      }
      isScrollingRef.current = true;
      monthScrollRef.current?.scrollTo({
        y: monthIndex * ITEM_HEIGHT,
        animated: true,
      });
      setTimeout(() => {
        isScrollingRef.current = false;
      }, 300);
    } else if (type === "year") {
      const yearIdx = Math.min(Math.max(index, 0), years.length - 1);
      const year = years[yearIdx];
      if (year && year !== selectedYear) {
        const maxDay = new Date(year, selectedMonth + 1, 0).getDate();
        const clampedDay = Math.min(selectedDay, maxDay);
        setSelectedYear(year);
        if (clampedDay !== selectedDay) {
          setSelectedDay(clampedDay);
          isScrollingRef.current = true;
          dayScrollRef.current?.scrollTo({
            y: (clampedDay - 1) * ITEM_HEIGHT,
            animated: true,
          });
        }
        onChange(new Date(year, selectedMonth, clampedDay));
      }
      isScrollingRef.current = true;
      yearScrollRef.current?.scrollTo({
        y: yearIdx * ITEM_HEIGHT,
        animated: true,
      });
      setTimeout(() => {
        isScrollingRef.current = false;
      }, 300);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.selectionBox} pointerEvents="none" />

      <View style={styles.row}>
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
            directionalLockEnabled={true}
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
            directionalLockEnabled={true}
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
            directionalLockEnabled={true}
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

export default CustomDatePicker;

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
  day: {
    ...TextStyles.h7Medium,
    color: palette.gray300,
  },
  selectedDay: {
    ...TextStyles.h6Medium,
    color: SELECTED_COLOR,
  },
  month: {
    ...TextStyles.h7Medium,
    color: palette.gray300,
  },
  selectedMonth: {
    ...TextStyles.h6Medium,
    color: SELECTED_COLOR,
  },
  year: {
    ...TextStyles.h7Medium,
    color: palette.gray300,
  },
  selectedYear: {
    ...TextStyles.h6Medium,
    color: SELECTED_COLOR,
  },
  selectionBox: {
    position: "absolute",
    top: ITEM_HEIGHT,
    left: HorizontalSpacing.md,
    right: HorizontalSpacing.md,
    height: ITEM_HEIGHT,
    borderRadius: scale(12),
    backgroundColor: "#F0F2FF",
    zIndex: -1,
  },
});
