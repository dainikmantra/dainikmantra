import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface PanchangNotifyPrefs {
  /** Daily Panchang summary at 6:00 AM IST. */
  morning: boolean;
  /** Evening-before alerts for vrats and festivals at 7:00 PM IST. */
  festivals: boolean;
}

const STORAGE_KEY = 'dm_panchang_notify';
const DEFAULT_PREFS: PanchangNotifyPrefs = { morning: false, festivals: false };

let current: PanchangNotifyPrefs = DEFAULT_PREFS;
let loaded = false;
const listeners = new Set<(p: PanchangNotifyPrefs) => void>();

async function load(): Promise<void> {
  if (loaded) return;
  loaded = true;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PanchangNotifyPrefs>;
      current = { morning: parsed.morning === true, festivals: parsed.festivals === true };
      listeners.forEach((l) => l(current));
    }
  } catch {
    /* keep defaults (off) */
  }
}

/** Opt-in Panchang notification switches, stored on this device only. */
export function usePanchangNotifyPrefs(): [PanchangNotifyPrefs, (patch: Partial<PanchangNotifyPrefs>) => void, boolean] {
  const [prefs, setPrefs] = useState<PanchangNotifyPrefs>(current);
  const [ready, setReady] = useState(loaded);

  useEffect(() => {
    const listener = (p: PanchangNotifyPrefs) => {
      setPrefs(p);
      setReady(true);
    };
    listeners.add(listener);
    void load().then(() => setReady(true));
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const update = (patch: Partial<PanchangNotifyPrefs>) => {
    current = { ...current, ...patch };
    listeners.forEach((l) => l(current));
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(current)).catch(() => undefined);
  };

  return [prefs, update, ready];
}
