import React from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Platform,
  StatusBar,
  Linking,
  ScrollView,
} from "react-native";
import { scale, verticalScale } from "../utils/responsive";
import { palette } from "../constants/Colors";
import { useAuth } from "../context/AuthContext";
import Notification from "../../assets/icons/Notification.svg";
import Rectangle6 from "../../assets/Rectangle-6.svg";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import Svg, { Path } from "react-native-svg";

const { width } = Dimensions.get("window");

// Sol yön oku
const ChevronLeftIcon = () => (
  <Svg width={scale(24)} height={scale(24)} viewBox="0 0 24 24" fill="none">
    <Path
      d="M15 19L8 12L15 5"
      stroke="#363F48"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// Mavi Tik İkonu
const CheckIcon = () => (
  <Svg width={scale(18)} height={scale(18)} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20 6L9 17L4 12"
      stroke="#4D80F5"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ActiveSubscriptionScreen = ({ navigation }) => {
  const { getUnreadNotificationCount, user } = useAuth();

  // subscriptionStatus: "active" | "suspended" | "cancelled" | "expired"
  const subStatus = user?.subscriptionStatus || "active";
  const isSuspended = subStatus === "suspended";
  const isCancelled = subStatus === "cancelled";
  const isExpired = subStatus === "expired";

  const handleNotificationPress = () => {
    navigation.navigate("Notifications");
  };

  const handleManageSubscription = () => {
    // Play Store abonelik yönetimi URL'si
    Linking.openURL("https://play.google.com/store/account/subscriptions");
  };

  // Rozet metni ve rengi belirleme
  const renderBadge = () => {
    if (isSuspended) {
      return (
        <View style={styles.suspendedBadge}>
          <Text style={styles.suspendedBadgeText}>Askıda</Text>
        </View>
      );
    }
    if (isCancelled) {
      return (
        <View style={styles.cancelledBadge}>
          <Text style={styles.cancelledBadgeText}>İptal Edildi</Text>
        </View>
      );
    }
    if (isExpired) {
      return (
        <View style={styles.expiredBadge}>
          <Text style={styles.expiredBadgeText}>Sona Erdi</Text>
        </View>
      );
    }
    return (
      <View style={styles.activeBadge}>
        <Text style={styles.activeBadgeText}>Aktif</Text>
      </View>
    );
  };

  // Durum alt metni
  const getStatusSubtitle = () => {
    if (isSuspended) return "Ödeme alınamadı";
    if (isCancelled) return "12 Haziran 2026 tarihine kadar aktif";
    if (isExpired) return "12 Haziran 2026 tarihinde sona erdi";
    return "Üyeliğiniz aktif ve devam ediyor";
  };

  return (
    <View style={styles.container}>
      {/* Arka Plan Rectangle-6 Görseli (Tepeden Y:213'e kadar) */}
      <Rectangle6
        width={width}
        height={verticalScale(213)}
        style={styles.rectangleBackground}
      />

      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <ChevronLeftIcon />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Üyeliğim</Text>
          <TouchableOpacity
            style={styles.notificationButton}
            onPress={handleNotificationPress}
            activeOpacity={0.7}
          >
            <View style={{ position: "relative" }}>
              <Notification width={scale(32)} height={scale(32)} />
              {getUnreadNotificationCount() > 0 && (
                <View style={styles.notificationBadge} />
              )}
            </View>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Abonelik Başlık Alanı */}
          <View style={styles.statusSection}>
            <View style={styles.maskedTitleWrapper}>
              <MaskedView
                style={styles.maskedView}
                maskElement={
                  <Text style={styles.titleGradient}>Minik Adımlar{"\n"}Premium</Text>
                }
              >
                <LinearGradient
                  colors={["#7C8BF5", "#EA7589"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{ flex: 1 }}
                />
              </MaskedView>

              {/* Dinamik Rozet */}
              {renderBadge()}
            </View>
            <Text style={styles.statusSubtitle}>{getStatusSubtitle()}</Text>
          </View>

          {/* Askıda / Ödeme Alınamadı Uyarı Kartı */}
          {isSuspended && (
            <View style={styles.alertCard}>
              <Text style={styles.alertTitle}>5 Haziran 2026 ödemesi alınamadı</Text>
              <Text style={styles.alertDesc}>
                12 Haziran 2026’ya kadar ödeme alınamazsa Premium üyeliğiniz otomatik olarak iptal edilir
              </Text>
              <TouchableOpacity
                style={styles.fixButton}
                onPress={handleManageSubscription}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={["#6781F5", "#54A2FE"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.fixButtonGradient}
                >
                  <Text style={styles.fixButtonText}>Play Store’da Düzelt</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}

          {/* İptal Edildi / Sarı Uyarı Kartı */}
          {isCancelled && (
            <View style={styles.cancelledCard}>
              <Text style={styles.cancelledTitle}>Üyeliğin sona eriyor</Text>
              <Text style={styles.cancelledDesc}>
                12 Haziran 2026 tarihine kadar tüm premium özelliklerine erişmeye devam edebilirsiniz. Sonrasında ücretsiz plana geçeceksiniz.
              </Text>
              <TouchableOpacity
                style={styles.reSubscribeButton}
                onPress={handleManageSubscription}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={["#6781F5", "#54A2FE"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.reSubscribeGradient}
                >
                  <Text style={styles.reSubscribeText}>Yeniden Abone Ol</Text>
                  <Text style={styles.reSubscribePrice}>₺ 60,00/aylık</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}

          {/* Sona Erdi / Mavi Uyarı Kartı */}
          {isExpired && (
            <View style={styles.expiredCard}>
              <Text style={styles.expiredTitle}>Ücretsiz plana geçtin</Text>
              <Text style={styles.expiredDesc}>
                Ayda 15 soru hakkın var. Geçmiş verilerinize erişmeye devam edebilirsiniz.
              </Text>
              <TouchableOpacity
                style={styles.reSubscribeButton}
                onPress={handleManageSubscription}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={["#6781F5", "#54A2FE"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.reSubscribeGradient}
                >
                  <Text style={styles.reSubscribeText}>Yeniden Abone Ol</Text>
                  <Text style={styles.reSubscribePrice}>₺ 60,00/aylık</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}

          {/* Ödeme Detayları Kartı */}
          <View style={styles.detailsCard}>
            {/* Satır 1 */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                {isSuspended ? "Plan Durumu" : isCancelled ? "Mevcut Plan" : isExpired ? "Mevcut Plan" : "Aylık Ücret"}
              </Text>
              <Text
                style={[
                  styles.detailValue,
                  isSuspended && styles.suspendedValueText,
                  isCancelled && styles.suspendedValueText,
                ]}
              >
                {isSuspended ? "Askıda" : isCancelled ? "İptal Edildi" : isExpired ? "Ücretsiz" : "₺ 60,00"}
              </Text>
            </View>

            {/* Satır 2 */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                {isSuspended ? "Son Başarılı Ödeme" : isCancelled ? "Sona Erme Tarihi" : isExpired ? "Sona Erme Tarihi" : "Sonraki Ödeme"}
              </Text>
              <Text style={styles.detailValue}>
                {isSuspended ? "5 Mayıs, 2026" : isCancelled ? "12 Haziran 2026" : isExpired ? "12 Haziran 2026" : "5 Haziran, 2026"}
              </Text>
            </View>

            {/* Satır 3 */}
            <View style={[styles.detailRow, { borderBottomWidth: 0, paddingBottom: 0, marginBottom: 0 }]}>
              <Text style={styles.detailLabel}>
                {isSuspended ? "Son Ödeme Tarihi" : isCancelled ? "Sonraki Ödeme" : isExpired ? "Aylık Soru Hakkı" : "Üyelik Başlangıcı"}
              </Text>
              <Text style={styles.detailValue}>
                {isSuspended ? "12 Haziran, 2026" : isCancelled ? "Yok" : isExpired ? "15 soru" : "5 Mayıs, 2026"}
              </Text>
            </View>
          </View>

          {/* Dahil Olanlar Başlığı */}
          {!isCancelled && !isExpired && <Text style={styles.sectionTitle}>Planına Dahil Olanlar</Text>}

          {/* Dahil Olanlar Listesi Kartı */}
          {!isCancelled && !isExpired && (
            <View style={styles.featuresCard}>
              {/* Özellik 1 */}
              <View style={styles.featureItem}>
                <View style={styles.checkWrapper}>
                  <CheckIcon />
                </View>
                <View style={styles.featureTextWrapper}>
                  <Text style={styles.featureTitle}>Sınırsız Soru hakkı</Text>
                  <Text style={styles.featureDesc}>Ayda 15 soru hakkı yerine sınırsız konuşun</Text>
                </View>
              </View>

              {/* Özellik 2 */}
              <View style={styles.featureItem}>
                <View style={styles.checkWrapper}>
                  <CheckIcon />
                </View>
                <View style={styles.featureTextWrapper}>
                  <Text style={styles.featureTitle}>Haftalık AI özeti</Text>
                  <Text style={styles.featureDesc}>Haftalık bebeğinin gelişim özetini al</Text>
                </View>
              </View>

              {/* Özellik 3 */}
              <View style={[styles.featureItem, { borderBottomWidth: 0, paddingBottom: 0, marginBottom: 0 }]}>
                <View style={styles.checkWrapper}>
                  <CheckIcon />
                </View>
                <View style={styles.featureTextWrapper}>
                  <Text style={styles.featureTitle}>Günlük AI uyarıları</Text>
                  <Text style={styles.featureDesc}>Kişiselleştirilmiş öneriler al</Text>
                </View>
              </View>
            </View>
          )}

          {/* Alt Yönetim / Bilgilendirme Bölümü */}
          {isCancelled || isExpired ? (
            <View style={styles.cancelledFooter}>
              <Text style={styles.cancelledFooterNote}>
                Geçmiş fatura bilgilerin{"\n"}Play Store'da görüntülenir
              </Text>
            </View>
          ) : (
            <View style={styles.footerSection}>
              <TouchableOpacity
                style={styles.manageButton}
                onPress={handleManageSubscription}
                activeOpacity={0.8}
              >
                <Text style={styles.manageButtonText}>Play Store'da Yönet</Text>
              </TouchableOpacity>
              <Text style={styles.footerNote}>
                İptal ve ödeme yöntemi değişikliği{"\n"}Play Store üzerinden yapılır
              </Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  rectangleBackground: {
    position: "absolute",
    left: 0,
    top: 0,
    width: width,
    height: verticalScale(213),
    zIndex: 0,
  },
  safeArea: {
    flex: 1,
    zIndex: 1,
  },
  header: {
    width: "100%",
    height: verticalScale(50),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(20),
  },
  backButton: {
    width: scale(40),
    height: scale(40),
    justifyContent: "center",
    alignItems: "flex-start",
  },
  headerTitle: {
    fontSize: scale(20),
    fontFamily: "Montserrat-SemiBold",
    color: "#363F48",
  },
  notificationButton: {
    width: scale(40),
    height: scale(40),
    justifyContent: "center",
    alignItems: "flex-end",
  },
  notificationBadge: {
    position: "absolute",
    top: scale(4),
    right: scale(3),
    width: scale(12),
    height: scale(12),
    borderRadius: scale(6),
    backgroundColor: "#54A2FE",
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(24),
  },
  statusSection: {
    width: "100%",
    paddingVertical: verticalScale(12),
    marginBottom: verticalScale(12),
  },
  maskedTitleWrapper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
  },
  maskedView: {
    width: scale(200),
    height: verticalScale(54),
  },
  titleGradient: {
    fontSize: scale(20),
    fontFamily: "Montserrat-Bold",
    lineHeight: scale(26),
    backgroundColor: "transparent",
  },
  activeBadge: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(12),
    paddingHorizontal: scale(10),
    height: verticalScale(26),
    justifyContent: "center",
    alignItems: "center",
  },
  activeBadgeText: {
    fontSize: scale(14),
    fontFamily: "Montserrat-Medium",
    color: "#54A2FE",
    lineHeight: scale(20),
  },
  suspendedBadge: {
    backgroundColor: "#FFF5F5",
    borderRadius: scale(12),
    paddingHorizontal: scale(10),
    height: verticalScale(26),
    justifyContent: "center",
    alignItems: "center",
  },
  suspendedBadgeText: {
    fontSize: scale(14),
    fontFamily: "Montserrat-Medium",
    color: "#D92D20",
    lineHeight: scale(20),
  },
  cancelledBadge: {
    backgroundColor: "rgba(255, 194, 195, 0.45)",
    borderRadius: scale(100),
    paddingHorizontal: scale(10),
    height: verticalScale(26),
    justifyContent: "center",
    alignItems: "center",
  },
  cancelledBadgeText: {
    fontSize: scale(14),
    fontFamily: "Montserrat-Medium",
    color: "#D92D20",
    lineHeight: scale(20),
  },
  expiredBadge: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(100),
    paddingHorizontal: scale(10),
    height: verticalScale(26),
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E4E7EC",
  },
  expiredBadgeText: {
    fontSize: scale(14),
    fontFamily: "Montserrat-Medium",
    color: "#5E656D",
    lineHeight: scale(20),
  },
  statusSubtitle: {
    fontSize: scale(14),
    fontFamily: "Montserrat-Medium",
    color: "#5E656D",
    lineHeight: scale(20),
    marginTop: verticalScale(4),
  },
  alertCard: {
    backgroundColor: "#FFF5F5",
    borderRadius: scale(20),
    padding: scale(16),
    borderWidth: 1,
    borderColor: "#FECDCA",
    marginBottom: verticalScale(16),
  },
  alertTitle: {
    fontSize: scale(16),
    fontFamily: "Montserrat-Medium",
    color: "#363F48",
    lineHeight: scale(24),
  },
  alertDesc: {
    fontSize: scale(12),
    fontFamily: "Montserrat-Regular",
    color: "#5E656D",
    lineHeight: scale(18),
    marginTop: verticalScale(4),
    marginBottom: verticalScale(12),
  },
  fixButton: {
    width: "100%",
    height: verticalScale(36),
    borderRadius: scale(18),
    overflow: "hidden",
  },
  fixButtonGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  fixButtonText: {
    fontSize: scale(13),
    fontFamily: "Montserrat-SemiBold",
    color: "#FFFFFF",
  },
  cancelledCard: {
    backgroundColor: "#FFFDF5",
    borderRadius: scale(20),
    padding: scale(16),
    borderWidth: 1,
    borderColor: "#FFEAA7",
    marginBottom: verticalScale(16),
  },
  cancelledTitle: {
    fontSize: scale(16),
    fontFamily: "Montserrat-Medium",
    color: "#5E656D",
    lineHeight: scale(24),
  },
  cancelledDesc: {
    fontSize: scale(12),
    fontFamily: "Montserrat-Regular",
    color: "#5E656D",
    lineHeight: scale(18),
    marginTop: verticalScale(4),
    marginBottom: verticalScale(12),
  },
  expiredCard: {
    backgroundColor: "#F5F8FF",
    borderRadius: scale(20),
    padding: scale(16),
    borderWidth: 1,
    borderColor: "#D1E0FF",
    marginBottom: verticalScale(16),
  },
  expiredTitle: {
    fontSize: scale(16),
    fontFamily: "Montserrat-Medium",
    color: "#4D80F5",
    lineHeight: scale(24),
  },
  expiredDesc: {
    fontSize: scale(12),
    fontFamily: "Montserrat-Regular",
    color: "#5E656D",
    lineHeight: scale(18),
    marginTop: verticalScale(4),
    marginBottom: verticalScale(12),
  },
  reSubscribeButton: {
    width: scale(311),
    height: verticalScale(54),
    borderRadius: scale(20),
    overflow: "hidden",
    alignSelf: "center",
  },
  reSubscribeGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(8),
    gap: scale(2),
  },
  reSubscribeText: {
    fontSize: scale(16),
    fontFamily: "Montserrat-Medium",
    color: "#FFFFFF",
    lineHeight: scale(20),
  },
  reSubscribePrice: {
    fontSize: scale(11),
    fontFamily: "Montserrat-Medium",
    color: "#FFFFFF",
  },
  detailsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(20),
    padding: scale(14),
    borderWidth: 1,
    borderColor: "#F2F4F7",
    marginBottom: verticalScale(12),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#F2F4F7",
    paddingBottom: verticalScale(8),
    marginBottom: verticalScale(8),
  },
  detailLabel: {
    fontSize: scale(14),
    fontFamily: "Montserrat-Regular",
    color: "#2B323A",
    lineHeight: scale(20),
  },
  detailValue: {
    fontSize: scale(16),
    fontFamily: "Montserrat-Medium",
    color: "#5E656D",
    lineHeight: scale(24),
  },
  suspendedValueText: {
    color: "#D92D20",
  },
  sectionTitle: {
    fontSize: scale(16),
    fontFamily: "Montserrat-SemiBold",
    color: "#363F48",
    marginBottom: verticalScale(6),
  },
  featuresCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(20),
    padding: scale(14),
    borderWidth: 1,
    borderColor: "#F2F4F7",
    marginBottom: verticalScale(12),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: scale(12),
    borderBottomWidth: 1,
    borderBottomColor: "#F2F4F7",
    paddingBottom: verticalScale(8),
    marginBottom: verticalScale(8),
  },
  checkWrapper: {
    marginTop: verticalScale(2),
  },
  featureTextWrapper: {
    flex: 1,
  },
  featureTitle: {
    fontSize: scale(14),
    fontFamily: "Montserrat-Medium",
    color: "#363F48",
    lineHeight: scale(20),
  },
  featureDesc: {
    fontSize: scale(12),
    fontFamily: "Montserrat-Regular",
    color: "#8C8C8C",
    marginTop: verticalScale(2),
    lineHeight: scale(16),
  },
  footerSection: {
    width: "100%",
    alignItems: "center",
    marginTop: "auto",
    paddingTop: verticalScale(20),
    marginBottom: verticalScale(8),
  },
  manageButton: {
    width: scale(343),
    height: verticalScale(42),
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: "#D7D9DA",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FAFAFA",
    marginBottom: verticalScale(8),
  },
  manageButtonText: {
    fontSize: scale(18),
    fontFamily: "Montserrat-Medium",
    color: "#5E656D",
    lineHeight: scale(28),
  },
  footerNote: {
    fontSize: scale(11),
    fontFamily: "Montserrat-Medium",
    color: "#8C8C8C",
    textAlign: "center",
    lineHeight: scale(16),
  },
  cancelledFooter: {
    width: "100%",
    alignItems: "center",
    marginTop: "auto",
    paddingTop: verticalScale(20),
    marginBottom: verticalScale(16),
  },
  cancelledFooterNote: {
    fontSize: scale(12),
    fontFamily: "Montserrat-Medium",
    color: "#8C8C8C",
    textAlign: "center",
    lineHeight: scale(18),
  },
});

export default ActiveSubscriptionScreen;
