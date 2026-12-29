import React, { forwardRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ShareCardModel } from '@dainikmantra/shared';
import { COLORS } from '../../lib/theme';

/** Card drawn at 1080×1350 design units, scaled down to `width`. Captured to an image for sharing. */
export const SHARE_CARD_RATIO = 1350 / 1080;

function contentScale(model: ShareCardModel): number {
  const chars =
    model.title.length +
    (model.highlight?.length ?? 0) * 1.4 +
    model.rows.reduce((sum, r) => sum + r.label.length + r.value.length, 0);
  if (chars > 900) return 0.68;
  if (chars > 700) return 0.76;
  if (chars > 520) return 0.86;
  return 1;
}

export const ShareCardView = forwardRef<React.ComponentRef<typeof View>, { model: ShareCardModel; width: number }>(function ShareCardView(
  { model, width },
  ref
) {
  const u = width / 1080; // one design unit
  const k = u * contentScale(model);
  const stacked = model.rowLayout === 'stacked';

  return (
    <View
      ref={ref}
      collapsable={false}
      style={[styles.card, { width, height: width * SHARE_CARD_RATIO, borderWidth: 6 * u }]}
    >
      <View style={[styles.header, { height: 266 * u, paddingTop: 34 * u }]}>
        <Text style={[styles.brand, { fontSize: 40 * u }]}>ॐ  DainikMantra</Text>
        <Text style={[styles.eyebrow, { fontSize: 64 * u, marginTop: 8 * u }]}>{model.eyebrow}</Text>
        <Text style={[styles.date, { fontSize: 34 * u, marginTop: 6 * u }]}>{model.dateLabel}</Text>
      </View>

      <View style={[styles.content, { paddingHorizontal: 66 * u, paddingVertical: 30 * u }]}>
        {model.title ? (
          <Text style={[styles.title, { fontSize: 50 * k, lineHeight: 64 * k, marginBottom: 18 * k }]}>{model.title}</Text>
        ) : null}

        {model.highlight ? (
          <View
            style={[styles.highlightBox, { borderRadius: 28 * u, borderWidth: 3 * u, padding: 22 * k, marginBottom: 24 * k }]}
          >
            <Text style={[styles.highlight, { fontSize: 48 * k, lineHeight: 70 * k }]}>{model.highlight}</Text>
          </View>
        ) : null}

        {model.rows.map((row, i) =>
          stacked || !row.label ? (
            <View key={`${row.label}-${i}`} style={{ marginBottom: 18 * k }}>
              {row.label ? (
                <Text style={[styles.rowLabelStacked, { fontSize: 32 * k, marginBottom: 4 * k }]}>{row.label}</Text>
              ) : null}
              <Text
                style={[
                  styles.rowValueStacked,
                  { fontSize: 37 * k, lineHeight: 54 * k, textAlign: row.label ? 'left' : 'center' },
                ]}
              >
                {row.value}
              </Text>
            </View>
          ) : (
            <View key={`${row.label}-${i}`} style={[styles.tableRow, { paddingVertical: 14 * k, borderBottomWidth: 2 * u }]}>
              <Text style={[styles.tableLabel, { fontSize: 33 * k }]}>{row.label}</Text>
              <Text style={[styles.tableValue, { fontSize: 35 * k }]} numberOfLines={1}>
                {row.value}
              </Text>
            </View>
          )
        )}
      </View>

      <View style={[styles.footer, { height: 150 * u }]}>
        <Text style={[styles.footerMain, { fontSize: 34 * u }]}>{model.footerLines[0]}</Text>
        {model.footerLines[1] ? (
          <Text style={[styles.footerSub, { fontSize: 30 * u, marginTop: 6 * u }]}>{model.footerLines[1]}</Text>
        ) : null}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.background, borderColor: COLORS.accent, overflow: 'hidden' },
  header: { backgroundColor: COLORS.primary, alignItems: 'center' },
  brand: { color: '#FFFFFF', fontWeight: '700' },
  eyebrow: { color: '#FFFFFF', fontWeight: '800' },
  date: { color: '#FFF3E0', fontWeight: '500' },
  content: { flex: 1, justifyContent: 'center', overflow: 'hidden' },
  title: { color: COLORS.secondary, fontWeight: '800', textAlign: 'center' },
  highlightBox: { backgroundColor: COLORS.accentSoft, borderColor: COLORS.accent },
  highlight: { color: COLORS.secondary, fontWeight: '700', textAlign: 'center' },
  rowLabelStacked: { color: COLORS.textMuted, fontWeight: '700' },
  rowValueStacked: { color: COLORS.text, fontWeight: '500' },
  tableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  tableLabel: { color: COLORS.textMuted, fontWeight: '500' },
  tableValue: { color: COLORS.secondary, fontWeight: '700', flexShrink: 1, textAlign: 'right' },
  footer: { backgroundColor: COLORS.secondary, alignItems: 'center', justifyContent: 'center' },
  footerMain: { color: '#FFFFFF', fontWeight: '700' },
  footerSub: { color: COLORS.accent, fontWeight: '600' },
});
