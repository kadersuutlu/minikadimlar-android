import React, { useState, useRef, useEffect } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { Typography } from "../constants/Typography";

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
    <View
      style={{
        height: ITEM_HEIGHT * 3,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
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
      contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
      style={{ width: 80 }}
    >
      {list.map((item, i) => (
        <View
          key={i}
          style={{
            height: ITEM_HEIGHT,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text style={item === selected ? styles.selectedText : styles.text}>
            {item.toString().padStart(2, "0")}
          </Text>
        </View>
      ))}
    </ScrollView>
  )
);

const styles = StyleSheet.create({
  text: {
    ...Typography.styles.h4Regular,
    color: "#B2B2B2",
  },
  selectedText: {
    ...Typography.styles.h2Medium,
    color: "#434343",
  },
  separator: {
    ...Typography.styles.h2Medium,
    color: "#434343",
    marginHorizontal: 10,
  },
});

export default CustomTimePicker;
