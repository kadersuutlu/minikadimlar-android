// components/EventDetailModal.js
// ✅ FIX: subtitleLines array desteği — GROWTH, SLEEP, NUTRITION, DIAPER, HEALTH, FIRST_MOMENT
// ✅ FIX: Başlık gösterimi — "Hatırlatma - Başlık" yerine kategori etiketi + başlık ayrı satırda

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import Modal from "react-native-modal";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { palette } from "../constants/Colors";
import { TextStyles } from "../constants/Typography";
import { HorizontalSpacing, VerticalSpacing } from "../constants/Spacing";
import {
  scale,
  verticalScale,
  moderateScale,
  isSmallDevice,
} from "../utils/responsive";

const EventDetailModal = ({ visible, onClose, event, onEdit }) => {
  const { width } = useWindowDimensions();
  if (!event) return null;

  const isReminderOrAppointment =
    event.type === "randevu" || event.type === "hatirlatma";

  const formatDate = (dateString) => {
    try {
      const [, month, day] = dateString.split("-");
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
      return `${parseInt(day)} ${months[parseInt(month) - 1]}`;
    } catch {
      return dateString;
    }
  };

  const getEventColor = () => {
    const colors = {
      hatirlatma: "#DFE9FF",
      randevu: "#FADEE3",
      diaper: "#D3C9C5",
      nutrition: "#D9B9DF",
      sleep: "#A5BFF3",
      growth: "#9FA9F9",
      health: "#BFD9D3",
      first_moment: "#EEC093",
    };
    return colors[event.type] || event.color || "#DFE9FF";
  };

  // FIX: "Kategori - Başlık" formatında tek satırda göster
  const getEventTitle = () => {
    const t = (event.title || "").replace(/^Hatırlatma - /, "");
    if (event.type === "hatirlatma") return "Hatırlatma - " + t;
    if (event.type === "randevu") return "Randevu - " + t;
    return t;
  };

  const handleEdit = () => {
    if (isReminderOrAppointment && onEdit) {
      onClose();
      setTimeout(() => {
        onEdit({
          ...event,
          title: event.title?.replace(/^Hatırlatma - /, "") || event.title,
        });
      }, 300);
    }
  };

  const eventTime =
    event.time && typeof event.time === "string" ? event.time : null;
  const eventNote = event.note?.trim() || null;
  const subtitleLines = event.subtitleLines || [];
  const detailPrefix =
    event.type === "hatirlatma" ? "reminder_detail" : "event_detail";
  const modalMaxWidth = isSmallDevice ? scale(300) : scale(335);
  return (
    <>
      {visible && <StatusBar style="light" />}
      <Modal
        isVisible={visible}
        onBackdropPress={onClose}
        onBackButtonPress={onClose}
        backdropOpacity={0.5}
        backdropColor="#000000"
        animationIn="fadeIn"
        animationOut="fadeOut"
        useNativeDriver
        useNativeDriverForBackdrop
        hideModalContentWhileAnimating
        style={styles.modal}
        statusBarTranslucent
      >
        <View style={[styles.modalContainer, { maxWidth: modalMaxWidth }]}>
          <View style={styles.contentWrapper}>
            <Text
              testID={`${detailPrefix}_date`}
              accessibilityLabel={`${detailPrefix}_date`}
              style={styles.dateHeader}
            >
              {formatDate(event.date)}
            </Text>

            <View style={styles.eventContainer}>
              <View
                style={[styles.colorBar, { backgroundColor: getEventColor() }]}
              />
              <View style={styles.eventContent}>
                <Text
                  testID={`${detailPrefix}_title`}
                  accessibilityLabel={`${detailPrefix}_title`}
                  style={styles.titleText}
                >
                  {getEventTitle()}
                </Text>

                {/* REMINDER / APPOINTMENT: saat + not */}
                {isReminderOrAppointment && (
                  <>
                    {eventTime && (
                      <Text
                        testID={`${detailPrefix}_time`}
                        accessibilityLabel={`${detailPrefix}_time`}
                        style={styles.detailText}
                      >
                        {eventTime}
                      </Text>
                    )}
                    {eventNote && (
                      <Text
                        testID={`${detailPrefix}_note`}
                        accessibilityLabel={`${detailPrefix}_note`}
                        style={styles.detailText}
                      >
                        {eventNote}
                      </Text>
                    )}
                  </>
                )}

                {/* Tracking kategorileri: subtitleLines */}
                {!isReminderOrAppointment &&
                  subtitleLines.map((line, idx) => (
                    <Text
                      key={idx}
                      testID={`${detailPrefix}_subtitle_${idx}`}
                      accessibilityLabel={`${detailPrefix}_subtitle_${idx}`}
                      style={styles.detailText}
                    >
                      {line}
                    </Text>
                  ))}

                {/* Geriye dönük uyumluluk */}
                {!isReminderOrAppointment &&
                  !subtitleLines.length &&
                  event.subtitle && (
                    <Text style={styles.detailText}>{event.subtitle}</Text>
                  )}
              </View>
            </View>

            {isReminderOrAppointment && (
              <TouchableOpacity
                testID={`${detailPrefix}_edit_button`}
                accessibilityLabel={`${detailPrefix}_edit_button`}
                style={styles.editButtonFull}
                onPress={handleEdit}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={["#6781F5", "#54A2FE"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.editButtonGradient}
                >
                  <Text style={styles.editButtonText}>Düzenle</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  modal: {
    justifyContent: "center",
    alignItems: "center",
    margin: 0,
    paddingHorizontal: HorizontalSpacing.lg,
  },
  modalContainer: {
    backgroundColor: palette.white,
    borderRadius: scale(24),
    width: "100%",
    overflow: "hidden",
  },
  contentWrapper: {
    paddingHorizontal: HorizontalSpacing.lg,
    paddingTop: VerticalSpacing.xl,
    paddingBottom: VerticalSpacing.lg,
  },
  dateHeader: {
    ...TextStyles.h6Medium,
    color: palette.gray500,
    lineHeight: moderateScale(24),
    marginBottom: VerticalSpacing.md,
  },
  eventContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: VerticalSpacing.lg,
  },
  colorBar: {
    width: scale(4),
    borderRadius: scale(2),
    alignSelf: "stretch",
    marginRight: HorizontalSpacing.sm,
    minHeight: verticalScale(60),
  },
  eventContent: { flex: 1 },
  titleText: {
    ...TextStyles.bodyMediumMedium,
    fontSize: isSmallDevice ? moderateScale(13) : moderateScale(14),
    lineHeight: moderateScale(20),
    color: palette.gray500,
    marginBottom: VerticalSpacing["2xs"],
  },
  detailText: {
    ...TextStyles.bodyMediumRegular,
    fontSize: isSmallDevice ? moderateScale(13) : moderateScale(14),
    lineHeight: moderateScale(20),
    color: palette.gray400,
    marginTop: VerticalSpacing["3xs"],
  },
  editButtonFull: {
    width: "100%",
    borderRadius: scale(100),
    overflow: "hidden",
    marginTop: VerticalSpacing.sm,
  },
  editButtonGradient: {
    paddingVertical: VerticalSpacing.md,
    paddingHorizontal: HorizontalSpacing.xl,
    alignItems: "center",
    justifyContent: "center",
  },
  editButtonText: {
    ...TextStyles.h6Medium,
    color: palette.white,
    textAlign: "center",
  },
});

export default EventDetailModal;
