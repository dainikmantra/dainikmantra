import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  BRAND,
  formatSubscriptionStatusHindi,
  getIstDateContext,
} from '@dainikmantra/shared';
import { useMobileState } from '../../context/MobileStateContext';
import { BRAND_LOGO_ASSET } from '../../lib/mediaAssets';
import { COLORS, COMMON_STYLES, RADIUS } from '../../lib/theme';
import {
  cancelUserSubscription,
  initiateOneRupeeMandateTrial,
} from '../../services/paymentService';
import { StateNotice } from '../StateNotice';

function formatIstDateTime(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return getIstDateContext(d).formattedDateHindi;
}

function formatRefundStatusHindi(status?: string): string {
  switch (status) {
    case 'processed':
      return 'पूर्ण ₹1 रिफ़ंड सफल (Razorpay द्वारा पुष्ट)';
    case 'initiated':
      return '₹1 रिफ़ंड आरंभ — बैंक प्रोसेसिंग प्रतीक्षारत';
    case 'pending':
      return 'सत्यापन के बाद ₹1 रिफ़ंड प्रारंभ होगा';
    case 'failed':
      return '₹1 रिफ़ंड असफल (सपोर्ट / पुनः प्रयास आवश्यक)';
    default:
      return 'लागू नहीं';
  }
}

