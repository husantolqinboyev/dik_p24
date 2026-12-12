# 01 - P24 texnik topshiriq, arxitektura va UI/UX

**Talaba:** Tolqinboyev Xusan  |  **Guruh:** SWE_25-102A  |  **Loyiha:** P24  |  **Fan:** DIK1305

## 1. Muammo va loyiha chegarasi

Dastur jamoasi xavfsizlik bo‘yicha kelgan xabarlarni tartibli qabul qilishi, ko‘rib chiqish uchun ijrochini belgilashi va yuboruvchiga jarayon holatini bildirish imkoniyatiga muhtoj. Oddiy email yozishmalarida xabarlar tarqalib ketadi, ichki muhokama tashqi javob bilan aralashib qoladi, mas’ul xodim va joriy status ko‘rinmaydi. P24 bu jarayonni yagona web kabinetga jamlaydi.

Birinchi reliz bitta **Northstar sinov ilovasi** bilan ishlaydi. Ko‘rsatiladigan namuna xabarlari o‘quv uchun sun’iy ma’lumotdir. Bu loyiha haqiqiy targetni tekshirish yoki zaiflikni tasdiqlash vositasi emas. Xabar formasi ta’sirlangan qism, kuzatilgan muammo, takrorlash qadamlari va ixtiyoriy dalil havolasini oladi.

## 2. Foydalanuvchi rollari va vazifalari

| Rol | Asosiy ehtiyoj | Ruxsat etilgan amallar | Ko‘rinadigan ma’lumot |
|---|---|---|---|
| Tadqiqotchi | Xabarni yuborish va holatini bilish | Ro‘yxatdan o‘tish, hisobot yaratish, public javobni o‘qish | Faqat o‘zi yuborgan hisobotlar va `reporter` auditoriyali xabarlar |
| Jamoa xodimi | Navbatni ko‘rib chiqish | Triage, mas’ul biriktirish, dalil so‘rash, qabul/hal/rad, izoh | Barcha hisobotlar, public javoblar va ichki izohlar |
| Supabase admin | Vakolat va loyiha sozlamasi | Xodim rolini berish, loyiha kalitlari va DB siyosatlarini boshqarish | Boshqaruv vakolati doirasidagi loyiha ma’lumotlari |

Yangi ro‘yxatdan o‘tgan hisobga `researcher` roli beriladi. Ochiq signup orqali `staff` bo‘lish mumkin emas. Demo uchun xodim hisobi oldindan tayyorlanadi; oddiy foydalanuvchi ro‘lini o‘zi ko‘tara olmaydi.

## 3. Funksional talablar

1. Tadqiqotchi email va parol bilan hisob ochib, keyin qayta kira olishi kerak.
2. Hisobotda sarlavha, ta’sirlangan qism, daraja, muammo tavsifi, qadamlar va ixtiyoriy dalil URL bo‘lishi kerak.
3. Server/baza darajasida sarlavha 8-100 belgi, tavsif kamida 20, qadamlar kamida 12 belgi bo‘lishi tekshiriladi.
4. Xodim navbatni qidirishi, holat/daraja bo‘yicha filtrlashi, hisobot tafsilotini ochishi va staff ijrochisini tayinlashi mumkin.
5. Xodim `triage`, `needs_info`, `accepted`, `resolved` yoki `rejected` holatiga o‘tkazishi mumkin. Rad etishda sabab matni talab qilinadi.
6. Xodim tadqiqotchiga yuboriladigan public javob yoki jamoa ichida qoladigan ichki izohni alohida yozadi.
7. Tadqiqotchi realtime yangilanishni ko‘radi; boshqa researcher hisobotini yoki ichki izohni ko‘rmaydi.

## 4. Qabul va rad etish mezonlari

| Holat | Qabul sharti | Rad yoki bloklash sharti | Kutiladigan natija |
|---|---|---|---|
| Hisobot yuborish | Majburiy maydonlar to‘liq, matn uzunligi va URL yaroqli | Bo‘sh sarlavha, qisqa tavsif/qadam, noto‘g‘ri URL | Yaroqli hisobot `new` holatida saqlanadi |
| Egani tekshirish | Tadqiqotchi o‘z report ID sini so‘raydi | Boshqa foydalanuvchining ID si | RLS begona qatorni qaytarmaydi |
| Mas’ul belgilash | Xodim rolidagi profil tanlangan | Researcher profilini assignee qilish | Baza/RPC amalni rad etadi |
| Rad etish | Xodim sabab va keyingi qadamni yozadi | Researcher amali yoki bo‘sh sabab | `rejected` va public izoh atomik ravishda yoziladi |
| Ichki izoh | Xodim `internal` auditoriyasini tanlaydi | Researcher ichki izoh yuboradi yoki o‘qiydi | Xabar faqat staff siyosati bilan ko‘rinadi |

