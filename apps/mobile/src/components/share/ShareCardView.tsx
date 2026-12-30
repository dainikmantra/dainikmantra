import React, { forwardRef, useEffect, useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import type { ShareCardModel } from '@dainikmantra/shared';
import { COLORS } from '../../lib/theme';

/** Card drawn at 1080×1350 design units, scaled down to `width`. Captured to an image for sharing. */
export const SHARE_CARD_RATIO = 1350 / 1080;

const HEADER_H = 270;
const FOOTER_H = 140;
const BORDER = 6;
const PAD_X = 64;
const PAD_Y = 34;
const MIN_FIT = 0.45;
const MAX_FIT = 1.3;

interface ShareCardViewProps {
  model: ShareCardModel;
  width: number;
  /** Called once the content has been sized to fit the card (safe to capture). */
  onFitted?: (fitted: boolean) => void;
}

/**
 * Share card. The content block is measured after layout and its type scale is reduced until it
 * fits between the header and footer, so long text (for example English Rashifal) never overflows.
 */
export const ShareCardView = forwardRef<React.ComponentRef<typeof View>, ShareCardViewProps>(function ShareCardView(
  { model, width, onFitted },
  ref
) {
  const u = width / 1080; // one design unit
  const height = width * SHARE_CARD_RATIO;
  const available = height - (HEADER_H + FOOTER_H + BORDER * 2 + PAD_Y * 2) * u;

  const [fit, setFit] = useState(1);
  const [fitted, setFitted] = useState(false);
  const [shrunk, setShrunk] = useState(false);

  // Start again whenever the content or size changes.
  useEffect(() => {
    setFit(1);
    setFitted(false);
    setShrunk(false);
  }, [model, width]);

  useEffect(() => {
    onFitted?.(fitted);
  }, [fitted, onFitted]);

  const onContentLayout = (e: LayoutChangeEvent) => {
    const h = e.nativeEvent.layout.height;
    if (fitted) return;
    if (h > available * 1.001 && fit > MIN_FIT) {
      // Text reflows when it shrinks, so step towards the target and measure again.
      setShrunk(true);
      setFit((f) => Math.max(MIN_FIT, f * Math.min(0.97, Math.sqrt(available / h))));
    } else if (!shrunk && h < available * 0.72 && fit < MAX_FIT) {
      // Short content (streak, short Rashifal): enlarge a little so the card does not look empty.
      setFit((f) => Math.min(MAX_FIT, f * Math.sqrt((available * 0.85) / h)));
    } else {
      setFitted(true);
    }
  };

  const k = u * fit;
  const stacked = model.rowLayout === 'stacked';
  // A trailing short row (lucky colour) is shown as a chip instead of a section.
  const chipRow =
    stacked && model.rows.length > 1 && model.rows[model.rows.length - 1].value.length <= 24
      ? model.rows[model.rows.length - 1]
      : null;
  const rows = chipRow ? model.rows.slice(0, -1) : model.rows;

  return (
    <View
      ref={ref}
      collapsable={false}
      style={[styles.card, { width, height, borderWidth: BORDER * u }]}
    >
      <View style={[styles.header, { height: HEADER_H * u, paddingTop: 30 * u, paddingHorizontal: 40 * u }]}>
        <Text style={[styles.brand, { fontSize: 38 * u }]}>ॐ  DainikMantra</Text>
        <Text style={[styles.eyebrow, { fontSize: 66 * u, marginTop: 6 * u }]} numberOfLines={1} adjustsFontSizeToFit>
          {model.eyebrow}
        </Text>
        <View style={[styles.datePill, { marginTop: 12 * u, paddingHorizontal: 26 * u, paddingVertical: 6 * u, borderRadius: 40 * u }]}>
          <Text style={[styles.date, { fontSize: 30 * u }]}>{model.dateLabel}</Text>
        </View>
        <View style={[styles.headerRule, { height: 8 * u }]} />
      </View>

      <View style={[styles.contentArea, { paddingHorizontal: PAD_X * u, paddingVertical: PAD_Y * u }]}>
        <View onLayout={onContentLayout} style={{ opacity: fitted ? 1 : 0 }}>
          {model.title ? (
            <Text style={[styles.title, { fontSize: 50 * k, lineHeight: 64 * k, marginBottom: 18 * k }]}>{model.title}</Text>
          ) : null}

          {model.highlight ? (
            <View
              style={[
                styles.highlightBox,
                { borderRadius: 30 * u, borderWidth: 3 * u, paddingVertical: 20 * k, paddingHorizontal: 28 * k, marginBottom: 26 * k },
              ]}
            >
              <Text style={[styles.highlight, { fontSize: 50 * k, lineHeight: 72 * k }]}>{model.highlight}</Text>
            </View>
          ) : null}

          {rows.map((row, i) =>
            !row.label ? (
              <Text
                key={`p-${i}`}
                style={[styles.lead, { fontSize: 38 * k, lineHeight: 56 * k, marginBottom: 22 * k }]}
              >
                {row.value}
              </Text>
            ) : stacked ? (
              <View
                key={`${row.label}-${i}`}
                style={[styles.section, { borderLeftWidth: 7 * u, paddingLeft: 22 * k, paddingVertical: 4 * k, marginBottom: 20 * k }]}
              >
                <Text style={[styles.sectionLabel, { fontSize: 31 * k, lineHeight: 42 * k }]}>{row.label}</Text>
                <Text style={[styles.sectionValue, { fontSize: 35 * k, lineHeight: 50 * k }]}>{row.value}</Text>
              </View>
            ) : (
              <View
                key={`${row.label}-${i}`}
                style={[styles.tableRow, { paddingVertical: 15 * k, borderBottomWidth: 2 * u }]}
              >
                <Text style={[styles.tableLabel, { fontSize: 33 * k }]}>{row.label}</Text>
                <Text style={[styles.tableValue, { fontSize: 35 * k }]} numberOfLines={1} adjustsFontSizeToFit>
                  {row.value}
                </Text>
              </View>
            )
          )}

          {chipRow ? (
            <View
              style={[
                styles.chip,
                { borderRadius: 40 * u, borderWidth: 2 * u, paddingHorizontal: 26 * k, paddingVertical: 10 * k, marginTop: 6 * k },
              ]}
            >
              <Text style={[styles.chipText, { fontSize: 32 * k }]}>
                {chipRow.label}: <Text style={styles.chipValue}>{chipRow.value}</Text>
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={[styles.footer, { height: FOOTER_H * u, paddingHorizontal: 40 * u }]}>
        <Text style={[styles.footerMain, { fontSize: 33 * u }]} numberOfLines={1} adjustsFontSizeToFit>
          {model.footerLines[0]}
        </Text>
        {model.footerLines[1] ? (
          <Text style={[styles.footerSub, { fontSize: 29 * u, marginTop: 6 * u }]}>{model.footerLines[1]}</Text>
        ) : null}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.background, borderColor: COLORS.accent, overflow: 'hidden' },
  header: { backgroundColor: COLORS.primary, alignItems: 'center' },
  headerRule: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: COLORS.accent },
  brand: { color: '#FFFFFF', fontWeight: '700', letterSpacing: 0.5 },
  eyebrow: { color: '#FFFFFF', fontWeight: '800' },
  datePill: { backgroundColor: 'rgba(255,255,255,0.18)' },
  date: { color: '#FFFFFF', fontWeight: '600' },
  contentArea: { flex: 1, justifyContent: 'center' },
  title: { color: COLORS.secondary, fontWeight: '800', textAlign: 'center' },
  highlightBox: { backgroundColor: COLORS.accentSoft, borderColor: COLORS.accent, alignSelf: 'stretch' },
  highlight: { color: COLORS.secondary, fontWeight: '800', textAlign: 'center' },
  lead: { color: COLORS.text, fontWeight: '600', textAlign: 'center' },
  section: { borderLeftColor: COLORS.primary },
  sectionLabel: { color: COLORS.secondary, fontWeight: '800' },
  sectionValue: { color: COLORS.text, fontWeight: '500' },
  tableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  tableLabel: { color: COLORS.textMuted, fontWeight: '500' },
  tableValue: { color: COLORS.secondary, fontWeight: '700', flexShrink: 1, textAlign: 'right' },
  chip: { alignSelf: 'center', backgroundColor: COLORS.accentSoft, borderColor: COLORS.accent },
  chipText: { color: COLORS.textMuted, fontWeight: '600' },
  chipValue: { color: COLORS.secondary, fontWeight: '800' },
  footer: { backgroundColor: COLORS.secondary, alignItems: 'center', justifyContent: 'center' },
  footerMain: { color: '#FFFFFF', fontWeight: '700' },
  footerSub: { color: COLORS.accent, fontWeight: '600' },
});
