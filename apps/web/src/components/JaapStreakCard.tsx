import { Link } from 'react-router-dom';
import { buildStreakShareCard, getIstDateContext, getJaapBadgeTitle, JAAP_BADGES } from '@dainikmantra/shared';
import { ShareButton } from './ShareButton';
import { useAppState } from '../context/AppStateContext';
import { useJaapStats } from '../hooks/useJaapStats';
import { useTranslation } from '../i18n';

const WEEKDAY_SHORT = {
  hi: ['र', 'सो', 'मं', 'बु', 'गु', 'शु', 'श'],
  en: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
};

/** Jaap streak, totals, last-7-days strip and badges. */
export function JaapStreakCard({ showCta = false }: { showCta?: boolean }) {
  const { language, t } = useTranslation();
  const lang = language === 'en' ? 'en' : 'hi';
  const { user } = useAppState();
  const stats = useJaapStats();
  const numberFormat = new Intl.NumberFormat('en-IN');

  const message = stats.doneToday
    ? t('streakDoneToday')
    : stats.currentStreak > 0
      ? t('streakKeepAlive', { n: stats.currentStreak })
      : t('streakStart');

  return (
    <section className="app-card-highlight streak-card" aria-labelledby="streak-title">
      <div className="streak-head">
        <div>
          <h2 id="streak-title" className="app-title">
            {t('streakTitle')}
          </h2>
          <p className="app-muted streak-message">{message}</p>
        </div>
        <div className={`streak-flame ${stats.currentStreak > 0 ? 'is-lit' : ''}`} aria-label={`${stats.currentStreak} ${t('streakCurrentLabel')}`}>
          <span aria-hidden="true">🔥</span>
          <strong>{stats.currentStreak}</strong>
          <small>{t('streakCurrentLabel')}</small>
        </div>
      </div>

      <div className="streak-stats">
        <div>
          <strong>{stats.bestStreak}</strong>
          <span>{t('streakBestLabel')}</span>
        </div>
        <div>
          <strong>{numberFormat.format(stats.totalCount)}</strong>
          <span>{t('streakTotalLabel')}</span>
        </div>
        <div>
          <strong>{stats.activeDays}</strong>
          <span>{t('streakDaysLabel')}</span>
        </div>
      </div>

      <p className="app-muted streak-subhead">{t('streakLast7')}</p>
      <ol className="streak-week">
        {stats.last7.map((d, i) => {
          const weekday = new Date(`${d.dateKey}T00:00:00Z`).getUTCDay();
          const isToday = i === stats.last7.length - 1;
          return (
            <li
              key={d.dateKey}
              className={`${d.count > 0 ? 'is-done' : ''} ${isToday ? 'is-today' : ''}`}
              title={`${d.dateKey}: ${d.count}`}
            >
              <span className="streak-dot">{d.count > 0 ? '✓' : ''}</span>
              <span className="streak-day">{WEEKDAY_SHORT[lang][weekday]}</span>
            </li>
          );
        })}
      </ol>

      <p className="app-muted streak-subhead">{t('streakBadgesTitle')}</p>
      <ul className="streak-badges">
        {JAAP_BADGES.map((b) => {
          const earned = stats.earnedBadgeIds.includes(b.id);
          return (
            <li key={b.id} className={earned ? 'is-earned' : undefined} title={earned ? undefined : t('streakBadgeLocked')}>
              <span aria-hidden="true">{b.icon}</span> {getJaapBadgeTitle(b, lang)}
            </li>
          );
        })}
      </ul>

      {stats.nextBadge && (
        <div className="streak-next">
          <span className="app-muted">
            {t('streakNextBadge', { badge: `${stats.nextBadge.badge.icon} ${getJaapBadgeTitle(stats.nextBadge.badge, lang)}` })}
          </span>
          <div className="streak-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(stats.nextBadge.progress * 100)}>
            <div style={{ width: `${Math.max(4, stats.nextBadge.progress * 100)}%` }} />
          </div>
        </div>
      )}

      {(showCta || !user || stats.currentStreak > 0) && (
        <div className="streak-foot">
          {stats.currentStreak > 0 && (
            <ShareButton getModel={() => buildStreakShareCard(stats, getIstDateContext().isoDateIst, lang)} />
          )}
          {showCta && (
            <Link to="/jaap" className="btn btn-primary btn-sm">
              {t('streakStartJaapBtn')}
            </Link>
          )}
          {!user && <span className="app-muted">{t('streakGuestNote')}</span>}
        </div>
      )}
    </section>
  );
}
