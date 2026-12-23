import React from 'react';
import { ScrollView } from 'react-native';
import { Redirect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FEATURES } from '@dainikmantra/shared';
import { SubscriptionScreen } from '../src/components/subscription/SubscriptionScreen';
import { COMMON_STYLES } from '../src/lib/theme';

export default function SubscriptionRouteScreen() {
  if (!FEATURES.paidSubscriptions) return <Redirect href="/(tabs)" />;
  return (
    <SafeAreaView style={COMMON_STYLES.screen} edges={['bottom']}>
      <ScrollView
        style={COMMON_STYLES.screen}
        contentContainerStyle={COMMON_STYLES.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
        <SubscriptionScreen />
      </ScrollView>
    </SafeAreaView>
  );
}
