// utils/dateValidation.js
// ============================================================
// FIX 1 — validateTrackingDate:
//   birthDate backend'den "2026-01-03T00:00:00" formatında geliyor.
//   split("T")[0] ile sadece "2026-01-03" alınır, doğru string karşılaştırma yapılır.
//
// FIX 2 — validateTrackingDatetime:
//   birthDate zaten datetime içeriyorsa çift T oluşur ve parse bozulur.
//   split("T")[0] + LOCAL new Date(y, m, d) ile güvenli hale getirildi.
//
// FIX 3 — toLocalISOString:
//   Eski versiyon → "2026-02-21T15:30:00" (timezone suffix YOK)
//   Spring Boot bu formatı UTC olarak parse eder → 3 saat fazla saklar
//   Yeni versiyon → "2026-02-21T15:30:00+03:00" (timezone suffix VAR, dinamik)
//   Backend doğru UTC'ye çevirir → TR'de görüntülenince seçilen saat gösterilir ✅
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
 * Date nesnesini LOCAL saat ile "YYYY-MM-DDTHH:mm:ss+HH:MM" formatına çevirir.
 *
 * Neden gerekli?
 *   date.toISOString() → UTC'ye çevirir → Türkiye UTC+3 olduğu için
 *   backend'e 3 saat geri gider. Örnek: 15:30 TR → "12:30:00Z" (yanlış!)
 *
 *   Eski versiyon → "2026-02-21T15:30:00" (timezone suffix yok)
 *   Backend Spring Boot bu formatı UTC olarak parse eder → 3 saat fazla saklar!
 *   Yani 15:30 seçilince 18:30 kaydedilir.
 *
 *   Yeni versiyon → "2026-02-21T15:30:00+03:00"
 *   Backend ISO-8601 Instant olarak parse eder → UTC 12:30 saklar
 *   TR'de (UTC+3) görüntülenince 15:30 gösterir ✅
 *
 * Neden hardcoded +03:00 değil?
 *   getTimezoneOffset() cihazın gerçek offset'ini döner → yaz saati vb. otomatik.
 *   getTimezoneOffset() UTC+ için negatif döner (TR = -180) — işaret ters çevrilir.
 *
 * @param {Date} date - (opsiyonel, default: şu an)
 * @returns {string} "YYYY-MM-DDTHH:mm:ss+03:00"
 */
export const toLocalISOString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  // getTimezoneOffset() → UTC+3 için -180 döner
  // -(-180) = +180 → "+" sign, "03:00" offset
  const offsetMin = -date.getTimezoneOffset();
  const sign = offsetMin >= 0 ? "+" : "-";
  const absMin = Math.abs(offsetMin);
  const offsetHH = String(Math.floor(absMin / 60)).padStart(2, "0");
  const offsetMM = String(absMin % 60).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${sign}${offsetHH}:${offsetMM}`;
};

export const FUTURE_DATE_ERROR = "Gelecek tarihli kayıt eklenemez.";

/**
 * Seçilen tarih/saatin şu andan ileride olup olmadığını kontrol eder.
 * Bugün + gelecek saat ile geçmiş tarih + saat ayrımı yapılır; geçmiş tarihli
 * kayıtlar etkilenmez.
 *
 * @param {Date} datetime - LOCAL Date nesnesi
 * @returns {string|null} - Hata mesajı veya null (geçerliyse)
 */
export const validateNotFutureDatetime = (datetime) => {
  if (!datetime) return "Lütfen tarih ve saat seçin.";
  if (!(datetime instanceof Date) || isNaN(datetime.getTime())) {
    return "Geçersiz tarih/saat.";
  }
  if (datetime.getTime() > Date.now()) return FUTURE_DATE_ERROR;
  return null;
};

/**
 * Sağlık takibi tarihini (YYYY-MM-DD string) doğrular.
 *
 * FIX: birthDate backend'den "2026-01-03T00:00:00" gelebilir.
 *   split("T")[0] → "2026-01-03" alınır, güvenli string karşılaştırma yapılır.
 *
 * @param {string} dateStr     - Doğrulanacak tarih "YYYY-MM-DD"
 * @param {string} [birthDate] - Bebeğin doğum tarihi "YYYY-MM-DD" veya "YYYY-MM-DDTHH:mm:ss"
 * @returns {string|null}      - Hata mesajı veya null (geçerliyse)
 */
export const validateTrackingDate = (dateStr, birthDate) => {
  if (!dateStr) return "Lütfen bir tarih seçin.";

  // İleri tarihli kayıt engeli (YYYY-MM-DD string karşılaştırması, LOCAL gün)
  if (dateStr > getLocalDateString()) return FUTURE_DATE_ERROR;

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

/**
 * Backend'den gelen tarih/saat string'ini LOCAL Date nesnesine çevirir.
 *
 * Neden gerekli?
 *   Kayıtlar "2026-10-09T00:00:00+03:00" olarak gönderiliyor; backend bunu
 *   UTC Instant olarak saklayıp "2026-10-08T21:00:00Z" döndürüyor.
 *   split("T")[0] ile tarih kısmını almak → "2026-10-08" → 1 gün geri kayma.
 *   new Date(...) ile parse edip lokal getDate() kullanmak doğru günü verir.
 *
 *   Sadece tarih ("YYYY-MM-DD") gelirse UTC değil LOCAL gün olarak yorumlanır.
 *
 * @param {string} value
 * @returns {Date|null}
 */
export const parseBackendDateTime = (value) => {
  if (!value || typeof value !== "string") return null;
  if (!value.includes("T")) {
    const [y, m, d] = value.split("-").map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  }
  const date = new Date(value);
  return isNaN(date.getTime()) ? null : date;
};

/**
 * Backend tarih/saat string'inin LOCAL gününü "YYYY-MM-DD" olarak döndürür.
 * @param {string} value
 * @returns {string} - parse edilemezse ""
 */
export const getLocalDayFromBackend = (value) => {
  const date = parseBackendDateTime(value);
  return date ? getLocalDateString(date) : "";
};
