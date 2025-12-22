// components/CustomDatePicker.js
import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import {
  HorizontalSpacing,
  VerticalSpacing,
  ComponentSpacing,
  Gap,
  VerticalGap,
} from "../constants/Spacing";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

const ITEM_HEIGHT = 50;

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
    setTimeout(() => {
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
        y: yearIndex * ITEM_HEIGHT,
        animated: false,
      });
    }, 100);
  }, []);

  const handleDayScroll = (event) => {
    const y = event.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);
    const day = days[index];

    if (day && day !== selectedDay) {
      setSelectedDay(day);
      onChange(new Date(selectedYear, selectedMonth, day));
    }
  };

  const handleMonthScroll = (event) => {
    const y = event.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);

    if (index >= 0 && index < 12 && index !== selectedMonth) {
      setSelectedMonth(index);
      onChange(new Date(selectedYear, index, selectedDay));
    }
  };

  const handleYearScroll = (event) => {
    const y = event.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);
    const year = years[index];

    if (year && year !== selectedYear) {
      setSelectedYear(year);
      onChange(new Date(year, selectedMonth, selectedDay));
    }
  };

  const handleDayScrollEnd = (event) => {
    const y = event.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);
    const day = days[index];
    if (day) {
      setSelectedDay(day);
      onChange(new Date(selectedYear, selectedMonth, day));
    }
  };

  const handleMonthScrollEnd = (event) => {
    const y = event.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);
    if (index >= 0 && index < 12) {
      setSelectedMonth(index);
      onChange(new Date(selectedYear, index, selectedDay));
    }
  };

  const handleYearScrollEnd = (event) => {
    const y = event.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);
    const year = years[index];
    if (year) {
      setSelectedYear(year);
      onChange(new Date(year, selectedMonth, selectedDay));
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {/* Gün Kolonu */}
        <View style={styles.column}>
          <ScrollView
            ref={dayScrollRef}
            showsVerticalScrollIndicator={false}
            snapToInterval={ITEM_HEIGHT}
            decelerationRate="fast"
            onScroll={handleDayScroll}
            onMomentumScrollEnd={handleDayScrollEnd}
            onScrollEndDrag={handleDayScrollEnd}
            scrollEventThrottle={16}
            contentContainerStyle={styles.scrollContent}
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
            onScroll={handleMonthScroll}
            onMomentumScrollEnd={handleMonthScrollEnd}
            onScrollEndDrag={handleMonthScrollEnd}
            scrollEventThrottle={16}
            contentContainerStyle={styles.scrollContent}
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
            onScroll={handleYearScroll}
            onMomentumScrollEnd={handleYearScrollEnd}
            onScrollEndDrag={handleYearScrollEnd}
            scrollEventThrottle={16}
            contentContainerStyle={styles.scrollContent}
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

      <View style={styles.selectionBox} pointerEvents="none" />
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
    color: palette.gray500,
  },

  // Ay stilleri
  month: {
    ...TextStyles.h6Medium,
    color: palette.gray300,
  },
  selectedMonth: {
    ...TextStyles.h5Medium,
    color: palette.gray500,
  },

  // Yıl stilleri
  year: {
    ...TextStyles.h6Medium,
    color: palette.gray300,
  },
  selectedYear: {
    ...TextStyles.h5Medium,
    color: palette.gray500,
  },

  selectionBox: {
    position: "absolute",
    top: ITEM_HEIGHT,
    left: HorizontalSpacing.sm,
    right: HorizontalSpacing.sm,
    height: ITEM_HEIGHT,
    backgroundColor: "rgba(243, 244, 246, 0.6)",
    borderRadius: scale(12),
  },
});

export default CustomDatePicker;
