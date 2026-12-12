# 03 - P24 CI/CD va yakuniy namoyish

**Talaba:** Tolqinboyev Xusan  |  **Guruh:** SWE_25-102A  |  **Loyiha:** P24

## 1. Release maqsadi va chegarasi

CI har bir push yoki main’ga ochilgan pull request’ni bir xil Node muhitida tekshiradi. Test va build muvaffaqiyatli bo‘lmasa release artefakti tayyorlanmasligi kerak. Frontend Vite static build sifatida Vercel’da chiqariladi. Auth, Postgres, RLS, realtime va workflow Supabase’da qoladi. Ushbu loyihada Vercel Edge Function yo‘q.

O‘qituvchi ko‘radigan live manzil: [https://dik.avto-talim.uz/](https://dik.avto-talim.uz/). 2026-12-12 tekshiruvda HTTP 200 qaytardi. Login talab qilinadi; demo researcher va xodim ma’lumotlari repo `.env` faylida faqat lokal muhit uchun saqlanadi, PDF va gitga kiritilmaydi.

## 2. CI pipeline

```mermaid
flowchart LR
  A["Push yoki PR"] --> B["GitHub runner"] --> C["Node 22 + npm ci"] --> D["Vitest"] --> E["Vite build"] --> F["dist artifact 14 kun"]
  D -->|"failure"| STOP["Job failed - artifact yo‘q"]
  E -->|"failure"| STOP
```

Workflow `.github/workflows/ci.yml`da:

1. `actions/checkout@v4` branch kodini runnerga oladi.
2. `actions/setup-node@v4` Node.js 22 o‘rnatadi va npm cache’dan foydalanadi.
3. `npm ci` lockfile’dagi dependency’larni aynan o‘sha versiyada tiklaydi.
4. `npm test` Vitest qoidalarini ishga tushiradi.
5. `npm run build` Vite’ning production bundle’ini `dist/`ga yozadi.
6. Faqat oldingi command’lar exit code 0 bo‘lganda `actions/upload-artifact@v4` `dist/`ni 14 kun saqlaydi.

GitHub Actions job failure bo‘lsa keyingi step avtomatik bajarilmaydi. Shu sabab xato test/build release nomzodini to‘xtatadi. Unit testlar business rule’ni tekshiradi; live RLS tekshiruvi alohida demo amaliyotida bajarildi.

## 3. Ikki avtomatlashtirilgan test va build dalili

`src/lib/reportRules.test.js`da:

| Test | Kirish holati | Tekshiriladigan qoida |
|---|---|---|
| Xodim reportni qabul qiladi | `accept`, role `staff` | status `accepted`, validation xatosi yo‘q |
| Tadqiqotchi rad qilmoqchi | `reject`, role `researcher` | faqat staff’ga ruxsat xatosi |
| Staff sababsiz rad qiladi | `reject`, bo‘sh text | 1-500 belgi sabab talabi |

Natija: `npm test` - 1 test file, 2 test o‘tdi. `npm run build` - 63 modul transform bo‘ldi va `dist/index.html`, CSS va JS bundle chiqdi. Bu lokal `main`da 2026-12-12 kuni qayta bajarildi.

GitHub Actions PR #2 uchun ikkita run’da `completed/failure` qayd etdi, lekin job qadamlariga yetmadi. Shuning uchun yuqoridagi lokal muvaffaqiyat bilan remote Actions natijasini farqlaymiz. Keyingi operatsion qadam Actions runner muammosini GitHub repo settings/runner log’da ko‘rib, qayta run qilishdir.

## 4. Release pipeline va environment gate

```mermaid
flowchart LR
  CI["CI yashil dist"] --> P["Vercel loyiha + env"] --> A["Production approval"] --> D["Vercel static deploy"] --> H["dik.avto-talim.uz"]
  D --> S["Supabase Auth / Postgres / Edge Function"]
  A -->|"bekor"| STOP["Deploy qilinmaydi"]
```

`.github/workflows/deploy-demo.yml` faqat `workflow_dispatch` bilan boshlanadi. Workflow yana `npm ci`, `npm test`, `npm run build`ni bajaradi. So‘ng Vercel project sozlamasini pull qiladi, production build yaratadi va `production` environment tasdig‘idan keyin `vercel deploy --prebuilt --prod`ni ishga tushiradi.

Talab qilinadigan GitHub environment secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`. Vercel project variables: `.env.example`dagi `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_FUNCTION_NAME`. Frontend variable’lariga service-role key qo‘shilmaydi.

Berilgan live manzil hozir ochiladi; CI workflow’ning o‘zi domen DNS yoki Vercel sozlamasiga egalik qilmaydi. Pipeline bajarilishi GitHub secretlar va Vercel project ulanganiga bog‘liq.

## 5. Supabase deploy va ma’lumot oqimi

Supabase schema `supabase/migrations/`da versiyalanadi. `report-workflow` Supabase Edge Functions’da turadi. O‘zgartirishni chiqarishda avval staging/test project’da migration va function tekshiriladi; so‘ng production’da migration, function va qisqa smoke-test ketma-ket bajariladi. SQL destructive o‘zgarishlari uchun backup va mos rollback migration kerak.

```text
Researcher browser -> Supabase Auth -> Data API + RLS -> Postgres
Staff workflow     -> report-workflow Edge Function -> p24_apply_workflow -> Postgres
Postgres updates   -> Supabase Realtime -> React list/detail refresh
```

## 6. Rollback rejasi

| Qism | Nosozlik belgisi | Tiklash usuli | Ma’lumotga ehtiyotkorlik |
|---|---|---|---|
| Vercel UI | yangi buildda blank screen yoki routing xatosi | Deployment history’dan oldingi sog‘lom deploymentni promote qilish | Supabase reportlari o‘zgarmaydi |
| Edge Function | workflow 4xx/5xx, xodim amal bajara olmaydi | Oxirgi sog‘lom commitdan `report-workflow`ni qayta deploy qilish | Statusni qo‘lda o‘zgartirish o‘rniga RPC qayta tekshiriladi |
| SQL migration | schema mismatch yoki policy xatosi | Avval backup; keyin oldinga mos teskari migration | Jadvalni o‘chirishni avtomatik rollback deb ishlatmaslik |
| Env/config | login yoki endpoint noto‘g‘ri | To‘g‘ri Vercel project variables bilan redeploy | Maxfiy kalit logga chiqarilmaydi |

Rollbackdan so‘ng auth login, researcher ownership, staff workflow va public/internal message smoke-testlari bajariladi.

## 7. 3 daqiqalik namoyish ssenariysi

| Vaqt | Ekran va amal | O‘qituvchiga ko‘rsatiladigan natija |
|---|---|---|
| 0:00-0:20 | [Live sayt](https://dik.avto-talim.uz/)ni ochish; loyiha va test scope’ni aytish | Northstar demo, haqiqiy target emasligi |
| 0:20-0:55 | Researcher hisobiga kirish; namuna hisobot yuklash yoki yangi report yuborish | Formada asset, muammo, qadam, dalil; DBga saqlanish |
| 0:55-1:25 | Staff hisobiga kirish, reportni ochish va ijrochi tanlash | Jamoa navbati va assignment |
| 1:25-1:55 | Dalil so‘rash, public reply yuborish | `needs_info` status va researcherga ko‘rinadigan xabar |
| 1:55-2:20 | Ichki izoh qo‘shish | Staff ko‘radi, researcher UI’da yo‘q |
| 2:20-2:40 | Qabul/hal yoki sabab bilan rad etish | Status transitions va rejection reason |
| 2:40-3:00 | Researcherga qaytish, ikkinchi researcher bilan ownership tekshirish | Faqat o‘z reporti/public javob, RLS dalili |

Demo hisob paroli repo yoki PDF ichiga kiritilmagan. Namuna reportdagi `accepted` statusi UI’da demo deb belgilanadi va haqiqiy tasdiq sifatida talqin qilinmaydi.

## 8. Demo papka strukturasi

```text
src/
  App.jsx                  auth, researcher/staff UI, report workflow
  lib/supabase.js          Supabase client; auth storage = sessionStorage
  lib/reportRules.js       status matni va forma qoidalari
  lib/reportRules.test.js  Vitest acceptance/rejection tests
supabase/
  migrations/              profiles, reports, messages, RLS, RPC
  functions/report-workflow/ server-side staff role va workflow
.github/workflows/
  ci.yml                   push/PR test + build + artifact
  deploy-demo.yml          manual Vercel production release
docs/                       uch topshiriq, demo oqimi va diagrams
deliverables/                uch PDF va 7 slayd PowerPoint
```

## 9. Retrospektiva

**Yaxshi chiqqan qism:** report va message audience’ni UI’dan mustaqil RLS himoyasi; staff workflow Edge Function/RPC’da; shu sabab demo rolini browser’dan soxtalashtirish mumkin emas.

**Cheklov:** GitHub Actions run’lari job qadamlarigacha bormagan, lokal test/build o‘tdi. Bu sabab remote pipeline yashil deb belgilanmagan. Live sayt ochildi, lekin production deployment tarixi GitHub Actionsdan kelib chiqib tasdiqlanmaydi.

**Keyingi ish:** runner holatini tuzatib CI’ni qayta ishga tushirish, Playwright E2E yozish, dalillar uchun private Storage bucket, audit log va xabar retention siyosatini qo‘shish.
