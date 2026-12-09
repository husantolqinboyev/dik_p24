# 02 — P24 Git va GitHub versiyalarni boshqarish

**Talaba:** Tolqinboyev Xusan · **Guruh:** SWE_25-102A · **Repo:** `husantolqinboyev/dik_p24`

## Repo va ish tarmog‘i

GitHub repo: `https://github.com/husantolqinboyev/dik_p24`. Avvalgi statik prototip PR #1 `main`ga birlashtirilgan. Yangi Supabase/React relizi alohida `feature/p24-supabase-react` branchida yuritiladi.

```powershell
git checkout main
git pull --ff-only origin main
git checkout -b feature/p24-supabase-react
npm test
npm run build
git push -u origin feature/p24-supabase-react
```

## Mazmunli commitlar

1. `feat: scaffold Vite React and Liquid Glass screens`
2. `feat: add Supabase schema, RLS and report workflow`
3. `test: cover acceptance and rejection rules`
4. `docs: update P24 architecture, CI and demo guide`

Har commit vazifani alohida ko‘rsatadi. PR ichida maqsad, test natijasi va demo ishga tushirish yo‘li yoziladi; CI o‘tgach `main`ga merge qilinadi. Joriy PR havolasi: `https://github.com/husantolqinboyev/dik_p24/compare/main...feature/p24-supabase-react`.

## Sinov dalili

`npm test` ichida qabul holati va rad etishda staff vakolati/sababiga oid ikkita test bor. Supabase RLS esa uch hisob bilan tekshirildi: xodim barcha namuna yozuvlarini ko‘rdi, researcher o‘z yozuvini ko‘rdi, ikkinchi researcher begona ma’lumotni olmadi; ichki izoh birinchi researcher uchun ham berkitildi. Yakuniy commitdan keyin testlar `main`da qayta ishga tushiriladi.
