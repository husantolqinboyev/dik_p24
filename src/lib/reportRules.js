export const statusLabels = {
  new: 'Yangi',
  triage: 'Ko‘rib chiqilmoqda',
  needs_info: 'Ma’lumot so‘ralgan',
  accepted: 'Qabul qilindi',
  resolved: 'Hal qilindi',
  rejected: 'Rad etildi',
};

export const severityLabels = {
  critical: 'Juda yuqori',
  high: 'Yuqori',
  medium: 'O‘rta',
  low: 'Past',
};

export function statusLabel(report) {
  if (report.is_demo && report.status === 'accepted') return 'Qabul qilindi · demo';
  return statusLabels[report.status] || report.status;
}

export function validateReport(values) {
  const errors = {};
  if ((values.title || '').trim().length < 8) errors.title = 'Sarlavha kamida 8 belgi bo‘lsin.';
  if (!(values.asset || '').trim()) errors.asset = 'Ta’sirlangan qismni kiriting.';
  if ((values.description || '').trim().length < 20) errors.description = 'Muammoni kamida 20 belgi bilan tushuntiring.';
  if ((values.steps || '').trim().length < 12) errors.steps = 'Takrorlash qadamlarini yozing.';
  if (values.evidence && !/^https?:\/\//i.test(values.evidence)) errors.evidence = 'Dalil havolasi http:// yoki https:// bilan boshlansin.';
  return errors;
}
