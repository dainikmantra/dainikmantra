import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  Share,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import type { ShareCardModel } from '@dainikmantra/shared';
import { useTranslation } from '../../i18n';
import { COLORS, COMMON_STYLES, RADIUS } from '../../lib/theme';
import { SHARE_CARD_RATIO, ShareCardView } from './ShareCardView';

interface ShareButtonProps {
  /** Builds the card content when tapped, so it always uses current data. */
  getModel: () => ShareCardModel;
  style?: StyleProp<ViewStyle>;
  /** Icon-only round button. */
  compact?: boolean;
}

/** Share button that previews a share card and shares it as an image or as text. */
export function ShareButton({ getModel, style, compact = false }: ShareButtonProps) {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const cardRef = useRef<React.ComponentRef<typeof View>>(null);
  const [model, setModel] = useState<ShareCardModel | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cardReady, setCardReady] = useState(false);

  const previewWidth = Math.max(220, Math.min(width - 64, (height - 280) / SHARE_CARD_RATIO, 420));

  const open = () => {
    setError(null);
    setModel(getModel());
  };

  const shareImage = async () => {
    if (!model || !cardRef.current || !cardReady) return;
    setBusy(true);
    setError(null);
    try {
      const uri = await captureRef(cardRef, { format: 'png', quality: 1, width: 1080, height: 1350, result: 'tmpfile' });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: t('shareModalTitle'), UTI: 'public.png' });
      } else {
        await Share.share({ message: model.text });
      }
    } catch {
      setError(t('shareFailed'));
    } finally {
      setBusy(false);
    }
  };

  const shareText = async () => {
    if (!model) return;
    try {
      await Share.share({ message: model.text });
    } catch {
      setError(t('shareFailed'));
    }
  };

  return (
    <>
      <Pressable
        onPress={open}
        style={[compact ? styles.compactBtn : COMMON_STYLES.softBtn, style]}
        accessibilityRole="button"
        accessibilityLabel={t('shareBtn')}
      >
        <Ionicons name="share-social-outline" size={compact ? 18 : 17} color={COLORS.secondary} />
        {!compact && <Text style={styles.btnText}>{t('shareBtn')}</Text>}
      </Pressable>

      <Modal visible={model !== null} transparent animationType="fade" onRequestClose={() => setModel(null)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHead}>
              <Text style={COMMON_STYLES.sectionTitle}>{t('shareModalTitle')}</Text>
              <Pressable
                onPress={() => setModel(null)}
                accessibilityRole="button"
                accessibilityLabel={t('shareClose')}
                hitSlop={10}
              >
                <Ionicons name="close" size={24} color={COLORS.secondary} />
              </Pressable>
            </View>

            {model && (
              <View style={{ alignItems: 'center' }}>
                <ShareCardView ref={cardRef} model={model} width={previewWidth} onFitted={setCardReady} />
              </View>
            )}

            {error && <Text style={styles.error}>{error}</Text>}

            <Pressable
              onPress={() => void shareImage()}
              style={[COMMON_STYLES.primaryBtn, { marginTop: 14 }]}
              disabled={busy || !cardReady}
              accessibilityRole="button"
            >
              {busy || !cardReady ? <ActivityIndicator color="#FFFFFF" /> : <Ionicons name="image-outline" size={18} color="#FFFFFF" />}
              <Text style={COMMON_STYLES.primaryBtnText}>{t('shareImageBtn')}</Text>
            </Pressable>
            <Pressable
              onPress={() => void shareText()}
              style={[COMMON_STYLES.outlineBtn, { marginTop: 8 }]}
              accessibilityRole="button"
            >
              <Ionicons name="chatbubble-ellipses-outline" size={18} color={COLORS.secondary} />
              <Text style={COMMON_STYLES.outlineBtnText}>{t('shareTextBtn')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  btnText: { color: COLORS.secondary, fontSize: 14, fontWeight: '700' },
  compactBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accentSoft,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  overlay: { flex: 1, backgroundColor: 'rgba(53,37,31,0.6)', justifyContent: 'center', padding: 16 },
  sheet: { backgroundColor: COLORS.background, borderRadius: RADIUS.lg, padding: 16 },
  sheetHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  error: { color: COLORS.error, marginTop: 10, textAlign: 'center' },
});
