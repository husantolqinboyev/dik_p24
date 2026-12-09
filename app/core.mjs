export const STATUSES = Object.freeze({
  new: "Yangi",
  triage: "Ko‘rib chiqilmoqda",
  "needs-info": "Ma’lumot so‘ralgan",
  resolved: "Hal qilindi",
  rejected: "Rad etilgan",
});

export const REPORTER_ID = "researcher-xusan";

export const seedReports = [
  {
    id: "NS-2026-041", title: "Profil sozlamalarida ruxsat tekshiruvi", asset: "app.northstar.test / profile", severity: "high", status: "triage", assignee: "M. Karimov", assigneeId: "mk", reporterId: REPORTER_ID, reporter: "xusan.t@research.test", submittedAt: "11:42 · Bugun", description: "Profil sozlamalari bo‘limida rol almashganda ruxsat tekshiruvi kutilganidek ishlamayotgani kuzatildi. Namuna hisoblarda qayta tekshirish kerak.", steps: "1. Demo hisobga kiring. 2. Profil sozlamalarini oching. 3. Rol almashish holatida sahifani yangilang.", evidence: "https://evidence.example.test/NS-2026-041", messages: [
      { author: "M. Karimov", audience: "internal", at: "12:04", text: "Ikkinchi namuna hisob bilan qayta tekshirish kerak." },
      { author: "M. Karimov", audience: "reporter", at: "12:10", text: "Rahmat, hisobot qabul qilindi. Ikkinchi hisobdagi natijani ham xavfsiz namuna ma’lumotlar bilan yubora olasizmi?" },
    ],
  },
  {
    id: "NS-2026-040", title: "Sessiya tugagandan keyin eski sahifa", asset: "app.northstar.test / dashboard", severity: "medium", status: "needs-info", assignee: "S. Aliyeva", assigneeId: "sa", reporterId: REPORTER_ID, reporter: "xusan.t@research.test", submittedAt: "Kecha · 16:18", description: "Demo sessiya tugagach, dashboarddagi ayrim statik elementlar qisqa vaqt ko‘rinishda qoladi. Serverga so‘rov yuborilishi tasdiqlanmagan.", steps: "1. Demo hisobga kiring. 2. Chiqish tugmasini bosing. 3. Brauzer orqaga tugmasi bilan dashboardga qayting.", evidence: "", messages: [
      { author: "S. Aliyeva", audience: "reporter", at: "Kecha · 16:46", text: "Rahmat. Shu holatda sahifani yangilaganda ham ma’lumot ko‘rinadimi? Faqat demo hisob bilan tekshiring." },
      { author: "S. Aliyeva", audience: "internal", at: "Kecha · 17:02", text: "Kesh xatti-harakatini tekshirish uchun frontend jamoasiga biriktirildi." },
    ],
  },
  {
    id: "NS-2026-039", title: "Sinov API javobida ortiqcha maydon", asset: "app.northstar.test / api/profile", severity: "critical", status: "new", assignee: "Tayinlanmagan", assigneeId: "", reporterId: "researcher-sample", reporter: "lab.user@research.test", submittedAt: "Kecha · 14:05", description: "Sinov API namuna javobida mijoz interfeysi ishlatmaydigan qo‘shimcha maydon qaytardi. Uning mazmuni va test ta’siri aniqlanishi kerak.", steps: "1. Ruxsatli demo hisob bilan sinov API javobini oling. 2. Faqat namuna maydonlarini ko‘ring. 3. Kutilgan va amaldagi qiymatni qayd eting.", evidence: "", messages: [],
  },
  {
    id: "NS-2026-038", title: "Sarlavha parametri kutilgancha tozalandi", asset: "app.northstar.test / search", severity: "low", status: "resolved", assignee: "M. Karimov", assigneeId: "mk", reporterId: REPORTER_ID, reporter: "xusan.t@research.test", submittedAt: "10-dek · 09:26", description: "Qidiruv sarlavhasi namuna matn bilan tekshirildi. Ilova qiymatni ko‘rsatishdan oldin tozalaydi; xavfsizlikka ta’sir aniqlanmadi.", steps: "1. Sinov qidiruv sahifasini oching. 2. Namuna matnini kiriting. 3. Natija sarlavhasini kuzating.", evidence: "", messages: [{ author: "M. Karimov", audience: "reporter", at: "10-dek · 11:40", text: "Ko‘rib chiqildi. Qayta tekshiruvda xavfsizlikka ta’sir topilmadi; hisobot yopildi." }],
  },
];

export function createReport(input, reports, now = new Date()) {
  const title = String(input.title ?? "").trim();
  const asset = String(input.asset ?? "").trim();
  const description = String(input.description ?? "").trim();
  const steps = String(input.steps ?? "").trim();
  if (title.length < 8) throw new Error("Sarlavha kamida 8 ta belgidan iborat bo‘lsin.");
  if (!asset || description.length < 20 || steps.length < 12) throw new Error("Majburiy maydonlarni to‘liq kiriting.");
  const sequence = 42 + reports.filter((r) => r.id.startsWith("NS-2026-")).length;
  const report = {
    id: `NS-2026-${String(sequence).padStart(3, "0")}`,
    title, asset, severity: input.severity || "medium", status: "new",
    assignee: "Tayinlanmagan", assigneeId: "", reporterId: REPORTER_ID,
    reporter: input.reporter || "xusan.t@research.test",
    submittedAt: `${new Intl.DateTimeFormat("uz-UZ", { hour: "2-digit", minute: "2-digit" }).format(now)} · Bugun`,
    description, steps, evidence: String(input.evidence ?? "").trim(), messages: [],
  };
  return report;
}

export function changeStatus(report, status) {
  if (!Object.hasOwn(STATUSES, status)) throw new Error("Noma’lum hisobot holati.");
  return { ...report, status };
}

export function addMessage(report, { author, audience, text }, at = "Hozir") {
  const cleanText = String(text ?? "").trim();
  if (!cleanText) throw new Error("Xabar bo‘sh bo‘lmasligi kerak.");
  if (!new Set(["reporter", "internal"]).has(audience)) throw new Error("Xabar auditoriyasi noto‘g‘ri.");
  return { ...report, messages: [...report.messages, { author, audience, at, text: cleanText }] };
}

export function messagesForResearcher(report, researcherId = REPORTER_ID) {
  if (report.reporterId !== researcherId) return null;
  return report.messages.filter((message) => message.audience === "reporter");
}

export function reportSummaryForResearcher(report, researcherId = REPORTER_ID) {
  if (report.reporterId !== researcherId) return null;
  return {
    id: report.id, title: report.title, status: report.status,
    messages: messagesForResearcher(report, researcherId),
  };
}
