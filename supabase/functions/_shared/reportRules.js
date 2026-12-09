export const workflow = {
  accept: { status: 'accepted', needsMessage: false, staffOnly: true },
  resolve: { status: 'resolved', needsMessage: false, staffOnly: true },
  triage: { status: 'triage', needsMessage: false, staffOnly: true },
  request_info: { status: 'needs_info', needsMessage: true, staffOnly: true },
  reject: { status: 'rejected', needsMessage: true, staffOnly: true },
  assign: { status: null, needsMessage: false, staffOnly: true },
  public_message: { status: null, needsMessage: true, staffOnly: false },
  internal_note: { status: null, needsMessage: true, staffOnly: true },
};

export function validateWorkflow(action, text, isStaff) {
  if (typeof action !== 'string' || !Object.hasOwn(workflow, action)) return 'Noma’lum amal.';
  const rule = workflow[action];
  if (rule.staffOnly && !isStaff) return 'Bu amal faqat jamoa xodimiga ruxsat etilgan.';
  if (rule.needsMessage && (typeof text !== 'string' || text.trim().length < 1 || text.trim().length > 500)) {
    return 'Xabar 1–500 belgi bo‘lsin.';
  }
  return null;
}
