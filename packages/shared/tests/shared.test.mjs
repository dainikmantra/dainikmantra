import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const fs = require('node:fs');
const path = require('node:path');
const {
  addMinutesToClock,
  AARTI_CATALOG,
  AUDIO_LIBRARY,
  BHAKTI_AUDIO_CATEGORIES,
  BRAND,
  buildDemoHoroscopeStore,
  DEITIES,
  DEITY_IMAGE_COLLECTION,
  DEITY_IMAGES,
  DEITY_WEEKDAY_RELATIONS,
  FESTIVAL_GUIDES,
  formatSubscriptionStatusHindi,
  getAartiAudio,
  getAdjacentHoroscopeDates,
  getAudioById,
  getAvailableAudioByCategory,
  getAvailableAudioByDeity,
  getDeitiesForWeekday,
  getHoroscopeSignForDateIst,
  getIstDateContext,
  getMantraBySlug,
  getPoojaGuideByDeityId,
  getUpcomingDarshanSchedule,
  getWeekdaysForDeity,
  hasActiveSubscriptionAccess,
  MANTRA_CATEGORIES,
  MIN_NEW_PASSWORD_LENGTH,
  MUSIC_CATEGORIES,
  POOJA_GUIDES,
  RASHIFAL_LIST,
  SAMPLE_MUSIC_TRACKS,
  sanitizeDownloadFilename,
  sanitizeNextPath,
  sanitizePostgrestSearch,
  scheduleImageForIstDate,
  searchAudioLibrary,
  selectDailyDeityImage,
  setImageActiveState,
  setImageApprovalStatus,
  SPECIAL_OCCASION_SCHEDULES,
  SUPPORTED_LANGUAGES,
  translate,
  translateActive,
  setActiveLanguage,
  getActiveLanguage,
  normalizeLanguage,
  translations,
  getLegalPage,
  isLegalPageKey,
  LEGAL_PAGE_KEYS,
  VERIFIED_MANTRAS,
  WEEKDAYS,
  formatSubscriptionStatus,
  getDeityName,
  getMantraMeaning,
  getPoojaTitle,
  getRashiName,
} = require('../.test-dist/index.js');

test('IST date context resolves midnight transition accurately in Asia/Kolkata', () => {
  const utcEvening = new Date('2026-12-16T18:45:00.000Z');
  const ist = getIstDateContext(utcEvening);
  assert.equal(ist.isoDateIst, '2026-12-17');
  assert.equal(ist.weekdayKey, 'thursday');
  assert.equal(ist.weekdayHindi, 'गुरुवार');
});

test('All 7 weekdays exist and every weekday has multiple selectable deities (many-to-many)', () => {
  assert.equal(WEEKDAYS.length, 7);
  assert.ok(DEITY_WEEKDAY_RELATIONS.length >= 18);

  for (const w of WEEKDAYS) {
    const options = getDeitiesForWeekday(w.key);
    assert.ok(options.length >= 2, `Expected >=2 deities for ${w.key}, got ${options.length}`);
  }

  // Verify a deity can appear on multiple weekdays (e.g., Shiva on Monday & Saturday)
  const shivaDays = getWeekdaysForDeity('deity-shiva');
  assert.ok(shivaDays.length >= 2);
});

test('All 11 deities have complete 15-part Pooja Guides and valid linked mantras', () => {
  assert.equal(DEITIES.length, 11);
  assert.equal(POOJA_GUIDES.length, 11);

  for (const deity of DEITIES) {
    const guide = getPoojaGuideByDeityId(deity.id);
    assert.ok(guide, `Missing pooja guide for ${deity.slug}`);
    assert.ok(guide.samagriItems.length >= 3);
    assert.ok(guide.stepsHindi.length >= 3);
    assert.ok(guide.relevantMantraSlugs.length >= 1);
    assert.ok(guide.aartiInfo.titleHindi.length > 3);
    assert.ok(guide.concludingPracticesHindi.length >= 1);
    assert.ok(guide.importantNotesHindi.length > 10);
    assert.ok(guide.sourceReference.length > 5);

    for (const mSlug of guide.relevantMantraSlugs) {
      assert.ok(getMantraBySlug(mSlug), `Broken mantra link ${mSlug} in ${guide.slug}`);
    }
  }
});

