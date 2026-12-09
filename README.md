# dik_p24

**P24 — Dasturdagi zaifliklar haqida xabar qabul qilish portali**  
**Talaba:** Tolqinboyev Xusan · **Guruh:** SWE_25-102A · **Kurs:** DIK1305

## Loyiha

Northstar test ilovasi uchun responsible disclosure demo portali. Tadqiqotchi ta’sirlangan qism, topilma, takrorlash qadamlari va dalil havolasini yuboradi. Mas’ul hisobotni navbatdan ko‘rib, xodim biriktiradi, qo‘shimcha ma’lumot so‘raydi, holatni hal qiladi yoki sabab va keyingi amalni ko‘rsatib rad etadi.

Asosiy biznes qoidasi: tadqiqotchi faqat o‘z hisobotlari va unga yuborilgan javoblarni ko‘radi; jamoaning ichki izohlari unga hech qachon ko‘rsatilmaydi. To‘liq texnik topshiriq [01-topshiriq hujjatida](docs/part-01-architecture.md).

## Uch qism

1. **Loyihalash** — texnik topshiriq, arxitektura qiyosi, diagramma va bosiladigan 3+ ekranli prototip: [docs/part-01-architecture.md](docs/part-01-architecture.md)
2. **Versiyalar** — GitHub repo, mazmunli commitlar, feature branch va Pull Request oqimi: [docs/part-02-git-workflow.md](docs/part-02-git-workflow.md)
3. **CI/CD va demo** — avtomatik qabul/rad sinovlari, release candidate, qo‘lda tasdiqlanadigan deploy, rollback va retrospektiva: [docs/part-03-ci-demo.md](docs/part-03-ci-demo.md)

LMSga topshirish uchun PDFlar `deliverables/` ichida: 01-arxitektura/UI, 02-Git/GitHub, 03-CI/CD/demo.

## Lokal demo

Talab: Python 3 va Node.js 22+.

```powershell
npm start
```

So‘ng [http://localhost:4173/app/](http://localhost:4173/app/) ni brauzerda oching. Yoki `python -m http.server 4173` buyrug‘ini ishga tushiring. Birinchi ekranda namuna hisobotlar bor. “Yangi hisobot” formasini yuborib, ma’lumot so‘rash, jamoaga ichki izoh, mas’ul tayinlash va rad etish oqimlarini sinab ko‘ring. Demo ma’lumotlari shu brauzerning `localStorage`ida qoladi; `signaldesk-p24-reports-v1` kalitini o‘chirsangiz boshlang‘ich ma’lumot tiklanadi.

## Test

```powershell
npm test
```

Node.js built-in runner qoida qabul qilish/rad etish, status va xabar auditoriyasi maxfiyligini tekshiradi. Testlar: [tests/core.test.mjs](tests/core.test.mjs).

## Papkalar

```text
app/                    responsive web portal va biznes qoidalari
docs/                   topshiriq 01, 02, 03, arxitektura diagrammasi
deliverables/           uchta topshirish PDFi
scripts/                PDFlarni qayta yaratish skripti
tests/                  avtomatik biznes qoida sinovlari
.github/workflows/      CI va qo‘lda demo deploy workflowlari
vendor/liquid-glass.css Liquid Glass surface CSS (MIT, manba repoga tegishli)
```

## Muhim demo chegarasi

Bu lokal o‘quv prototipi: autentifikatsiya va server yo‘qligi sababli rollar brauzer ichida namoyish qilinadi, hisobotlar localStorage’da saqlanadi. Haqiqiy zaiflik xabarlari yoki maxfiy dalilni ushbu demoga yuklamang. Ishlab chiqarishda server tomonda login, hisobot egasini tekshirish, vakolat nazorati, shifrlangan dalil saqlash va audit log kerak.

## CI/CD

`.github/workflows/ci.yml` `main`ga push va Pull Requestda testlarni ishga tushirib demo artefaktini tayyorlaydi. `.github/workflows/deploy-demo.yml` qo‘lda boshlanadi va `demo` environment orqali GitHub Pages deploy qilish namunasini beradi. Pages va environment tasdiqlash sozlamasini repo Settingsda yoqish kerak.

Netlify/Vercel uchun [statik deploy yo‘riqnomasi](docs/deploy-static.md) bor.
