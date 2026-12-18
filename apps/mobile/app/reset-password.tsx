import React, { useState } from 'react';
import {
  ActivityIndicator,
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
import { COLORS, COMMON_STYLES } from '../src/lib/theme';
import { updateUserPassword } from '../src/services/authService';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { user, authLoading, authDeepLinkStatus } = useMobileState();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(
    null
  );

  const handleSave = async () => {
    setFeedback(null);
    if (newPassword.length < 6) {
      setFeedback({ type: 'error', message: 'नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({ type: 'error', message: 'दोनों पासवर्ड मेल नहीं खा रहे हैं।' });
      return;
    }

    setSubmitting(true);
    const res = await updateUserPassword(newPassword);
    setSubmitting(false);
    setFeedback({ type: res.ok ? 'success' : 'error', message: res.message });
    if (res.ok) {
      setTimeout(() => router.replace('/(tabs)/profile'), 1200);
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
          <Text style={COMMON_STYLES.sectionTitle}>नया पासवर्ड सेट करें</Text>
          <Text style={[COMMON_STYLES.mutedText, { marginTop: 4 }]}>
            सत्यापित ईमेल लिंक के उपरांत नीचे अपना नया पासवर्ड दर्ज करें।
          </Text>

          {(authLoading || authDeepLinkStatus.processing) ? (
            <View style={{ paddingVertical: 20, alignItems: 'center' }}>
              <ActivityIndicator color={COLORS.primary} />
            </View>
          ) : !user ? (
            <View style={{ marginTop: 14, gap: 12 }}>
              <StateNotice
                variant={authDeepLinkStatus.variant === 'error' ? 'error' : 'warning'}
                message={
                  authDeepLinkStatus.message ??
                  'मान्य पासवर्ड रीसेट सत्र सक्रिय नहीं है। कृपया लॉगिन स्क्रीन से नया पासवर्ड रीसेट लिंक मँगवाएँ।'
                }
              />
              <Pressable onPress={() => router.replace('/auth')} style={COMMON_STYLES.primaryBtn}>
                <Text style={COMMON_STYLES.primaryBtnText}>लॉगिन पर जाएँ</Text>
              </Pressable>
            </View>
          ) : (
            <View style={{ marginTop: 14, gap: 12 }}>
              <View style={{ gap: 4 }}>
                <Text style={styles.label}>नया पासवर्ड</Text>
                <TextInput
                  style={COMMON_STYLES.input}
                  placeholder="कम से कम 6 अक्षर"
                  secureTextEntry
                  value={newPassword}
                  onChangeText={setNewPassword}
                />
              </View>

              <View style={{ gap: 4 }}>
                <Text style={styles.label}>पासवर्ड की पुष्टि करें</Text>
                <TextInput
                  style={COMMON_STYLES.input}
                  placeholder="नया पासवर्ड पुनः दर्ज करें"
                  secureTextEntry
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
              </View>

              {feedback && (
                <StateNotice
                  variant={feedback.type === 'success' ? 'success' : 'error'}
                  message={feedback.message}
                />
              )}

              <Pressable
                onPress={() => void handleSave()}
                disabled={submitting}
                style={COMMON_STYLES.primaryBtn}
              >
                <Text style={COMMON_STYLES.primaryBtnText}>
                  {submitting ? 'सहेजा जा रहा है...' : 'पासवर्ड अपडेट करें'}
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
});