export function SubscriptionScreen() {
  const router = useRouter();
  const {
    user,
    subscription,
    hasPremiumAccess,
    devSimEnabled,
    setDevSimulation,
    skipPaywallForSession,
    refreshSubscription,
  } = useMobileState();

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: 'info' | 'warning' | 'success' | 'error';
    message: string;
  } | null>(null);

  const firstDebitDateHindi = useMemo(() => {
    if (subscription?.nextBillingDate) {
      return formatIstDateTime(subscription.nextBillingDate);
    }
    const twoDaysOut = new Date(Date.now() + 48 * 60 * 60 * 1000);
    return getIstDateContext(twoDaysOut).formattedDateHindi;
  }, [subscription?.nextBillingDate]);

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
              {formatSubscriptionStatusHindi(status)}
            </Text>
          </View>
          <Text style={[COMMON_STYLES.sectionTitle, { marginTop: 10, textAlign: 'center', fontSize: 21 }]}>
            ₹1 — UPI AutoPay मैंडेट सत्यापन
          </Text>
          <Text style={styles.trialHeadline}>
            2-दिन का निःशुल्क ट्रायल • उसके बाद ₹999/महीना
          </Text>
          <Text style={[COMMON_STYLES.mutedText, { textAlign: 'center', marginTop: 4 }]}>
            ट्रायल समाप्त होने से पहले किसी भी समय रद्द करें।
          </Text>
        </View>

        {subscription?.isSimulated && (
          <View style={{ marginBottom: 12 }}>
            <StateNotice
              variant="info"
              message="यह डेवलपमेंट सिमुलेशन स्थिति है — वास्तविक भुगतान या बैकएंड सदस्यता परिवर्तित नहीं हुई है।"
            />
          </View>
        )}

        {status === 'pending' && (
          <View style={{ marginBottom: 12 }}>
            <StateNotice
              variant="warning"
              message="आपका UPI AutoPay मैंडेट सत्यापन अभी प्रतीक्षारत (Pending) है। सत्यापन पूर्ण होने तक प्रीमियम एक्सेस सक्रिय नहीं होगा।"
            />
          </View>
        )}

        {status === 'halted' && (
          <View style={{ marginBottom: 12 }}>
            <StateNotice
              variant="error"
              message="आवर्ती ₹999 भुगतान अवरुद्ध (Halted) है। कृपया UPI AutoPay मैंडेट पुनः अधिकृत करें या सहायता लें।"
            />
          </View>
        )}

        {/* Transparent Disclosures */}
        <View style={styles.disclosureBox}>
          <Text style={styles.disclosureTitle}>स्पष्ट भुगतान एवं ट्रायल नियम</Text>
          <Text style={styles.disclosureItem}>
            • <Text style={{ fontWeight: '700' }}>₹1 का उद्देश्य:</Text> यह ₹1 केवल आपके UPI AutoPay मैंडेट की पुष्टि के लिए लिया जाता है, यह मासिक सदस्यता शुल्क नहीं है।
          </Text>
          <Text style={styles.disclosureItem}>
            • <Text style={{ fontWeight: '700' }}>₹1 कटौती व रिफ़ंड:</Text> ₹1 UPI के माध्यम से कटने और मैंडेट सत्यापित होने पर सिस्टम द्वारा पूर्ण ₹1 रिफ़ंड तुरंत आरंभ किया जाता है। रिफ़ंड पुष्टि होने पर स्थिति अपडेट की जाती है।
          </Text>
          <Text style={styles.disclosureItem}>
            • <Text style={{ fontWeight: '700' }}>2-दिन ट्रायल अवधि:</Text> सत्यापन के समय से पूरे 48 घंटे (2 दिन) तक सभी मंत्र, पूजा, जप, भक्ति संगीत व राशिफल पूर्णतः निःशुल्क रहेंगे।
          </Text>
          <Text style={styles.disclosureItem}>
            • <Text style={{ fontWeight: '700' }}>प्रथम आवर्ती कटौती:</Text> यदि आप रद्द नहीं करते हैं, तो ₹999/महीना का पहला शुल्क <Text style={{ fontWeight: '700' }}>{firstDebitDateHindi}</Text> को देय होगा।
          </Text>
          <Text style={styles.disclosureItem}>
            • <Text style={{ fontWeight: '700' }}>रद्दीकरण नीति:</Text> ट्रायल अवधि के दौरान रद्द करने पर तत्काल रद्दीकरण होता है और ₹999 कटौती नहीं होती। सक्रिय मासिक अवधि में रद्द करने पर वर्तमान बिलिंग चक्र समाप्त होने के बाद नवीनीकरण रुक जाता है।
          </Text>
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
                Pay ₹1 & Start 2-Day Trial
              </Text>
            </Pressable>

            <Pressable onPress={handleSkip} style={COMMON_STYLES.outlineBtn}>
              <Text style={COMMON_STYLES.outlineBtnText}>Skip for now (अभी स्किप करें)</Text>
            </Pressable>
          </View>
        ) : (
          <View style={{ gap: 10, marginTop: 14 }}>
            <StateNotice
              variant="success"
              message={`आपकी DainikMantra सदस्यता सक्रिय है (${formatSubscriptionStatusHindi(status)})।`}
            />
            <Pressable onPress={() => router.replace('/(tabs)')} style={COMMON_STYLES.primaryBtn}>
              <Ionicons name="home" size={18} color="#FFFFFF" />
              <Text style={COMMON_STYLES.primaryBtnText}>होम स्क्रीन पर जाएँ</Text>
            </Pressable>
            <Pressable onPress={() => void handleCancel()} style={COMMON_STYLES.outlineBtn}>
              <Text style={COMMON_STYLES.outlineBtnText}>सदस्यता रद्द करें (Cancel)</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Current Subscription Details Card */}
      {user && subscription && (
        <View style={COMMON_STYLES.card}>
          <View style={styles.rowBetween}>
            <Text style={COMMON_STYLES.sectionTitle}>वर्तमान सदस्यता विवरण</Text>
            <Pressable onPress={() => void refreshSubscription()} style={COMMON_STYLES.softBtn}>
              <Ionicons name="refresh-outline" size={15} color={COLORS.secondary} />
              <Text style={styles.refreshText}>ताज़ा करें</Text>
            </Pressable>
          </View>
          <View style={{ marginTop: 10, gap: 6 }}>
            <Text style={COMMON_STYLES.bodyText}>
              <Text style={{ fontWeight: '700' }}>प्लान:</Text> DainikMantra मासिक (₹999/महीना)
            </Text>
            <Text style={COMMON_STYLES.bodyText}>
              <Text style={{ fontWeight: '700' }}>स्थिति:</Text> {formatSubscriptionStatusHindi(status)}
            </Text>
            <Text style={COMMON_STYLES.bodyText}>
              <Text style={{ fontWeight: '700' }}>ट्रायल समाप्ति:</Text> {formatIstDateTime(subscription.trialEndDate)}
            </Text>
            <Text style={COMMON_STYLES.bodyText}>
              <Text style={{ fontWeight: '700' }}>अगली बिलिंग तिथि:</Text> {formatIstDateTime(subscription.nextBillingDate)}
            </Text>
            <Text style={COMMON_STYLES.bodyText}>
              <Text style={{ fontWeight: '700' }}>₹1 रिफ़ंड स्थिति:</Text> {formatRefundStatusHindi(subscription.authRefundStatus)}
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
