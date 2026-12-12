# 02 - P24 Git va GitHub ish jarayoni

**Talaba:** Tolqinboyev Xusan  |  **Guruh:** SWE_25-102A  |  **Repo:** `husantolqinboyev/dik_p24`

## 1. Repozitoriya va maqsad

Git repozitoriyasi kod, schema migration, CI sozlamasi va topshirish materiallarining yagona tarixini yuritadi. `main` birlashtirilgan va namoyish uchun mo‘ljallangan holatni bildiradi. Katta o‘zgarish feature branch’da bajariladi, PR’da ko‘rib chiqiladi, keyin main’ga merge qilinadi.

- GitHub repo: [github.com/husantolqinboyev/dik_p24](https://github.com/husantolqinboyev/dik_p24)
- Asosiy ish branch’i: `feature/p24-supabase-react`
- Yakuniy PR: [PR #2 - P24 React va Supabase](https://github.com/husantolqinboyev/dik_p24/pull/2)
- Hozirgi asosiy branch: `main`, PR merge qilingan commit `a483bed`.

## 2. Branch va Pull Request modeli

```mermaid
gitGraph
  commit id: "main: CI"
  branch feature/p24-supabase-react
  commit id: "React portal"
  commit id: "Supabase RLS"
  commit id: "CI release gate"
  commit id: "Docs and PDF"
  checkout main
  merge feature/p24-supabase-react id: "PR #2 merged"
```

`main`dagi avvalgi prototip PR #1 bilan birlashgan. To‘liq React/Supabase relizi uchun yangi `feature/p24-supabase-react` branch ochildi. PR diff’da React UI, Supabase migration, Edge Function, testlar va hujjatlar birgalikda tekshirildi. Merge fast-forward emas, GitHub merge commit yaratdi; keyin local `main` `origin/main` bilan yangilandi.

## 3. Mazmunli commitlar

| Commit | Mazmuni | Review qilinadigan natija |
|---|---|---|
| `d03b16e` | `feat: build P24 React security report portal` | Vite/React entry, auth/form/list/detail UI, Liquid Glass uslub va legacy static prototipni olib tashlash |
| `4d3bd43` | `feat: add Supabase RLS and report workflow` | Profile/report/message jadvallari, policy, RPC va Supabase Edge Function |
| `5b9c333` | `ci: add Vite verification and gated Vercel release` | Node 22 CI, test/build, artifact, manual Production deploy workflow va env namuna |
| `83d2162` | `docs: complete P24 architecture CI and demo materials` | 3 PDF, PowerPoint, demo qo‘llanma, diagrams va README |
| `a483bed` | `Merge P24 React Supabase security reporting portal` | PR #2 merge commit, yakuniy main holati |

Commit ajratish sabab: UI, ma’lumot/xavfsizlik, reliz jarayoni va dalil/hujjatlar alohida o‘qilib, kerak bo‘lsa revert qilinadi.

## 4. Amalda ishlatilgan Git buyruqlari

```powershell
git checkout main
git pull --ff-only origin main
git checkout -b feature/p24-supabase-react
git add -A
git commit -m "feat: add a focused change"
git push -u origin feature/p24-supabase-react
```

PR’dan keyingi main yangilanishi:

```powershell
git checkout main
git pull --ff-only origin main
npm ci
npm test
npm run build
git status --short
```

Amaliy repo buyrug‘i foydalanuvchi `origin` manzilidan foydalanadi. `.env`, service-role key va access token `.gitignore` orqali commitdan chetlatiladi. `git check-ignore .env` tekshiruvi `.env`ni ignore qilinganini ko‘rsatdi.

## 5. Kodni ko‘rib chiqish mezonlari

PR’da reviewer quyidagi savollarni ko‘radi:

1. Tadqiqotchi faqat o‘z reportiga kiradimi? UI query’dan tashqari RLS ham egani tekshiradimi?
2. `internal` xabar researcher SELECT policy’sida berkilganmi?
3. Role frontenddan kelgan erkin matnga ishonmay, `p24_profiles`dan olinadimi?
4. `reject` uchun sabab, `assign` uchun staff profil tekshirilyaptimi?
5. Env misolida publishable config bormi, maxfiy server key yo‘qmi?
6. Test va production build PR merge’dan avval CI’da bajariladimi?
7. Namuna “accepted” holati demo deb aniq ko‘rsatiladimi?

## 6. Test dalillari

| Tekshiruv | Amal | Kutilgan natija | Yakuniy natija |
|---|---|---|---|
| Unit test 1 | `staff` `accept` qiladi | `accepted`, role validation xatosiz | `npm test`da o‘tdi |
| Unit test 2a | Researcher `reject` qiladi | “Faqat jamoa xodimi” xatosi | `npm test`da o‘tdi |
| Unit test 2b | Staff sababni bo‘sh qoldiradi | 1-500 belgi talabi | `npm test`da o‘tdi |
| Production build | Vite barcha entry va dependency’ni build qiladi | `dist/` hosil bo‘ladi | `npm run build`da o‘tdi |
| RLS ownership | Ikkinchi researcher begona reportni so‘raydi | Policy qator qaytarmaydi | Live Supabase sinovi bajarildi |
| Message audience | Researcher internal xabarni so‘raydi | Policy xabarni yashiradi | Live Supabase sinovi bajarildi |

2026-12-12 kuni main branch’da `npm test` natijasi 1 test faylida 2 test o‘tganini, `npm run build` esa Vite production build chiqarganini ko‘rsatdi. Supabase live sinovida staff 4 demo reportni, researcher faqat o‘z reportlarini, ikkinchi researcher begona report yo‘qligini ko‘rdi; ichki xabar researcher SELECT’ida qaytmadi.

GitHub Actions run’lari PR davrida `completed/failure` bo‘ldi va job qadamlariga o‘tmagan, shu sabab remote CI yashil deb da’vo qilinmaydi. CI’siz merge qilinishi assignmentning PR merge bosqichini ko‘rsatadi, biroq Actions runner muammosi keyin alohida tuzatilishi kerak. Lokal main test/build esa muvaffaqiyatli.

## 7. Merge va deploy holati

PR #2 `main`ga merge qilindi. Feature branch va commit tarixi remote GitHub’da mavjud. Git branch merge holati va deploy domenini alohida tekshirish kerak: live demo [https://dik.avto-talim.uz/](https://dik.avto-talim.uz/) manzilida ochiladi; bu manzilning CI workflow bilan bir xil Vercel projectga ulanganligi tasdiqlanmagan.
