import React from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from '../../i18n';
import { BRAND_LOGO_ASSET } from '../../lib/mediaAssets';
import { COLORS, COMMON_STYLES, RADIUS } from '../../lib/theme';
import { maskIndianPhone } from '../../services/phoneAuthService';
import { StateNotice } from '../StateNotice';

interface OTPVerificationScreenProps {
  phoneDigits: string;
  otpToken: string;
  submitting: boolean;
  resending: boolean;
  cooldownSeconds: number;
  errorMsg: string | null;
  infoMsg: string | null;
  onChangeOtp: (otp: string) => void;
  onVerify: () => void;
  onResend: () => void;
  onChangeNumber: () => void;
}

export function OTPVerificationScreen({
  phoneDigits,
  otpToken,
  submitting,
  resending,
  cooldownSeconds,
  errorMsg,
  infoMsg,
  onChangeOtp,
  onVerify,
  onResend,
  onChangeNumber,
}: OTPVerificationScreenProps) {
  const { t } = useTranslation();

  return (
    <View style={COMMON_STYLES.card}>
      <View style={styles.header}>
        <Image source={BRAND_LOGO_ASSET} style={styles.logo} resizeMode="contain" />
        <Text style={[COMMON_STYLES.sectionTitle, { marginTop: 8 }]}>{t('otpHeading')}</Text>
        <Text style={[COMMON_STYLES.mutedText, { textAlign: 'center', marginTop: 4 }]}>
          {t('otpSentSubtitle', { phone: maskIndianPhone(phoneDigits) })}
        </Text>
      </View>

      <View style={{ gap: 12 }}>
        <View style={{ gap: 4 }}>
          <Text style={styles.label}>{t('otpInputLabel')}</Text>
          <TextInput
            style={[COMMON_STYLES.input, styles.otpInput]}
            placeholder="• • • • • •"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            maxLength={6}
            value={otpToken}
            onChangeText={(txt) => onChangeOtp(txt.replace(/\D/g, '').slice(0, 6))}
          />
        </View>

        {errorMsg && <StateNotice variant="error" message={errorMsg} />}
        {infoMsg && <StateNotice variant="info" message={infoMsg} />}

        <Pressable
          onPress={onVerify}
          disabled={submitting}
          style={[COMMON_STYLES.primaryBtn, submitting && { opacity: 0.7 }]}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Ionicons name="shield-checkmark-outline" size={20} color="#FFFFFF" />
          )}
          <Text style={COMMON_STYLES.primaryBtnText}>{t('otpVerifyBtn')}</Text>
        </Pressable>

        <View style={styles.actionsRow}>
          <Pressable
            onPress={onResend}
            disabled={cooldownSeconds > 0 || resending}
            style={[
              COMMON_STYLES.softBtn,
              { flex: 1 },
              (cooldownSeconds > 0 || resending) && { opacity: 0.55 },
            ]}
          >
            {resending ? (
              <ActivityIndicator size="small" color={COLORS.secondary} />
            ) : (
              <Ionicons name="refresh-outline" size={16} color={COLORS.secondary} />
            )}
            <Text style={styles.actionText}>
              {cooldownSeconds > 0
                ? t('otpResendCountdown', { seconds: cooldownSeconds })
                : t('otpResendBtn')}
            </Text>
          </Pressable>

          <Pressable onPress={onChangeNumber} style={[COMMON_STYLES.outlineBtn, { flex: 1 }]}>
            <Ionicons name="create-outline" size={16} color={COLORS.secondary} />
            <Text style={COMMON_STYLES.outlineBtnText}>{t('otpChangeNumberBtn')}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    marginBottom: 16,
  },
  logo: {
    width: 100,
    height: 68,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  otpInput: {
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 8,
    paddingVertical: 14,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
  },
});
