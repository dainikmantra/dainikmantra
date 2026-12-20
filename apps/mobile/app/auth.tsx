import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { hasActiveSubscriptionAccess } from '@dainikmantra/shared';
import Ionicons from '@expo/vector-icons/Ionicons';
import { OTPVerificationScreen } from '../src/components/auth/OTPVerificationScreen';
import { PhoneLoginScreen } from '../src/components/auth/PhoneLoginScreen';
import { DevTestingPanel } from '../src/components/dev/DevTestingPanel';
import { useMobileState } from '../src/context/MobileStateContext';
import { useTranslation } from '../src/i18n';
import { isSupabaseConfigured } from '../src/lib/supabase';
import { COLORS, COMMON_STYLES } from '../src/lib/theme';
import { sendPhoneOtp, verifyPhoneOtp } from '../src/services/phoneAuthService';

export default function AuthScreen() {
  const router = useRouter();
  const { language, setLanguage, t } = useTranslation();
  const {
    user,
    subscription,
    subscriptionLoading,
    devSimEnabled,
    skipPaywallForSession,
    refreshUserFromCloud,
  } = useMobileState();

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [fullName, setFullName] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [smsBlocked, setSmsBlocked] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [showDevPanel, setShowDevPanel] = useState(false);

  // Post-authentication routing according to subscription state
  useEffect(() => {
    if (!user || subscriptionLoading) return;
    if (hasActiveSubscriptionAccess(subscription)) {
      router.replace('/(tabs)');
    } else {
      router.replace('/subscription');
    }
  }, [router, subscription, subscriptionLoading, user]);

  // 60-second OTP resend countdown
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  const handleSendOtp = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setSmsBlocked(false);
    setSubmitting(true);
    const res = await sendPhoneOtp(phoneDigits, language);
    setSubmitting(false);

    if (!res.ok) {
      if (res.smsProviderUnconfigured) setSmsBlocked(true);
      setErrorMsg(res.message);
      return;
    }

    setOtpToken('');
    setCooldown(res.cooldownSeconds ?? 60);
    setInfoMsg(res.message);
    setStep('otp');
  };

  const handleResendOtp = async () => {
    if (cooldown > 0) return;
    setErrorMsg(null);
    setInfoMsg(null);
    setResending(true);
    const res = await sendPhoneOtp(phoneDigits, language);
    setResending(false);

    if (!res.ok) {
      if (res.smsProviderUnconfigured) setSmsBlocked(true);
      setErrorMsg(res.message);
      return;
    }

    setCooldown(res.cooldownSeconds ?? 60);
    setInfoMsg(t('otpResentNotice'));
  };

  const handleVerifyOtp = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);
    const res = await verifyPhoneOtp({
      digits: phoneDigits,
      token: otpToken,
      fullName,
      language,
    });
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }

    await refreshUserFromCloud();
  };

  const handleContinueGuest = () => {
    skipPaywallForSession();
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={COMMON_STYLES.screen} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={COMMON_STYLES.screen}
          contentContainerStyle={[COMMON_STYLES.contentContainer, { flexGrow: 1, justifyContent: 'center' }]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 8 }}>
            <Pressable
              onPress={() => setLanguage(language === 'hi' ? 'en' : 'hi')}
              style={[COMMON_STYLES.softBtn, { paddingVertical: 6, paddingHorizontal: 12 }]}
            >
              <Ionicons name="language-outline" size={16} color={COLORS.secondary} />
              <Text style={{ fontSize: 12.5, fontWeight: '700', color: COLORS.secondary }}>
                {language === 'hi' ? 'English' : 'हिन्दी'}
              </Text>
            </Pressable>
          </View>
          {step === 'phone' ? (
            <PhoneLoginScreen
              phoneDigits={phoneDigits}
              fullName={fullName}
              submitting={submitting}
              errorMsg={errorMsg}
              infoMsg={infoMsg}
              smsBlocked={smsBlocked}
              isBackendConfigured={isSupabaseConfigured}
              onChangePhone={setPhoneDigits}
              onChangeFullName={setFullName}
              onSubmit={() => void handleSendOtp()}
              onContinueGuest={handleContinueGuest}
            />
          ) : (
            <OTPVerificationScreen
              phoneDigits={phoneDigits}
              otpToken={otpToken}
              submitting={submitting}
              resending={resending}
              cooldownSeconds={cooldown}
              errorMsg={errorMsg}
              infoMsg={infoMsg}
              onChangeOtp={setOtpToken}
              onVerify={() => void handleVerifyOtp()}
              onResend={() => void handleResendOtp()}
              onChangeNumber={() => {
                setStep('phone');
                setOtpToken('');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
            />
          )}

          {devSimEnabled && (
            <View style={{ marginTop: 12 }}>
              <Pressable
                onPress={() => setShowDevPanel((prev) => !prev)}
                style={styles.devToggle}
              >
                <Text style={styles.devToggleText}>
                  {showDevPanel ? 'Dev Simulation छिपाएँ ▲' : 'Dev / QA Simulation खोलें ▼'}
                </Text>
              </Pressable>
              {showDevPanel && (
                <View style={{ marginTop: 8 }}>
                  <DevTestingPanel />
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  devToggle: {
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  devToggleText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
});
