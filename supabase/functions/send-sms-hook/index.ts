// Supabase Auth "Send SMS Hook" Scaffold for MSG91 + TRAI DLT (India)
// Inactive until MSG91_AUTH_KEY, MSG91_TEMPLATE_ID, and SEND_SMS_HOOK_SECRET are configured.
// Never sends fake OTPs or silently pretends delivery succeeded.
import { Webhook } from 'https://esm.sh/standardwebhooks@1.0.0';
import { validateSmsHookPayload } from '../_shared/subscriptionLogic.ts';

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const hookSecret = Deno.env.get('SEND_SMS_HOOK_SECRET') ?? '';
  const msg91AuthKey = Deno.env.get('MSG91_AUTH_KEY') ?? '';
  const msg91TemplateId = Deno.env.get('MSG91_TEMPLATE_ID') ?? '';

  if (!hookSecret || !msg91AuthKey || !msg91TemplateId) {
    return Response.json(
      { error: 'MSG91 SMS provider is not configured yet.' },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  const headers = Object.fromEntries(req.headers.entries());

  try {
    const cleanSecret = hookSecret.replace(/^v1,whsec_/, '');
    const wh = new Webhook(cleanSecret);
    const verified = wh.verify(rawBody, headers) as {
      user?: { phone?: unknown };
      sms?: { otp?: unknown };
    };

    const validated = validateSmsHookPayload(verified);
    if (!validated.ok) {
      return Response.json({ error: validated.reason }, { status: 400 });
    }

    const res = await fetch('https://control.msg91.com/api/v5/flow/', {
      method: 'POST',
      headers: {
        authkey: msg91AuthKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        template_id: msg91TemplateId,
        recipients: [
          {
            mobiles: validated.mobileNo,
            var: validated.otp,
          },
        ],
      }),
    });

    if (!res.ok) {
      console.error('send-sms-hook: upstream MSG91 HTTP error', res.status);
      return Response.json({ error: 'SMS delivery failed upstream.' }, { status: 502 });
    }

    return Response.json({ ok: true });
  } catch (err) {
    console.error('send-sms-hook: verification failed', err instanceof Error ? err.message : 'unknown');
    return Response.json({ error: 'SMS hook verification failed' }, { status: 401 });
  }
});
