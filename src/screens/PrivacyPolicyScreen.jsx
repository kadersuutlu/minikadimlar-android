// screens/PrivacyPolicyScreen.js
// FIX: Bildirim ikonuna tıklayınca Notifications ekranına yönlendirme eklendi

import React from "react";
import {
  StyleSheet,
  Text,
  View,
  Platform,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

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

// Icons
import ArrowLeft from "../../assets/icons/ArrowLeft.svg";
import Notification from "../../assets/icons/Notification.svg";

const PrivacyPolicyScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();

  const handleBackPress = () => {
    navigation.goBack();
  };

  // FIX: Bildirim ikonuna tıklayınca Notifications ekranına yönlendir
  // getParent() ile modal/nested stack'ten root stack'e çıkıp navigate et
  const handleNotificationPress = () => {
    const parent = navigation.getParent();
    if (parent) {
      parent.navigate("Notifications");
    } else {
      navigation.navigate("Notifications");
    }
  };

  const privacyPolicyContent = `Bu politika, Minik Adımlar uygulamasını kullanan kişilere ait kişisel verilerin nasıl toplandığını, işlendiğini ve korunduğunu açıklamaktadır. Verilerinize saygı duyuyor ve şeffaf olmayı önemsiyoruz.

1. Veri Sorumlusu
Bu uygulama, JUNIORS Ticaret Yazılım Limited Şirketi ("Juniors", "biz") tarafından geliştirilmekte ve işletilmektedir. 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında veri sorumlusu sıfatıyla hareket etmekteyiz.
İletişim: info@minikadimlar.site

2. Topladığımız Veriler
Minik Adımlar, aşağıdaki kişisel ve uygulama verilerini toplamaktadır:

Hesap Bilgileri
- E-posta adresi (kayıt ve giriş için)
- Şifre (şifrelenmiş biçimde saklanır, düz metin olarak tutulmaz)

Bebek Profil Bilgileri
- Bebeğin adı, doğum tarihi, cinsiyeti

Günlük Takip Verileri
- Emzirme / mama bilgileri (miktar, süre, saat)
- Bez değişikliği kayıtları
- Boy ve kilo ölçümleri
- Uyku takibi verileri

Diğer Uygulama Verileri
- Hatırlatıcı ve randevu bilgileri
- İlk anlar (ilk gülüş, ilk adım gibi özel not ve tarihler)

Teknik Veriler
- Push bildirim token'ı (OneSignal aracılığıyla, yalnızca bildirim göndermek amacıyla)
- Uygulama hataları ve çökme raporları (anonim, cihaz ve işletim sistemi bilgisi içerebilir)

3. Verilerin Kullanım Amacı
Topladığımız veriler yalnızca aşağıdaki amaçlarla kullanılmaktadır:
- Uygulamanın temel işlevlerini sunmak (bebek takibi, hatırlatıcı, takvim)
- Hesabınızı yönetmek ve güvenliğini sağlamak
- Belirttiğiniz zamanlarda push bildirimi göndermek
- Uygulama performansını ve kararlılığını iyileştirmek
- KVKK ve ilgili mevzuattan doğan yükümlülükleri yerine getirmek

4. Verilerin Saklanması
Tüm veriler, Türkiye'de bulunan güvenli sunucularımızda saklanmaktadır. Veriler, hesabınızın aktif olduğu süre boyunca ve hesap silinmesinden sonra yasal yükümlülükler kapsamında gereken süre kadar tutulmaktadır.
Hesabınızı sildiğinizde, kişisel verileriniz ve bebek profiline ait tüm bilgiler 30 gün içinde sunucularımızdan kalıcı olarak silinir.

5. Verilerin Paylaşımı
Kişisel verilerinizi üçüncü taraflarla satmıyor, kiralamıyor veya ticari amaçla paylaşmıyoruz. Veriler yalnızca şu durumlarda paylaşilebilir:
- Hizmet sağlayıcılar: Push bildirim hizmeti için OneSignal (yalnızca bildirim token'ı iletilir, bebek verisi paylaşılmaz)
- Yasal zorunluluk: Yetkili kamu kurumlarının hukuka uygun talebi halinde

6. Push Bildirimleri
Uygulama, hatırlatıcı ve randevu bildirimleri için OneSignal altyapısını kullanmaktadır. Bildirimlere izin vermeniz durumunda cihazınıza ait bildirim token'ı OneSignal sunucularına iletilir. Bu süreçte kişisel sağlık verileriniz veya bebek bilgileriniz OneSignal ile paylaşılmaz. Bildirimleri istediğiniz zaman cihaz ayarlarınızdan kapatabilirsiniz.

7. Çocukların Gizliliği
Minik Adımlar, ebeveynlere yönelik bir uygulamadır. Uygulamaya kayıt olmak için 18 yaşından büyük olunması gerekmektedir. 18 yaşından küçük kişilerin hesap açmasına izin vermiyoruz. Bebek verileri, ebeveyn tarafından açıkça girilen bilgilerden oluşmaktadır ve yalnızca ebeveynin kendi hesabında görünür.

8. Haklarınız (KVKK Madde 11)
KVKK kapsamında aşağıdaki haklara sahipsiniz:
- Kişisel verilerinizin işlenip işlenmediğini öğrenme
- İşlenmişse buna ilişkin bilgi talep etme
- Verilerin düzeltilmesini veya silinmesini isteme
- İşlemenin kısıtlanmasını talep etme
- Otomatik sistemler aracılığıyla aleyhinize sonuç doğuran kararlara itiraz etme
Bu haklarınızı kullanmak için info@minikadimlar.site adresine e-posta gönderebilirsiniz. Talepler en geç 30 gün içinde yanıtlanır.

9. Güvenlik
Verilerinizi korumak için endüstri standardı güvenlik önlemleri uygulamaktayız. Şifreler yalnızca hash'lenmiş biçimde saklanır, sunucu iletişimleri HTTPS ile şifrelenir. Bununla birlikte, internet üzerinden hiçbir veri iletiminin %100 güvenli olmadığını hatırlatırız.

10. Politika Değişiklikleri
Bu politikayı zaman zaman güncelleyebiliriz. Önemli değişiklikler olduğunda uygulama içi bildirim veya e-posta yoluyla size haber vereceğiz. Güncel politikaya her zaman minikadimlar.site/gizlilik-politikasi adresinden ulaşabilirsiniz.

11. İletişim
Gizlilik politikamıza ilişkin sorularınız için:
info@minikadimlar.site
minikadimlar.site`;

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
            <ArrowLeft width={28} height={28} style={styles.arrowLeftIcon} />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Text
              testID="privacy_policy_title"
              accessibilityLabel="privacy_policy_title"
              style={styles.title}
            >
              Gizlilik Sözleşmesi
            </Text>
          </View>
          {/* FIX: TouchableOpacity ile sarıldı, onPress eklendi */}
          <TouchableOpacity
            onPress={handleNotificationPress}
            activeOpacity={0.7}
          >
            <Notification
              width={36}
              height={36}
              style={styles.notificationIcon}
            />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        <View style={styles.whiteContainer}>
          <Text style={styles.agreementText}>{privacyPolicyContent}</Text>
        </View>
      </ScrollView>

      <SafeAreaView style={styles.bottomSafeArea} edges={["bottom"]} />

      <StatusBar
        backgroundColor="transparent"
        barStyle="dark-content"
        translucent
      />
    </View>
  );
};

export default PrivacyPolicyScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  safeArea: {
    backgroundColor: palette.background50 || "#FAFAFA",
    paddingHorizontal: HorizontalSpacing.md,
    paddingBottom: VerticalSpacing.md,
  },
  bottomSafeArea: {
    flex: 0,
    backgroundColor: palette.background50 || "#FAFAFA",
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: HorizontalSpacing.md,
    paddingBottom: VerticalSpacing["3xl"],
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: VerticalSpacing.sm,
    paddingBottom: VerticalSpacing["2xl"],
  },
  titleContainer: {
    flex: 1,
    alignItems: "center",
  },
  title: {
    ...TextStyles.h5SemiBold,
    color: palette.gray500,
    textAlign: "center",
  },
  arrowLeftIcon: {
    fill: palette.gray500,
  },
  notificationIcon: {
    fill: palette.gray500,
  },

  // Content
  whiteContainer: {
    backgroundColor: palette.white,
    borderRadius: scale(16),
    padding: HorizontalSpacing.md,
    paddingTop: VerticalSpacing["3xl"],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 2,
  },
  agreementText: {
    ...TextStyles.bodyMediumRegular,
    color: palette.gray500,
    textAlign: "justify",
    lineHeight: moderateScale(22),
  },
});
