import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Heart, LogIn, LogOut, RefreshCw, Sparkles, User } from 'lucide-react';
import { RASHIFAL_LIST, type JaapSessionRecord, type RashiKey } from '@dainikmantra/shared';
import { useAppState } from '../context/AppStateContext';
import { useDevotionalContent } from '../context/ContentContext';
import { fetchJaapHistoryPage } from '../services/userSyncService';

const HISTORY_PAGE_SIZE = 5;

export function ProfilePage() {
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
  const [langInput, setLangInput] = useState<'hi' | 'en'>(user?.preferredLanguage ?? 'hi');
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
      setLangInput(user.preferredLanguage);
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
      preferredLanguage: langInput,
      selectedRashi,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleRequestPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermissionState('unsupported');
      setReminderSavedNotice('यह ब्राउज़र पुश सूचना का समर्थन नहीं करता; मोबाइल ऐप (Phase 6) में यह सुविधा उपलब्ध होगी।');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setPermissionState(result);
      setReminderSavedNotice(
        result === 'granted'
          ? 'सूचना अनुमति प्राप्त हुई। रिमाइंडर प्राथमिकताएँ स्थानीय रूप से सहेजी गई हैं।'
          : 'सूचना अनुमति अस्वीकृत या विलंबित है — बिना आपकी अनुमति के कोई सूचना नहीं भेजी जाएगी।'
      );
    } catch {
      setReminderSavedNotice('सूचना अनुमति जांचने में त्रुटि हुई।');
    }
  };

  return (
    <div className="page-section">
      <div className="container" style={{ maxWidth: 940 }}>
        <div className="section-header">
          <div>
            <span className="badge">साधक प्रोफ़ाइल, प्राथमिकताएँ एवं रिमाइंडर</span>
            <h1 className="section-title" style={{ marginTop: 10 }}>
              मेरा प्रोफ़ाइल (User Profile)
            </h1>
          </div>
          {user ? (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {pendingSyncCount > 0 && (
                <button type="button" className="btn btn-soft btn-sm" onClick={() => void syncPendingNow()}>
                  <RefreshCw size={15} /> ऑफ़लाइन जप सिंक ({pendingSyncCount})
                </button>
              )}
              <button type="button" className="btn btn-outline btn-sm" onClick={() => void logoutSession()}>
                <LogOut size={16} /> Logout
              </button>
            </div>
          ) : (
            <Link to="/auth" className="btn btn-primary btn-sm">
              <LogIn size={16} /> Login / Register
            </Link>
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
                {user ? user.fullName : 'अतिथि साधक (Guest Visitor)'}
              </h2>
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.94rem' }}>
                {user
                  ? user.email
                  : 'पसंदीदा मंत्र, जप सत्र, राशि और रिमाइंडर सेटिंग्स अभी आपके ब्राउज़र में सहेजी जा रही हैं।'}
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="grid-3" style={{ alignItems: 'end' }}>
            {user && (
              <div>
                <label htmlFor="profile-name" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                  नाम (Name)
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

            <div>
              <label htmlFor="profile-rashi" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                मेरी राशि (Zodiac Sign)
              </label>
              <select
                id="profile-rashi"
                className="select-field"
                value={selectedRashi}
                onChange={(e) => setSelectedRashi(e.target.value as RashiKey)}
              >
                {RASHIFAL_LIST.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.symbol} {r.nameHindi} ({r.nameEnglish})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="profile-lang" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                पसंदीदा भाषा (Language)
              </label>
              <select
                id="profile-lang"
                className="select-field"
                value={langInput}
                onChange={(e) => setLangInput(e.target.value as 'hi' | 'en')}
              >
                <option value="hi">हिंदी / संस्कृत (Hindi)</option>
                <option value="en">English + Sanskrit</option>
              </select>
            </div>

            <div>
              <button type="submit" className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                प्राथमिकताएँ सहेजें
              </button>
            </div>
          </form>

          {savedNotice && (
            <div style={{ marginTop: 12, color: 'var(--color-success)', fontWeight: 600 }}>
              प्राथमिकताएँ सुरक्षित रूप से सहेजी गईं।
            </div>
          )}
        </div>

        {/* Daily Reminders Frontend Preparation */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <h2 style={{ margin: 0, fontSize: '1.22rem', color: 'var(--color-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell size={20} /> दैनिक पूजा एवं मंत्र रिमाइंडर (Daily Reminders — Local Demo)
            </h2>
            <span className="badge badge-soft">
              अनुमति स्थिति: {permissionState}
            </span>
          </div>

          <p className="font-hindi" style={{ margin: '0 0 16px', fontSize: '0.94rem', color: 'var(--color-text-muted)' }}>
            बिना आपकी स्पष्ट अनुमति के कभी कोई सूचना (Notification) नहीं भेजी जाएगी। समय भारतीय मानक समय (IST) के अनुसार सहेजा जाता है; मोबाइल पुश सेवा Phase 5/6 में जुड़ेगी।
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
                  updateReminderPrefs({ dailyPoojaEnabled: e.target.checked });
                  setReminderSavedNotice('दैनिक पूजा रिमाइंडर सेटिंग अपडेट की गई।');
                }}
              />
              <span className="font-hindi" style={{ fontWeight: 600 }}>दैनिक पूजा रिमाइंडर</span>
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
                  updateReminderPrefs({ dailyMantraEnabled: e.target.checked });
                  setReminderSavedNotice('दैनिक मंत्र जप रिमाइंडर सेटिंग अपडेट की गई।');
                }}
              />
              <span className="font-hindi" style={{ fontWeight: 600 }}>दैनिक मंत्र जप रिमाइंडर</span>
            </label>

            <div>
              <label htmlFor="reminder-time" style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, marginBottom: 4 }}>
                पसंदीदा समय (IST)
              </label>
              <input
                id="reminder-time"
                type="time"
                className="input-field"
                value={reminderPrefs.preferredTime}
                onChange={(e) => {
                  updateReminderPrefs({ preferredTime: e.target.value });
                  setReminderSavedNotice('पसंदीदा रिमाइंडर समय सहेजा गया।');
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleRequestPermission}>
              सूचना अनुमति जांचें / अनुमति दें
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
              <Heart size={19} /> पसंदीदा मंत्र ({favoriteMantras.length})
            </h2>
            {favoriteMantras.length === 0 ? (
              <p className="font-hindi" style={{ color: 'var(--color-text-muted)' }}>
                अभी कोई मंत्र पसंदीदा में नहीं जोड़ा गया है।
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
                      <div style={{ fontWeight: 700, color: 'var(--color-secondary)' }}>{m.titleHindi}</div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>{m.deityHindi}</div>
                    </div>
                    <Link to={`/jaap/${m.slug}`} className="btn btn-outline btn-sm">
                      <Sparkles size={15} /> जप
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h2 style={{ margin: '0 0 14px', fontSize: '1.2rem', color: 'var(--color-secondary)' }}>
              मेरा जप इतिहास ({Math.max(jaapHistory.length, cloudHistory.totalCount)})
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
                    जप इतिहास लोड हो रहा है...
                  </p>
                );
              }
              if (displayItems.length === 0) {
                return (
                  <p className="font-hindi" style={{ color: 'var(--color-text-muted)' }}>
                    अभी कोई जप सत्र दर्ज नहीं है। जप काउंटर पर 11, 21, 51 या 108 जप पूर्ण करें।
                  </p>
                );
              }
              return (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {displayItems.map((item) => (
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
                          <strong>{item.mantraTitleHindi}</strong> ({item.completedCount}/{item.targetCount})
                        </span>
                        <span style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>{item.dateIst}</span>
                      </div>
                    ))}
                  </div>
                  {totalPages > 1 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        disabled={historyPage <= 1}
                        onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                      >
                        पिछला
                      </button>
                      <span style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                        पृष्ठ {historyPage} / {totalPages}
                      </span>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        disabled={historyPage >= totalPages}
                        onClick={() => setHistoryPage((p) => Math.min(totalPages, p + 1))}
                      >
                        अगला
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
