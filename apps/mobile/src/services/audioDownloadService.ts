import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Asset } from 'expo-asset';
import { resolveMediaUrl, sanitizeDownloadFilename, type AudioItem, translateActive } from '@dainikmantra/shared';
import { humanizeBackendError } from '../lib/errorMessages';
import { resolveMobileAudioSource } from '../lib/mediaAssets';

/**
 * Downloads or prepares an audio file for Android sharing / local saving,
 * strictly enforcing `downloadPermitted` and `availabilityStatus`.
 */
export async function downloadAndSaveMobileAudio(
  item: AudioItem
): Promise<{ ok: boolean; message: string }> {
  if (!item.downloadPermitted || item.availabilityStatus !== 'AVAILABLE' || !item.filePath) {
    return {
      ok: false,
      message: translateActive('downloadNotPermitted'),
    };
  }

  try {
    const src = resolveMobileAudioSource(item.filePath);
    let localFileUri: string | null = null;

    if (typeof src === 'number') {
      const asset = Asset.fromModule(src);
      await asset.downloadAsync();
      localFileUri = asset.localUri ?? asset.uri;
    } else if (src && typeof src === 'object' && src.uri) {
      const targetDir = new Directory(Paths.cache, 'dainikmantra-audio');
      if (!targetDir.exists) {
        targetDir.create({ intermediates: true, idempotent: true });
      }
      const targetFile = new File(
        targetDir,
        sanitizeDownloadFilename(item.downloadFilename, `${item.id}.wav`)
      );
      const downloaded = await File.downloadFileAsync(src.uri, targetFile, { idempotent: true });
      localFileUri = downloaded.uri;
    } else {
      const remoteUrl = resolveMediaUrl(item.filePath);
      if (!remoteUrl || !/^https?:\/\//i.test(remoteUrl)) {
        return { ok: false, message: translateActive('downloadUrlUnavailable') };
      }
      const targetFile = new File(
        Paths.cache,
        sanitizeDownloadFilename(item.downloadFilename, `${item.id}.wav`)
      );
      const downloaded = await File.downloadFileAsync(remoteUrl, targetFile, { idempotent: true });
      localFileUri = downloaded.uri;
    }

    if (!localFileUri) {
      return { ok: false, message: translateActive('downloadSaveFailed') };
    }

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(localFileUri, {
        dialogTitle: item.titleHindi,
        mimeType: item.downloadFilename.endsWith('.mp3') ? 'audio/mpeg' : 'audio/wav',
      });
    }

    return {
      ok: true,
      message: translateActive('downloadReadyToShare', { file: item.downloadFilename }),
    };
  } catch (err) {
    return {
      ok: false,
      message: humanizeBackendError(err, translateActive('downloadSaveRetry')),
    };
  }
}
