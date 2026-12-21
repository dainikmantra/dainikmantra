// Shared HTTP helpers for user-facing Edge Functions (bearer-token auth, no cookies,
// so a permissive CORS origin does not expose credentials).
export const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: corsHeaders });
}

/** Returns a response for CORS preflight / wrong method, or null to continue. */
export function preflight(req: Request): Response | null {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  return null;
}

export async function readJsonBody(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await req.json();
    return body && typeof body === 'object' ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Supabase JS returns errors instead of throwing; make DB failures impossible to ignore. */
export function mustSucceed<T extends { error: { message: string } | null }>(
  result: T,
  context: string
): T {
  if (result.error) throw new Error(`${context}: ${result.error.message}`);
  return result;
}
