import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getPanchangLocation, type PanchangLocation } from '@dainikmantra/shared';

const STORAGE_KEY = 'dm_panchang_location';

let currentId: string | null = null;
let loaded = false;
const listeners = new Set<(id: string) => void>();

async function load(): Promise<void> {
  if (loaded) return;
  loaded = true;
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (stored && !currentId) {
      currentId = stored;
      listeners.forEach((l) => l(stored));
    }
  } catch {
    /* storage unavailable: default city */
  }
}

/** Selected Panchang city, persisted on the device and shared between screens. */
export function usePanchangLocation(): [PanchangLocation, (id: string) => void] {
  const [id, setId] = useState<string | null>(currentId);

  useEffect(() => {
    listeners.add(setId);
    void load();
    return () => {
      listeners.delete(setId);
    };
  }, []);

  const update = (next: string) => {
    currentId = next;
    listeners.forEach((l) => l(next));
    void AsyncStorage.setItem(STORAGE_KEY, next).catch(() => undefined);
  };

  return [getPanchangLocation(id), update];
}
