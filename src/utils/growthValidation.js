// utils/growthValidation.js
// ============================================================
// Büyüme takibi (boy / kilo / baş çevresi) yardımcıları.
//
// parseGrowthValue      → sayı BİÇİMİ ve giriş uzunluğu (GROWTH-013)
// validateGrowthRange   → ölçüm türüne göre alt/üst sınır (GROWTH-005/010)
//
// NOT: Yaşa göre "emin misiniz?" uyarısı (GROWTH-020) için onaylı bir
//   referans olmadığından bu dosyada yaşa bağlı kural YOKTUR.
// ============================================================

// GROWTH-005/010: Test dokümanındaki aralıklar ürün tarafından onaylandı.
// Sınırlar dahildir (30 cm ve 130 cm geçerli). Kilo girişi kg cinsindendir.
export const GROWTH_MEASUREMENT_LIMITS = {
  boy: { min: 30, max: 130, label: "Boy", range: "30–130 cm" },
  kilo: { min: 0.5, max: 30, label: "Kilo", range: "500 g–30 kg (0,5–30 kg)" },
  bas: { min: 25, max: 60, label: "Baş çevresi", range: "25–60 cm" },
};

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
 * Ölçüm değerinin ilgili tür için izin verilen aralıkta olup olmadığını kontrol eder.
 *
 * @param {"boy"|"kilo"|"bas"} type
 * @param {number} value - boy/baş çevresi cm, kilo kg cinsinden
 * @returns {string|null} - Hata mesajı veya null (geçerliyse)
 */
export const validateGrowthRange = (type, value) => {
  const limits = GROWTH_MEASUREMENT_LIMITS[type];
  if (!limits) return null;
  if (!Number.isFinite(value) || value < limits.min || value > limits.max) {
    return `${limits.label} ${limits.range} arasında olmalıdır.`;
  }
  return null;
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
  const datePart = (record) => {
    const raw = record?.[dateField] ?? record?.date ?? "";
    return String(raw).split("T")[0];
  };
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
