import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Globe, ShieldCheck, Trash2, UserCircle2 } from 'lucide-react';
import { LanguageSelector } from '../components/LanguageSelector';
import { useAppState } from '../context/AppStateContext';
import { useTranslation } from '../i18n';

export function SettingsPage() {
  const { t } = useTranslation();
  const {
    user,
    reminderPrefs,
    updateReminderPrefs,
    vibrationEnabled,
    toggleVibration,
    deleteAccount,
  } = useAppState();

  const [notice, setNotice] = useState<string | null>(null);

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    setDeleting(true);
    const res = await deleteAccount();
    setDeleting(false);
    setConfirmingDelete(false);
    setNotice(res.message);
    window.scrollTo({ top: 0 });
  };

  const handleLanguageChanged = () => {
    setNotice(t('languageUpdatedInstant'));
  };

  const handleToggleReminder = async (
    field: 'dailyPoojaEnabled' | 'dailyMantraEnabled',
    checked: boolean
  ) => {
    await updateReminderPrefs({ [field]: checked });
    setNotice(t('settingsNotificationsSaved'));
  };

  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: 860, display: 'grid', gap: 22 }}>
        <div className="section-header" style={{ textAlign: 'left', marginBottom: 4 }}>
          <span className="badge">{t('settingsTitle')}</span>
          <h1 className="section-title" style={{ marginTop: 10 }}>
            {t('settingsTitle')}
          </h1>
          <p className="section-subtitle" style={{ marginInline: 0 }}>
            {t('settingsSubtitle')}
          </p>
        </div>

        {notice && (
          <div className="notice-box" role="status" aria-live="polite">
            {notice}
          </div>
        )}

        {/* Language Section */}
        <article className="card" style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Globe size={20} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            <h2 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--color-secondary)' }}>
              {t('settingsMenuLanguage')}
            </h2>
          </div>
          <LanguageSelector onSelect={handleLanguageChanged} />
        </article>

        {/* Notifications & Jaap Haptics */}
        <article className="card" style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bell size={20} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            <h2 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--color-secondary)' }}>
              {t('settingsMenuNotifications')}
            </h2>
          </div>
          <p className="font-hindi" style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
            {t('webRemindersAndroidNote')}
          </p>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              cursor: 'pointer',
            }}
          >
            <span>{t('profilePoojaReminder')}</span>
            <input
              type="checkbox"
              checked={reminderPrefs.dailyPoojaEnabled}
              onChange={(e) => void handleToggleReminder('dailyPoojaEnabled', e.target.checked)}
            />
          </label>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              cursor: 'pointer',
            }}
          >
            <span>{t('profileMantraReminder')}</span>
            <input
              type="checkbox"
              checked={reminderPrefs.dailyMantraEnabled}
              onChange={(e) => void handleToggleReminder('dailyMantraEnabled', e.target.checked)}
            />
          </label>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              cursor: 'pointer',
            }}
          >
            <span>{t('settingsVibrationLabel')}</span>
            <input
              type="checkbox"
              checked={vibrationEnabled}
              onChange={() => {
                toggleVibration();
                setNotice(t('settingsVibrationSaved'));
              }}
            />
          </label>
        </article>

        {/* Account & Privacy Grid */}
        <div className="grid-2" style={{ gap: 18 }}>
          <article className="card" style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <UserCircle2 size={20} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
              <h2 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--color-secondary)' }}>
                {t('settingsMenuAccount')}
              </h2>
            </div>
            <p style={{ margin: 0, fontSize: '0.94rem', color: 'var(--color-text-muted)' }}>
              {user ? `${user.fullName} (${user.email})` : t('profileGuestWebDesc')}
            </p>
            <div>
              <Link
                to={user ? '/profile' : '/auth'}
                className="btn btn-outline btn-sm"
              >
                {user ? t('settingsOpenProfileBtn') : t('navLoginRegister')}
              </Link>
            </div>
          </article>

          <article className="card" style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ShieldCheck size={20} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
              <h2 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--color-secondary)' }}>
                {t('settingsMenuPrivacy')}
              </h2>
            </div>
            <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
              {t('settingsPrivacyDesc')}
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/privacy" className="btn btn-soft btn-sm">
                {t('settingsMenuPrivacy')}
              </Link>
              <Link to="/terms" className="btn btn-soft btn-sm">
                {t('footerInfoHeading')}
              </Link>
            </div>
          </article>
        </div>

        {/* Account deletion */}
        {user && (
          <article className="card" style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Trash2 size={20} style={{ color: 'var(--color-secondary)' }} aria-hidden="true" />
              <h2 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--color-secondary)' }}>
                {confirmingDelete ? t('deleteAccountConfirmTitle') : t('deleteAccountTitle')}
              </h2>
            </div>
            <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
              {t('deleteAccountDesc')}
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {confirmingDelete ? (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={deleting}
                    onClick={() => void handleDeleteAccount()}
                  >
                    {deleting ? t('deleteAccountWorking') : t('deleteAccountConfirmBtn')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={deleting}
                    onClick={() => setConfirmingDelete(false)}
                  >
                    {t('cancel')}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setConfirmingDelete(true)}
                >
                  {t('deleteAccountBtn')}
                </button>
              )}
            </div>
          </article>
        )}
      </div>
    </section>
  );
}
