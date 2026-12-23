# DainikMantra Supabase Edge Functions (Architecture Scaffolds)

These functions prepare the production-grade backend architecture for:
1. **Option B ₹1 UPI AutoPay Mandate Authorization + Automated ₹1 Refund + 2-Day Free Trial + ₹999/month Razorpay Subscriptions**
   - `razorpay-create-subscription`
   - `razorpay-verify-payment`
   - `razorpay-webhook`
   - `razorpay-cancel-subscription`
2. **MSG91 + TRAI DLT Custom SMS Delivery Hook**
   - `send-sms-hook`

> **Current Status:** Scaffolds prepared in version control only. **NOT deployed or connected to live/test Razorpay or MSG91 credentials yet**, pending your credential configuration (`supabase secrets set`) and Test Mode verification approval.

3. **Account deletion**
   - `delete-account`: deletes the signed-in user's own account. It needs no extra secrets, and the delete button in both apps works only after it is deployed (`supabase functions deploy delete-account`).

## Required Edge Function Secrets (Set Later When Approved)
- `RAZORPAY_KEY_ID` (Test Mode `rzp_test_...`)
- `RAZORPAY_KEY_SECRET` (Test Mode secret — never expose to mobile/web clients)
- `RAZORPAY_WEBHOOK_SECRET`
- `RAZORPAY_PLAN_ID` (₹999/month plan ID)
- `RAZORPAY_MODE=test`
- `MSG91_AUTH_KEY`, `MSG91_TEMPLATE_ID`, `MSG91_SENDER_ID`, `SEND_SMS_HOOK_SECRET` (only when enabling MSG91 SMS)
