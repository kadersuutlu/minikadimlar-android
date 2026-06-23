export const AUTH_MESSAGES = {
  nameRequired: "Ad soyad alanı zorunludur.",
  nameNumber: "Ad soyad alanına rakam girilemez.",
  nameInvalid: "Ad soyad alanı yalnızca harflerden oluşmalıdır.",
  emailRequired: "E-mail adresi zorunludur.",
  emailInvalid: "Lütfen geçerli bir e-mail adresi giriniz.",
  emailDuplicate: "Bu e-mail adresi ile daha önce kayıt oluşturulmuş.",
  phoneRequired: "Telefon numarası zorunludur.",
  phoneInvalid: "Lütfen geçerli bir telefon numarası giriniz.",
  phoneDuplicate: "Bu telefon numarası ile daha önce kayıt oluşturulmuş.",
  emailAndPhoneDuplicate:
    "Girdiğiniz e-mail adresi ve telefon numarası daha önce kullanılmış. Lütfen giriş yapın veya farklı bilgiler kullanın.",
  accountDuplicate:
    "Bu e-mail adresi veya telefon numarası ile daha önce kayıt oluşturulmuş.",
  passwordRequired: "Şifre zorunludur.",
  passwordTooShort: "Şifre en az 6 karakter olmalıdır.",
  passwordTooLong: "Şifre en fazla 64 karakter olabilir.",
  passwordUppercase: "Şifre en az 1 büyük harf içermelidir.",
  passwordLowercase: "Şifre en az 1 küçük harf içermelidir.",
  passwordNumber: "Şifre en az 1 rakam içermelidir.",
  invalidCredentials: "E-mail veya şifre hatalı.",
  network: "İnternet bağlantınızı kontrol edip tekrar deneyiniz.",
  server:
    "Şu anda işlem gerçekleştirilemiyor. Lütfen daha sonra tekrar deneyiniz.",
  generic: "Bir hata oluştu. Lütfen tekrar deneyiniz.",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const isLetter = (character) =>
  character.toLocaleUpperCase("tr-TR") !==
  character.toLocaleLowerCase("tr-TR");

export const normalizeName = (value = "") =>
  value.trim().replace(/\s+/g, " ");

export const normalizeEmail = (value = "") =>
  value.trim().toLocaleLowerCase("tr-TR");

export const getPhoneDigits = (value = "") => {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("90")) return digits.slice(2);
  if (digits.startsWith("0")) return digits.slice(1);
  return digits;
};

export const normalizePhone = (value = "") => {
  const digits = getPhoneDigits(value);
  return digits ? `+90${digits}` : "";
};

export const formatTurkishPhone = (value = "") => {
  const digits = getPhoneDigits(value).slice(0, 10);
  if (!digits) return "";
  if (digits.length < 4) return `+90 (${digits}`;
  if (digits.length < 7)
    return `+90 (${digits.slice(0, 3)}) ${digits.slice(3)}`;
  if (digits.length < 9)
    return `+90 (${digits.slice(0, 3)}) ${digits.slice(3, 6)} ${digits.slice(6)}`;
  return `+90 (${digits.slice(0, 3)}) ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8)}`;
};

