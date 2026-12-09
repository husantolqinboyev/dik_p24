# 03 — P24 CI/CD va yakuniy demo

**Talaba:** Tolqinboyev Xusan · **Guruh:** SWE_25-102A · **Loyiha:** P24

## CI ketma-ketligi

```mermaid
flowchart LR
  A["Push yoki Pull Request"] --> B["Checkout"] --> C["Node 22"] --> D["npm test"]
  D -->|"muvaffaqiyat"| E["Entry-point tekshiruvi"] --> F["Demo release candidate"]
  D -->|"xato"| X["CI to‘xtaydi · deploy yo‘q"]
  F --> G["14 kunlik artefakt"]
  G --> H["Manual workflow dispatch"] --> I["demo environment tasdig‘i"] --> J["GitHub Pages demo"]
  J -->|"nosozlik"| K["Avvalgi muvaffaqiyatli Pages deployini qayta tanlash"]
```

Ishga tushish hodisasi: `main`ga push, `main` uchun Pull Request yoki qo‘lda demo relizi. PR va push oqimida test xato bersa release candidate yaratilmaydi. CD workflow qo‘lda ishga tushadi, GitHub `demo` environment uchun tasdiq nuqtasi bilan sozlanishi kerak.

## Avtomatik sinovlar

```powershell
npm test
```

- **Qabul:** to‘liq xabar “Yangi” holatda navbatga qo‘shiladi.
- **Rad:** yetishmayotgan maydonli xabar xato bilan qaytadi va navbatga kirmaydi.
- Qo‘shimcha: noto‘g‘ri status/auditoriya rad etiladi; ichki xabar tadqiqotchiga ko‘rinmaydi; boshqa tadqiqotchi xabarini ocholmaydi.

GitHub Actions `P24 CI` natijasi va `dik-p24-demo-<commit>` artefakti sinov dalili bo‘ladi. Lokal dalilni terminalda `npm test` buyrug‘i bilan takrorlash mumkin.

## Reliz va rollback

1. Demo artefakti 14 kun saqlanadi va commit SHA bilan bog‘lanadi.
2. `Deploy P24 demo` workflow qo‘lda ishga tushiriladi; `demo` environment tasdig‘idan keyin Pages yangilanadi.
3. Relizda xato topilsa, Pages deployment history’dan oxirgi sog‘lom deployment qayta tanlanadi; muammo `main`da tuzatiladi, CI o‘tgach yangi reliz beriladi.
4. Bu topshiriq GitHub Pages demo uchun. Haqiqiy xabarlar, hisoblar yoki maxfiy ma’lumotlar uchun backend, autentifikatsiya, vakolat nazorati va shifrlangan saqlash zarur.

## 2–3 daqiqalik demo ssenariysi

1. (20 s) Muammo va P24 portal maqsadini ayting; ochiq hisobotlar navbatini ko‘rsating.
2. (40 s) Yangi hisobot yuboring; ID va yangi holatni ko‘rsating.
3. (40 s) Jamoa nomidan ma’lumot so‘rang; tadqiqotchining “Mening xabarlarim” qismida javob chiqishini ko‘rsating.
4. (30 s) Ichki izoh yozing; u tadqiqotchi uchun ko‘rinmasligini, rad etishda esa sabab va keyingi amal so‘ralishini ko‘rsating.
5. (20 s) `npm test` yoki CI run, README va reliz jarayonini ko‘rsating.

## Retrospektiva

- **Nima yaxshi ishladi?** Status va xabar auditoriyasini alohida model qilish ichki izohni tashqi javobdan ajratdi; `tests/core.test.mjs` dagi maxfiylik sinovi buni tekshiradi.
- **Qiyinchilik:** birinchi reliz backend va autentifikatsiyasiz, shuning uchun ma’lumot faqat shu brauzerda saqlanadi. Bu foydalanuvchilararo haqiqiy izolyatsiya emas.
- **Keyingi versiyada:** server autentifikatsiyasi, server-side owner/role nazorati, shifrlangan dalil saqlash va audit log qo‘shib, shu qabul/rad testlarini API qatlamida ham bajarish.
