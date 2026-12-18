import React, { useCallback, useEffect, useRef } from 'react';
import { Alert, BackHandler, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Stack, usePathname, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FullAudioModal } from '../src/components/FullAudioModal';
import { MiniAudioBar } from '../src/components/MiniAudioBar';
import { ContentProvider } from '../src/context/ContentContext';
import { MobileStateProvider, useMobileState } from '../src/context/MobileStateContext';
import { COLORS } from '../src/lib/theme';
import { applyAuthSessionFromDeepLink } from '../src/services/authService';

const TAB_ROUTES = new Set(['/', '/index', '/pooja', '/jaap', '/rashifal', '/profile']);

function isAuthCallbackUrl(url: string): boolean {
  return (
    url.includes('auth') ||
    url.includes('reset-password') ||
    url.includes('code=') ||
    url.includes('access_token=') ||
    url.includes('token_hash=') ||
    url.includes('error_description=') ||
    url.includes('error_code=')
  );
}

function DeepLinkAndOverlayShell() {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const insets = useSafeAreaInsets();
  const {
    isFullPlayerOpen,
    closeFullPlayer,
    refreshUserFromCloud,
    setAuthDeepLinkStatus,
  } = useMobileState();

  const handledUrlsRef = useRef<Set<string>>(new Set());
  const tabHistoryRef = useRef<string[]>(['/']);
  const exitDialogOpenRef = useRef(false);
  const navigatingBackTabRef = useRef(false);

  // Maintain deterministic visited-tab history for Android hardware back navigation
  useEffect(() => {
    if (!TAB_ROUTES.has(pathname)) return;
    const normalized = pathname === '/index' ? '/' : pathname;
    if (navigatingBackTabRef.current) {
      navigatingBackTabRef.current = false;
      return;
    }
    const hist = tabHistoryRef.current;
    if (hist[hist.length - 1] !== normalized) {
      const next = hist.filter((p) => p !== normalized);
      next.push(normalized);
      tabHistoryRef.current = next;
    }
  }, [pathname]);

  const handleIncomingAuthUrl = useCallback(
    (rawUrl: string | null | undefined) => {
      if (!rawUrl || !isAuthCallbackUrl(rawUrl)) return;
      if (handledUrlsRef.current.has(rawUrl)) return;
      handledUrlsRef.current.add(rawUrl);

      setAuthDeepLinkStatus({
        processing: true,
        variant: 'info',
        message: 'ईमेल सत्यापन लिंक की जांच की जा रही है...',
      });

      void applyAuthSessionFromDeepLink(rawUrl).then(async (res) => {
        if (res.handled && !res.error) {
          await refreshUserFromCloud();
          if (res.type === 'recovery') {
            setAuthDeepLinkStatus({
              processing: false,
              variant: 'success',
              message: 'लिंक सत्यापित हो गया। अब कृपया अपना नया पासवर्ड सेट करें।',
            });
            router.push('/reset-password');
          } else {
            setAuthDeepLinkStatus({
              processing: false,
              variant: 'success',
              message: 'ईमेल सत्यापन पूर्ण हुआ और आपका DainikMantra खाता सक्रिय है।',
            });
            router.replace('/(tabs)/profile');
          }
          return;
        }

        if (res.error) {
          setAuthDeepLinkStatus({
            processing: false,
            variant: 'error',
            message: res.error,
          });
          if (res.type === 'recovery') {
            router.replace('/reset-password');
          } else {
            router.replace('/auth');
          }
          return;
        }

        setAuthDeepLinkStatus({ processing: false, variant: null, message: null });
      });
    },
    [refreshUserFromCloud, router, setAuthDeepLinkStatus]
  );

  // Handle both cold-start deep links and foreground URL events
  useEffect(() => {
    void Linking.getInitialURL().then((initial) => {
      if (initial) handleIncomingAuthUrl(initial);
    });
    const sub = Linking.addEventListener('url', (event) => {
      handleIncomingAuthUrl(event.url);
    });
    return () => sub.remove();
  }, [handleIncomingAuthUrl]);

  // Android hardware back-button handler: modal -> detail stack -> tab history -> Home exit confirm
  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (isFullPlayerOpen) {
        closeFullPlayer();
        return true;
      }

      const isOnTabRoot = TAB_ROUTES.has(pathname);
      if (!isOnTabRoot) {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/(tabs)');
        }
        return true;
      }

      const normalized = pathname === '/index' ? '/' : pathname;
      if (normalized !== '/') {
        const hist = tabHistoryRef.current;
        if (hist.length > 1) {
          hist.pop();
          const prevTab = hist[hist.length - 1] || '/';
          navigatingBackTabRef.current = true;
          router.replace((prevTab === '/' ? '/(tabs)' : `/(tabs)${prevTab}`) as '/(tabs)');
        } else {
          tabHistoryRef.current = ['/'];
          navigatingBackTabRef.current = true;
          router.replace('/(tabs)');
        }
        return true;
      }

      if (exitDialogOpenRef.current) return true;
      exitDialogOpenRef.current = true;
      Alert.alert(
        'DainikMantra',
        'क्या आप DainikMantra से बाहर निकलना चाहते हैं?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => {
              exitDialogOpenRef.current = false;
            },
          },
          {
            text: 'Exit',
            style: 'destructive',
            onPress: () => {
              exitDialogOpenRef.current = false;
              BackHandler.exitApp();
            },
          },
        ],
        {
          cancelable: true,
          onDismiss: () => {
            exitDialogOpenRef.current = false;
          },
        }
      );
      return true;
    });

    return () => subscription.remove();
  }, [closeFullPlayer, isFullPlayerOpen, pathname, router]);

  const isOnTabRoot = TAB_ROUTES.has(pathname);
  const miniBottom = isOnTabRoot
    ? 64 + Math.max(insets.bottom, 4)
    : Math.max(insets.bottom, 8) + 8;

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.card },
          headerTintColor: COLORS.secondary,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: COLORS.background },
          headerLeft: ({ canGoBack }) => (
            <Pressable
              onPress={() => {
                if (canGoBack && router.canGoBack()) {
                  router.back();
                } else {
                  router.replace('/(tabs)');
                }
              }}
              style={{ paddingRight: 14, paddingVertical: 6 }}
              accessibilityLabel="वापस जाएँ"
            >
              <Ionicons name="arrow-back" size={24} color={COLORS.secondary} />
            </Pressable>
          ),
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

      <View style={[styles.miniAnchor, { bottom: miniBottom }]} pointerEvents="box-none">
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
  },
});
