import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FullAudioModal } from '../src/components/FullAudioModal';
import { MiniAudioBar } from '../src/components/MiniAudioBar';
import { ContentProvider } from '../src/context/ContentContext';
import { MobileStateProvider, useMobileState } from '../src/context/MobileStateContext';
import { COLORS } from '../src/lib/theme';
import { applyAuthSessionFromDeepLink } from '../src/services/authService';

function DeepLinkAndOverlayShell() {
  const incomingUrl = Linking.useURL();
  const router = useRouter();
  const { refreshUserFromCloud } = useMobileState();

  useEffect(() => {
    if (!incomingUrl) return;
    if (!incomingUrl.includes('auth') && !incomingUrl.includes('reset-password')) {
      return;
    }

    void applyAuthSessionFromDeepLink(incomingUrl).then(async (res) => {
      if (res.handled) {
        await refreshUserFromCloud();
      }
      if (res.type === 'recovery') {
        router.push('/reset-password');
      } else if (res.handled) {
        router.replace('/(tabs)/profile');
      }
    });
  }, [incomingUrl, refreshUserFromCloud, router]);

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.card },
          headerTintColor: COLORS.secondary,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="mantras/index" options={{ title: 'संस्कृत मंत्र संग्रह' }} />
        <Stack.Screen name="mantras/[slug]" options={{ title: 'मंत्र विवरण एवं अर्थ' }} />
        <Stack.Screen name="deities/index" options={{ title: 'प्रमुख देवी-देवता' }} />
        <Stack.Screen name="deities/[slug]" options={{ title: 'देवता एवं पूजा विवरण' }} />
        <Stack.Screen name="music" options={{ title: 'भक्ति संगीत एवं आरती' }} />
        <Stack.Screen name="auth" options={{ title: 'साधक लॉगिन / पंजीकरण' }} />
        <Stack.Screen name="reset-password" options={{ title: 'नया पासवर्ड सेट करें' }} />
      </Stack>

      <View style={styles.miniAnchor} pointerEvents="box-none">
        <MiniAudioBar />
      </View>
      <FullAudioModal />
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ContentProvider>
        <MobileStateProvider>
          <DeepLinkAndOverlayShell />
        </MobileStateProvider>
      </ContentProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  miniAnchor: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 66,
  },
});
