// Supabase Auth "Send SMS Hook" Scaffold for MSG91 + TRAI DLT (India)
// Inactive until MSG91_AUTH_KEY, MSG91_TEMPLATE_ID, and SEND_SMS_HOOK_SECRET are configured.
// Never sends fake OTPs or silently pretends delivery succeeded.
import { Webhook } from 'https://esm.sh/standardwebhooks@1.0.0';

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
      user: { phone: string };
      sms: { otp: string };
    };

    const mobileNo = verified.user.phone.replace(/^\+/, '');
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
            mobiles: mobileNo,
            var: verified.sms.otp,
          },
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return Response.json({ error: `MSG91 error: ${errText}` }, { status: 502 });
    }

    return Response.json({ ok: true });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : 'SMS hook verification failed' },
      { status: 401 }
    );
  }
});
