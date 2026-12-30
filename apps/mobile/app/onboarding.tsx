import React from 'react';
import { Redirect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FEATURES } from '@dainikmantra/shared';
import { OnboardingFlow } from '../src/components/onboarding/OnboardingFlow';
import { useMobileState } from '../src/context/MobileStateContext';
import { COMMON_STYLES } from '../src/lib/theme';

export default function OnboardingRoute() {
  const router = useRouter();
  const { user, refreshUserFromCloud, skipPaywallForSession } = useMobileState();

  if (!FEATURES.onboardingFlow) return <Redirect href="/(tabs)" />;

  return (
    <SafeAreaView style={COMMON_STYLES.screen} edges={['top', 'bottom']}>
      <OnboardingFlow
        initialStep={user ? 'trial' : 'welcome'}
        includeTrial={FEATURES.paidSubscriptions}
        onLoggedIn={refreshUserFromCloud}
        onFinished={() => router.replace('/(tabs)')}
        onSkipTrial={() => {
          skipPaywallForSession();
          router.replace('/(tabs)');
        }}
      />
    </SafeAreaView>
  );
}
