import { createClient } from 'npm:@supabase/supabase-js@2';
import { validateWorkflow, workflow } from '../_shared/reportRules.js';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (request.method !== 'POST') return json({ error: 'Faqat POST so‘rovi qabul qilinadi.' }, 405);

  const authorization = request.headers.get('Authorization');
  if (!authorization) return json({ error: 'Avval hisobingizga kiring.' }, 401);

  let payload: Record<string, unknown>;
  try { payload = await request.json(); }
  catch { return json({ error: 'JSON so‘rovini tekshiring.' }, 400); }

  const publishableKeys = JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') || '{}');
  const apiKey = publishableKeys.default || Deno.env.get('SUPABASE_ANON_KEY');
  if (!apiKey) return json({ error: 'Supabase publishable key sozlanmagan.' }, 500);
  const client = createClient(Deno.env.get('SUPABASE_URL')!, apiKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await client.auth.getUser();
  if (authError || !authData.user) return json({ error: 'Sessiya haqiqiy emas. Qayta kiring.' }, 401);

  if (payload.action === 'seed_demo') {
    const { data, error } = await client.rpc('p24_seed_demo');
    if (error) return json({ error: 'Namuna ma’lumotlarini yozib bo‘lmadi.' }, 400);
    return json({ ok: true, inserted: data, demo: true });
  }

  const { data: profile } = await client.from('p24_profiles').select('role').eq('id', authData.user.id).maybeSingle();
  const isStaff = profile?.role === 'staff';
  const message = typeof payload.text === 'string' ? payload.text : '';
  const validationError = validateWorkflow(payload.action, message, isStaff);
  if (validationError) {
    const rule = typeof payload.action === 'string' && Object.hasOwn(workflow, payload.action) ? workflow[payload.action] : null;
    return json({ error: validationError }, rule?.staffOnly && !isStaff ? 403 : 400);
  }
  if (typeof payload.report_id !== 'string') return json({ error: 'Hisobot identifikatori kerak.' }, 400);

  const { data, error } = await client.rpc('p24_apply_workflow', {
    p_report_id: payload.report_id,
    p_action: payload.action,
    p_text: message || null,
    p_assignee_id: typeof payload.assignee_id === 'string' ? payload.assignee_id : null,
  });
  if (error) {
    const status = error.code === '42501' ? 403 : error.code === 'P0002' ? 404 : 400;
    const message = status === 403 ? 'Bu amal faqat jamoa xodimiga ruxsat etilgan.' : status === 404 ? 'Hisobot topilmadi yoki sizga ko‘rinmaydi.' : 'So‘rovni tekshirib qayta urinib ko‘ring.';
    return json({ error: message }, status);
  }
  return json({ ...data, demo: false });
});
