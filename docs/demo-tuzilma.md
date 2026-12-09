# P24 demo tuzilmasi va oqimi

## Loyiha papkalari

```text
src/
  App.jsx                    React: auth, 3 ekran, formalar va amallar
  main.jsx                   React root va stylesheet import
  lib/supabase.js             Supabase client (publishable key)
  lib/reportRules.js          status nomlari va forma validatsiyasi
  lib/reportRules.test.js     qabul/rad Vitest sinovlari
app/styles.css               portal layout va responsive uslub
vendor/liquid-glass.css      tint, rim va blur fallback
supabase/
  config.toml                project/function sozlamasi
  migrations/                jadvallar, trigger, RLS, RPC va grants
  functions/report-workflow/ server-side workflow Edge Function
docs/                        topshiriq 01/02/03 va chizmalar
deliverables/                topshirish PDFlari
```

## Ma’lumotlar bazasi

```text
auth.users 1 ── 1 p24_profiles
p24_profiles 1 ── N p24_reports (reporter_id)
p24_profiles 1 ── N p24_reports (assignee_id, ixtiyoriy)
p24_reports 1 ── N p24_messages
p24_profiles 1 ── N p24_messages (author_id)
```

- `p24_profiles`: Auth user, ism, email, `researcher|staff` roli.
- `p24_reports`: reporter, assignee, title, asset, severity, status, description, steps, evidence, `is_demo` va vaqtlar.
- `p24_messages`: report, author, `reporter|internal` audience, matn va vaqt.

RLS researcherga faqat `reporter_id=auth.uid()` yozuvlarini va `audience='reporter'` xabarlarini beradi. Staff navbatni ko‘radi. Status va mas’ul amallari Edge Function orqali `p24_apply_workflow` RPC’da tekshiriladi.

## So‘rov oqimi

```text
React form → Supabase Auth session → Data API (RLS) → Postgres
Staff action → Supabase Edge Function → p24_apply_workflow RPC → Postgres
Postgres changes → Supabase Realtime → React list/detail refresh
```

## Uch ekran va namoyish

1. **Hisobotlar:** qidiruv/filtr, tafsilot, mas’ul va staff amallari.
2. **Xabar yuborish:** ta’sirlangan qism, tavsif, qadamlar va dalil URL.
3. **Dastur haqida/natija:** scope, jarayon va muloqot tarixi. Researcher public javobni ko‘radi, ichki izohni ko‘rmaydi.

Researcher hisobida namuna yozuvlarni yuklang; staff hisobida dalil so‘rab, mas’ul belgilang. Researcher roliga qaytib javobni ko‘ring. Qabul va rad yo‘llarini alohida bosing; rad sababini kiriting. Namuna holati `demo` deb ko‘rsatiladi.

## Hisob rollari

Kirish oynasidagi ro‘yxatdan o‘tish yangi tadqiqotchi hisobini yaratadi. Xodim paneli shu autentifikatsiyadan foydalanadi, lekin `staff` roli faqat vakolatli Supabase admin tomonidan beriladi; oddiy foydalanuvchi o‘z rolini o‘zgartira olmaydi. Demo akkauntlar `.env`da, gitga kirmaydigan lokal sozlamada saqlanadi.
