import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SUBSCRIPTION_OFFER } from '@dainikmantra/shared';
import type { TranslationKey } from '@dainikmantra/shared';
import { useTranslation } from '../../i18n';
import { BRAND_LOGO_ASSET } from '../../lib/mediaAssets';
import { COLORS, RADIUS } from '../../lib/theme';
import {
  isValidIndianMobile,
  maskIndianPhone,
  sanitizeIndianPhoneDigits,
  sendPhoneOtp,
  verifyPhoneOtp,
} from '../../services/phoneAuthService';
import { startPlayTrial } from '../../services/playBillingService';
import { StateNotice } from '../StateNotice';

export type OnboardingStep = 'welcome' | 'phone' | 'otp' | 'trial';

interface OnboardingFlowProps {
  /** 'welcome' for signed-out users, 'trial' for signed-in users without premium. */
  initialStep: OnboardingStep;
  /** Show the free-trial step after login (only while paid subscriptions are on). */
  includeTrial: boolean;
  /** Called after OTP verification so the app can load the signed-in user. */
  onLoggedIn: () => Promise<void> | void;
  /** Called when the trial starts, or right after login when there is no trial step. */
  onFinished: () => void;
  /** "Not now" on the trial step. */
  onSkipTrial: () => void;
}

const FEATURES: { icon: React.ComponentProps<typeof Ionicons>['name']; key: TranslationKey }[] = [
  { icon: 'book-outline', key: 'onbFeatMantra' },
  { icon: 'flower-outline', key: 'onbFeatPooja' },
  { icon: 'calendar-outline', key: 'onbFeatPanchang' },
  { icon: 'musical-notes-outline', key: 'onbFeatJaap' },
];

const BENEFITS: TranslationKey[] = ['onbTrialBenefit1', 'onbTrialBenefit2', 'onbTrialBenefit3', 'onbTrialBenefit4'];