test('Mantra library covers all 13 categories without duplicates and with complete metadata', () => {
  assert.equal(MANTRA_CATEGORIES.length, 13);
  assert.equal(VERIFIED_MANTRAS.length, 25);

  const ids = new Set();
  const slugs = new Set();

  for (const cat of MANTRA_CATEGORIES) {
    const inCat = VERIFIED_MANTRAS.filter((m) => m.categoryKey === cat.key);
    assert.ok(inCat.length >= 1, `Category ${cat.key} has no mantras`);
  }

  for (const m of VERIFIED_MANTRAS) {
    assert.ok(!ids.has(m.id), `Duplicate mantra id: ${m.id}`);
    assert.ok(!slugs.has(m.slug), `Duplicate mantra slug: ${m.slug}`);
    ids.add(m.id);
    slugs.add(m.slug);

    assert.ok(m.verificationStatus === 'VERIFIED' || m.verificationStatus === 'NEEDS_REVIEW');
    assert.ok(m.sanskritDevanagari.length > 3);
    assert.ok(m.hindiPronunciation.length > 3);
    assert.ok(m.wordByWordMeaningHindi.length >= 2, `Missing word meanings for ${m.slug}`);
    assert.ok(m.hindiMeaning.length > 10);
    assert.ok(m.sourceTitleHindi.length > 3);
    assert.ok(m.sourceReference.length > 5);
  }
});

test('Festival guides and Rashis are structured cleanly', () => {
  assert.equal(FESTIVAL_GUIDES.length, 8);
  assert.equal(RASHIFAL_LIST.length, 12);
  assert.equal(BRAND.colors.primary, '#E58A24');
});

