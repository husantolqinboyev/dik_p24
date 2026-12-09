# P24 — Xavfsizlik xabarlarini qabul qilish portali

**Talaba:** Tolqinboyev Xusan · **Guruh:** SWE_25-102A · **Fan:** DIK1305

Northstar sinov ilovasi uchun tadqiqotchi xabar yuboradi, jamoa ko‘rib chiqadi va holatni javob bilan yangilaydi. UI Vite + React’da; foydalanuvchilar va yozuvlar Supabase Auth/Postgres’da, jamoa amallari Supabase Edge Function’da. Hisobotlar browser `localStorage`da saqlanmaydi. Auth sessiyasi tab `sessionStorage`ida qoladi.

## Topshiriq bo‘limlari

1. [Arxitektura, biznes qoidasi va UI/UX](docs/part-01-architecture.md)
2. [Git/GitHub tarixi va Pull Request](docs/part-02-git-workflow.md)
3. [CI/CD, namoyish va retrospektiva](docs/part-03-ci-demo.md)

Jadval/API sxemasi va uch ekranli namoyish tartibi: [docs/demo-tuzilma.md](docs/demo-tuzilma.md). Uchta topshirish PDFi `deliverables/` ichida; [P24 PowerPoint taqdimoti](deliverables/P24_SWE_25-102A_Tolqinboyev_Taqdimot_final.pptx) ham tayyor.

## Lokal ishga tushirish

Node.js 22+ va npm kerak.

```powershell
npm ci
npm run dev
```

Vite `http://127.0.0.1:5173/` manzilida ochiladi. Repo ildizidagi `.env` faylida Supabase project URL, publishable key va function nomi bo‘lishi kerak. `.env` gitga qo‘shilmaydi; boshlang‘ich shakli [.env.example](.env.example).

## Namoyish hisoblari

Lokal `.env`da staff va tadqiqotchi demo email/parollari bor. Ular faqat namoyish uchun; `.test` email domeni xat qabul qilmaydi. Qo‘shimcha ro‘yxatdan o‘tgan foydalanuvchi researcher bo‘ladi. Staff rolini oddiy signup orqali olish mumkin emas; Supabase SQL Editor’da admin vakolati bilan profil rolini `staff`ga o‘zgartiring.

“Namuna hisobotlarini yuklash” tugmasi Edge Function orqali joriy researcher hisobiga 4 ta o‘quv yozuvini qo‘shadi. `Qabul qilindi · demo` — `is_demo=true` namuna holati; u real audit yoki rasmiy tasdiq emas.

## Tekshiruv

```powershell
npm test
npm run build
```

Testlar qabul holati va rad etish uchun staff vakolati/sababini tekshiradi. Supabase RLS amalda xodim, egasi bo‘lgan researcher va ikkinchi researcher bilan sinovdan o‘tkazildi: ikkinchi hisob begona yozuvlarni olmadi, ichki izoh esa birinchi researcherdan berkitildi.

## Deploy

Vercel static frontendni `vercel.json` orqali build qiladi. Vercel Project Settings → Environment Variables’da `.env`dagi uchta `VITE_...` qiymatni Production va Preview muhitlariga kiriting. Vercel faqat Vite fayllarini beradi; bu loyihada Vercel Edge Function yo‘q. Auth, Postgres, RLS, Realtime va `report-workflow` Supabase’da ishlaydi.

Supabase SQL o‘zgarishi `supabase/migrations/`da. Edge Function’ni qayta chiqarish:

```powershell
$env:SUPABASE_ACCESS_TOKEN = "<Supabase PAT>"
supabase functions deploy report-workflow --project-ref xuwbifwgdctdauvzgtbx --use-api
```

Public demo hali Vercel hisobiga deploy qilinmagan; CLI’da Vercel login bo‘lmagani uchun Git integratsiyasi yoki Vercel CLI’dan bir marta deploy qilish kerak. `vercel.json` bunga tayyor.

## Tuzilma

```text
src/                    React sahifalari, Supabase client va qoidalar
app/styles.css          portal UI stillari
vendor/liquid-glass.css Liquid Glass qatlamlari
supabase/migrations/    profiles, reports, messages, RLS va RPC
supabase/functions/     report-workflow Edge Function
docs/                   topshiriq 01/02/03 va demo sxemasi
deliverables/           uchta yakuniy PDF
scripts/                PDF yaratish va tekshirish
```
