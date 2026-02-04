// components/EventDetailModal.js - FINAL VERSİYON (Düzenle butonu kaldırıldı)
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

const EventDetailModal = ({ visible, onClose, event, onEdit }) => {
  const { width } = useWindowDimensions();

  if (!event) return null;

  // ✅ Sadece REMINDER/APPOINTMENT'ta Düzenle butonu var
  const isReminderOrAppointment =
    event.type === "randevu" || event.type === "hatirlatma";

  const formatDate = (dateString) => {
    try {
      const [year, month, day] = dateString.split("-");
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
      diaper: "#FCD34D",
      nutrition: "#34D399",
      sleep: "#A78BFA",
      growth: "#F472B6",
      health: "#FB923C",
      first_moment: "#FCA5A5",
    };
    return colors[event.type] || event.color || "#DFE9FF";
  };

  const getEventTitle = () => {
    const originalTitle = event.title || "";

    if (event.type === "hatirlatma") {
      if (
        originalTitle.startsWith("Hatırlatma -") ||
        originalTitle.startsWith("Hatırlatma - ")
      ) {
        return originalTitle;
      }
      return `Hatırlatma - ${originalTitle}`;
    }

    return originalTitle;
  };

  const getEventNote = () => {
    if (
      event.note &&
      typeof event.note === "string" &&
      event.note.trim().length > 0
    ) {
      return event.note.trim();
    }
    if (
      event.notes &&
      typeof event.notes === "string" &&
      event.notes.trim().length > 0
    ) {
      return event.notes.trim();
    }
    return null;
  };

  const getEventTime = () => {
    if (event.time && typeof event.time === "string") {
      return event.time;
    }
    return null;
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

  const modalMaxWidth = isSmallDevice ? scale(300) : scale(335);
  const eventNote = getEventNote();
  const eventTime = getEventTime();
  const eventTitle = getEventTitle();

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
            {/* Date Header */}
            <Text style={styles.dateHeader}>{formatDate(event.date)}</Text>

            {/* Event Container (Sol bar + içerik) */}
            <View style={styles.eventContainer}>
              <View
                style={[styles.colorBar, { backgroundColor: getEventColor() }]}
              />
              <View style={styles.eventContent}>
                {/* Title */}
                <Text style={styles.titleText}>{eventTitle}</Text>

                {/* REMINDER/APPOINTMENT: Time + Note */}
                {isReminderOrAppointment && (
                  <>
                    {eventTime && (
                      <Text style={styles.detailText}>{eventTime}</Text>
                    )}
                    {eventNote && (
                      <Text style={styles.detailText}>{eventNote}</Text>
                    )}
                  </>
                )}

                {/* Diğer kategoriler: Subtitle */}
                {!isReminderOrAppointment && event.subtitle && (
                  <Text style={styles.detailText}>{event.subtitle}</Text>
                )}
              </View>
            </View>

            {/* ✅ DÜZENLE BUTONU: Sadece REMINDER/APPOINTMENT'ta göster */}
            {isReminderOrAppointment && (
              <TouchableOpacity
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
    textAlign: "left",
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
  eventContent: {
    flex: 1,
    alignItems: "flex-start",
  },
  titleText: {
    ...TextStyles.bodyLargeMedium,
    fontSize: isSmallDevice ? moderateScale(15) : moderateScale(16),
    lineHeight: moderateScale(24),
    color: palette.gray500,
    textAlign: "left",
    marginBottom: VerticalSpacing["2xs"],
  },
  detailText: {
    ...TextStyles.bodyMediumRegular,
    fontSize: isSmallDevice ? moderateScale(13) : moderateScale(14),
    lineHeight: moderateScale(20),
    color: palette.gray400,
    textAlign: "left",
    marginTop: VerticalSpacing["3xs"],
  },

  // Düzenle Butonu (Sadece REMINDER/APPOINTMENT)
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
