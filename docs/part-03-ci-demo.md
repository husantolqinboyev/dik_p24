# 03 — P24 CI/CD va yakuniy demo

**Talaba:** Tolqinboyev Xusan · **Guruh:** SWE_25-102A · **Loyiha:** P24

## CI/CD modeli

```mermaid
flowchart LR
  A["Push / Pull Request"] --> B["Node 22 + npm ci"] --> C["Vitest: qabul / rad"] --> D["Vite production build"]
  C -->|"xato"| X["CI to‘xtaydi · deploy yo‘q"]
  D --> E["14 kunlik build artefakti"]
  E --> F["Manual Vercel release"] --> G["Production environment tasdig‘i"] --> H["Vercel static UI"]
  H --> I["Supabase Auth / Postgres / Edge Function"]
```

GitHub Actions push/PR’da `npm ci`, `npm test`, `npm run build`ni bajaradi va `dist/`ni 14 kun saqlaydi. Test/build xato bersa release yo‘q. Qo‘lda deploy workflow Vercel Production environment tasdiqidan keyin static UI’ni chiqaradi. Supabase migration va Edge Function alohida Supabase CLI bilan chiqariladi; Vercel Edge Function ishlatilmaydi.

## Ikkita avtomatlashtirilgan sinov

```powershell
npm test
npm run build
```

- **Qabul:** `staff` `accept` amalini bajarishi mumkin va natija `accepted` bo‘ladi.
- **Rad:** researcher `reject` qila olmaydi; xodim esa rad sababini kiritmasdan amalni bajara olmaydi.

Lokal natija: Vitest 2 testdan o‘tdi, Vite production build yaratdi. Live Supabase RLS tekshiruvi ham ikki researcher va staff akkaunt bilan bajarildi.

## Release va rollback

1. PR CI o‘tadi; `dist/` artefakti 14 kun turadi.
2. Manual workflow production environment tasdig‘idan so‘ng Vercel deployment qiladi. Vercel deployment history’dan oldingi sog‘lom build qayta promote qilinadi.
3. SQL migration orqaga qaytishi kerak bo‘lsa, yangi teskari migration yozib, tekshirib qo‘llanadi; mavjud ma’lumotni to‘satdan o‘chirish rollback usuli sifatida ishlatilmaydi.
4. Edge Function nosoz bo‘lsa, oxirgi ishlagan commitdan `supabase functions deploy report-workflow --project-ref xuwbifwgdctdauvzgtbx --use-api` bilan qayta chiqariladi.

Public Vercel URL hozircha yaratilmagan: Vercel CLI sessiyasi mavjud emas. `vercel.json` tayyor, deploy uchun repo’ni Vercel’ga ulab `.env` qiymatlarini project variables sifatida kiritish kerak.

## 2–3 daqiqalik demo

1. (20 s) P24 maqsadi va tadqiqotchi/jamoa rollarini tanishtiring.
2. (25 s) Researcher demo hisobida kiring, “Namuna hisobotlarini yuklash”ni bosing; Supabase’dan 4 ta demo yozuv keladi.
3. (30 s) Yangi xabar formasini to‘ldiring. Yozuv Postgres’ga saqlanib, researcher ro‘yxatida paydo bo‘ladi.
4. (35 s) Staff hisobiga kiring, dalil so‘rang va xodimni belgilang; `needs_info` va javob researcher sahifasida ko‘rinadi.
5. (25 s) Qabul qilishni ko‘rsating. Keyin alohida namuna hisobotni sabab va keyingi amal bilan rad eting.
6. (20 s) Researcher ekranida faqat o‘z yozuvi va public xabarlar qolishini, ichki izoh yashirinligini ko‘rsating.
7. (15 s) Ikki test va loyiha papka sxemasini ko‘rsating.

## Retrospektiva

- **Nima yaxshi ishladi?** Supabase RLS egani va ichki auditoriyani UI’dan mustaqil himoya qiladi. Bu ikkinchi researcher akkauntida live tekshirildi.
- **Qiyinchilik:** staff roli oddiy signup orqali berilmasligi kerak; demo staff profilini bir marta admin SQL Editor orqali tayyorladim.
- **Keyingi versiyada:** haqiqiy dalillarni Storage’da private bucketga yuklash, audit tarixini boyitish, e2e browser sinovlari va Vercel public preview URL qo‘shiladi.
