import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS, RADIUS } from '../lib/theme';

interface StateNoticeProps {
  variant?: 'info' | 'warning' | 'success' | 'error';
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StateNotice({
  variant = 'info',
  message,
  actionLabel,
  onAction,
}: StateNoticeProps) {
  const bg =
    variant === 'success'
      ? '#E8F5E9'
      : variant === 'error'
        ? '#FDECEC'
        : variant === 'warning'
          ? '#FFF3E0'
          : COLORS.accentSoft;

  const border =
    variant === 'success'
      ? COLORS.success
      : variant === 'error'
        ? COLORS.error
        : COLORS.accent;

  const textColor =
    variant === 'success'
      ? '#1B5E20'
      : variant === 'error'
        ? COLORS.error
        : COLORS.secondary;

  return (
    <View style={[styles.box, { backgroundColor: bg, borderColor: border }]}>
      <Ionicons
        name={
          variant === 'success'
            ? 'checkmark-circle'
            : variant === 'error'
              ? 'alert-circle'
              : 'information-circle'
        }
        size={19}
        color={textColor}
        style={{ marginTop: 1 }}
      />
      <View style={{ flex: 1, gap: 6 }}>
        <Text style={[styles.text, { color: textColor }]}>{message}</Text>
        {actionLabel && onAction && (
          <Pressable onPress={onAction} style={styles.actionBtn}>
            <Text style={[styles.actionText, { color: textColor }]}>{actionLabel}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
  },
  text: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  actionBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.secondary,
    backgroundColor: '#FFFFFF',
  },
  actionText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
