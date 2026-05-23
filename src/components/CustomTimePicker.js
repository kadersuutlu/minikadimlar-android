// components/CustomTimePicker.js
import React, { useState, useRef, useEffect } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";

import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { scale } from "../utils/responsive";

const ITEM_HEIGHT = 50;
const SELECTED_COLOR = "#363F48";

const CustomTimePicker = ({ value, onChange }) => {
  const currentTime = value || new Date();
  const hourScrollRef = useRef(null);
  const minuteScrollRef = useRef(null);
  const isScrollingRef = useRef(false);

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: 60 }, (_, i) => i);

  const [selectedHour, setSelectedHour] = useState(currentTime.getHours());
  const [selectedMinute, setSelectedMinute] = useState(
    currentTime.getMinutes(),
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      isScrollingRef.current = true;
      hourScrollRef.current?.scrollTo({
        y: selectedHour * ITEM_HEIGHT,
        animated: false,
      });
      minuteScrollRef.current?.scrollTo({
        y: selectedMinute * ITEM_HEIGHT,
        animated: false,
      });
      setTimeout(() => {
        isScrollingRef.current = false;
      }, 100);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const updateTime = (hour, minute) => {
    const d = new Date();
    d.setHours(hour);
    d.setMinutes(minute);
    d.setSeconds(0);
    onChange(d);
  };

  const handleScrollEnd = (e, type) => {
    if (isScrollingRef.current) return;

    const y = e.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);

    if (type === "hour") {
      const hour = Math.min(Math.max(index, 0), 23);
      if (hour !== selectedHour) {
        setSelectedHour(hour);
        updateTime(hour, selectedMinute);
      }
      isScrollingRef.current = true;
      hourScrollRef.current?.scrollTo({
        y: hour * ITEM_HEIGHT,
        animated: true,
      });
      setTimeout(() => {
        isScrollingRef.current = false;
      }, 300);
    } else {
      const minute = Math.min(Math.max(index, 0), 59);
      if (minute !== selectedMinute) {
        setSelectedMinute(minute);
        updateTime(selectedHour, minute);
      }
      isScrollingRef.current = true;
      minuteScrollRef.current?.scrollTo({
        y: minute * ITEM_HEIGHT,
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

      <View style={styles.pickerRow}>
        <ScrollView
          ref={hourScrollRef}
          showsVerticalScrollIndicator={false}
          snapToInterval={ITEM_HEIGHT}
          decelerationRate="fast"
          onMomentumScrollEnd={(e) => handleScrollEnd(e, "hour")}
          onScrollEndDrag={(e) => handleScrollEnd(e, "hour")}
          scrollEventThrottle={16}
          contentContainerStyle={styles.scrollContent}
          style={styles.columnScroll}
          nestedScrollEnabled={true}
          directionalLockEnabled={true}
        >
          {hours.map((item) => (
            <View key={item} style={styles.item}>
              <Text
                style={
                  item === selectedHour ? styles.selectedText : styles.text
                }
              >
                {item.toString().padStart(2, "0")}
              </Text>
            </View>
          ))}
        </ScrollView>

        <Text style={styles.separator}>:</Text>

        <ScrollView
          ref={minuteScrollRef}
          showsVerticalScrollIndicator={false}
          snapToInterval={ITEM_HEIGHT}
          decelerationRate="fast"
          onMomentumScrollEnd={(e) => handleScrollEnd(e, "minute")}
          onScrollEndDrag={(e) => handleScrollEnd(e, "minute")}
          scrollEventThrottle={16}
          contentContainerStyle={styles.scrollContent}
          style={styles.columnScroll}
          nestedScrollEnabled={true}
          directionalLockEnabled={true}
        >
          {minutes.map((item) => (
            <View key={item} style={styles.item}>
              <Text
                style={
                  item === selectedMinute ? styles.selectedText : styles.text
                }
              >
                {item.toString().padStart(2, "0")}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
};

export default CustomTimePicker;

const styles = StyleSheet.create({
  container: {
    height: ITEM_HEIGHT * 3,
    position: "relative",
  },
  pickerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: ITEM_HEIGHT * 3,
  },
  columnScroll: {
    width: scale(70),
    height: ITEM_HEIGHT * 3,
  },
  scrollContent: {
    paddingVertical: ITEM_HEIGHT,
  },
  item: {
    height: ITEM_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    ...TextStyles.h7Medium,
    color: palette.gray300,
  },
  selectedText: {
    ...TextStyles.h6Medium,
    color: SELECTED_COLOR,
  },
  separator: {
    ...TextStyles.h5SemiBold,
    color: SELECTED_COLOR,
    marginHorizontal: scale(8),
  },
  selectionBox: {
    position: "absolute",
    top: ITEM_HEIGHT,
    left: scale(20),
    right: scale(20),
    height: ITEM_HEIGHT,
    borderRadius: scale(12),
    backgroundColor: "#F0F2FF",
    zIndex: -1,
  },
});
