# Bug Fix: Forgot Password Mail Not Sending

Forgot Password / Şifremi Unuttum ekranındaki mail gönderme sorununu düzelt.

## Problem

Kullanıcı “Link Gönder” butonuna bastığında uygulama başarılı gibi davranıyor fakat e-postaya şifre sıfırlama maili gelmiyor.

Özellikle şu akışı kontrol et:

1. Yanlış e-posta giriliyor.
2. Link Gönder’e basılıyor.
3. Sonra doğru e-posta giriliyor.
4. Tekrar Link Gönder’e basılıyor.
5. Mail gelmiyor.

## Scope

Sadece Forgot Password mail gönderme akışını incele ve düzelt.

Önce mevcut kodu analiz et, sonra minimum değişiklik yap.

## Do Not Change

Lütfen şunlara dokunma:

* UI tasarımı
* Renkler
* Fontlar
* Spacing
* Buton/input görünümü
* Diğer ekranlar
* Genel navigation yapısı
* Gereksiz refactor

## Check

Şunları kontrol et:

* Doğru endpoint’e istek gidiyor mu?
* Güncel email değeri gönderiliyor mu?
* Email `trim()` edilerek mi gönderiliyor?
* Eski state yeni denemeyi etkiliyor mu?
* API response doğru kontrol ediliyor mu?
* API başarısızsa success ekranına geçiyor mu?
* Test/canlı base URL doğru mu?
* Mail servisi gerçekten çağrılıyor mu?

## Expected Result

* Doğru kayıtlı e-posta girilince reset maili gerçekten gelmeli.
* Mail gönderilemezse başarı ekranına geçmemeli.
* Kullanıcı aynı ekranda kalıp tekrar deneyebilmeli.
* Yanlış mail sonrası doğru mail ile tekrar deneme çalışmalı.
* Var olan tasarım birebir korunmalı.

## Test

Düzeltmeden sonra şu senaryoları test et:

1. Boş mail
2. Geçersiz mail
3. Yanlış mail
4. Kayıtlı doğru mail
5. Önce yanlış, sonra doğru mail
6. Butona hızlı hızlı basma

Sadece bu bug’ı çöz. Minimum değişiklik yap.
