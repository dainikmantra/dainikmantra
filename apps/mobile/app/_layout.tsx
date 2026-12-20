import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Alert, BackHandler, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Stack, usePathname, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FullAudioModal } from '../src/components/FullAudioModal';
import { MiniAudioBar } from '../src/components/MiniAudioBar';
import { ContentProvider } from '../src/context/ContentContext';
import { MobileStateProvider, useMobileState } from '../src/context/MobileStateContext';
import { COLORS } from '../src/lib/theme';

const TAB_ROUTES = new Set(['/', '/index', '/pooja', '/jaap', '/rashifal', '/profile']);

function SubscriptionRouterShell() {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const insets = useSafeAreaInsets();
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

    if (!user) {
      autoRoutedAuthUserRef.current = null;
      if (pathname === '/' && !hasSkippedPaywall) {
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
              accessibilityLabel="वापस जाएँ"
            >
              <Ionicons name="arrow-back" size={24} color={COLORS.secondary} />
            </Pressable>
          ),
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="subscription" options={{ title: 'सदस्यता एवं 2-दिन ट्रायल' }} />
        <Stack.Screen name="mantras/index" options={{ title: 'संस्कृत मंत्र संग्रह' }} />
        <Stack.Screen name="mantras/[slug]" options={{ title: 'मंत्र विवरण एवं अर्थ' }} />
        <Stack.Screen name="deities/index" options={{ title: 'प्रमुख देवी-देवता' }} />
        <Stack.Screen name="deities/[slug]" options={{ title: 'देवता एवं पूजा विवरण' }} />
        <Stack.Screen name="music" options={{ title: 'भक्ति संगीत एवं आरती' }} />
      </Stack>

      {pathname !== '/auth' && (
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
          <SubscriptionRouterShell />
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
