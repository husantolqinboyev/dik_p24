# Vercel frontend va Supabase backend

Vercel faqat Vite build’dagi statik React UI’ni beradi. `vercel.json` SPA route’larni `/index.html`ga qaytaradi; Vercel’da server yoki Edge Function yo‘q. Auth, Postgres, RLS, Realtime va `report-workflow` Supabase’da qoladi.

Vercel Project → Environment Variables’da `.env`dagi `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_FUNCTION_NAME` qiymatlarini Preview va Production muhitlariga kiriting. GitHub repo’ni ulang va `main` branchni production branch qilib tanlang. `npm run build` muvaffaqiyatli bo‘lishi kerak.

Supabase Edge Function deploy:

```powershell
$env:SUPABASE_ACCESS_TOKEN = "<Supabase PAT>"
supabase functions deploy report-workflow --project-ref xuwbifwgdctdauvzgtbx --use-api
```

Supabase SQL migrationlari `supabase/migrations/`da. Publishable key brauzerda ishlatiladi; secret/service-role kalitni frontend environment variable yoki repoga kiritmang. O‘qituvchi uchun berilgan live manzil: [https://dik.avto-talim.uz/](https://dik.avto-talim.uz/). U HTTP 200 qaytardi; domenning ushbu repo bilan Vercel/GitHub CI bog‘lanishi tasdiqlanmadi.
