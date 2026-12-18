import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { useRouter } from 'expo-router';
import { StateNotice } from '../src/components/StateNotice';
import { useMobileState } from '../src/context/MobileStateContext';
import { BRAND_LOGO_ASSET } from '../src/lib/mediaAssets';
import { isSupabaseConfigured } from '../src/lib/supabase';
import { COLORS, COMMON_STYLES, RADIUS } from '../src/lib/theme';
import {
  loginWithEmail,
  registerWithEmail,
  resendConfirmationEmail,
  sendPasswordResetEmail,
} from '../src/services/authService';

type AuthMode = 'login' | 'register' | 'forgot';

export default function AuthScreen() {
  const router = useRouter();
  const { user, authDeepLinkStatus, setAuthDeepLinkStatus } = useMobileState();

  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [showResend, setShowResend] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(
    null
  );

  useEffect(() => {
    if (user) {
      router.replace('/(tabs)/profile');
    }
  }, [router, user]);

  const handleResend = async () => {
    if (!email.trim()) {
      setFeedback({ type: 'error', message: 'कृपया पहले अपना पंजीकृत ईमेल पता दर्ज करें।' });
      return;
    }
    setResending(true);
    const res = await resendConfirmationEmail(email);
    setResending(false);
    setFeedback({ type: res.ok ? 'success' : 'error', message: res.message });
  };

  const handleSubmit = async () => {
    setFeedback(null);
    setAuthDeepLinkStatus({ processing: false, variant: null, message: null });
    if (!email.trim()) {
      setFeedback({ type: 'error', message: 'कृपया अपना ईमेल पता दर्ज करें।' });
      return;
    }

    setSubmitting(true);
    if (mode === 'forgot') {
      const res = await sendPasswordResetEmail(email);
      setSubmitting(false);
      setFeedback({ type: res.ok ? 'success' : 'error', message: res.message });
      return;
    }

    if (mode === 'register') {
      const res = await registerWithEmail({ fullName, email, password });
      setSubmitting(false);
      setFeedback({ type: res.ok ? 'success' : 'error', message: res.message });
      if (res.ok && res.needsEmailConfirmation) {
        setShowResend(true);
      }
      if (res.ok && res.data?.session) {
        router.replace('/(tabs)/profile');
      }
      return;
    }

    const res = await loginWithEmail({ email, password });
    setSubmitting(false);
    setFeedback({ type: res.ok ? 'success' : 'error', message: res.message });
    if (!res.ok && res.message.includes('सत्यापन')) {
      setShowResend(true);
    }
    if (res.ok) {
      router.replace('/(tabs)/profile');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={COMMON_STYLES.screen}
        contentContainerStyle={COMMON_STYLES.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={COMMON_STYLES.card}>
          <View style={{ alignItems: 'center', marginBottom: 16 }}>
            <Image source={BRAND_LOGO_ASSET} style={styles.logo} resizeMode="contain" />
            <Text style={COMMON_STYLES.sectionTitle}>
              {mode === 'login' && 'साधक लॉगिन (Login)'}
              {mode === 'register' && 'नया खाता बनाएँ (Signup)'}
              {mode === 'forgot' && 'पासवर्ड रीसेट (Forgot Password)'}
            </Text>
            <Text style={[COMMON_STYLES.mutedText, { textAlign: 'center', marginTop: 4 }]}>
              बिना लॉगिन भी आप सभी मंत्र, पूजा व जप काउंटर का उपयोग कर सकते हैं।
            </Text>
          </View>

          {authDeepLinkStatus.processing && (
            <View style={{ marginBottom: 12, alignItems: 'center', gap: 6 }}>
              <ActivityIndicator color={COLORS.primary} />
              <Text style={COMMON_STYLES.mutedText}>
                {authDeepLinkStatus.message ?? 'सत्यापन लिंक जांचा जा रहा है...'}
              </Text>
            </View>
          )}

          {!authDeepLinkStatus.processing && authDeepLinkStatus.message && authDeepLinkStatus.variant && (
            <View style={{ marginBottom: 12 }}>
              <StateNotice
                variant={authDeepLinkStatus.variant}
                message={authDeepLinkStatus.message}
              />
            </View>
          )}

          {!isSupabaseConfigured && (
            <StateNotice
              variant="warning"
              message="बैकएंड प्रमाणीकरण अभी उपलब्ध नहीं है। आप अतिथि मोड में साधना जारी रख सकते हैं।"
            />
          )}

        <View style={styles.modeRow}>
          <Pressable
            onPress={() => {
              setMode('login');
              setFeedback(null);
            }}
            style={[styles.modeBtn, mode === 'login' && styles.modeBtnActive]}
          >
            <Text style={[styles.modeText, mode === 'login' && { color: '#FFFFFF' }]}>Login</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setMode('register');
              setFeedback(null);
            }}
            style={[styles.modeBtn, mode === 'register' && styles.modeBtnActive]}
          >
            <Text style={[styles.modeText, mode === 'register' && { color: '#FFFFFF' }]}>Signup</Text>
          </Pressable>
        </View>

        <View style={{ gap: 12, marginTop: 14 }}>
          {mode === 'register' && (
            <View style={{ gap: 4 }}>
              <Text style={styles.label}>पूरा नाम (Full Name)</Text>
              <TextInput
                style={COMMON_STYLES.input}
                placeholder="जैसे: रमेश शर्मा"
                value={fullName}
                onChangeText={setFullName}
              />
            </View>
          )}

          <View style={{ gap: 4 }}>
            <Text style={styles.label}>ईमेल (Email)</Text>
            <TextInput
              style={COMMON_STYLES.input}
              placeholder="name@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          {mode !== 'forgot' && (
            <View style={{ gap: 4 }}>
              <Text style={styles.label}>पासवर्ड (Password)</Text>
              <TextInput
                style={COMMON_STYLES.input}
                placeholder="कम से कम 6 अक्षर"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>
          )}

          {feedback && (
            <StateNotice
              variant={feedback.type === 'success' ? 'success' : 'error'}
              message={feedback.message}
            />
          )}

            <Pressable
              onPress={() => void handleSubmit()}
              disabled={submitting}
              style={[COMMON_STYLES.primaryBtn, submitting && { opacity: 0.7 }]}
            >
              {submitting && <ActivityIndicator color="#FFFFFF" size="small" />}
              <Text style={COMMON_STYLES.primaryBtnText}>
                {submitting
                  ? 'प्रक्रिया जारी...'
                  : mode === 'login'
                    ? 'लॉगिन करें'
                    : mode === 'register'
                      ? 'खाता बनाएँ'
                      : 'रीसेट लिंक भेजें'}
              </Text>
            </Pressable>

            {showResend && mode !== 'forgot' && (
              <Pressable
                onPress={() => void handleResend()}
                disabled={resending}
                style={[COMMON_STYLES.outlineBtn, resending && { opacity: 0.7 }]}
              >
                <Text style={COMMON_STYLES.outlineBtnText}>
                  {resending ? 'ईमेल भेजा जा रहा है...' : 'सत्यापन ईमेल पुनः भेजें'}
                </Text>
              </Pressable>
            )}
          </View>

          <View style={styles.footerRow}>
            {mode !== 'forgot' ? (
              <Pressable
                onPress={() => {
                  setMode('forgot');
                  setFeedback(null);
                }}
              >
                <Text style={styles.link}>पासवर्ड भूल गए?</Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => {
                  setMode('login');
                  setFeedback(null);
                }}
              >
                <Text style={styles.link}>लॉगिन पर वापस जाएँ</Text>
              </Pressable>
            )}

            <Pressable onPress={() => router.replace('/(tabs)/jaap')}>
              <Text style={COMMON_STYLES.mutedText}>अतिथि रूप में जप जारी रखें →</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 64,
    height: 64,
    borderRadius: 16,
    marginBottom: 10,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.backgroundSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  modeText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  label: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16,
  },
  link: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.secondary,
    textDecorationLine: 'underline',
  },
});
