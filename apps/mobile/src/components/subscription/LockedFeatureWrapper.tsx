import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMobileState } from '../../context/MobileStateContext';
import { PaywallOverlay } from './PaywallOverlay';

interface LockedFeatureWrapperProps {
  children: React.ReactNode;
  variant?: 'card' | 'screen';
  titleHindi?: string;
  descriptionHindi?: string;
}

/**
 * Wraps subscription-protected devotional content without destroying or hiding
 * the underlying layout. Trial/active users see completely unwrapped children.
 */
export function LockedFeatureWrapper({
  children,
  variant = 'card',
  titleHindi,
  descriptionHindi,
}: LockedFeatureWrapperProps) {
  const router = useRouter();
  const { hasPremiumAccess, user } = useMobileState();

  if (hasPremiumAccess) {
    return <>{children}</>;
  }

  const openUnlockFlow = () => {
    if (!user) {
      router.push('/auth');
      return;
    }
    router.push('/subscription');
  };

  if (variant === 'screen') {
    return (
      <View style={styles.screenRoot}>
        <View style={styles.screenRoot} pointerEvents="none">
          {children}
        </View>
        <PaywallOverlay
          titleHindi={titleHindi}
          descriptionHindi={descriptionHindi}
          ctaLabelHindi={user ? '₹1 में 2-दिन ट्रायल शुरू करें' : 'लॉगिन करें व अनलॉक करें'}
          onUnlock={openUnlockFlow}
          onBackHome={() => router.replace('/(tabs)')}
        />
      </View>
    );
  }

  return (
    <Pressable onPress={openUnlockFlow} style={styles.cardWrapper}>
      <View pointerEvents="none">{children}</View>
      <PaywallOverlay
        compact
        titleHindi={titleHindi}
        descriptionHindi={descriptionHindi}
        ctaLabelHindi={user ? 'अनलॉक करें' : 'लॉगिन व अनलॉक करें'}
        onUnlock={openUnlockFlow}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    position: 'relative',
  },
  cardWrapper: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 18,
  },
});
