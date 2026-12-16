import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Smartphone,
  Undo2,
} from 'lucide-react';
import { BRAND } from '@dainikmantra/shared';
import { CircularProgress } from '../components/CircularProgress';
import { useAppState } from '../context/AppStateContext';
import { useDevotionalContent } from '../context/ContentContext';

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function JaapCounterPage() {
  const { mantraSlug } = useParams<{ mantraSlug?: string }>();
  const { mantras, getMantraBySlug } = useDevotionalContent();
  const {
    user,
    syncNotice,
    pendingSyncCount,
    activeJaap,
    jaapHistory,
    wasSessionRestored,
    vibrationEnabled,
    setActiveJaapMantra,
    setActiveJaapTarget,
    incrementJaap,
    undoJaap,
    resetJaap,
    pauseJaap,
    resumeJaap,
    startFreshJaapRound,
    toggleVibration,
    dismissRestoredNotice,
  } = useAppState();

  const [customTargetInput, setCustomTargetInput] = useState('');
  const [customTargetError, setCustomTargetError] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [displaySeconds, setDisplaySeconds] = useState(activeJaap.elapsedSeconds);

  useEffect(() => {
    if (mantraSlug) {
      const found = getMantraBySlug(mantraSlug);
      if (found) {
        setActiveJaapMantra(found.slug, found.suggestedCount);
      }
    }
  }, [mantraSlug, getMantraBySlug, setActiveJaapMantra]);

  // Live timer update while chanting is active
  useEffect(() => {
    const computeNow = () => {
      if (activeJaap.isPaused || !activeJaap.lastResumedAtMs) {
        setDisplaySeconds(activeJaap.elapsedSeconds);
      } else {
        const delta = Math.max(0, Math.round((Date.now() - activeJaap.lastResumedAtMs) / 1000));
        setDisplaySeconds(activeJaap.elapsedSeconds + delta);
      }
    };
    computeNow();

    if (activeJaap.isPaused || !activeJaap.lastResumedAtMs || activeJaap.isCompleted) {
      return;
    }
    const timer = window.setInterval(computeNow, 1000);
    return () => window.clearInterval(timer);
  }, [activeJaap.elapsedSeconds, activeJaap.isCompleted, activeJaap.isPaused, activeJaap.lastResumedAtMs]);

  const currentMantra =
    getMantraBySlug(activeJaap.mantraSlug) ?? mantras[0];

  const isTargetReached = activeJaap.count >= activeJaap.target;
  const vibrationSupported =
    typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

  const handleCustomTargetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number.parseInt(customTargetInput, 10);
    if (Number.isNaN(num) || num < 1 || num > 10008) {
      setCustomTargetError('कृपया 1 से 10008 के बीच मान्य जप संख्या लिखें।');
      return;
    }
    setCustomTargetError(null);
    setActiveJaapTarget(num);
    setCustomTargetInput('');
  };

  return (
    <div className="page-section">
      <div className="container" style={{ maxWidth: 960 }}>
        <div className="section-header">
          <div>
            <span className="badge">
              इंटरैक्टिव मंत्र जप साधना • {user ? 'क्लाउड व स्थानीय सिंक सक्रिय' : 'अतिथि स्थानीय सत्र'}
              {pendingSyncCount > 0 ? ` • ${pendingSyncCount} ऑफ़लाइन कतार` : ''}
            </span>
            <h1 className="section-title" style={{ marginTop: 10 }}>
              मंत्र जप काउंटर (Jaap Counter)
            </h1>
            <p className="section-subtitle">
              मंत्र चुनें, जप लक्ष्य तय करें और एकाग्र मन से जप गणना करें
            </p>
            {syncNotice && (
              <div className="notice-box font-hindi" style={{ marginTop: 10, padding: '8px 12px' }}>
                {syncNotice}
              </div>
            )}
          </div>
          <Link to={`/mantras/${currentMantra.slug}`} className="btn btn-soft btn-sm">
            मंत्र विवरण देखें
          </Link>
        </div>

        {/* Restored Interrupted Session Banner */}
        {wasSessionRestored && activeJaap.count > 0 && (
          <div
            className="notice-box"
            role="status"
            style={{
              marginBottom: 20,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <span className="font-hindi">
              आपका पिछला अधूरा सत्र (<strong>{currentMantra.titleHindi}</strong>: {activeJaap.count}/{activeJaap.target}) पुनर्स्थापित किया गया है।
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={resumeJaap}>
                <Play size={15} /> जप जारी रखें (Resume)
              </button>
              <button type="button" className="btn btn-soft btn-sm" onClick={dismissRestoredNotice}>
                ठीक है
              </button>
            </div>
          </div>
        )}

        {/* Mantra Selector + Display */}
        <div className="card" style={{ marginBottom: 24 }}>
          <label
            htmlFor="jaap-mantra-select"
            style={{ display: 'block', fontWeight: 700, marginBottom: 8, color: 'var(--color-secondary)' }}
          >
            जप के लिए मंत्र चुनें:
          </label>
          <select
            id="jaap-mantra-select"
            className="select-field"
            value={currentMantra.slug}
            onChange={(e) => {
              const selected = getMantraBySlug(e.target.value);
              if (selected) setActiveJaapMantra(selected.slug, selected.suggestedCount);
            }}
            style={{ marginBottom: 18 }}
          >
            {mantras.map((m) => (
              <option key={m.id} value={m.slug}>
                {m.titleHindi} ({m.deityHindi})
              </option>
            ))}
          </select>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            <h2 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--color-secondary)' }}>
              {currentMantra.titleHindi}
            </h2>
            <span className="badge badge-soft">{currentMantra.deityHindi}</span>
          </div>

          <div className="sanskrit-callout" style={{ marginBottom: 14 }}>
            <p className="sanskrit-callout-text">{currentMantra.sanskritDevanagari}</p>
          </div>

          <p className="font-hindi" style={{ margin: '0 0 6px', fontSize: '1rem' }}>
            <strong>उच्चारण:</strong> {currentMantra.hindiPronunciation}
          </p>
          <p className="font-hindi" style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.96rem' }}>
            <strong>अर्थ:</strong> {currentMantra.hindiMeaning}
          </p>
        </div>

        {/* Interactive Counter Card */}
        <div className="card" style={{ textAlign: 'center', marginBottom: 24 }}>
          {/* Target Presets */}
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontWeight: 600, marginBottom: 10, color: 'var(--color-text-muted)' }}>
              जप लक्ष्य (Target Repetitions):
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginBottom: 12 }}>
              {BRAND.jaapPresets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setActiveJaapTarget(preset)}
                  className={`btn btn-sm ${activeJaap.target === preset ? 'btn-secondary' : 'btn-soft'}`}
                >
                  {preset} बार
                </button>
              ))}
            </div>
            <form
              onSubmit={handleCustomTargetSubmit}
              style={{ display: 'flex', justifyContent: 'center', gap: 8, maxWidth: 320, marginInline: 'auto' }}
            >
              <input
                type="number"
                min={1}
                max={10008}
                className="input-field"
                placeholder="कस्टम लक्ष्य (1–10008)"
                value={customTargetInput}
                onChange={(e) => setCustomTargetInput(e.target.value)}
                aria-label="Custom repetition target"
              />
              <button type="submit" className="btn btn-outline btn-sm">
                सेट करें
              </button>
            </form>
            {customTargetError && (
              <div style={{ color: 'var(--color-error)', fontSize: '0.86rem', marginTop: 6 }}>
                {customTargetError}
              </div>
            )}
          </div>

          {/* Duration & Status Pill */}
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
            <span className="badge badge-soft">
              <Clock size={14} /> अवधि: {formatDuration(displaySeconds)}
            </span>
            {activeJaap.isPaused && (
              <span className="badge" style={{ backgroundColor: '#FFF3E0', color: '#B26A00' }}>
                विराम सक्रिय (Paused)
              </span>
            )}
          </div>

          {/* Circular Progress + Tap Button */}
          <div style={{ marginBlock: 18 }}>
            <CircularProgress value={activeJaap.count} max={activeJaap.target} size={250} strokeWidth={12}>
              <button
                type="button"
                className="jaap-tap-button"
                disabled={activeJaap.isPaused}
                onClick={() => incrementJaap(currentMantra.titleHindi)}
                aria-label={`Count Jaap (${activeJaap.count} of ${activeJaap.target})`}
                style={{
                  opacity: activeJaap.isPaused ? 0.65 : 1,
                  cursor: activeJaap.isPaused ? 'not-allowed' : 'pointer',
                }}
              >
                <span style={{ fontSize: '2.7rem', fontWeight: 700, lineHeight: 1 }}>
                  {activeJaap.count}
                </span>
                <span style={{ fontSize: '0.95rem', opacity: 0.92, marginTop: 4 }}>
                  / {activeJaap.target}
                </span>
                <span className="font-hindi" style={{ fontSize: '0.86rem', marginTop: 6, fontWeight: 600 }}>
                  {activeJaap.isPaused ? 'विराम (Paused)' : 'जप स्पर्श करें'}
                </span>
              </button>
            </CircularProgress>
          </div>

          {/* Completion Summary Card */}
          {isTargetReached && (
            <div
              role="status"
              style={{
                maxWidth: 520,
                margin: '0 auto 20px',
                padding: 18,
                borderRadius: 'var(--radius-md)',
                backgroundColor: '#EDF7ED',
                border: '1px solid #B7DFB9',
                color: '#1F5E24',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '1.08rem', marginBottom: 8 }}>
                <CheckCircle2 size={22} />
                शुभ साधना! आपका {activeJaap.target} जप का लक्ष्य पूर्ण हुआ।
              </div>
              <div className="font-hindi" style={{ fontSize: '0.94rem', marginBottom: 12 }}>
                <strong>मंत्र:</strong> {currentMantra.titleHindi} • <strong>पूर्ण गणना:</strong> {activeJaap.count} / {activeJaap.target} • <strong>अवधि:</strong> {formatDuration(displaySeconds)}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={startFreshJaapRound}>
                  <Sparkles size={15} /> नया चक्र प्रारंभ करें
                </button>
                <Link to={`/mantras/${currentMantra.slug}`} className="btn btn-outline btn-sm">
                  मंत्र अर्थ देखें
                </Link>
              </div>
            </div>
          )}

          {/* Controls: Pause/Resume, Undo, Reset with confirm, Vibration */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
            {activeJaap.count > 0 && !isTargetReached && (
              activeJaap.isPaused ? (
                <button type="button" className="btn btn-primary btn-sm" onClick={resumeJaap}>
                  <Play size={16} /> Resume (जारी रखें)
                </button>
              ) : (
                <button type="button" className="btn btn-outline btn-sm" onClick={pauseJaap}>
                  <Pause size={16} /> Pause (विराम)
                </button>
              )
            )}

            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={undoJaap}
              disabled={activeJaap.count === 0}
            >
              <Undo2 size={17} />
              Undo (1 घटाएँ)
            </button>

            {!confirmingReset ? (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setConfirmingReset(true)}
                disabled={activeJaap.count === 0}
              >
                <RotateCcw size={17} />
                Reset
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    resetJaap();
                    setConfirmingReset(false);
                  }}
                >
                  हाँ, रीसेट करें
                </button>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => setConfirmingReset(false)}
                >
                  रद्द करें
                </button>
              </div>
            )}

            <button
              type="button"
              className={`btn btn-sm ${vibrationEnabled ? 'btn-secondary' : 'btn-soft'}`}
              onClick={toggleVibration}
              aria-pressed={vibrationEnabled}
              title={vibrationSupported ? 'Toggle mobile vibration feedback' : 'Vibration unsupported on this device'}
            >
              <Smartphone size={16} />
              कंपन: {vibrationEnabled ? 'On' : 'Off'}
            </button>
          </div>
        </div>

        {/* Local Demo Session History */}
        <div className="card">
          <h2 style={{ margin: '0 0 12px', fontSize: '1.2rem', color: 'var(--color-secondary)' }}>
            जप सत्र इतिहास (Session History — Local Persistence)
          </h2>
          {jaapHistory.length === 0 ? (
            <p className="font-hindi" style={{ margin: 0, color: 'var(--color-text-muted)' }}>
              अभी तक कोई जप सत्र सहेजा नहीं गया है। लक्ष्य पूर्ण होने पर (या मंत्र बदलने पर अधूरा सत्र) यहाँ दर्ज होगा।
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {jaapHistory.slice(0, 10).map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--color-bg)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--color-secondary)' }}>
                      {item.mantraTitleHindi}
                    </div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                      जप: {item.completedCount} / {item.targetCount} • अवधि: {formatDuration(item.durationSeconds)} • {item.dateIst} (IST)
                    </div>
                  </div>
                  <span className={`badge ${item.status === 'completed' ? 'badge-verified' : 'badge-soft'}`}>
                    {item.status === 'completed' ? 'पूर्ण (Completed)' : 'अधूरा (Saved)'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
