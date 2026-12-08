# Helvacı Efendi Frontend

Bu proje, backend ekibine teslim edilmek üzere okunabilir kaynak HTML, modüler SCSS ve davranış odaklı JavaScript ile hazırlanır.

## Komutlar

```bash
pnpm install
pnpm dev
pnpm build
```

`src/` düzenlenir; `dist/` yalnızca derleme çıktısıdır.

## Kaynak düzeni

- `src/pages/`: Her URL için tek H1, title, açıklama ve sayfaya uygun JSON-LD.
- `src/partials/`: Ortak head, header, footer ve ana sayfa bölümleri.
- `src/scss/`: Bileşen bazlı, iç içe yazılmış SCSS dosyaları. Görsel URL'si SCSS'e yazılmaz.
- `src/script/`: Yalnızca davranış. Kullanıcıya görünen metin, ürün, URL veya medya verisi JavaScript'e konmaz.
- `src/assets/`: Derlemeyle `dist/` içine taşınan medya dosyaları.

## Backend entegrasyonu

Ürün kartları, içerik metinleri, bağlantılar ve görseller HTML/PHP katmanında kalır. Ürün detaylarında `Product` JSON-LD bilgisi sayfaya uygun olarak güncellenir. Formların `action`, doğrulama ve başarı/hata bildirimi backend akışına bağlanır; kaynak JS içerik üretmez.
# eliz-helvaciefendi-frontend