**Qabul yo‘li:** validatsiya → saqlash → xodim triage qiladi → mas’ul biriktiradi → javob yoki yakuniy holat → tadqiqotchi natijani ko‘radi.

**Rad yo‘li:** noto‘g‘ri input yoki ruxsatsiz amal → UI’da xato/status; server tomoni ma’lumotni yozmaydi. Xodimning `reject` amali bundan farq qiladi: sababli rad javob xodim tomonidan qonuniy ish oqimi sifatida saqlanadi.

## 5. Yechim variantlarini taqqoslash

| Mezon | Django + SQLite | Vite + React + Supabase | Tanlov sababi |
|---|---|---|---|
| Ishga tushirish | Django server jarayoni, migratsiya va SQLite fayli uchun doimiy server/volume kerak | Frontend statik hostingda, Auth va Postgres Supabase’da | Demo uchun Vite frontendni chiqarish oson |
| Ruxsat modeli | Django view/permission va ORM query’lari serverda yoziladi | Postgres RLS har bir query’da owner/audience ni tekshiradi; workflow Edge Function/RPC’da | Researcher xabari va staff ichki izohi DB siyosatida ham ajratiladi |
| Realtime | Kanal/broker yoki polling alohida sozlanadi | Supabase Realtime Postgres o‘zgarishlariga ulanadi | Birinchi relizda kamroq infratuzilma kodi |
| Kengayish nazorati | DB va serverni loyiha jamoasi o‘zi boshqaradi | Boshqariladigan servisga bog‘liqlik mavjud | Demo uchun tezlik tanlandi; keyin eksport/migratsiya rejalashtiriladi |

## 6. Tizim arxitekturasi

### Komponentlar diagrammasi

```mermaid
flowchart LR
  R["Researcher"] --> UI["Vite + React"]
  S["Staff"] --> UI
  UI --> AUTH["Supabase Auth"]
  UI --> DATA["Data API + RLS"]
  UI --> FN["Supabase Edge Function"]
  FN --> RPC["p24_apply_workflow"]
  DATA --> DB[("Postgres")]
  RPC --> DB
  DB --> RT["Realtime"]
  RT --> UI
```

### Ma’lumotlar modeli

```mermaid
erDiagram
  AUTH_USERS ||--|| P24_PROFILES : has
  P24_PROFILES ||--o{ P24_REPORTS : reports
  P24_PROFILES ||--o{ P24_REPORTS : assigned_to
  P24_REPORTS ||--o{ P24_MESSAGES : contains
  P24_PROFILES ||--o{ P24_MESSAGES : writes
  P24_PROFILES { uuid id PK text email text role }
  P24_REPORTS { uuid id PK uuid reporter_id FK uuid assignee_id FK text status text severity boolean is_demo }
  P24_MESSAGES { uuid id PK uuid report_id FK uuid author_id FK text audience text body }
```

`p24_profiles` foydalanuvchining role va ko‘rinadigan ismini saqlaydi. `p24_reports` hisobot, status, daraja va mas’ulni saqlaydi. `p24_messages` muloqotni saqlaydi; `audience=reporter` tashqi javob, `audience=internal` faqat ichki izoh. Foreign key va unique constraint takrorlangan demo seedni oldini oladi. `created_at`/`updated_at` yozuv tarixini beradi.

## 7. RLS va xavfsizlik chegarasi

| Jadval/amaliyot | Researcher | Staff | Baza qoidasi |
|---|---|---|---|
| `p24_profiles` o‘qish | Faqat o‘z profili | Jamoa profillari | `id = auth.uid()` yoki `p24_is_staff()` |
| `p24_reports` o‘qish | `reporter_id` o‘ziniki | Barcha navbat | Owner yoki staff policy |
| `p24_reports` yaratish | O‘zi nomidan, `new` holatda | Namoyish uchun ham | `reporter_id = auth.uid()` va status check |
| `p24_reports` yangilash | Yo‘q | Staff | Update policy va Edge workflow tekshiruvi |
| `p24_messages` o‘qish | O‘z reportidagi public xabar | Public va internal | Report ownership + audience sharti |
| `p24_messages` yaratish | O‘ziga public javob | Public yoki internal | `author_id = auth.uid()` va role/audience tekshiruvi |

