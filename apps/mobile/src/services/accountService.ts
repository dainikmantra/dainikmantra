import { translateActive } from '@dainikmantra/shared';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

/**
 * Permanently deletes the signed-in user's account through the `delete-account` Edge Function,
 * then clears the local session. The server identifies the user from the access token only.
 */
export async function deleteMyAccount(): Promise<{ ok: boolean; message: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: translateActive('deleteAccountFailed') };
  }
  try {
    const { error } = await supabase.functions.invoke('delete-account', {
      body: { confirm: 'DELETE' },
    });
    if (error) {
      const status = (error as { context?: { status?: number } }).context?.status;
      return {
        ok: false,
        message: translateActive(
          status === 409 ? 'deleteAccountSubscriptionActive' : 'deleteAccountFailed'
        ),
      };
    }
  } catch {
    return { ok: false, message: translateActive('deleteAccountFailed') };
  }
  // The account no longer exists, so only the session stored on this device needs clearing.
  await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
  return { ok: true, message: translateActive('deleteAccountDone') };
}
