import * as SecureStore from 'expo-secure-store';

/**
 * Android Keystore / EncryptedSharedPreferences has a ~2048-byte limit per item.
 * Chunking guarantees Supabase JWT sessions persist securely inside SecureStore
 * without truncation or size warnings.
 */
const CHUNK_SIZE = 1800;

export const ExpoChunkedSecureStore = {
  async getItem(key: string): Promise<string | null> {
    try {
      const countRaw = await SecureStore.getItemAsync(`${key}__chunks`);
      if (!countRaw) {
        return await SecureStore.getItemAsync(key);
      }
      const chunkCount = Number.parseInt(countRaw, 10);
      if (Number.isNaN(chunkCount) || chunkCount <= 0) {
        return null;
      }
      const parts: string[] = [];
      for (let i = 0; i < chunkCount; i++) {
        const piece = await SecureStore.getItemAsync(`${key}__chunk_${i}`);
        if (piece === null) return null;
        parts.push(piece);
      }
      return parts.join('');
    } catch {
      return null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    try {
      await ExpoChunkedSecureStore.removeItem(key);
      if (value.length <= CHUNK_SIZE) {
        await SecureStore.setItemAsync(key, value);
        return;
      }
      const chunks: string[] = [];
      for (let i = 0; i < value.length; i += CHUNK_SIZE) {
        chunks.push(value.slice(i, i + CHUNK_SIZE));
      }
      await Promise.all(
        chunks.map((chunk, idx) => SecureStore.setItemAsync(`${key}__chunk_${idx}`, chunk))
      );
      await SecureStore.setItemAsync(`${key}__chunks`, String(chunks.length));
    } catch {
      // Ignore secure store transient errors gracefully
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      const countRaw = await SecureStore.getItemAsync(`${key}__chunks`);
      if (countRaw) {
        const count = Number.parseInt(countRaw, 10);
        if (!Number.isNaN(count) && count > 0) {
          for (let i = 0; i < count; i++) {
            await SecureStore.deleteItemAsync(`${key}__chunk_${i}`);
          }
        }
        await SecureStore.deleteItemAsync(`${key}__chunks`);
      }
      await SecureStore.deleteItemAsync(key);
    } catch {
      // Ignore cleanup errors
    }
  },
};
