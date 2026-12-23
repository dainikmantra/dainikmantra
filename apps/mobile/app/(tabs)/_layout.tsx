import React from 'react';
import { Tabs } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FEATURES } from '@dainikmantra/shared';
import { useTranslation } from '../../src/i18n';
import { COLORS } from '../../src/lib/theme';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.card,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: 60 + Math.max(insets.bottom, 4),
          paddingBottom: Math.max(insets.bottom, 6),
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11.5,
          fontWeight: '700',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('navHome'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={typeof color === 'string' ? color : COLORS.primary} />
          ),
        }}
      />
      <Tabs.Screen
        name="pooja"
        options={{
          title: t('navPooja'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="flame-outline" size={size} color={typeof color === 'string' ? color : COLORS.primary} />
          ),
        }}
      />
      <Tabs.Screen
        name="jaap"
        options={{
          title: t('navJaap'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="meditation" size={size} color={typeof color === 'string' ? color : COLORS.primary} />
          ),
        }}
      />
      <Tabs.Screen
        name="rashifal"
        options={{
          href: FEATURES.rashifal ? undefined : null,
          title: t('navRashifal'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="sunny-outline" size={size} color={typeof color === 'string' ? color : COLORS.primary} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('navProfile'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={typeof color === 'string' ? color : COLORS.primary} />
          ),
        }}
      />
    </Tabs>
  );
}