test('Deity image metadata covers all 11 deities with valid files for READY portraits', () => {
  for (const deity of DEITIES) {
    const meta = DEITY_IMAGES[deity.theme];
    assert.ok(meta, `Missing image metadata for ${deity.slug}`);
    assert.equal(meta.aspectRatio, '3:4');
    assert.ok(meta.altHindi.length > 10);
    assert.ok(meta.altEnglish.length > 10);
    assert.ok(meta.licenseNote.length > 10);
    assert.equal(meta.status, 'READY', `Expected READY portrait for ${deity.slug}`);
    const webFile = path.resolve(import.meta.dirname, '../../../apps/web/public', meta.webImagePath.replace(/^\//, ''));
    const mobFile = path.resolve(import.meta.dirname, '../../../apps/mobile/assets', meta.mobileAssetKey);
    assert.ok(fs.existsSync(webFile), `Missing web portrait: ${webFile}`);
    assert.ok(fs.existsSync(mobFile), `Missing mobile portrait: ${mobFile}`);
  }
});

test('Daily image rotation is deterministic per IST day, avoids consecutive repeats, and honors festival/admin rules', () => {
  assert.equal(SPECIAL_OCCASION_SCHEDULES.length, 8);

  const baseImg = DEITY_IMAGE_COLLECTION[0];
  const secondApproved = { ...baseImg, id: 'img-shiva-02', titleHindi: 'शिव दर्शन 2', sortOrder: 2 };
  const thirdRejected = { ...baseImg, id: 'img-shiva-03', approvalStatus: 'REJECTED', sortOrder: 3 };
  const fourthFestival = {
    ...baseImg,
    id: 'img-shiva-shivratri',
    titleHindi: 'महाशिवरात्रि विशेष दर्शन',
    festivalSlug: 'maha-shivratri',
    sortOrder: 4,
  };
  const customCollection = [baseImg, secondApproved, thirdRejected, fourthFestival];

  // Same IST calendar day (morning vs night) yields the exact same image
  const istMorning = new Date('2026-12-16T01:00:00.000Z'); // 06:30 IST on Dec 16
  const istNight = new Date('2026-12-16T18:00:00.000Z');   // 23:30 IST on Dec 16
  const sel1 = selectDailyDeityImage('deity-shiva', { now: istMorning, collection: customCollection });
  const sel2 = selectDailyDeityImage('deity-shiva', { now: istNight, collection: customCollection });
  assert.equal(sel1.dateIst, '2026-12-16');
  assert.equal(sel1.image?.id, sel2.image?.id);

  // Next IST day (00:15 IST on Dec 17) picks a different image when >= 2 approved images exist
  const nextIstDay = new Date('2026-12-16T18:45:00.000Z');
  const selNext = selectDailyDeityImage('deity-shiva', { now: nextIstDay, collection: customCollection });
  assert.equal(selNext.dateIst, '2026-12-17');
  assert.notEqual(selNext.image?.id, sel1.image?.id);
  assert.notEqual(selNext.image?.id, 'img-shiva-03'); // Rejected never shown

  // Festival override takes priority over normal daily rotation
  const festSel = selectDailyDeityImage('deity-shiva', {
    now: istMorning,
    activeFestivalSlug: 'maha-shivratri',
    collection: customCollection,
  });
  assert.equal(festSel.selectionReason, 'festival_override');
  assert.equal(festSel.image?.id, 'img-shiva-shivratri');

  // Admin helpers: disable image + schedule date + upcoming schedule
  const disabled = setImageActiveState(customCollection, 'img-shiva-02', false);
  const fallbackSel = selectDailyDeityImage('deity-shiva', { now: nextIstDay, collection: disabled });
  assert.equal(fallbackSel.image?.id, 'img-shiva-01');
  assert.equal(fallbackSel.selectionReason, 'last_approved_fallback');

  const reApproved = setImageApprovalStatus(disabled, 'img-shiva-03', 'APPROVED');
  const scheduled = scheduleImageForIstDate(reApproved, 'img-shiva-03', '2026-12-20');
  const schedSel = selectDailyDeityImage('deity-shiva', {
    isoDateIstOverride: '2026-12-20',
    collection: scheduled,
  });
  assert.equal(schedSel.selectionReason, 'scheduled_date');
  assert.equal(schedSel.image?.id, 'img-shiva-03');

  const upcoming = getUpcomingDarshanSchedule('deity-shiva', 5, {
    startDate: istMorning,
    collection: customCollection,
  });
  assert.equal(upcoming.length, 5);

  // Zero approved images returns null (never unrelated deity)
  const emptySel = selectDailyDeityImage('deity-unmapped');
  assert.equal(emptySel.image, null);
  assert.equal(emptySel.selectionReason, 'none_available');
});

test('Date-wise Horoscope service serves all 12 signs for valid dates and returns null for missing dates', () => {
  const refDate = new Date('2026-12-16T10:00:00.000Z');
  const store = buildDemoHoroscopeStore(refDate);
  const todayResult = getHoroscopeSignForDateIst('2026-12-16', 'mesh', store);
  assert.ok(todayResult);
  assert.equal(todayResult.record.entries.length, 12);
  assert.equal(todayResult.record.isDemoContent, true);
  assert.equal(todayResult.item.nameHindi, 'मेष');

  const adj = getAdjacentHoroscopeDates('2026-12-16', store);
  assert.equal(adj.prevDateIst, '2026-12-15');
  assert.equal(adj.nextDateIst, null);

  // Missing/future date returns null instead of stale prediction
  const missingResult = getHoroscopeSignForDateIst('2026-12-30', 'mesh', store);
  assert.equal(missingResult, null);
});

test('Devotional Music tracks cover 6 categories, real original WAV files exist, and unavailable tracks have no fake URLs', () => {
  assert.equal(MUSIC_CATEGORIES.length, 6);
  assert.equal(SAMPLE_MUSIC_TRACKS.length, 6);

  let playableCount = 0;
  let unavailableCount = 0;
  for (const track of SAMPLE_MUSIC_TRACKS) {
    if (track.licenseStatus === 'original_public_domain') {
      playableCount++;
      assert.ok(track.audioUrl);
      const audioPath = path.resolve(import.meta.dirname, '../../../apps/web/public', track.audioUrl.replace(/^\//, ''));
      assert.ok(fs.existsSync(audioPath), `Missing audio file: ${audioPath}`);
    } else {
      unavailableCount++;
      assert.equal(track.audioUrl, undefined);
    }
  }
  assert.equal(playableCount, 3);
  assert.equal(unavailableCount, 3);
});

test('Bhakti Audio Library has all 8 categories, 10 God-wise Aarti entries, and 100% real audio/image files on disk', () => {
  assert.equal(BHAKTI_AUDIO_CATEGORIES.length, 8);
  assert.equal(AARTI_CATALOG.length, 10);
  assert.equal(AUDIO_LIBRARY.length, 3);

  for (const item of AUDIO_LIBRARY) {
    assert.equal(item.availabilityStatus, 'AVAILABLE');
    const diskPath = path.resolve(import.meta.dirname, '../../../apps/web/public', item.filePath.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `Missing audio asset on disk: ${diskPath}`);
    assert.ok(getAudioById(item.id));
  }

  for (const img of DEITY_IMAGE_COLLECTION) {
    const imgDiskPath = path.resolve(import.meta.dirname, '../../../apps/web/public', img.storagePath.replace(/^\//, ''));
    assert.ok(fs.existsSync(imgDiskPath), `Missing deity image asset on disk: ${imgDiskPath}`);
  }

  for (const aarti of AARTI_CATALOG) {
    const linked = getAartiAudio(aarti);
    if (aarti.audioId) {
      assert.ok(linked);
    } else {
      assert.equal(linked, undefined);
    }
  }

  assert.equal(getAvailableAudioByCategory('meditation').length, 2);
  assert.equal(getAvailableAudioByCategory('temple').length, 1);
  assert.equal(getAvailableAudioByCategory('aarti').length, 0);
  assert.equal(getAvailableAudioByDeity('deity-shiva').length, 1);
  assert.equal(searchAudioLibrary('तानपुरा').length, 1);
  assert.equal(searchAudioLibrary('ॐ', 'meditation').length, 1);
});

test('Shared mediaUrl resolver works across Web local assets, Supabase Storage URIs, and Expo mobile origins', async () => {
  const {
    resolveMediaUrl,
    buildSupabasePublicStorageUrl,
    mapAssetPathToStorageObject,
  } = await import('../.test-dist/utils/mediaUrl.js');

  assert.equal(
    buildSupabasePublicStorageUrl('https://hgiddmhaiplombjfodzz.supabase.co/', 'darshan-images', '/shiva/shiva-portrait-01.webp'),
    'https://hgiddmhaiplombjfodzz.supabase.co/storage/v1/object/public/darshan-images/shiva/shiva-portrait-01.webp'
  );

  assert.deepEqual(
    mapAssetPathToStorageObject('/assets/audio/temple/temple-bell-ambience.wav'),
    { bucket: 'meditation-audio', objectPath: 'temple/temple-bell-ambience.wav' }
  );

  // Web default preserves /assets/...
  assert.equal(
    resolveMediaUrl('/assets/images/deities/shiva/shiva-portrait-01.webp'),
    '/assets/images/deities/shiva/shiva-portrait-01.webp'
  );

  // Expo mobile using web host origin
  assert.equal(
    resolveMediaUrl('/assets/audio/meditation/tanpura-meditation.wav', {
      webOriginUrl: 'https://dainikmantra.in/',
    }),
    'https://dainikmantra.in/assets/audio/meditation/tanpura-meditation.wav'
  );

  // Supabase Storage URI
  assert.equal(
    resolveMediaUrl('storage://darshan-images/shiva/shiva-portrait-01.webp', {
      supabaseUrl: 'https://hgiddmhaiplombjfodzz.supabase.co',
    }),
    'https://hgiddmhaiplombjfodzz.supabase.co/storage/v1/object/public/darshan-images/shiva/shiva-portrait-01.webp'
  );

  // When Supabase Storage toggle is enabled for /assets/...
  assert.equal(
    resolveMediaUrl('/assets/images/deities/shiva/shiva-portrait-01.webp', {
      supabaseUrl: 'https://hgiddmhaiplombjfodzz.supabase.co',
      useSupabaseStorageForAssets: true,
    }),
    'https://hgiddmhaiplombjfodzz.supabase.co/storage/v1/object/public/darshan-images/shiva/shiva-portrait-01.webp'
  );

  // Full HTTPS passes through untouched
  assert.equal(
    resolveMediaUrl('https://cdn.example.com/aarti.mp3'),
    'https://cdn.example.com/aarti.mp3'
  );
});

test('Subscription entitlement helper enforces trial/active windows and locks unpaid states', () => {
  const nowMs = Date.parse('2026-12-18T12:00:00.000Z');
  const futureIso = '2026-12-20T12:00:00.000Z';
  const pastIso = '2026-12-17T12:00:00.000Z';

  assert.equal(
    hasActiveSubscriptionAccess(
      { subscriptionStatus: 'trial', trialEndDate: futureIso, subscriptionEndDate: null },
      nowMs
    ),
    true
  );
  assert.equal(
    hasActiveSubscriptionAccess(
      { subscriptionStatus: 'trial', trialEndDate: pastIso, subscriptionEndDate: null },
      nowMs
    ),
    false
  );
  assert.equal(
    hasActiveSubscriptionAccess(
      { subscriptionStatus: 'active', trialEndDate: null, subscriptionEndDate: futureIso },
      nowMs
    ),
    true
  );
  for (const lockedStatus of ['free', 'pending', 'expired', 'cancelled', 'halted']) {
    assert.equal(
      hasActiveSubscriptionAccess(
        { subscriptionStatus: lockedStatus, trialEndDate: futureIso, subscriptionEndDate: futureIso },
        nowMs
      ),
      false
    );
    assert.ok(formatSubscriptionStatusHindi(lockedStatus).length > 3);
  }
  assert.equal(hasActiveSubscriptionAccess(null, nowMs), false);
});

test('Bilingual i18n dictionary maintains Hindi/English key parity and interpolates cleanly', () => {
  assert.deepEqual(
    SUPPORTED_LANGUAGES.map((l) => l.code),
    ['hi', 'en']
  );

  const hiKeys = Object.keys(translations.hi).sort();
  const enKeys = Object.keys(translations.en).sort();
  assert.deepEqual(enKeys, hiKeys);

  for (const key of hiKeys) {
    assert.ok(translations.hi[key].trim().length > 0, `Empty Hindi string for key: ${key}`);
    assert.ok(translations.en[key].trim().length > 0, `Empty English string for key: ${key}`);
  }

  assert.equal(
    translate('en', 'jaapCompletionMessage', { target: 108 }),
    'Well done! You completed 108 mantra repetitions. Om Shanti.'
  );
  assert.equal(
    translate('hi', 'jaapCompletionMessage', { target: 108 }),
    'साधुवाद! आपके 108 मंत्र जप पूर्ण हुए। ॐ शांतिः।'
  );
  assert.equal(
    translate('en', 'homeJaapResumeHint', { count: 21, target: 108 }),
    'Continue previous session (21/108)'
  );
  assert.equal(getDeityName(DEITIES[0], 'en'), DEITIES[0].nameEnglish);
  assert.equal(getDeityName(DEITIES[0], 'hi'), DEITIES[0].nameHindi);
  assert.ok(getPoojaTitle(POOJA_GUIDES[0], 'en').length > 5);
  assert.ok(getMantraMeaning(VERIFIED_MANTRAS[0], 'en').length > 10);
  assert.equal(getRashiName(RASHIFAL_LIST[0], 'en'), RASHIFAL_LIST[0].nameEnglish);
  assert.equal(formatSubscriptionStatus('trial', 'en'), '2-Day Free Trial Active');
  assert.equal(formatSubscriptionStatus('active', 'hi'), 'सक्रिय प्रीमियम');
});

test('Active UI language drives service-level messages and normalizes stored values', () => {
  assert.equal(getActiveLanguage(), 'hi', 'Hindi must be the default language');
  assert.equal(translateActive('audioComingSoon'), translations.hi.audioComingSoon);
  setActiveLanguage('en');
  assert.equal(getActiveLanguage(), 'en');
  assert.equal(translateActive('reminderSavedAt', { time: '06:30' }), 'Daily reminder saved for 06:30.');
  assert.equal(translateActive('rawMessage', { message: 'x' }), 'x');
  setActiveLanguage('hi');
  assert.equal(translateActive('reminderSavedAt', { time: '06:30' }), 'दैनिक रिमाइंडर 06:30 बजे के लिए सहेजा गया।');
  assert.equal(normalizeLanguage('en'), 'en');
  assert.equal(normalizeLanguage('hi'), 'hi');
  assert.equal(normalizeLanguage(undefined), 'hi');
  assert.equal(normalizeLanguage('fr'), 'hi');
  // Interpolated templates must never leak raw {{tokens}} once params are supplied
  for (const lang of ['hi', 'en']) {
    assert.ok(!translate(lang, 'downloadHttpFailed', { status: 404 }).includes('{{'));
    assert.ok(!translate(lang, 'syncOfflineJaapSynced', { count: 2 }).includes('{{'));
  }
});

test('Security utilities neutralize PostgREST delimiters, open redirects, and path traversal', () => {
  assert.equal(MIN_NEW_PASSWORD_LENGTH >= 8, true);
  assert.equal(sanitizePostgrestSearch('om namah,id.neq.0(%)'), 'om namah id neq 0');
  assert.equal(sanitizePostgrestSearch('a'.repeat(120)).length, 80);
  assert.equal(sanitizeNextPath('/jaap?mantra=shiva'), '/jaap?mantra=shiva');
  assert.equal(sanitizeNextPath('https://evil.example/phish'), '/profile');
  assert.equal(sanitizeNextPath('//evil.example/phish'), '/profile');
  assert.equal(sanitizeNextPath('/\\evil.example'), '/profile');
  assert.equal(sanitizeNextPath('/auth?next=/profile'), '/profile');
  assert.equal(sanitizeDownloadFilename('../../etc/passwd'), 'passwd');
  assert.equal(sanitizeDownloadFilename('aarti/shiva\\om..wav', 'fallback.wav'), 'om.wav');
  assert.equal(sanitizeDownloadFilename('..', 'safe.wav'), 'safe.wav');
});

test('Reminder offset carries into the next hour and wraps past midnight', () => {
  assert.deepEqual(addMinutesToClock(6, 30, 5), { hour: 6, minute: 35 });
  assert.deepEqual(addMinutesToClock(6, 58, 5), { hour: 7, minute: 3 });
  assert.deepEqual(addMinutesToClock(23, 57, 5), { hour: 0, minute: 2 });
});

test('Every legal page has matching Hindi and English sections', () => {
  for (const key of LEGAL_PAGE_KEYS) {
    const hi = getLegalPage(key, 'hi');
    const en = getLegalPage(key, 'en');
    assert.ok(hi.title && en.title);
    assert.deepEqual(
      hi.sections.map((x) => [Boolean(x.heading), x.paragraphs.length]),
      en.sections.map((x) => [Boolean(x.heading), x.paragraphs.length]),
      `Section mismatch on ${key}`
    );
  }
  assert.equal(isLegalPageKey('privacy'), true);
  assert.equal(isLegalPageKey('toString'), false);
});

test('App screens never render a translation that needs values without passing them', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
  const files = ['apps/web/src', 'apps/mobile/app', 'apps/mobile/src'].flatMap((dir) =>
    fs
      .readdirSync(path.join(root, dir), { recursive: true })
      .filter((name) => /\.tsx?$/.test(name))
      .map((name) => path.join(root, dir, name))
  );
  assert.ok(files.length > 50);
  for (const file of files) {
    const source = fs.readFileSync(file, 'utf8');
    for (const [, key] of source.matchAll(/\b(?:t|translateActive)\('(\w+)'\)/g)) {
      const template = `${translations.hi[key] ?? ''}${translations.en[key] ?? ''}`;
      assert.ok(!template.includes('{{'), `${path.basename(file)}: t('${key}') is missing its values`);
    }
  }
});

test('Panchang: Sun and Moon positions match known full and new moons', () => {
  const { moonLongitude, sunLongitude } = require('../.test-dist/index.js');
  const elong = (iso) => {
    const d = new Date(iso);
    return (((moonLongitude(d) - sunLongitude(d)) % 360) + 360) % 360;
  };
  // Full moon 2025-03-14 06:55 UTC, new moon 2025-03-29 10:58 UTC.
  assert.ok(Math.abs(elong('2025-03-14T06:55:00Z') - 180) < 0.05);
  const nm = elong('2025-03-29T10:58:00Z');
  assert.ok(Math.min(nm, 360 - nm) < 0.05);
});

test('Panchang: festival dates match published calendars for 2025 and 2026', () => {
  const { getObservances } = require('../.test-dist/index.js');
  const expected = {
    2025: { 'maha-shivratri': '2025-02-26', holi: '2025-03-14', 'raksha-bandhan': '2025-08-09', 'ganesh-chaturthi': '2025-08-27', dussehra: '2025-10-02', 'karwa-chauth': '2025-10-10', 'bhai-dooj': '2025-10-23', 'makar-sankranti': '2025-01-14' },
    2026: { 'maha-shivratri': '2026-02-15', 'holika-dahan': '2026-03-03', holi: '2026-03-04', 'raksha-bandhan': '2026-08-28', janmashtami: '2026-09-04', 'ganesh-chaturthi': '2026-09-14', dussehra: '2026-10-20', diwali: '2026-11-08', chhath: '2026-11-15' },
  };
  for (const [year, map] of Object.entries(expected)) {
    const obs = getObservances(`${year}-01-01`, 365);
    for (const [id, date] of Object.entries(map)) {
      assert.deepEqual(obs.filter((o) => o.id === id).map((o) => o.dateKey), [date], `${id} ${year}`);
    }
  }
});

test('Panchang: a day has consistent timings and values', () => {
  const { getPanchang, getPanchangLocation, PANCHANG_LOCATIONS } = require('../.test-dist/index.js');
  for (const loc of PANCHANG_LOCATIONS) {
    const day = getPanchang('2026-12-30', getPanchangLocation(loc.id));
    assert.ok(day.sunrise < day.sunset && day.sunset < day.nextSunrise);
    assert.ok(day.rahuKaal.start >= day.sunrise && day.rahuKaal.end <= day.sunset);
    assert.ok(day.brahmaMuhurat.end <= day.sunrise);
    assert.ok(day.tithiNumber >= 1 && day.tithiNumber <= 30);
    assert.ok(day.tithiEndsAt > day.sunrise);
    assert.equal(day.vikramSamvat, 2083);
  }
  const delhi = getPanchang('2026-12-30');
  assert.equal(delhi.tithiNumber, 22); // Krishna Saptami
  assert.equal(delhi.lunarMonth.amantaIndex, 8); // Margashirsha (amanta) = Pausha (purnimanta) in Krishna paksha
});

test('Jaap streak: counts consecutive days, keeps yesterday alive and awards badges', () => {
  const { computeJaapStats, dailyLogFromSessions, mergeDailyLogs } = require('../.test-dist/index.js');
  const log = dailyLogFromSessions([
    { dateIst: '2026-12-20', completedCount: 108 },
    { dateIst: '2026-12-21', completedCount: 50 },
    { dateIst: '2026-12-22', completedCount: 0 },
    { dateIst: '2026-12-27', completedCount: 108 },
    { dateIst: '2026-12-28', completedCount: 108 },
    { dateIst: '2026-12-29', completedCount: 54 },
    { dateIst: '2026-12-29', completedCount: 54 },
  ]);
  assert.equal(log['2026-12-29'], 108);
  assert.equal(log['2026-12-22'], undefined);

  const notYetToday = computeJaapStats(log, '2026-12-30');
  assert.equal(notYetToday.currentStreak, 3);
  assert.equal(notYetToday.doneToday, false);
  assert.equal(notYetToday.bestStreak, 3);
  assert.equal(notYetToday.totalCount, 482);
  assert.equal(notYetToday.activeDays, 5);
  assert.deepEqual(notYetToday.last7.map((d) => d.count), [0, 0, 0, 108, 108, 108, 0]);
  assert.ok(notYetToday.earnedBadgeIds.includes('streak-3'));
  assert.ok(notYetToday.earnedBadgeIds.includes('total-108'));
  assert.ok(!notYetToday.earnedBadgeIds.includes('streak-7'));

  const doneToday = computeJaapStats(mergeDailyLogs(log, { '2026-12-30': 11 }), '2026-12-30');
  assert.equal(doneToday.currentStreak, 4);
  assert.equal(doneToday.doneToday, true);

  const broken = computeJaapStats(log, '2027-01-01');
  assert.equal(broken.currentStreak, 0);
  assert.equal(broken.bestStreak, 3);

  assert.deepEqual(mergeDailyLogs({ '2026-12-01': 5 }, { '2026-12-01': 9, bad: 3 }), { '2026-12-01': 9 });
});

test('Share cards: each card has content, a WhatsApp message and a safe file name', () => {
  const {
    buildMantraShareCard, buildPanchangShareCard, buildRashifalShareCard, buildStreakShareCard,
    clampShareText, computeJaapStats, formatIndianNumber, getObservances, getPanchang,
  } = require('../.test-dist/index.js');
  const day = getPanchang('2026-12-30');
  const festival = getObservances('2026-12-30', 120).find((o) => o.kind === 'festival');
  const cards = [
    buildMantraShareCard({ title: 'गायत्री मंत्र', sanskrit: 'ॐ भूर्भुवः स्वः', meaning: 'अर्थ '.repeat(100), deity: 'सूर्य', dateKey: '2026-12-30' }, 'hi'),
    buildPanchangShareCard(day, festival, 'en'),
    buildRashifalShareCard({ signName: 'मेष', symbol: '♈', dateKey: '2026-12-30', overview: 'आज शुभ दिन है।', sections: [{ label: 'करियर', value: 'अच्छा' }] }, 'hi'),
    buildStreakShareCard(computeJaapStats({ '2026-12-29': 108, '2026-12-30': 108 }, '2026-12-30'), '2026-12-30', 'hi'),
  ];
  for (const c of cards) {
    assert.ok(c.eyebrow && c.dateLabel && c.rows.length > 0);
    assert.ok(c.text.includes('DainikMantra'));
    assert.match(c.fileName, /^dainikmantra-[a-z]+-\d{4}-\d{2}-\d{2}$/);
    assert.ok(c.footerLines[0].startsWith('DainikMantra'));
  }
  assert.ok(cards[0].rows[0].value.length <= 231);
  assert.ok(cards[1].text.includes('Rahu Kaal'));
  assert.equal(cards[3].highlight, '🔥 2 दिन लगातार');
  assert.equal(formatIndianNumber(108000), '1,08,000');
  assert.equal(formatIndianNumber(999), '999');
  assert.equal(clampShareText('one two three four', 9), 'one two…');
});

test('Panchang notifications: 6 AM daily summaries and 7 PM eve-of alerts in IST, never in the past', () => {
  const { planPanchangNotifications, getPanchangLocation, PANCHANG_NOTIFICATION_PREFIX } = require('../.test-dist/index.js');
  const now = new Date('2026-12-30T04:00:00Z'); // 09:30 IST, after today's 6 AM
  const loc = getPanchangLocation('delhi');
  assert.deepEqual(planPanchangNotifications({ morning: false, festivals: false }, loc, 'hi', now), []);

  const morning = planPanchangNotifications({ morning: true, festivals: false }, loc, 'hi', now);
  assert.equal(morning.length, 20); // 21 days minus today (already past 6 AM)
  assert.equal(morning[0].id, PANCHANG_NOTIFICATION_PREFIX + 'morning-2026-12-31');
  assert.equal(morning[0].at.toISOString(), '2026-12-31T00:30:00.000Z'); // 06:00 IST
  assert.ok(morning[0].body.includes('राहु काल'));
  const sankranti = morning.find((n) => n.id.endsWith('2027-01-14'));
  assert.ok(sankranti.title.includes('मकर संक्रांति'));

  const eve = planPanchangNotifications({ morning: false, festivals: true }, loc, 'en', now);
  assert.ok(eve.length > 5);
  for (const n of eve) {
    assert.ok(n.at > now);
    assert.equal(n.at.getUTCHours() * 60 + n.at.getUTCMinutes(), 13 * 60 + 30); // 19:00 IST
    assert.ok(n.title.startsWith('🙏 Tomorrow: '));
  }
  const sankrantiEve = eve.find((n) => n.id.endsWith('eve-2027-01-14'));
  assert.equal(sankrantiEve.at.toISOString(), '2027-01-13T13:30:00.000Z');

  const both = planPanchangNotifications({ morning: true, festivals: true }, loc, 'hi', now);
  assert.ok(both.length <= 60);
  assert.equal(new Set(both.map((n) => n.id)).size, both.length);
});
