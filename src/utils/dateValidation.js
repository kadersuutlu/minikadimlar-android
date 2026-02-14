// utils/dateValidation.js
// ============================================================
// FIX 1 — validateTrackingDate:
//   birthDate backend'den "2026-01-03T00:00:00" formatında geliyor.
//   split("T")[0] ile sadece "2026-01-03" alınır, doğru string karşılaştırma yapılır.
//   Önceki kod: dateStr < birthDate  →  "2024-01-06" < "2026-01-03T00:00:00"
//   T harfi string sıralamasında rakamlardan büyük olduğu için karşılaştırma
//   bazen yanlış sonuç veriyordu.
//
// FIX 2 — validateTrackingDatetime:
//   birth nesnesi new Date(birthDate + "T00:00:00") ile oluşturuluyordu.
//   birthDate zaten datetime içeriyorsa çift T oluşur ve parse bozulur.
//   split("T")[0] + LOCAL new Date(y, m, d) ile güvenli hale getirildi.
//
// NOT: toLocalISOString ve getLocalDateString zaten doğruydu, değiştirilmedi.
// ============================================================

/**
 * Verilen Date nesnesini "YYYY-MM-DD" formatında LOCAL saatle döndürür.
 * toISOString() UTC'ye çevirip gün kaymasına neden olur — bu yüzden kullanılmaz.
 *
 * @param {Date} date - (opsiyonel, default: şu an)
 * @returns {string} "YYYY-MM-DD"
 */
export const getLocalDateString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

/**
 * Date nesnesini LOCAL saat ile "YYYY-MM-DDTHH:mm:ss" formatına çevirir.
 *
 * Neden gerekli?
 *   date.toISOString() → UTC'ye çevirir → Türkiye UTC+3 olduğu için
 *   backend'e 3 saat geri gider. Örnek: 15:30 TR → "12:30:00Z" (yanlış!)
 *   Bu fonksiyon → "2026-02-14T15:30:00" (doğru)
 *
 * @param {Date} date - (opsiyonel, default: şu an)
 * @returns {string} "YYYY-MM-DDTHH:mm:ss"
 */
export const toLocalISOString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
};

/**
 * Sağlık takibi tarihini (YYYY-MM-DD string) doğrular.
 *
 * FIX: birthDate backend'den "2026-01-03T00:00:00" gelebilir.
 *   split("T")[0] → "2026-01-03" alınır, güvenli string karşılaştırma yapılır.
 *   Eski kod direkt birthDate ile karşılaştırıyordu:
 *     "2024-01-06" < "2026-01-03T00:00:00"  →  string'de "T" > "0" olduğu için
 *     doğum yılı aynı olduğunda yanlış sonuç veriyordu.
 *
 * @param {string} dateStr     - Doğrulanacak tarih "YYYY-MM-DD"
 * @param {string} [birthDate] - Bebeğin doğum tarihi "YYYY-MM-DD" veya "YYYY-MM-DDTHH:mm:ss"
 * @returns {string|null}      - Hata mesajı veya null (geçerliyse)
 */
export const validateTrackingDate = (dateStr, birthDate) => {
  if (!dateStr) return "Lütfen bir tarih seçin.";

  const todayStr = getLocalDateString(); // LOCAL tarih, UTC değil

  if (dateStr > todayStr) {
    return "Gelecek bir tarih seçemezsiniz.";
  }

  if (birthDate) {
    // FIX: "2026-01-03T00:00:00" → "2026-01-03" al, string karşılaştırma yap
    const birthDateOnly = birthDate.split("T")[0];

    if (dateStr < birthDateOnly) {
      return "Seçilen tarih bebeğin doğum tarihinden önce olamaz.";
    }
  }

  return null; // geçerli
};

/**
 * Uyku/beslenme/bez takibi için tam datetime (Date nesnesi) doğrular.
 *
 * FIX: Eski kod → new Date(birthDate + "T00:00:00")
 *   birthDate zaten "2026-01-03T00:00:00" ise "T00:00:00" eklemek
 *   "2026-01-03T00:00:00T00:00:00" üretir ve parse bozulur.
 *   Düzeltme: split("T")[0] ile date kısmı alınır, LOCAL new Date(y, m, d) ile parse edilir.
 *
 * @param {Date|string} datetime  - Doğrulanacak tarih/saat
 * @param {string} [birthDate]    - Bebeğin doğum tarihi "YYYY-MM-DD" veya "YYYY-MM-DDTHH:mm:ss"
 * @returns {string|null}
 */
export const validateTrackingDatetime = (datetime, birthDate) => {
  const date = typeof datetime === "string" ? new Date(datetime) : datetime;
  if (!date || isNaN(date.getTime())) return "Geçersiz tarih/saat.";

  const now = new Date();
  if (date > now) {
    return "Gelecek bir zaman seçemezsiniz.";
  }

  if (birthDate) {
    // FIX: birthDate datetime içerebilir → split ile sadece date al, LOCAL parse et
    const birthDateOnly = birthDate.split("T")[0];
    const [bYear, bMonth, bDay] = birthDateOnly.split("-").map(Number);
    const birth = new Date(bYear, bMonth - 1, bDay, 0, 0, 0, 0); // LOCAL zaman

    if (date < birth) {
      return "Seçilen tarih bebeğin doğum tarihinden önce olamaz.";
    }
  }

  return null; // geçerli
};