export function OnboardingFlow({ initialStep, includeTrial, onLoggedIn, onFinished, onSkipTrial }: OnboardingFlowProps) {
  const { language, setLanguage, t } = useTranslation();
  const [step, setStep] = useState<OnboardingStep>(initialStep);
  const [phoneDigits, setPhoneDigits] = useState('');
  const [fullName, setFullName] = useState('');
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const otpInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const totalSteps = includeTrial ? 2 : 1;
  const days = SUBSCRIPTION_OFFER.trialDays;
  const price = SUBSCRIPTION_OFFER.monthlyPriceInr;

  useEffect(() => setStep(initialStep), [initialStep]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  const clearMessages = () => {
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const goBack = (): boolean => {
    if (step === 'phone') {
      clearMessages();
      setStep('welcome');
      return true;
    }
    if (step === 'otp') {
      clearMessages();
      setOtp('');
      setStep('phone');
      return true;
    }
    return false;
  };

  // Android back moves one step back inside the flow; on the first step it falls through.
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', goBack);
    return () => sub.remove();
  });

  const sendOtp = async (resend = false) => {
    clearMessages();
    setBusy(true);
    const res = await sendPhoneOtp(phoneDigits, language);
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    setCooldown(res.cooldownSeconds ?? 60);
    if (resend) {
      setInfoMsg(t('otpResentNotice'));
    } else {
      setOtp('');
      setStep('otp');
    }
  };

  const verify = async (code = otp) => {
    if (code.length !== 6 || busy) return;
    clearMessages();
    setBusy(true);
    const res = await verifyPhoneOtp({ digits: phoneDigits, token: code, fullName, language });
    if (!res.ok) {
      setBusy(false);
      setErrorMsg(res.message);
      return;
    }
    await onLoggedIn();
    setBusy(false);
    if (includeTrial) setStep('trial');
    else onFinished();
  };

  const startTrial = async () => {
    clearMessages();
    setBusy(true);
    const res = await startPlayTrial();
    setBusy(false);
    if (res.ok) {
      onFinished();
      return;
    }
    if (res.notConnected) setInfoMsg(res.message);
    else setErrorMsg(res.message);
  };

  const stepNumber = step === 'trial' ? 2 : 1;

  const stepper =
    step === 'welcome' ? null : (
      <View style={styles.topBar}>
        <View style={styles.topRow}>
          {step === 'phone' || step === 'otp' ? (
            <Pressable onPress={goBack} hitSlop={12} accessibilityLabel={t('goBack')} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={22} color={COLORS.secondary} />
            </Pressable>
          ) : (
            <View style={styles.backBtn} />
          )}
          <Text style={styles.stepOf}>{t('onbStepOf', { step: stepNumber, total: totalSteps })}</Text>
          <View style={styles.backBtn} />
        </View>
        <View style={styles.stepper}>
          <StepPill label={t('onbStepLogin')} index={1} state={stepNumber > 1 ? 'done' : 'active'} />
          {includeTrial && (
            <>
              <View style={[styles.stepLine, stepNumber > 1 && styles.stepLineDone]} />
              <StepPill label={t('onbStepTrial')} index={2} state={stepNumber === 2 ? 'active' : 'todo'} />
            </>
          )}
        </View>
      </View>
    );

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {stepper}
      <ScrollView
        style={styles.root}
        contentContainerStyle={[styles.content, step === 'welcome' && styles.contentWelcome]}
        keyboardShouldPersistTaps="handled"
      >
        {step === 'welcome' && (
          <>
            <View style={styles.hero}>
              <View style={styles.heroGlow} />
              <View style={styles.logoRing}>
                <Image source={BRAND_LOGO_ASSET} style={styles.logo} resizeMode="contain" />
              </View>
              <Text style={styles.heroTitle}>{t('onbWelcomeTitle')}</Text>
              <Text style={styles.heroSubtitle}>{t('onbWelcomeSubtitle')}</Text>
            </View>

            <View style={styles.body}>
              <View style={styles.featureCard}>
                {FEATURES.map((f) => (
                  <View key={f.key} style={styles.featureRow}>
                    <View style={styles.featureIcon}>
                      <Ionicons name={f.icon} size={20} color={COLORS.primary} />
                    </View>
                    <Text style={styles.featureText}>{t(f.key)}</Text>
                  </View>
                ))}
              </View>

              <Text style={styles.langLabel}>{t('onbLanguageLabel')}</Text>
              <View style={styles.langRow}>
                {(['hi', 'en'] as const).map((lang) => {
                  const active = language === lang;
                  return (
                    <Pressable
                      key={lang}
                      onPress={() => setLanguage(lang)}
                      style={[styles.langBtn, active && styles.langBtnActive]}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                    >
                      <Text style={[styles.langText, active && styles.langTextActive]}>
                        {lang === 'hi' ? 'हिन्दी' : 'English'}
                      </Text>
                      {active && <Ionicons name="checkmark-circle" size={18} color={COLORS.primary} />}
                    </Pressable>
                  );
                })}
              </View>

              <PrimaryButton label={t('onbStartBtn')} icon="arrow-forward" onPress={() => setStep('phone')} />
            </View>
          </>
        )}

        {step === 'phone' && (
          <View style={styles.formArea}>
            <View style={styles.stepIcon}>
              <Ionicons name="phone-portrait-outline" size={30} color={COLORS.primary} />
            </View>
            <Text style={styles.title}>{t('onbPhoneTitle')}</Text>
            <Text style={styles.subtitle}>{t('onbPhoneSubtitle')}</Text>

            <View style={styles.phoneBox}>
              <Text style={styles.country}>🇮🇳 +91</Text>
              <View style={styles.phoneDivider} />
              <TextInput
                style={styles.phoneInput}
                placeholder="98765 43210"
                placeholderTextColor="#B8A396"
                keyboardType="phone-pad"
                autoComplete="tel-national"
                maxLength={10}
                autoFocus
                value={phoneDigits}
                onChangeText={(txt) => setPhoneDigits(sanitizeIndianPhoneDigits(txt))}
              />
              {isValidIndianMobile(phoneDigits) && (
                <Ionicons name="checkmark-circle" size={22} color={COLORS.success} />
              )}
            </View>

            <Text style={styles.fieldLabel}>{t('onbNameLabel')}</Text>
            <TextInput
              style={styles.nameInput}
              placeholder={t('phoneAuthNamePlaceholder')}
              placeholderTextColor="#B8A396"
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
            />

            {errorMsg && <StateNotice variant="error" message={errorMsg} />}

            <PrimaryButton
              label={t('onbSendOtpBtn')}
              icon="arrow-forward"
              busy={busy}
              disabled={!isValidIndianMobile(phoneDigits)}
              onPress={() => void sendOtp()}
            />
            <View style={styles.trustRow}>
              <Ionicons name="lock-closed" size={14} color={COLORS.textMuted} />
              <Text style={styles.trustText}>{t('onbPrivacyLine')}</Text>
            </View>
          </View>
        )}

        {step === 'otp' && (
          <View style={styles.formArea}>
            <View style={styles.stepIcon}>
              <Ionicons name="chatbubble-ellipses-outline" size={30} color={COLORS.primary} />
            </View>
            <Text style={styles.title}>{t('onbOtpTitle')}</Text>
            <Text style={styles.subtitle}>{t('onbOtpSubtitle', { phone: maskIndianPhone(phoneDigits) })}</Text>

            <Pressable style={styles.otpRow} onPress={() => otpInputRef.current?.focus()}>
              {Array.from({ length: 6 }, (_, i) => {
                const filled = i < otp.length;
                const current = i === otp.length;
                return (
                  <View key={i} style={[styles.otpBox, filled && styles.otpBoxFilled, current && styles.otpBoxCurrent]}>
                    <Text style={styles.otpDigit}>{otp[i] ?? ''}</Text>
                  </View>
                );
              })}
            </Pressable>
            <TextInput
              ref={otpInputRef}
              style={styles.hiddenInput}
              value={otp}
              onChangeText={(txt) => {
                const code = txt.replace(/\D/g, '').slice(0, 6);
                setOtp(code);
                if (code.length === 6) void verify(code);
              }}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="sms-otp"
              maxLength={6}
              autoFocus
            />

            {errorMsg && <StateNotice variant="error" message={errorMsg} />}
            {infoMsg && <StateNotice variant="info" message={infoMsg} />}

            <PrimaryButton
              label={t('onbVerifyBtn')}
              icon="shield-checkmark-outline"
              busy={busy}
              disabled={otp.length !== 6}
              onPress={() => void verify()}
            />
            <View style={styles.otpActions}>
              <Pressable onPress={goBack} hitSlop={8}>
                <Text style={styles.linkText}>{t('otpChangeNumberBtn')}</Text>
              </Pressable>
              <Pressable onPress={() => void sendOtp(true)} disabled={cooldown > 0 || busy} hitSlop={8}>
                <Text style={[styles.linkText, cooldown > 0 && styles.linkTextMuted]}>
                  {cooldown > 0 ? t('otpResendCountdown', { seconds: cooldown }) : t('otpResendBtn')}
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        {step === 'trial' && (
          <View style={styles.formArea}>
            <View style={styles.trialBadge}>
              <Ionicons name="sparkles" size={16} color={COLORS.secondary} />
              <Text style={styles.trialBadgeText}>{t('onbTrialBadge', { days })}</Text>
            </View>
            <Text style={[styles.title, { marginTop: 10 }]}>{t('onbTrialTitle')}</Text>

            <View style={styles.planCard}>
              <Text style={styles.planPrice}>{t('onbTrialPrice', { price })}</Text>
              <Text style={styles.planNote}>{t('onbTrialPriceNote', { days })}</Text>
              <View style={styles.planDivider} />
              {BENEFITS.map((key) => (
                <View key={key} style={styles.benefitRow}>
                  <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
                  <Text style={styles.benefitText}>{t(key)}</Text>
                </View>
              ))}
            </View>

            <View style={styles.timeline}>
              <TimelineItem icon="lock-open" title={t('onbTimelineToday')} text={t('onbTimelineTodayText')} />
              <TimelineItem icon="close-circle" title={t('onbTimelineReminder')} text={t('onbTimelineReminderText')} />
              <TimelineItem
                icon="card"
                title={t('onbTimelineCharge', { day: days + 1 })}
                text={t('onbTimelineChargeText', { price })}
                last
              />
            </View>

            {errorMsg && <StateNotice variant="error" message={errorMsg} />}
            {infoMsg && <StateNotice variant="info" message={infoMsg} />}

            <PrimaryButton label={t('onbTrialCta')} icon="sparkles" busy={busy} onPress={() => void startTrial()} />
            <Text style={styles.disclosure}>{t('onbTrialDisclosure')}</Text>
            <Pressable onPress={onSkipTrial} style={styles.laterBtn} hitSlop={8}>
              <Text style={styles.laterText}>{t('onbTrialLater')}</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function StepPill({ label, index, state }: { label: string; index: number; state: 'done' | 'active' | 'todo' }) {
  return (
    <View style={styles.stepPill}>
      <View style={[styles.stepDot, state !== 'todo' && styles.stepDotOn]}>
        {state === 'done' ? (
          <Ionicons name="checkmark" size={14} color="#FFFFFF" />
        ) : (
          <Text style={[styles.stepDotText, state === 'active' && { color: '#FFFFFF' }]}>{index}</Text>
        )}
      </View>
      <Text style={[styles.stepLabel, state === 'todo' && { color: COLORS.textMuted }]}>{label}</Text>
    </View>
  );
}

function TimelineItem({
  icon,
  title,
  text,
  last,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  text: string;
  last?: boolean;
}) {
  return (
    <View style={styles.tlRow}>
      <View style={styles.tlRail}>
        <View style={styles.tlIcon}>
          <Ionicons name={icon} size={14} color="#FFFFFF" />
        </View>
        {!last && <View style={styles.tlLine} />}
      </View>
      <View style={{ flex: 1, paddingBottom: last ? 0 : 14 }}>
        <Text style={styles.tlTitle}>{title}</Text>
        <Text style={styles.tlText}>{text}</Text>
      </View>
    </View>
  );
}

function PrimaryButton({
  label,
  icon,
  onPress,
  busy,
  disabled,
}: {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
  busy?: boolean;
  disabled?: boolean;
}) {
  const off = busy || disabled;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => [styles.primaryBtn, off && { opacity: 0.55 }, pressed && { opacity: 0.85 }]}
      accessibilityRole="button"
    >
      {busy ? <ActivityIndicator color="#FFFFFF" size="small" /> : null}
      <Text style={styles.primaryText}>{label}</Text>
      {!busy && <Ionicons name={icon} size={20} color="#FFFFFF" />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 22, paddingTop: 12, paddingBottom: 40 },
  contentWelcome: { paddingHorizontal: 0, paddingTop: 0 },

  // Welcome
  hero: {
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    paddingTop: 44,
    paddingBottom: 34,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    top: -230,
    width: 480,
    height: 480,
    borderRadius: 240,
    backgroundColor: COLORS.primary,
    opacity: 0.22,
  },
  logoRing: {
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: '#FFFFFF',
    borderWidth: 4,
    borderColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logo: { width: 150, height: 150 },
  heroTitle: {
    marginTop: 18,
    fontSize: 25,
    lineHeight: 34,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  heroSubtitle: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    color: '#F8E3C8',
    textAlign: 'center',
  },
  body: { paddingHorizontal: 22, paddingTop: 22, gap: 14 },
  featureCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 },
  featureIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FDF0DD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.text },
  langLabel: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted, marginTop: 4 },
  langRow: { flexDirection: 'row', gap: 10 },
  langBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  langBtnActive: { borderColor: COLORS.primary, backgroundColor: '#FFF4E6' },
  langText: { fontSize: 15, fontWeight: '700', color: COLORS.textMuted },
  langTextActive: { color: COLORS.secondary },

  // Stepper
  topBar: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 12,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  stepOf: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  stepPill: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.backgroundSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotOn: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stepDotText: { fontSize: 13, fontWeight: '800', color: COLORS.textMuted },
  stepLabel: { fontSize: 14, fontWeight: '700', color: COLORS.secondary },
  stepLine: { width: 48, height: 2, backgroundColor: COLORS.border, marginHorizontal: 10 },
  stepLineDone: { backgroundColor: COLORS.primary },

  // Forms
  formArea: { gap: 14, paddingTop: 18 },
  stepIcon: {
    alignSelf: 'center',
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#FDF0DD',
    borderWidth: 1,
    borderColor: '#F3D9B5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 24, lineHeight: 32, fontWeight: '800', color: COLORS.secondary, textAlign: 'center' },
  subtitle: { fontSize: 15, lineHeight: 22, color: COLORS.textMuted, textAlign: 'center', marginTop: -6 },
  phoneBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    minHeight: 58,
    marginTop: 6,
  },
  country: { fontSize: 16, fontWeight: '700', color: COLORS.secondary },
  phoneDivider: { width: 1, height: 26, backgroundColor: COLORS.border },
  phoneInput: { flex: 1, minWidth: 0, fontSize: 20, fontWeight: '700', letterSpacing: 1.5, color: COLORS.text, paddingVertical: 12 },
  fieldLabel: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted, marginBottom: -6 },
  nameInput: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  trustRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  trustText: { fontSize: 12.5, color: COLORS.textMuted, textAlign: 'center', flexShrink: 1 },

  // OTP
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginTop: 6 },
  otpBox: {
    flex: 1,
    aspectRatio: 0.85,
    maxWidth: 54,
    borderRadius: RADIUS.sm,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxFilled: { borderColor: COLORS.accent, backgroundColor: '#FFF8EC' },
  otpBoxCurrent: { borderColor: COLORS.primary, borderWidth: 2 },
  otpDigit: { fontSize: 24, fontWeight: '800', color: COLORS.secondary },
  hiddenInput: { position: 'absolute', opacity: 0, width: 1, height: 1 },
  otpActions: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 },
  linkText: { fontSize: 14, fontWeight: '700', color: COLORS.secondary },
  linkTextMuted: { color: COLORS.textMuted },

  // Trial
  trialBadge: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accentSoft,
    borderWidth: 1,
    borderColor: COLORS.accent,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  trialBadgeText: { fontSize: 14, fontWeight: '800', color: COLORS.secondary },
  planCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: COLORS.primary,
    padding: 18,
    shadowColor: '#762C24',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  planPrice: { fontSize: 30, fontWeight: '800', color: COLORS.secondary, textAlign: 'center' },
  planNote: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', marginTop: 2 },
  planDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 14 },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 5 },
  benefitText: { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.text },
  timeline: {
    backgroundColor: '#FFFDF8',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },
  tlRow: { flexDirection: 'row', gap: 12 },
  tlRail: { alignItems: 'center', width: 26 },
  tlIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tlLine: { flex: 1, width: 2, backgroundColor: '#F3D9B5', marginVertical: 2 },
  tlTitle: { fontSize: 14, fontWeight: '800', color: COLORS.secondary },
  tlText: { fontSize: 13.5, color: COLORS.textMuted, marginTop: 1 },
  disclosure: { fontSize: 12, lineHeight: 18, color: COLORS.textMuted, textAlign: 'center' },
  laterBtn: { alignSelf: 'center', paddingVertical: 6 },
  laterText: { fontSize: 14, fontWeight: '700', color: COLORS.textMuted },

  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    minHeight: 54,
    paddingHorizontal: 22,
    marginTop: 4,
    shadowColor: '#C97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryText: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
});
