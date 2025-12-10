// components/CustomTimePicker.js
import React, { useState, useRef, useEffect } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";

// Constants
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";

// Utils
import { scale, verticalScale, moderateScale } from "../utils/responsive";

const ITEM_HEIGHT = 50;

const CustomTimePicker = ({ value, onChange }) => {
  const currentTime = value || new Date();
  const hourScrollRef = useRef(null);
  const minuteScrollRef = useRef(null);

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: 60 }, (_, i) => i);

  const [selectedHour, setSelectedHour] = useState(currentTime.getHours());
  const [selectedMinute, setSelectedMinute] = useState(
    currentTime.getMinutes()
  );

  useEffect(() => {
    setTimeout(() => {
      hourScrollRef.current?.scrollTo({
        y: selectedHour * ITEM_HEIGHT,
        animated: false,
      });
      minuteScrollRef.current?.scrollTo({
        y: selectedMinute * ITEM_HEIGHT,
        animated: false,
      });
    }, 100);
  }, []);

  const updateTime = (hour, minute) => {
    const d = new Date();
    d.setHours(hour);
    d.setMinutes(minute);
    onChange(d);
  };

  const handleHourScroll = (event) => {
    const idx = Math.round(event.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    if (idx !== selectedHour && idx >= 0 && idx < 24) {
      setSelectedHour(idx);
      updateTime(idx, selectedMinute);
    }
  };

  const handleMinuteScroll = (event) => {
    const idx = Math.round(event.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    if (idx !== selectedMinute && idx >= 0 && idx < 60) {
      setSelectedMinute(idx);
      updateTime(selectedHour, idx);
    }
  };

  return (
    <View style={styles.container}>
      <TimeColumn
        ref={hourScrollRef}
        list={hours}
        selected={selectedHour}
        onScroll={handleHourScroll}
        onMomentumScrollEnd={handleHourScroll}
      />
      <Text style={styles.separator}>:</Text>
      <TimeColumn
        ref={minuteScrollRef}
        list={minutes}
        selected={selectedMinute}
        onScroll={handleMinuteScroll}
        onMomentumScrollEnd={handleMinuteScroll}
      />
    </View>
  );
};

const TimeColumn = React.forwardRef(
  ({ list, selected, onScroll, onMomentumScrollEnd }, ref) => (
    <ScrollView
      ref={ref}
      showsVerticalScrollIndicator={false}
      snapToInterval={ITEM_HEIGHT}
      decelerationRate="fast"
      onScroll={onScroll}
      onMomentumScrollEnd={onMomentumScrollEnd}
      scrollEventThrottle={16}
      contentContainerStyle={styles.scrollContent}
      style={styles.columnScroll}
    >
      {list.map((item, i) => (
        <View key={i} style={styles.item}>
          <Text style={item === selected ? styles.selectedText : styles.text}>
            {item.toString().padStart(2, "0")}
          </Text>
        </View>
      ))}
    </ScrollView>
  )
);

const styles = StyleSheet.create({
  container: {
    height: ITEM_HEIGHT * 3,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  columnScroll: {
    width: scale(80),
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
    ...TextStyles.h4Regular,
    color: palette.gray300,
  },
  selectedText: {
    ...TextStyles.h2Medium,
    color: palette.gray500,
  },
  separator: {
    ...TextStyles.h2Medium,
    color: palette.gray500,
    marginHorizontal: scale(10),
  },
});

export default CustomTimePicker;
