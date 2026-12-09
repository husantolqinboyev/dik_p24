# 01 — P24 texnik topshiriq, arxitektura va UI/UX prototipi

**Talaba:** Tolqinboyev Xusan · **Guruh:** SWE_25-102A · **Loyiha kodi:** P24

## Buyurtmachi vaziyati va maqsad

Dastur jamoasi xavfsizlikka oid xabarlarni tartibli qabul qilish, mas’ulni belgilash va yuboruvchiga holatni yetkazish uchun kabinetga muhtoj. Birinchi reliz Northstar nomli bitta sinov ilovasi va sun’iy namuna hisobotlari bilan ishlaydi. Haqiqiy foydalanuvchi ma’lumoti yoki ishlab chiqarish zaifliklari bu demo uchun mo‘ljallanmagan.

## Rollar va biznes qoidasi

- **Tadqiqotchi:** email bilan ro‘yxatdan o‘tadi, ta’sirlangan qism, muammo, qadamlar va ixtiyoriy dalil havolasini yuboradi; faqat o‘z hisobotlari hamda unga yuborilgan javoblarni ko‘radi.
- **Mas’ul xodim:** navbatni ko‘radi, ijrochini belgilaydi, dalil so‘raydi, qabul/rad/hal bo‘ldi holatini yangilaydi va jamoa ichki izohini qoldiradi.
- **Hisob ochish va vakolat:** yangi ro‘yxatdan o‘tgan hisob `researcher` bo‘ladi. `staff` vakolati oddiy ro‘yxatdan o‘tish formasida berilmaydi; uni Supabase admin boshqaradi. Namoyish uchun staff hisobi oldindan tayyorlangan.
- Ichki izoh tadqiqotchiga chiqmaydi. Rad javobida sabab va keyingi qadam yozilishi kerak.

**Qabul mezoni:** forma maydonlari to‘liq bo‘lsa yozuv `new` holatda saqlanadi; staff yozuvni ko‘rib, qabul yoki hal bo‘ldi deb belgilaydi va javob tadqiqotchiga ko‘rinadi.

**Rad mezoni:** bo‘sh/invalid maydon, begona hisobotga kirish va staff bo‘lmagan status o‘zgarishi rad etiladi. Rad etish sababsiz bajarilmaydi.

## Arxitektura tanlovi

| Yondashuv | Ishga tushirish / yuritish | Rollar va ma’lumot almashinuvi | Xulosa |
|---|---|---|---|
| Django + SQLite modulli monolit | Backend va DB jarayonini alohida hosting kerak | Server tomonda session va SQL; realtime qo‘shimcha yoziladi | Mustaqil server boshqariladigan holatda mos |
| Vite + React + Supabase | Frontend statik; auth, Postgres, Realtime boshqariladigan xizmatda | RLS egani/rolni tekshiradi; Edge Function workflow amalini bajaradi | Ushbu demo va tez namoyish uchun tanlandi |

Frontendda report body saqlanmaydi: SQL yozuvlar Supabase Postgres’da, Auth session `sessionStorage`da. Publishable key ochiq bo‘lishi mumkin, chunki har bir jadvalda RLS bor. Secret/service-role key brauzerga yoki `.env`dagi `VITE_` qiymatga kiritilmaydi.

## Komponentlar va oqim

```mermaid
flowchart LR
  R["Tadqiqotchi"] --> UI["Vite + React / 3 ekran"]
  S["Jamoa xodimi"] --> UI
  UI --> AUTH["Supabase Auth"]
  UI --> API["Supabase Data API + RLS"]
  UI --> EDGE["Supabase Edge Function"]
  EDGE --> RPC["p24_apply_workflow RPC"]
  API --> PG[("Postgres: profiles / reports / messages")]
  RPC --> PG
  PG --> RT["Realtime hodisalari"]
  RT --> UI
```

Diagramma manbasi: [architecture.mmd](architecture.mmd). Ma’lumotlar va endpointlar: [demo-tuzilma.md](demo-tuzilma.md).

## Ekran sxemalari va interaktiv yo‘llar

1. **Hisobotlar navbati:** qidiruv, holat/daraja filtri, tafsilot, mas’ul va amallar.
2. **Xabar yuborish:** required maydonlar, client validatsiya, rozilik va Supabase’ga saqlash.
3. **Dastur haqida/natija:** sinov doirasi, qoidalar, tarix; xodim qabul yoki rad etadi, rad sababi tadqiqotchiga xabar bo‘ladi.

Qabul yo‘li: yangi hisobot → xodim “Qabul qilish” → yakuniy holat → researcher javobi. Rad yo‘li: hisobot → “Rad etish” → sabab va keyingi qadam → `rejected` → researcher ko‘radi. Lokal prototip: `npm run dev` va `http://127.0.0.1:5173/`; Vercel’dagi ommaviy havola deploydan keyin paydo bo‘ladi.

## UI/UX va texnologiyalar

Liquid Glass panellar rangsiz yarim shaffof tint va nozik rim bilan, orqa fondagi binafsha/ko‘kimtir ambient mesh ustida ko‘rinadi. Kichik chips CSS-only qatlamda; modal orqasida matn o‘qiladigan quyuq frost ishlatilgan. Harakatlar yengil va kichik ekranlarda jadval/forma bir ustunga tushadi.

- React komponentlari forma va ko‘rinish holatini boshqaradi; Vite build qiladi.
- Supabase Auth foydalanuvchi sessiyasini yuritadi, profilda researcher/staff roli bor.
- Postgres jadvallari `p24_profiles`, `p24_reports`, `p24_messages`; RLS owner/audience bo‘yicha himoya qiladi.
- Edge Function faqat Supabase’da `report-workflow` nomi bilan deploy qilinadi; Vercel function ishlatilmaydi.
- Vitest qabul/rad workflow qoidalarini avtomatik tekshiradi.
