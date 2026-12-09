# Netlify va Vercelga statik deploy

Ilova build step talab qilmaydi. Repo rootini Netlify yoki Vercelga ulang:

- **Build command:** bo‘sh qoldiring.
- **Publish/Output directory:** repo root (`.`).
- Rootdagi `index.html` `/app/`ga yo‘naltiradi; Netlify `_redirects` va `vercel.json` ham shuni belgilaydi.

Netlify Drop ishlatilsa, `app/`, `vendor/` va root konfiguratsiya fayllari saqlangan loyiha papkasini deploy qiling. Vercelda GitHub repo import qiling va static outputni rootdan bering. Sayt ochiladi; forma va holatlar localStorage’da shu brauzerda ishlaydi. Login, umumiy database va qurilmalararo sinxronlash mavjud emas.

Deploydan keyin root URL va `/app/` ni ochib, forma yuborishni ko‘ring. Haqiqiy xabarlar uchun server-side API, autentifikatsiya va saqlash qatlami kerak bo‘ladi.
