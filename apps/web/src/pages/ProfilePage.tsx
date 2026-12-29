import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Heart, LogIn, LogOut, RefreshCw, Settings, Sparkles, User } from 'lucide-react';
import {
  getMantraDeityName,
  getMantraTitle,
  FEATURES,
  getRashiName,
  RASHIFAL_LIST,
  SUPPORTED_LANGUAGES,
  type AppLanguage,
  type JaapSessionRecord,
  type RashiKey,
} from '@dainikmantra/shared';
import { useAppState } from '../context/AppStateContext';
import { useDevotionalContent } from '../context/ContentContext';
import { useTranslation } from '../i18n';
import { JaapStreakCard } from '../components/JaapStreakCard';
import { maskIndianPhone } from '../services/authService';
import { fetchJaapHistoryPage } from '../services/userSyncService';

const HISTORY_PAGE_SIZE = 5;

export function ProfilePage() {
  const { language, setLanguage, t } = useTranslation();
  const {
    user,
    syncNotice,
    pendingSyncCount,
    selectedRashi,
    favoriteSlugs,
    jaapHistory,
    reminderPrefs,
    updatePreferences,
    setSelectedRashi,
    updateReminderPrefs,
    logoutSession,
    syncPendingNow,
  } = useAppState();
  const { getMantraBySlug } = useDevotionalContent();

  const [nameInput, setNameInput] = useState(user?.fullName ?? '');
  const [savedNotice, setSavedNotice] = useState(false);
  const [reminderSavedNotice, setReminderSavedNotice] = useState<string | null>(null);
  const [historyPage, setHistoryPage] = useState(1);
  const [cloudHistory, setCloudHistory] = useState<{ items: JaapSessionRecord[]; totalCount: number; loading: boolean }>({
    items: [],
    totalCount: 0,
    loading: false,
  });

  useEffect(() => {
    if (user) {
      setNameInput(user.fullName);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setCloudHistory((prev) => ({ ...prev, loading: true }));
    void fetchJaapHistoryPage(user.id, historyPage, HISTORY_PAGE_SIZE).then((res) => {
      if (!active) return;
      if (!res.error) {
        setCloudHistory({ items: res.items, totalCount: res.totalCount, loading: false });
      } else {
        setCloudHistory((prev) => ({ ...prev, loading: false }));
      }
    });
    return () => {
      active = false;
    };
  }, [user, historyPage, jaapHistory.length]);
  const [permissionState, setPermissionState] = useState<string>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });

  const favoriteMantras = favoriteSlugs
    .map((slug) => getMantraBySlug(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePreferences({
      fullName: nameInput,
      preferredLanguage: language,
      selectedRashi,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleRequestPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermissionState('unsupported');
      setReminderSavedNotice(t('profilePermissionDenied'));
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setPermissionState(result);
      setReminderSavedNotice(
        result === 'granted'
          ? t('settingsNotificationsSaved')
          : t('profilePermissionDenied')
      );
    } catch {
      setReminderSavedNotice(t('profilePermissionDenied'));
    }
  };

  return (
    <div className="page-section">
      <div className="container" style={{ maxWidth: 940 }}>
        <div className="section-header">
          <div>
            <span className="badge">{t('profileWebBadge')}</span>
            <h1 className="section-title" style={{ marginTop: 10 }}>
              {t('profileWebTitle')}
            </h1>
          </div>
          {user ? (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Link to="/settings" className="btn btn-soft btn-sm">
                <Settings size={15} /> {t('settingsTitle')}
              </Link>
              {FEATURES.paidSubscriptions && (
                <Link to="/subscription" className="btn btn-outline btn-sm">
                  {t('profileSubscriptionTitle')}
                </Link>
              )}
              {pendingSyncCount > 0 && (
                <button type="button" className="btn btn-soft btn-sm" onClick={() => void syncPendingNow()}>
                  <RefreshCw size={15} /> {t('profileSyncOfflineJaap', { count: pendingSyncCount })}
                </button>
              )}
              <button type="button" className="btn btn-outline btn-sm" onClick={() => void logoutSession()}>
                <LogOut size={16} /> {t('profileLogoutBtn')}
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Link to="/settings" className="btn btn-soft btn-sm">
                <Settings size={15} /> {t('settingsTitle')}
              </Link>
              <Link to="/auth" className="btn btn-primary btn-sm">
                <LogIn size={16} /> {t('navLoginRegister')}
              </Link>
            </div>
          )}
        </div>

        {syncNotice && (
          <div className="notice-box font-hindi" style={{ marginBottom: 18 }}>
            {syncNotice}
          </div>
        )}

        {/* Account Summary & Language/Rashi Preferences */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16, marginBottom: 18 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                backgroundColor: 'var(--color-accent-soft)',
                border: '2px solid var(--color-accent)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-secondary)',
              }}
            >
              <User size={30} />
            </div>
            <div>
              <h2 style={{ margin: 0, color: 'var(--color-secondary)' }}>
                {user ? user.fullName : t('profileGuestTitle')}
              </h2>
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.94rem' }}>
                {user ? user.email || (user.phoneNumber ? maskIndianPhone(user.phoneNumber) : '') : t('profileGuestWebDesc')}
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="grid-3" style={{ alignItems: 'end' }}>
            {user && (
              <div>
                <label htmlFor="profile-name" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                  {t('profileNameLabel')}
                </label>
                <input
                  id="profile-name"
                  type="text"
                  className="input-field"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                />
              </div>
            )}

            {FEATURES.rashifal && (
              <div>
                <label htmlFor="profile-rashi" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                  {t('profileRashiLabel')}
                </label>
                <select
                  id="profile-rashi"
                  className="select-field"
                  value={selectedRashi}
                  onChange={(e) => setSelectedRashi(e.target.value as RashiKey)}
                >
                  {RASHIFAL_LIST.map((r) => (
                    <option key={r.key} value={r.key}>
                      {r.symbol} {getRashiName(r, language)} ({language === 'en' ? r.nameHindi : r.nameEnglish})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label htmlFor="profile-lang" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                {t('profileLanguageLabel')}
              </label>
              <select
                id="profile-lang"
                className="select-field"
                value={language}
                onChange={(e) => setLanguage(e.target.value as AppLanguage)}
              >
                {SUPPORTED_LANGUAGES.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeLabel} ({language === 'en' ? opt.subtitleEn : opt.subtitleHi})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <button type="submit" className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                {t('profileSavePrefsBtn')}
              </button>
            </div>
          </form>

          {savedNotice && (
            <div style={{ marginTop: 12, color: 'var(--color-success)', fontWeight: 600 }}>
              {t('profileSavedPrefsNotice')}
            </div>
          )}
        </div>

        {/* Daily Reminders Frontend Preparation */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <h2 style={{ margin: 0, fontSize: '1.22rem', color: 'var(--color-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell size={20} /> {t('profileRemindersTitle')}
            </h2>
            <span className="badge badge-soft">
              {permissionState === 'granted'
                ? t('notificationPermissionGranted')
                : permissionState === 'denied'
                  ? t('notificationPermissionDenied')
                  : permissionState === 'unsupported'
                    ? t('notificationPermissionUnsupported')
                    : t('notificationPermissionDefault')}
            </span>
          </div>

          <p className="font-hindi" style={{ margin: '0 0 16px', fontSize: '0.94rem', color: 'var(--color-text-muted)' }}>
            {t('profileRemindersNote')} {t('webRemindersAndroidNote')}
          </p>

          <div className="grid-3" style={{ alignItems: 'center', marginBottom: 16 }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={reminderPrefs.dailyPoojaEnabled}
                onChange={(e) => {
                  void updateReminderPrefs({ dailyPoojaEnabled: e.target.checked });
                  setReminderSavedNotice(t('settingsNotificationsSaved'));
                }}
              />
              <span className="font-hindi" style={{ fontWeight: 600 }}>{t('profilePoojaReminder')}</span>
            </label>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={reminderPrefs.dailyMantraEnabled}
                onChange={(e) => {
                  void updateReminderPrefs({ dailyMantraEnabled: e.target.checked });
                  setReminderSavedNotice(t('settingsNotificationsSaved'));
                }}
              />
              <span className="font-hindi" style={{ fontWeight: 600 }}>{t('profileMantraReminder')}</span>
            </label>

            <div>
              <label htmlFor="reminder-time" style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, marginBottom: 4 }}>
                {t('profileReminderTime')}
              </label>
              <input
                id="reminder-time"
                type="time"
                className="input-field"
                value={reminderPrefs.preferredTime}
                onChange={(e) => {
                  void updateReminderPrefs({ preferredTime: e.target.value });
                  setReminderSavedNotice(t('settingsNotificationsSaved'));
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleRequestPermission}>
              {t('settingsMenuNotifications')}
            </button>
            {reminderSavedNotice && (
              <span className="font-hindi" style={{ fontSize: '0.9rem', color: 'var(--color-secondary)' }}>
                {reminderSavedNotice}
              </span>
            )}
          </div>
        </div>

        {/* Favorites & Jaap History */}
        <div className="grid-2">
          <div className="card">
            <h2 style={{ margin: '0 0 14px', fontSize: '1.2rem', color: 'var(--color-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Heart size={19} /> {t('profileFavMantrasTitle', { count: favoriteMantras.length })}
            </h2>
            {favoriteMantras.length === 0 ? (
              <p className="font-hindi" style={{ color: 'var(--color-text-muted)' }}>
                {t('profileFavMantrasEmpty')}
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {favoriteMantras.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--color-bg)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--color-secondary)' }}>
                        {getMantraTitle(m, language)}
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                        {getMantraDeityName(m, language)}
                      </div>
                    </div>
                    <Link to={`/jaap/${m.slug}`} className="btn btn-outline btn-sm">
                      <Sparkles size={15} /> {t('navJaap')}
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          <JaapStreakCard showCta />

          <div className="card">
            <h2 style={{ margin: '0 0 14px', fontSize: '1.2rem', color: 'var(--color-secondary)' }}>
              {t('profileJaapHistoryTitle', { count: Math.max(jaapHistory.length, cloudHistory.totalCount) })}
            </h2>
            {(() => {
              const displayItems =
                cloudHistory.items.length > 0
                  ? cloudHistory.items
                  : jaapHistory.slice((historyPage - 1) * HISTORY_PAGE_SIZE, historyPage * HISTORY_PAGE_SIZE);
              const totalCount =
                cloudHistory.totalCount > 0 ? cloudHistory.totalCount : jaapHistory.length;
              const totalPages = Math.max(1, Math.ceil(totalCount / HISTORY_PAGE_SIZE));

              if (cloudHistory.loading && displayItems.length === 0) {
                return (
                  <p className="font-hindi" style={{ color: 'var(--color-text-muted)' }}>
                    {t('loading')}
                  </p>
                );
              }
              if (displayItems.length === 0) {
                return (
                  <p className="font-hindi" style={{ color: 'var(--color-text-muted)' }}>
                    {t('profileJaapHistoryEmpty')}
                  </p>
                );
              }
              return (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {displayItems.map((item) => {
                      const linked = getMantraBySlug(item.mantraSlug);
                      const label = linked ? getMantraTitle(linked, language) : item.mantraTitleHindi;
                      return (
                        <div
                          key={item.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            padding: '10px 14px',
                            borderRadius: 'var(--radius-sm)',
                            backgroundColor: 'var(--color-bg)',
                            border: '1px solid var(--color-border)',
                          }}
                        >
                          <span>
                            <strong>{label}</strong> ({item.completedCount}/{item.targetCount})
                          </span>
                          <span style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>{item.dateIst}</span>
                        </div>
                      );
                    })}
                  </div>
                  {totalPages > 1 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        disabled={historyPage <= 1}
                        onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                      >
                        {t('previous')}
                      </button>
                      <span style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                        {t('pageOf', { page: historyPage, total: totalPages })}
                      </span>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        disabled={historyPage >= totalPages}
                        onClick={() => setHistoryPage((p) => Math.min(totalPages, p + 1))}
                      >
                        {t('next')}
                      </button>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}
