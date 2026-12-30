import React, { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { ActivityIndicator, Alert, BackHandler, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Stack, usePathname, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FEATURES } from '@dainikmantra/shared';
import { FullAudioModal } from '../src/components/FullAudioModal';
import { MiniAudioBar } from '../src/components/MiniAudioBar';
import { ContentProvider } from '../src/context/ContentContext';
import { MobileStateProvider, useMobileState } from '../src/context/MobileStateContext';
import { LanguageProvider, useTranslation } from '../src/i18n';
import { COLORS } from '../src/lib/theme';
import { usePanchangLocation } from '../src/lib/panchangLocation';
import { usePanchangNotifyPrefs } from '../src/lib/panchangNotifyPrefs';
import { syncPanchangNotifications } from '../src/services/panchangNotifications';

const TAB_ROUTES = new Set(['/', '/index', '/pooja', '/jaap', '/rashifal', '/profile']);

function SubscriptionRouterShell() {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const insets = useSafeAreaInsets();
  const { language, t } = useTranslation();
  const [panchangLocation] = usePanchangLocation();
  const [panchangNotify, , panchangNotifyReady] = usePanchangNotifyPrefs();
  const {
    user,
    authLoading,
    subscriptionLoading,
    hasPremiumAccess,
    hasSkippedPaywall,
    isFullPlayerOpen,
    closeFullPlayer,
  } = useMobileState();

  const tabHistoryRef = useRef<string[]>(['/']);
  const exitDialogOpenRef = useRef(false);
  const navigatingBackTabRef = useRef(false);
  const autoRoutedAuthUserRef = useRef<string | null>(null);

  // Keep the rolling window of Panchang notifications (next 3 weeks / 2 months) fresh on every launch
  // and whenever the switches, city or language change.
  useEffect(() => {
    if (!panchangNotifyReady) return;
    void syncPanchangNotifications(panchangNotify, panchangLocation, language).catch(() => undefined);
  }, [panchangNotifyReady, panchangNotify, panchangLocation, language]);

  // Open the screen a notification points to (Panchang notifications carry { url: '/panchang' }).
  useEffect(() => {
    const open = (response: Notifications.NotificationResponse | null) => {
      const url = response?.notification.request.content.data?.url;
      if (url === '/panchang') router.push('/panchang');
    };
    void Notifications.getLastNotificationResponseAsync().then(open).catch(() => undefined);
    const sub = Notifications.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
  }, [router]);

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

  // Post-login / cold-start SubscriptionGuard routing (prevents routing loops)
  useEffect(() => {
    if (authLoading) return;

    // Step-by-step onboarding: login is required, then the free trial (when paid plans are on).
    if (FEATURES.onboardingFlow) {
      if (!user) {
        autoRoutedAuthUserRef.current = null;
        if (pathname !== '/onboarding' && !pathname.startsWith('/legal')) router.replace('/onboarding');
        return;
      }
      if (subscriptionLoading) return;
      if (hasPremiumAccess || !FEATURES.paidSubscriptions) {
        if (pathname === '/onboarding' || pathname === '/auth' || pathname === '/subscription') {
          router.replace('/(tabs)');
        }
        return;
      }
      if (!hasSkippedPaywall && pathname !== '/onboarding' && autoRoutedAuthUserRef.current !== user.id) {
        autoRoutedAuthUserRef.current = user.id;
        router.replace('/onboarding');
      }
      return;
    }

    if (!user) {
      autoRoutedAuthUserRef.current = null;
      // While the app is free, signing in is optional and never forced on launch.
      if (FEATURES.paidSubscriptions && pathname === '/' && !hasSkippedPaywall) {
        router.replace('/auth');
      }
      return;
    }

    if (subscriptionLoading) return;

    if (hasPremiumAccess) {
      if (pathname === '/subscription' || pathname === '/auth') {
        router.replace('/(tabs)');
      }
      return;
    }

    // Free, expired, cancelled, pending, or halted user -> show /subscription once per session
    if (
      !hasSkippedPaywall &&
      pathname !== '/subscription' &&
      autoRoutedAuthUserRef.current !== user.id
    ) {
      autoRoutedAuthUserRef.current = user.id;
      router.replace('/subscription');
    }
  }, [
    authLoading,
    hasPremiumAccess,
    hasSkippedPaywall,
    pathname,
    router,
    subscriptionLoading,
    user,
  ]);

  // Android hardware back-button handler: modal -> detail stack -> tab history -> Exit confirm
  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      // The onboarding screen handles back between its own steps.
      if (pathname === '/onboarding') return false;
      if (isFullPlayerOpen) {
        closeFullPlayer();
        return true;
      }

      const isOnTabRoot = TAB_ROUTES.has(pathname);
      if (!isOnTabRoot) {
        if (router.canGoBack()) {
          router.back();
          return true;
        }
        // If launched directly on /auth or /subscription as entry root, offer Exit confirmation
        if (pathname !== '/auth' && pathname !== '/subscription') {
          router.replace('/(tabs)');
          return true;
        }
      } else {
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
      }

      if (exitDialogOpenRef.current) return true;
      exitDialogOpenRef.current = true;
      Alert.alert(
        t('exitDialogTitle'),
        t('exitDialogMessage'),
        [
          {
            text: t('cancel'),
            style: 'cancel',
            onPress: () => {
              exitDialogOpenRef.current = false;
            },
          },
          {
            text: t('exit'),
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
  }, [closeFullPlayer, isFullPlayerOpen, pathname, router, t]);

  const isOnTabRoot = TAB_ROUTES.has(pathname);
  const miniBottom = isOnTabRoot
    ? 64 + Math.max(insets.bottom, 4)
    : Math.max(insets.bottom, 8) + 8;

  if (authLoading) {
    return (
      <View style={[styles.root, styles.bootSplash]}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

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
              accessibilityLabel={t('goBack')}
            >
              <Ionicons name="arrow-back" size={24} color={COLORS.secondary} />
            </Pressable>
          ),
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="subscription" options={{ title: t('subScreenTitle') }} />
        <Stack.Screen name="mantras/index" options={{ title: t('mantrasHeaderTitle') }} />
        <Stack.Screen name="mantras/[slug]" options={{ title: t('mantraDetailTitle') }} />
        <Stack.Screen name="deities/index" options={{ title: t('deitiesHeaderTitle') }} />
        <Stack.Screen name="deities/[slug]" options={{ title: t('deityPoojaMethodTitle') }} />
        <Stack.Screen name="music" options={{ title: t('musicHeaderTitle') }} />
        <Stack.Screen name="panchang" options={{ title: t('panchangTitle') }} />
        <Stack.Screen name="legal/[page]" options={{ title: t('footerInfoHeading') }} />
        <Stack.Screen name="settings" options={{ title: t('settingsTitle') }} />
      </Stack>

      {pathname !== '/auth' && pathname !== '/onboarding' && (
        <View style={[styles.miniAnchor, { bottom: miniBottom }]} pointerEvents="box-none">
          <MiniAudioBar />
        </View>
      )}
      <FullAudioModal />
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ContentProvider>
        <MobileStateProvider>
          <LanguageProvider>
            <SubscriptionRouterShell />
          </LanguageProvider>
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
  bootSplash: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniAnchor: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 30,
  },
});