export const validateName = (value = "") => {
  const name = normalizeName(value);
  if (!name) return AUTH_MESSAGES.nameRequired;
  if (/\d/.test(name)) return AUTH_MESSAGES.nameNumber;

  const hasInvalidCharacter = [...name].some(
    (character) => !isLetter(character) && !/[ '-]/.test(character),
  );
  if (hasInvalidCharacter || /[ '-]{2,}/.test(name))
    return AUTH_MESSAGES.nameInvalid;
  return "";
};

export const validateEmail = (value = "") => {
  if (!value.trim()) return AUTH_MESSAGES.emailRequired;
  if (value !== value.trim() || !EMAIL_REGEX.test(value))
    return AUTH_MESSAGES.emailInvalid;
  return "";
};

export const validatePhone = (value = "") => {
  if (!value.trim()) return AUTH_MESSAGES.phoneRequired;
  const digits = getPhoneDigits(value);
  if (digits.length !== 10 || !digits.startsWith("5"))
    return AUTH_MESSAGES.phoneInvalid;
  return "";
};

export const validateRegistrationPassword = (value = "") => {
  if (!value.trim()) return AUTH_MESSAGES.passwordRequired;
  if (value.length < 6) return AUTH_MESSAGES.passwordTooShort;
  if (value.length > 64) return AUTH_MESSAGES.passwordTooLong;
  if (!/[A-Z]/.test(value)) return AUTH_MESSAGES.passwordUppercase;
  if (!/[a-z]/.test(value)) return AUTH_MESSAGES.passwordLowercase;
  if (!/[0-9]/.test(value)) return AUTH_MESSAGES.passwordNumber;
  return "";
};

export const validateLoginPassword = (value = "") =>
  value.trim() ? "" : AUTH_MESSAGES.passwordRequired;

const flattenError = (result = {}) =>
  [
    result.error,
    result.errorData?.title,
    result.errorData?.detail,
    result.errorData?.message,
    ...Object.entries(result.errorData?.errors || {}).flatMap(
      ([field, messages]) => [
        field,
        ...(Array.isArray(messages) ? messages : [messages]),
      ],
    ),
  ]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase("tr-TR");

const isDuplicateError = (message) =>
  /(already|exist|duplicate|taken|kullanımda|kayıtlı|mevcut)/i.test(message);

const getStructuredDuplicateField = (errorData = {}) => {
  const structuredText = [
    errorData?.code,
    errorData?.errorCode,
    errorData?.type,
    ...Object.keys(errorData?.errors || {}),
  ]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase("tr-TR");

  const hasEmail = /(e-?mail|email)/i.test(structuredText);
  const hasPhone = /(phone|telefon|numara)/i.test(structuredText);

  if (hasEmail && !hasPhone) return "email";
  if (hasPhone && !hasEmail) return "number";
  return "";
};

export const mapRegisterError = (result = {}) => {
  if (result.isNetworkError)
    return { title: "Bağlantı Hatası", message: AUTH_MESSAGES.network };
  if (result.status >= 500)
    return { title: "İşlem Gerçekleştirilemedi", message: AUTH_MESSAGES.server };

  const rawError = flattenError(result);
  const fieldErrors = {};
  const duplicate = isDuplicateError(rawError);
  const structuredDuplicateField = duplicate
    ? getStructuredDuplicateField(result.errorData)
    : "";
  const mentionsEmail = /(e-?mail|email)/i.test(rawError);
  const mentionsPhone = /(phone|telefon|numara)/i.test(rawError);
  const hasBothDuplicateFields =
    duplicate &&
    ((mentionsEmail && mentionsPhone) ||
      Object.keys(result.errorData?.errors || {}).some((key) =>
        /email/i.test(key),
      ) &&
        Object.keys(result.errorData?.errors || {}).some((key) =>
          /(phone|number)/i.test(key),
        ));

  if (hasBothDuplicateFields) {
    fieldErrors.email = AUTH_MESSAGES.emailDuplicate;
    fieldErrors.number = AUTH_MESSAGES.phoneDuplicate;
  } else if (
    duplicate &&
    (structuredDuplicateField === "email" ||
      (!structuredDuplicateField && mentionsEmail && !mentionsPhone))
  )
    fieldErrors.email = AUTH_MESSAGES.emailDuplicate;
  if (
    !hasBothDuplicateFields &&
    duplicate &&
    (structuredDuplicateField === "number" ||
      (!structuredDuplicateField && mentionsPhone && !mentionsEmail))
  )
    fieldErrors.number = AUTH_MESSAGES.phoneDuplicate;

  if (!duplicate) {
    Object.keys(result.errorData?.errors || {}).forEach((key) => {
      const field = key.toLocaleLowerCase("tr-TR");
      if (/email/.test(field) && !fieldErrors.email)
        fieldErrors.email = AUTH_MESSAGES.emailInvalid;
      else if (/(phone|number)/.test(field) && !fieldErrors.number)
        fieldErrors.number = AUTH_MESSAGES.phoneInvalid;
      else if (/(username|name)/.test(field))
        fieldErrors.name = /\d/.test(rawError)
          ? AUTH_MESSAGES.nameNumber
          : AUTH_MESSAGES.nameInvalid;
      else if (/password/.test(field))
        fieldErrors.password = AUTH_MESSAGES.passwordTooShort;
    });
  }

  const duplicateMessage =
    duplicate && Object.keys(fieldErrors).length === 0
      ? AUTH_MESSAGES.accountDuplicate
      : "";

  return {
    title: "Kayıt Tamamlanamadı",
    message:
      (hasBothDuplicateFields ? AUTH_MESSAGES.emailAndPhoneDuplicate : "") ||
      Object.values(fieldErrors)[0] ||
      duplicateMessage ||
      AUTH_MESSAGES.generic,
    fieldErrors,
  };
};

export const mapLoginError = (result = {}) => {
  if (result.isNetworkError)
    return { title: "Bağlantı Hatası", message: AUTH_MESSAGES.network };
  if (result.status >= 500)
    return { title: "İşlem Gerçekleştirilemedi", message: AUTH_MESSAGES.server };
  return {
    title: "Giriş Başarısız",
    message: AUTH_MESSAGES.invalidCredentials,
  };
};
