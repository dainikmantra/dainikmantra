import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useMobileState } from '../../context/MobileStateContext';
import { useTranslation } from '../../i18n';
import { DEV_SIMULATION_OPTIONS } from '../../lib/devTesting';
import { COLORS, COMMON_STYLES, RADIUS } from '../../lib/theme';

/**
 * Developer / QA Simulation Drawer: rendered ONLY when `devSimEnabled` is true
 * (`__DEV__` or `preview` build variant). Never rendered in production builds.
 */
export function DevTestingPanel() {
  const { language } = useTranslation();
  const {
    devSimEnabled,
    devSimState,
    devRefundStatus,
    setDevSimulation,
    resetPaywallSkip,
  } = useMobileState();

  if (!devSimEnabled) {
    return null;
  }

  return (
    <View style={[COMMON_STYLES.card, styles.container]}>
      <View style={styles.badgeRow}>
        <Text style={styles.badge}>DEV / QA TESTING ONLY</Text>
      </View>
      <Text style={COMMON_STYLES.sectionTitle}>
        {language === 'en' ? 'Subscription & Auth Simulator' : 'सदस्यता व लॉगिन स्थिति सिमुलेटर'}
      </Text>
      <Text style={[COMMON_STYLES.mutedText, { marginTop: 4 }]}>
        {language === 'en'
          ? 'For QA testing only — does not alter live backend or Razorpay records.'
          : 'केवल परीक्षण हेतु — वास्तविक बैकएंड या Razorpay डेटा को नहीं बदलता।'}
      </Text>

      <View style={styles.grid}>
        {DEV_SIMULATION_OPTIONS.map((opt) => {
          const active = devSimState === opt.key;
          return (
            <Pressable
              key={opt.key}
              onPress={() => setDevSimulation(opt.key)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipTitle, active && { color: '#FFFFFF' }]}>
                {opt.label}
              </Text>
              <Text style={[styles.chipHint, active && { color: '#FFF4E2' }]}>
                {opt.hint}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {(devSimState === 'trial' || devSimState === 'active') && (
        <View style={{ marginTop: 12, gap: 6 }}>
          <Text style={styles.subLabel}>
            {language === 'en' ? '₹1 Refund Simulation Status:' : '₹1 रिफ़ंड सिमुलेशन स्थिति:'}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {(['processed', 'initiated', 'failed'] as const).map((rStatus) => {
              const active = devRefundStatus === rStatus;
              return (
                <Pressable
                  key={rStatus}
                  onPress={() => setDevSimulation(devSimState, rStatus)}
                  style={[styles.smallBtn, active && styles.smallBtnActive]}
                >
                  <Text style={[styles.smallBtnText, active && { color: '#FFFFFF' }]}>
                    {rStatus}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      <Pressable
        onPress={resetPaywallSkip}
        style={[COMMON_STYLES.softBtn, { marginTop: 12 }]}
      >
        <Text style={styles.smallBtnText}>
          {language === 'en' ? 'Reset Paywall Skip' : 'Paywall Skip रीसेट करें'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderColor: COLORS.secondary,
    borderStyle: 'dashed',
  },
  badgeRow: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
    marginBottom: 8,
  },
  badge: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  grid: {
    marginTop: 10,
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  chipHint: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  subLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.text,
  },
  smallBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: COLORS.backgroundSoft,
  },
  smallBtnActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  smallBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
});
