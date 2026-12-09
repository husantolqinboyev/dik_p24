revoke all on function public.p24_apply_workflow(uuid, text, text, uuid) from public, anon;
grant execute on function public.p24_apply_workflow(uuid, text, text, uuid) to authenticated;
revoke all on function public.p24_seed_demo() from public, anon;
grant execute on function public.p24_seed_demo() to authenticated;
revoke all on function public.p24_is_staff() from public, anon;
grant execute on function public.p24_is_staff() to authenticated;
