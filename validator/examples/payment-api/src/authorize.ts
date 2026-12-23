export function authorize(idempotencyKey: string): {ok:true} {
  if (!idempotencyKey) throw new Error('idempotency key required');
  return { ok: true };
}
