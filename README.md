# Rick & Morty Karakter Arşivi

Next.js App Router ve TypeScript ile hazırlanan, Rick and Morty'nin ücretsiz API'sinden karakterleri listeleyen bireysel çalışma projesi.

## Başlangıç

```bash
npm install
npm run dev
```

Uygulamayı `http://localhost:3000` adresinde aç.

## Proje yapısı

```text
src/
  app/                         # Next.js rotaları ve uygulama kabuğu
  modules/
    characters/
      model.ts                 # Karakter modeli ve API yanıt tipi
      store.ts                 # Karakter iş kuralları
      services.ts              # Rick and Morty API erişimi
      ui/                      # Karakter ekranı
```

Karakter modülündeki `services.ts` dış API ile iletişimi, `store.ts` iş mantığını, `model.ts` tipleri ve `ui/` sunum katmanını içerir. Yeni bounded context'ler aynı modül yapısını izleyebilir.
