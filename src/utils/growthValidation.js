// utils/growthValidation.js
// ============================================================
// Büyüme takibi (boy / kilo / baş çevresi) yardımcıları.
//
// NOT: Bu dosyada KLİNİK ölçüm aralığı (min/max cm/kg, yaşa göre uyarı) YOKTUR.
//   Ürün tarafından onaylanmış resmi bir tanım bulunmadığı için
//   (GROWTH-005/010/020) bu kurallar bilinçli olarak eklenmemiştir.
//   parseGrowthValue yalnızca SAYI BİÇİMİNİ ve giriş uzunluğunu doğrular
//   (GROWTH-013); bir değerin bebek için gerçekçi olup olmadığına bakmaz.
// ============================================================

// Giriş biçimi sınırı (klinik değil): en fazla 3 tam + 3 ondalık basamak.
// "999.999" → 7 karakter. 20 haneli girişler (GROWTH-013) alana sığmaz.
export const GROWTH_MAX_INTEGER_DIGITS = 3;
export const GROWTH_MAX_DECIMAL_DIGITS = 3;
export const GROWTH_VALUE_MAX_LENGTH =
  GROWTH_MAX_INTEGER_DIGITS + 1 + GROWTH_MAX_DECIMAL_DIGITS;

// "60", "60.5", "60,5", ".5", "5.", "007" geçerli (GROWTH-012 davranışı korunur);
// "6..5", "6,5,2", "--5", "abc", "Infinity", "1e5", boşluklu değerler geçersiz.
const GROWTH_VALUE_PATTERN = new RegExp(
  `^(\\d{1,${GROWTH_MAX_INTEGER_DIGITS}}([.,]\\d{0,${GROWTH_MAX_DECIMAL_DIGITS}})?|[.,]\\d{1,${GROWTH_MAX_DECIMAL_DIGITS}})$`,
);

/**
 * Büyüme ölçüm girişini sayıya çevirir ve biçimini doğrular.
 *
 * @param {string} input - TextInput değeri (virgül veya nokta ondalık ayırıcı)
 * @returns {{ value: number|null, error: string|null }}
 */
export const parseGrowthValue = (input) => {
  const raw = String(input ?? "").trim();
  if (raw === "") return { value: null, error: "Lütfen bir değer girin." };

  if (!GROWTH_VALUE_PATTERN.test(raw)) {
    return {
      value: null,
      error: `Lütfen geçerli bir sayı girin (en fazla ${GROWTH_MAX_INTEGER_DIGITS} tam ve ${GROWTH_MAX_DECIMAL_DIGITS} ondalık basamak).`,
    };
  }

  const value = Number(raw.replace(",", "."));
  if (!Number.isFinite(value) || value <= 0) {
    return { value: null, error: "Ölçüm değeri 0'dan büyük olmalıdır." };
  }

  return { value, error: null };
};

/**
 * "Kaydedilen Büyüme" kayıtlarını ölçüm tarihine göre YENİDEN ESKİYE sıralar.
 * Aynı tarihli kayıtlarda sonradan eklenen (büyük id) önce gelir.
 * Sıra backend'in dönüş sırasına (ekleme sırasına) bağlı DEĞİLDİR; böylece
 * "Son Ölçülen" her zaman en yeni tarihli kayıttan okunur.
 *
 * @param {Array} records
 * @param {string} dateField - "heightDate" | "weightDate" | "headCircumferenceDate"
 * @returns {Array}
 */
export const sortGrowthRecordsByDateDesc = (records, dateField) => {
  const datePart = (record) => String(record?.[dateField] ?? "").split("T")[0];
  const idNumber = (record) => {
    const n = Number(record?.id);
    return isNaN(n) ? 0 : n;
  };

  return [...records].sort((a, b) => {
    const dateA = datePart(a);
    const dateB = datePart(b);
    if (dateA !== dateB) return dateA < dateB ? 1 : -1;
    return idNumber(b) - idNumber(a);
  });
};
