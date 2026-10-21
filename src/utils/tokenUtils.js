// Yardımcı Base64 Decode (React Native ve Hermes uyumlu)
const safeBase64Decode = (str) => {
  try {
    if (typeof atob === "function") {
      return atob(str);
    }
  } catch (e) {
    // atob hata verirse alttaki fallback çalışsın
  }

  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
  let output = "";
  let cleanStr = String(str).replace(/=+$/, "");
  if (cleanStr.length % 4 === 1) {
    throw new Error("Geçersiz base64 string");
  }

  for (
    let bc = 0, bs = 0, buffer, idx = 0;
    (buffer = cleanStr.charAt(idx++));
    ~buffer && ((bs = bc % 4 ? bs * 64 + buffer : buffer), bc++ % 4)
      ? (output += String.fromCharCode(255 & (bs >> ((-2 * bc) & 6))))
      : 0
  ) {
    buffer = chars.indexOf(buffer);
  }
  return output;
};

/**
 * Token doğrulama ve geçerlilik süresi (expiration) kontrolü
 * Şifre yenileme linkleri yalnızca 10 dakika (600 saniye) geçerlidir.
 */
export const checkTokenStatus = (token) => {
  if (!token || typeof token !== "string" || !token.trim()) {
    return {
      isValid: false,
      isExpired: false,
      error: "Geçersiz veya eksik bağlantı.",
      remainingSeconds: 0,
    };
  }

  try {
    const parts = token.split(".");
    if (parts.length === 3) {
      const base64Url = parts[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        safeBase64Decode(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      const decoded = JSON.parse(jsonPayload);

      const currentTime = Math.floor(Date.now() / 1000);

      // ⏱️ Şifre yenileme bağlantısı tam 10 dakika (600 saniye) geçerlidir
      const MAX_TOKEN_LIFETIME_SECONDS = 10 * 60; // 10 Dakika

      // 1. Backend tarafından belirlenen exp (expiration) kontrolü
      if (decoded.exp && currentTime >= decoded.exp) {
        return {
          isValid: false,
          isExpired: true,
          error:
            "Şifre yenileme bağlantısının süresi dolmuş. Lütfen yeni bir bağlantı talep edin.",
          remainingSeconds: 0,
        };
      }

      // 2. iat (Oluşturulma zamanı) kontrolü: 10 dakikayı geçtiyse geçersiz say
      if (decoded.iat && currentTime - decoded.iat > MAX_TOKEN_LIFETIME_SECONDS) {
        return {
          isValid: false,
          isExpired: true,
          error:
            "Şifre yenileme bağlantısının süresi dolmuş. Lütfen yeni bir bağlantı talep edin.",
          remainingSeconds: 0,
        };
      }

      // Kalan süreyi hesapla
      let remainingSeconds = MAX_TOKEN_LIFETIME_SECONDS;
      if (decoded.iat) {
        remainingSeconds = Math.max(0, decoded.iat + MAX_TOKEN_LIFETIME_SECONDS - currentTime);
      } else if (decoded.exp) {
        remainingSeconds = Math.max(0, decoded.exp - currentTime);
      }

      return {
        isValid: true,
        isExpired: false,
        error: null,
        remainingSeconds,
      };
    }
  } catch (e) {
    console.warn("Token kontrol hatası:", e);
  }

  return { isValid: true, isExpired: false, error: null, remainingSeconds: null };
};

