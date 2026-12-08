# Helvacı Efendi Frontend Geliştirme Standardı

Bu proje backend teslimine uygun, düzenlenebilir statik frontend kaynağıdır. Tasarım referansları yalnızca `tasarim/` klasöründe bulunur; geliştirilebilir kodun tek kaynağı `src/` dizinidir.

## Klasör düzeni

```text
src/
├── assets/             # Sayfalarda kullanılan görsel ve video varlıkları
├── pages/              # Her route için okunabilir HTML sayfası
├── partials/           # Ortak kabuk ve ana sayfa bölümleri
├── script/             # Davranış odaklı, bağımsız JS modülleri
├── scss/               # Bileşen, sayfa ve responsive stilleri
├── main.js             # Yalnızca gerekli modülleri başlatır
├── style.scss          # SCSS giriş sırası
└── build.js            # Partial include, SEO doğrulama ve dist üretimi
```

- `pages/` dosyaları `head`, `header` ve `footer` partial’larını include eder.
- Ana sayfa bölümleri `partials/section.*.html` dosyalarında tutulur. Bir ana sayfa bölümü başka bir yönlendirme partial’ına bölünmez.
- Kullanıcıya görünen metinler, linkler, görseller, videolar ve backend alanları HTML/PHP tarafında kalır. JavaScript içerik üretmez.
- `dist/` yalnızca üretim çıktısıdır. Backend ekibinin çalışacağı HTML `src/` altında okunabilir olmalıdır.

## SCSS kuralları

- Renk, boşluk ve ana ölçü kararları önce `src/scss/_variables.scss` içinde tanımlanır.
- Ortak stiller `helvaci-base`, `helvaci-header`, `helvaci-footer` dosyalarında; ana sayfa ve alt sayfa görsel dili sırasıyla `helvaci-home.scss` ve `helvaci-pages.scss` içinde tutulur.
- Yeni bir bileşen eklenirse ona ait ayrı SCSS dosyası oluşturulur ve `src/style.scss` içinden sıralı biçimde import edilir.
- SCSS kaynakları sıkıştırılmaz. Girintili, okunabilir ve mümkün olduğunda bileşen altında iç içe yazılır.
- Görsel URL’leri SCSS’e konmaz. Görsel HTML’de `<img>` ile; zorunlu arka plan görseli ise backend tarafından değiştirilebilmesi için HTML inline `background-image` ile verilir.
- `dist/assets/css/main.css` üretimde optimize edilebilir; `src/scss` hiçbir zaman minify edilmez.

## JavaScript kuralları

- `src/main.js`, sayfada ihtiyaç duyulan modülleri başlatan tek giriş dosyasıdır.
- Her davranışın kendi modülü vardır: `header.js`, `accordion.js`, `reveal.js`, `form-feedback.js`.
- Yeni bir menü, slider, modal veya reveal sistemi yazmadan önce `src/script/` altındaki mevcut modüller incelenir ve genişletilir.
- Ekranda görünen içerik, medya URL’si, kart listesi veya form mesajı JS içine yazılmaz.
- `prefers-reduced-motion`, klavye kontrolü, `aria-*`, `inert` ve odak yönetimi her etkileşimde korunur.

## Slider sözleşmesi

İleride slider gerektiğinde mevcut proje slider modülü genişletilir. Süre her görsel slaytın HTML’inden değişir:

```html
<article class="hero-slide" data-duration="6000">
  <img src="image/ornek.webp" alt="Açıklayıcı alternatif metin">
</article>
```

Video slaytı için ayrıca paralel bir slider yazılmaz. Aynı yapıya video eklenir; video bitince sonraki slayta geçer. `loop` kullanılmaz:

```html
<article class="hero-slide" data-type="video">
  <video muted playsinline preload="metadata" poster="image/ornek-poster.webp">
    <source src="video/ornek.webm" type="video/webm">
  </video>
</article>
```

## Form entegrasyonu

- Form alanları HTML’de kalır; backend `action`, CSRF, doğrulama ve gönderim endpoint’ini bağlar.
- Demo davranışı yalnızca `offline-form` sınıfında çalışır; gerçek endpoint bağlı formlara müdahale etmez.
- Başarı/hata bildirimi gerekiyorsa mevcut modal yaklaşımı, ayrı `form-feedback` modülünden genişletilir. Form içeriği JS’e taşınmaz.

## Erişilebilirlik ve SEO

- Her sayfada tam olarak bir `h1`, anlamlı `title` ve `meta description` olmalıdır. `build.js` bunu kontrol eder.
- Tüm bilgilendirici görseller açıklayıcı `alt` niteliği taşır.
- Ortak header içindeki skip link, mobil menü odak yönetimi ve görünmeyen slaytlardaki `inert` davranışı korunur.
- Responsive kontrol desktop, tablet ve mobil görünümde yapılmadan iş tamamlanmış sayılmaz.

## Komutlar

```bash
pnpm install
pnpm dev
pnpm build
```

`pnpm build`; partial’ları derler, kaynak görselleri `dist/` altına kopyalar, JavaScript/CSS üretir. HTML minify edilmez.
