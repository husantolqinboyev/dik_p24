# 01 — P24 texnik topshiriq, arxitektura va UI/UX prototipi

**Talaba:** Tolqinboyev Xusan  
**Guruh:** SWE_25-102A  
**Loyiha kodi:** P24  
**Loyiha:** Dasturdagi zaifliklar haqida xabar qabul qilish portali

## Muammo va foydalanuvchilar

Dastur jamoasiga xavfsizlik xabarlarini tartibli qabul qilish, mas’ulni belgilash va yuboruvchiga holatni bildirish uchun alohida kabinet kerak. Tadqiqotchi ta’sirlangan qism, kuzatilgan muammo, takrorlash qadamlari va dalilni yuboradi. Mas’ul xodim tekshiradi, qo‘shimcha ma’lumot so‘raydi, ijrochini biriktiradi va holatni yangilaydi.

**Rollar:** tadqiqotchi, mas’ul xodim, ijrochi. Birinchi relizda namuna hisobotlar va bitta sinov dasturi ishlatiladi.

## Asosiy biznes qoidasi

Har bir hisobot faqat uni yuborgan tadqiqotchiga va vakolatli jamoa a’zolariga ko‘rinadi. Jamoa izohi `internal`, tadqiqotchiga yuboriladigan javob esa `reporter` auditoriyasiga tegishli. Tadqiqotchi faqat o‘z hisobotlari va `reporter` xabarlarini ko‘radi. Hisobot qabul qilingach yangi holatda navbatga qo‘shiladi; qo‘shimcha ma’lumot so‘ralganda holat “Ma’lumot so‘ralgan” bo‘lib, sabab va keyingi amal yuboruvchiga ko‘rinadi.

**Qabul mezonlari:** majburiy maydonlar to‘liq bo‘lsa hisobot navbatga qo‘shiladi; xabar yuboruvchiga tegishli bo‘lsa, faqat unga yo‘llangan javoblar ko‘rinadi.  
**Rad mezonlari:** majburiy ma’lumot yetishmasa yuborish bekor qilinadi; ichki xabar tadqiqotchiga chiqmaydi; boshqa shaxs hisoboti tadqiqotchiga ko‘rsatilmaydi. Rad etish amalida sabab va keyingi qadam yozilishi shart.

## Arxitektura tanlovi

| Yondashuv | Joriy etish murakkabligi | Ma’lumot almashinuvi | Qaror |
|---|---|---|---|
| Modulli monolit, API va ma’lumotlar bazasi bilan | O‘rta | Markazlashgan, rollar serverda tekshiriladi | Ishlab chiqarish versiyasi uchun tavsiya |
| Mustaqil statik UI va brauzer localStorage | Past | Faqat bitta brauzerda, server nazoratisiz | Ushbu topshiriqning lokal demo prototipi |

Loyiha modulli monolit tamoyilida ajratildi: ekranlar `app/`, biznes qoidalari `app/core.mjs`, hujjatlar `docs/`. Topshirilayotgan demo `localStorage`dan foydalanadi, chunki server va autentifikatsiya birinchi reliz chegarasiga kirmaydi. Bu ishlab chiqarish uchun xavfsiz saqlash o‘rnini bosmaydi.

## Komponentlar va ma’lumot oqimi

```mermaid
flowchart LR
  R["Tadqiqotchi"] --> UI["Forma va portal UI"]
  A["Mas’ul xodim"] --> UI
  UI --> B["Biznes qoidalari"]
  B --> S["localStorage demo"]
  B --> P["Tadqiqotchiga javob"]
  B --> I["Ichki izoh"]
  P --> F["Owner + audience filtri"]
  I --> F
  F --> R
```

Diagrammaning Mermaid nusxasi: [architecture.mmd](architecture.mmd).

## Texnologiyalar

- HTML, CSS, JavaScript modules — o‘rnatishsiz ochiladigan responsive prototip.
- `app/core.mjs` — hisobot yaratish, holatni tekshirish, auditoriyani cheklash qoidalari.
- `localStorage` — faqat lokal demo ma’lumotlarini brauzerda saqlash.
- Node.js built-in test runner — biznes qoidalariga avtomatik sinov.
- GitHub Actions — testdan o‘tgan demo paketini tayyorlash.

## Ekran sxemalari va bosiladigan prototip

Ishga tushirish: `npm start`, so‘ng `http://localhost:4173/app/` ni oching.

1. **Hisobotlar navbati:** qidiruv, holat filtri, jiddiylik, tanlangan hisobot tafsiloti, mas’ul tanlash va amallar.
2. **Xabar yuborish:** sarlavha, ta’sirlangan qism, jiddiylik, muammo, takrorlash qadamlari, dalil havolasi va rozilik.
3. **Dastur haqida:** sinov muhiti doirasi, uch bosqichli ko‘rib chiqish oqimi va aloqa maxfiyligi.
4. **Natija holatlari:** ma’lumot so‘rash tadqiqotchiga izoh bilan ko‘rinadi; rad etish sabab va keyingi amal bilan yuboriladi; ichki izoh faqat jamoada qoladi.

## Sinab ko‘rish ssenariysi

1. “Yangi hisobot”ni bosing va majburiy maydonlarni to‘ldiring. Hisobot yangi holatda navbatga qo‘shiladi.
2. Bir hisobotni tanlab, “Ma’lumot so‘rash”ni bosing. Javob tadqiqotchi xabariga qo‘shiladi va holat yangilanadi.
3. “Faqat jamoa ichida ko‘rinsin”ni belgilang va izoh kiriting. U tadqiqotchi ko‘rinishida chiqmasligini tekshiring.
4. “Dastur haqida”ni oching; in-scope domen va ko‘rib chiqish bosqichlari ko‘rinadi.
