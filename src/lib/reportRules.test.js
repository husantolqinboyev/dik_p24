import { describe, expect, it } from 'vitest';
import { validateWorkflow, workflow } from '../../supabase/functions/_shared/reportRules.js';

describe('P24 hisobot holatlari', () => {
  it('jamoa xodimi hisobotni qabul qila oladi', () => {
    expect(workflow.accept.status).toBe('accepted');
    expect(validateWorkflow('accept', '', true)).toBeNull();
  });

  it('rad etish uchun staff roli va sabab talab qilinadi', () => {
    expect(validateWorkflow('reject', 'Aniq sabab', false)).toMatch(/faqat jamoa xodimi/);
    expect(validateWorkflow('reject', '', true)).toMatch(/1–500/);
    expect(workflow.reject.status).toBe('rejected');
  });
});
