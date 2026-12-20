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
import { BRAND } from '@dainikmantra/shared';
import { BRAND_LOGO_ASSET } from '../../lib/mediaAssets';
import { COLORS, COMMON_STYLES, RADIUS } from '../../lib/theme';
import { isValidIndianMobile, sanitizeIndianPhoneDigits } from '../../services/phoneAuthService';
import { StateNotice } from '../StateNotice';

interface PhoneLoginScreenProps {
  phoneDigits: string;
  fullName: string;
  submitting: boolean;
  errorMsg: string | null;
  infoMsg: string | null;
  smsBlocked: boolean;
  isBackendConfigured: boolean;
  onChangePhone: (digits: string) => void;
  onChangeFullName: (name: string) => void;
  onSubmit: () => void;
  onContinueGuest?: () => void;
}

export function PhoneLoginScreen({
  phoneDigits,
  fullName,
  submitting,
  errorMsg,
  infoMsg,
  smsBlocked,
  isBackendConfigured,
  onChangePhone,
  onChangeFullName,
  onSubmit,
  onContinueGuest,
}: PhoneLoginScreenProps) {
  const digitsReady = isValidIndianMobile(phoneDigits);

  return (
    <View style={COMMON_STYLES.card}>
      <View style={styles.brandHeader}>
        <Image source={BRAND_LOGO_ASSET} style={styles.logo} resizeMode="contain" />
        <Text style={styles.tagline}>{BRAND.tagline}</Text>
        <Text style={[COMMON_STYLES.sectionTitle, { marginTop: 10, fontSize: 22 }]}>
          स्वागत है! 🙏
        </Text>
        <Text style={[COMMON_STYLES.mutedText, { textAlign: 'center', marginTop: 4 }]}>
          अपने मोबाइल नंबर से आगे बढ़ें।
        </Text>
      </View>

      {!isBackendConfigured && (
        <View style={{ marginBottom: 12 }}>
          <StateNotice
            variant="warning"
            message="बैकएंड अभी कॉन्फ़िगर नहीं है। आप डेवलपमेंट सिमुलेशन या अतिथि पूर्वावलोकन का उपयोग कर सकते हैं।"
          />
        </View>
      )}

      {smsBlocked && (
        <View style={{ marginBottom: 12 }}>
          <StateNotice
            variant="warning"
            message="लाइव SMS प्रदाता अभी सक्रिय नहीं है (वास्तविक मोबाइल पर OTP डिलीवरी अवरुद्ध है)। कृपया टेस्टिंग के लिए Supabase Test Phone Numbers या नीचे दिए डेवलपमेंट सिमुलेशन पैनल का उपयोग करें।"
          />
        </View>
      )}

      <View style={{ gap: 12 }}>
        <View style={{ gap: 4 }}>
          <Text style={styles.label}>साधक का नाम (वैकल्पिक — नए खाते के लिए)</Text>
          <TextInput
            style={COMMON_STYLES.input}
            placeholder="जैसे: रमेश शर्मा"
            placeholderTextColor={COLORS.textMuted}
            value={fullName}
            onChangeText={onChangeFullName}
            autoCapitalize="words"
          />
        </View>

        <View style={{ gap: 4 }}>
          <Text style={styles.label}>10-अंकीय मोबाइल नंबर</Text>
          <View style={styles.phoneRow}>
            <View style={styles.countryBadge}>
              <Text style={styles.countryText}>🇮🇳 +91</Text>
            </View>
            <TextInput
              style={[COMMON_STYLES.input, styles.phoneInput]}
              placeholder="9876543210"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="phone-pad"
              autoComplete="tel-national"
              maxLength={10}
              value={phoneDigits}
              onChangeText={(txt) => onChangePhone(sanitizeIndianPhoneDigits(txt))}
            />
          </View>
          <Text style={[COMMON_STYLES.mutedText, { fontSize: 12 }]}>
            {phoneDigits.length}/10 अंक {digitsReady ? '• मान्य भारतीय मोबाइल नंबर' : ''}
          </Text>
        </View>

        {errorMsg && <StateNotice variant="error" message={errorMsg} />}
        {infoMsg && <StateNotice variant="info" message={infoMsg} />}

        <Pressable
          onPress={onSubmit}
          disabled={submitting}
          style={[COMMON_STYLES.primaryBtn, submitting && { opacity: 0.7 }]}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Ionicons name="arrow-forward-circle-outline" size={20} color="#FFFFFF" />
          )}
          <Text style={COMMON_STYLES.primaryBtnText}>जारी रखें (Continue)</Text>
        </Pressable>

        {onContinueGuest && (
          <Pressable onPress={onContinueGuest} style={styles.skipRow}>
            <Text style={styles.skipText}>लॉगिन के बिना निःशुल्क पूर्वावलोकन देखें →</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  brandHeader: {
    alignItems: 'center',
    marginBottom: 18,
  },
  logo: {
    width: 120,
    height: 80,
  },
  tagline: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
    marginTop: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countryBadge: {
    backgroundColor: COLORS.backgroundSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  countryText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    letterSpacing: 1,
  },
  skipRow: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  skipText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
  },
});