Brauzerdagi `VITE_SUPABASE_PUBLISHABLE_KEY` maxfiy kalit emas va RLS bilan birga ishlatiladi. Service-role kalit yoki PAT frontend buildga, `VITE_` nomli env qiymatga, git tarixiga qo‘shilmaydi. Auth sessiyasi `sessionStorage`da; hisobot ma’lumoti browser `localStorage`da emas, Postgres’da turadi. Dalil demo relizda URL sifatida beriladi; real reliz uchun private Storage, fayl tekshiruvi va retention siyosati kerak.

## 8. Ish oqimi va request ketma-ketligi

```mermaid
sequenceDiagram
  participant R as Researcher
  participant UI as React UI
  participant DB as Postgres RLS
  participant S as Staff
  participant EF as Edge Function
  R->>UI: Forma va dalil URL
  UI->>DB: INSERT report (new)
  DB-->>R: Faqat o‘z reporti
  S->>UI: Reportni ochish / assignee tanlash
  UI->>EF: assign yoki request_info
  EF->>DB: JWT role tekshiruv + RPC
  DB-->>UI: status va public message
  DB-->>UI: Realtime event
  R->>UI: O‘z reporti va public javob
```

Edge Function auth tokenni tekshiradi, profile role’ni bazadan oladi va staff-only amalni RPC orqali bajaradi. Service role klientga berilmaydi. Status o‘zgarishi va tegishli xabar bitta workflow chaqiruvida saqlanadi.

## 9. Ekranlar va UX prototip

### Ekranlar sxemasi

```text
01  Hisobotlar: nav + qidiruv/filtr + ro‘yxat + tanlangan report tafsiloti
02  Yangi hisobot: sarlavha + asset + severity + description + steps + dalil URL
03  Dastur haqida: scope + muloqot qoidasi + qanday ishlashi
04  Staff tafsiloti: reporter + assignee + status amallari + public/internal composer
```

Wireframe PDF sahifasida to‘rtta alohida ko‘rinish bor. Interaktiv yo‘l: tadqiqotchi yangi hisobot tugmasini ochadi, browser required-validatsiya va `validateReport` bilan maydonni tekshiradi, yozuv Postgres’ga tushadi. Xodim tafsilot panelida mas’ulni select’dan tanlaydi. Dalil so‘rash va rad etish dialogi matn talab qiladi. Ichki izoh checkbox’ini faqat xodim ko‘radi.

UI’da ranglar statusga ma’no beradi, lekin rangning o‘zi yagona belgi emas: status matni ham yoziladi. Keyboard focus ko‘rinadi, modal `dialog` semantikasida, kichik ekranda forma bitta ustunga tushadi. `prefers-reduced-transparency` sozlamasida blur olib tashlanib, kontrast fon saqlanadi.

## 10. Deploy va qabul mezonlarini namoyish qilish

O‘qituvchi tekshiradigan deploy manzili: [https://dik.avto-talim.uz/](https://dik.avto-talim.uz/). 2026-12-12 kuni so‘rov HTTP 200 qaytardi va sahifa `SignalDesk - P24 Security Reports` nomi bilan ochildi. Kirish uchun `.env`dagi demo researcher yoki staff akkauntidan foydalaniladi; parolni GitHub yoki PDF ichiga yozmaymiz. Namuna ma’lumotlar `demo` ekanini interfeys belgilaydi.

Namoyishda birinchi researcher hisobot yuboradi; xodim `needs_info` so‘rovini yuboradi, assignee belgilaydi, keyin statusni yangilaydi. Researcherga qayta kirganda o‘z reporti va public javob qoladi. Ikkinchi researcher bilan kirish begona reportni bermasligi kerak. Staff ichki izohni ko‘radi, researcher esa ko‘rmaydi. Qabul/rad mezonlari, egani tekshirish va audience qoidalari 4 va 7-bo‘limdagi jadvallarda alohida tekshiriladi.

