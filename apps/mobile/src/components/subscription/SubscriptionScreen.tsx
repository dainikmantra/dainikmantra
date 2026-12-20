import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  BRAND,
  formatSubscriptionStatus,
  getIstDateContext,
  type AppLanguage,
} from '@dainikmantra/shared';
import { useMobileState } from '../../context/MobileStateContext';
import { useTranslation } from '../../i18n';
import { BRAND_LOGO_ASSET } from '../../lib/mediaAssets';
import { COLORS, COMMON_STYLES, RADIUS } from '../../lib/theme';
import {
  cancelUserSubscription,
  initiateOneRupeeMandateTrial,
} from '../../services/paymentService';
import { StateNotice } from '../StateNotice';

function formatIstDateTime(iso: string | null | undefined, language: AppLanguage): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const ctx = getIstDateContext(d);
  return language === 'en' ? ctx.formattedDateEnglish : ctx.formattedDateHindi;
}

export function SubscriptionScreen() {
  const router = useRouter();
  const { language, t } = useTranslation();
  const {
    user,
    subscription,
    hasPremiumAccess,
    devSimEnabled,
    setDevSimulation,
    skipPaywallForSession,
    refreshSubscription,
  } = useMobileState();

  const formatRefundStatus = (status?: string): string => {
    switch (status) {
      case 'processed':
        return t('subRefundProcessed');
      case 'initiated':
        return t('subRefundInitiated');
      case 'pending':
        return t('subRefundPending');
      case 'failed':
        return t('subRefundFailed');
      default:
        return t('subRefundNotApplicable');
    }
  };

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: 'info' | 'warning' | 'success' | 'error';
    message: string;
  } | null>(null);

  const firstDebitDateFormatted = useMemo(() => {
    if (subscription?.nextBillingDate) {
      return formatIstDateTime(subscription.nextBillingDate, language);
    }
    const twoDaysOut = new Date(Date.now() + 48 * 60 * 60 * 1000);
    const ctx = getIstDateContext(twoDaysOut);
    return language === 'en' ? ctx.formattedDateEnglish : ctx.formattedDateHindi;
  }, [language, subscription?.nextBillingDate]);

  const handlePayOneRupee = async () => {
    setFeedback(null);
    setBusy(true);
    const res = await initiateOneRupeeMandateTrial();
    setBusy(false);
    setFeedback({
      variant: res.ok ? 'success' : res.razorpayNotConnected ? 'warning' : 'error',
      message: res.message,
    });
  };

  const handleCancel = async () => {
    setFeedback(null);
    if (subscription?.isSimulated && devSimEnabled) {
      setDevSimulation('cancelled');
      setFeedback({
        variant: 'info',
        message: 'Dev Simulation: सदस्यता निरस्त स्थिति (cancelled) में बदली गई।',
      });
      return;
    }
    setBusy(true);
    const res = await cancelUserSubscription();
    setBusy(false);
    setFeedback({
      variant: res.ok ? 'success' : 'warning',
      message: res.message,
    });
  };

  const handleSkip = () => {
    skipPaywallForSession();
    router.replace('/(tabs)');
  };

  const status = subscription?.subscriptionStatus ?? 'free';

  return (
    <View style={{ gap: 14 }}>
      {/* Offer Hero Card */}
      <View style={COMMON_STYLES.cardHighlight}>
        <View style={{ alignItems: 'center', marginBottom: 12 }}>
          <Image source={BRAND_LOGO_ASSET} style={styles.logo} resizeMode="contain" />
          <View style={[COMMON_STYLES.badge, { marginTop: 6 }]}>
            <Text style={COMMON_STYLES.badgeText}>
              {subscription?.isSimulated ? 'DEV SIMULATION • ' : ''}
              {formatSubscriptionStatus(status, language)}
            </Text>
          </View>
          <Text style={[COMMON_STYLES.sectionTitle, { marginTop: 10, textAlign: 'center', fontSize: 21 }]}>
            {t('subHeadline')}
          </Text>
          <Text style={styles.trialHeadline}>
            {t('subTrialLine')}
          </Text>
          <Text style={[COMMON_STYLES.mutedText, { textAlign: 'center', marginTop: 4 }]}>
            {t('subCancelAnytime')}
          </Text>
        </View>

        {subscription?.isSimulated && (
          <View style={{ marginBottom: 12 }}>
            <StateNotice variant="info" message={t('subDevNotice')} />
          </View>
        )}

        {status === 'pending' && (
          <View style={{ marginBottom: 12 }}>
            <StateNotice variant="warning" message={t('subPendingNotice')} />
          </View>
        )}

        {status === 'halted' && (
          <View style={{ marginBottom: 12 }}>
            <StateNotice variant="error" message={t('subHaltedNotice')} />
          </View>
        )}

        {/* Transparent Disclosures */}
        <View style={styles.disclosureBox}>
          <Text style={styles.disclosureTitle}>{t('subTermsTitle')}</Text>
          <Text style={styles.disclosureItem}>• {t('subTermPurpose')}</Text>
          <Text style={styles.disclosureItem}>• {t('subTermRefund')}</Text>
          <Text style={styles.disclosureItem}>• {t('subTermTrial')}</Text>
          <Text style={styles.disclosureItem}>
            • {t('subTermFirstBilling', { date: firstDebitDateFormatted })}
          </Text>
          <Text style={styles.disclosureItem}>• {t('subTermCancellation')}</Text>
        </View>

        {feedback && (
          <View style={{ marginTop: 12 }}>
            <StateNotice variant={feedback.variant} message={feedback.message} />
          </View>
        )}

        {!hasPremiumAccess ? (
          <View style={{ gap: 10, marginTop: 14 }}>
            <Pressable
              onPress={() => void handlePayOneRupee()}
              disabled={busy}
              style={[COMMON_STYLES.primaryBtn, busy && { opacity: 0.7 }]}
            >
              {busy ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Ionicons name="shield-checkmark" size={18} color="#FFFFFF" />
              )}
              <Text style={COMMON_STYLES.primaryBtnText}>
                {t('subPayTrialBtn')}
              </Text>
            </Pressable>

            <Pressable onPress={handleSkip} style={COMMON_STYLES.outlineBtn}>
              <Text style={COMMON_STYLES.outlineBtnText}>{t('subSkipForNowBtn')}</Text>
            </Pressable>
          </View>
        ) : (
          <View style={{ gap: 10, marginTop: 14 }}>
            <StateNotice
              variant="success"
              message={t('subActiveNotice', { status: formatSubscriptionStatus(status, language) })}
            />
            <Pressable onPress={() => router.replace('/(tabs)')} style={COMMON_STYLES.primaryBtn}>
              <Ionicons name="home" size={18} color="#FFFFFF" />
              <Text style={COMMON_STYLES.primaryBtnText}>{t('paywallBackHome')}</Text>
            </Pressable>
            <Pressable onPress={() => void handleCancel()} style={COMMON_STYLES.outlineBtn}>
              <Text style={COMMON_STYLES.outlineBtnText}>{t('subCancelBtn')}</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Current Subscription Details Card */}
      {user && subscription && (
        <View style={COMMON_STYLES.card}>
          <View style={styles.rowBetween}>
            <Text style={COMMON_STYLES.sectionTitle}>{t('subDetailsTitle')}</Text>
            <Pressable onPress={() => void refreshSubscription()} style={COMMON_STYLES.softBtn}>
              <Ionicons name="refresh-outline" size={15} color={COLORS.secondary} />
              <Text style={styles.refreshText}>{t('subRefreshBtn')}</Text>
            </Pressable>
          </View>
          <View style={{ marginTop: 10, gap: 6 }}>
            <Text style={COMMON_STYLES.bodyText}>
              <Text style={{ fontWeight: '700' }}>{t('subPlanLabel')}</Text> {t('subPlanName')}
            </Text>
            <Text style={COMMON_STYLES.bodyText}>
              <Text style={{ fontWeight: '700' }}>{t('subStatusLabel')}</Text> {formatSubscriptionStatus(status, language)}
            </Text>
            <Text style={COMMON_STYLES.bodyText}>
              <Text style={{ fontWeight: '700' }}>{t('subTrialEndLabel')}</Text> {formatIstDateTime(subscription.trialEndDate, language)}
            </Text>
            <Text style={COMMON_STYLES.bodyText}>
              <Text style={{ fontWeight: '700' }}>{t('subNextBillingLabel')}</Text> {formatIstDateTime(subscription.nextBillingDate, language)}
            </Text>
            <Text style={COMMON_STYLES.bodyText}>
              <Text style={{ fontWeight: '700' }}>{t('subRefundLabel')}</Text> {formatRefundStatus(subscription.authRefundStatus)}
            </Text>
            {subscription.authRefundError && (
              <Text style={{ fontSize: 12.5, color: COLORS.error }}>{subscription.authRefundError}</Text>
            )}
          </View>
        </View>
      )}

      {/* Strictly Dev-Only Trial / Payment Simulation Helper */}
      {devSimEnabled && (
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>Dev Simulation — ₹1 ट्रायल परीक्षण</Text>
          <Text style={[COMMON_STYLES.mutedText, { marginTop: 4 }]}>
            यह अनुभाग केवल डेवलपमेंट/प्रीव्यू बिल्ड में दिखाई देता है। वास्तविक Razorpay भुगतान या DB डेटा नहीं बदलता।
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            <Pressable
              onPress={() => {
                setDevSimulation('trial', 'processed');
                setFeedback({
                  variant: 'success',
                  message: 'Dev Simulation: ₹1 सत्यापित + रिफ़ंड पुष्ट (processed) और 2-Day Trial सक्रिय।',
                });
              }}
              style={COMMON_STYLES.softBtn}
            >
              <Text style={styles.refreshText}>Simulate ₹1 Trial (Refund OK)</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setDevSimulation('trial', 'failed');
                setFeedback({
                  variant: 'warning',
                  message: 'Dev Simulation: 2-Day Trial सक्रिय, ₹1 रिफ़ंड विफल स्थिति दर्ज।',
                });
              }}
              style={COMMON_STYLES.outlineBtn}
            >
              <Text style={COMMON_STYLES.outlineBtnText}>Simulate Refund Failed</Text>
            </Pressable>
            <Pressable
              onPress={() => setDevSimulation('real')}
              style={COMMON_STYLES.outlineBtn}
            >
              <Text style={COMMON_STYLES.outlineBtnText}>Reset to Real Backend</Text>
            </Pressable>
          </View>
        </View>
      )}

      <Text style={[COMMON_STYLES.mutedText, { textAlign: 'center', fontSize: 12 }]}>
        {BRAND.name} • {BRAND.tagline}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 96,
    height: 64,
  },
  trialHeadline: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primaryHover,
    marginTop: 4,
    textAlign: 'center',
  },
  disclosureBox: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    gap: 6,
  },
  disclosureTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.secondary,
    marginBottom: 2,
  },
  disclosureItem: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.text,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  refreshText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
  },
});
