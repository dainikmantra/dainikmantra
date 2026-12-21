import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTranslation } from '../i18n';
import { COLORS } from '../lib/theme';

interface CircularProgressSvgProps {
  current: number;
  target: number;
  size?: number;
}

export function CircularProgressSvg({
  current,
  target,
  size = 200,
}: CircularProgressSvgProps) {
  const { t } = useTranslation();
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = target > 0 ? Math.min(1, current / target) : 0;
  const strokeDashoffset = circumference * (1 - ratio);

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size} style={styles.svg}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={COLORS.backgroundSoft}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ratio >= 1 ? COLORS.success : COLORS.primary}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          fill="none"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={styles.countText}>{current}</Text>
        <Text style={styles.targetText}>/ {target} {t('jaapCountSuffix')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  svg: {
    position: 'absolute',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 44,
    fontWeight: '800',
    color: COLORS.secondary,
  },
  targetText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
