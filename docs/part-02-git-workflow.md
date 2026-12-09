# 02 — P24 Git va GitHub ish oqimi

**Talaba:** Tolqinboyev Xusan · **Guruh:** SWE_25-102A · **Repo:** `husantolqinboyev/dik_p24`

## Repozitoriy

Lokal repo `main` tarmog‘ida ochildi va `origin` quyidagi manzilga sozlandi:

```text
https://github.com/husantolqinboyev/dik_p24.git
```

README loyiha kodi, muammo, biznes qoidasi va ishga tushirish yo‘lini beradi. Arxitektura, ekranlar va qiyos [01-topshiriq hujjatida](part-01-architecture.md).

## Tavsiya etilgan ish oqimi

```powershell
git checkout main
git pull --ff-only origin main
git checkout -b feature/p24-report-triage
# implementatsiya va mazmunli commitlar
npm test
git push -u origin feature/p24-report-triage
```

Pull Request tavsifida o‘zgarish, qabul/rad holatlari, `npm test` natijasi va demo ko‘rsatmasi yoziladi. CI o‘tganidan so‘ng PR `main`ga birlashtiriladi. PRni tekshirish havolasi repo compare sahifasi orqali: `https://github.com/husantolqinboyev/dik_p24/compare/main...feature/p24-report-triage`.

## Mazmunli commitlar namunasi

1. `docs: add P24 brief and architecture`
2. `feat: add report triage business rules`
3. `feat: build responsive disclosure portal`
4. `test: verify report privacy and status rules`
5. `ci: test and package the demo`

Har bir commit mustaqil ko‘rib chiqiladigan o‘zgarishni ifodalaydi. Yakuniy topshirishda PR merge qilingach `main` branchdagi ikki avtomatik holatni `npm test` bilan qayta ishga tushiring. GitHub URL va PR raqami repoga pushdan so‘ng READMEga qo‘shiladi.
