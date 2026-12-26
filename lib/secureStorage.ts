// lib/secureStorage.ts
// Keeps the login in the phone's encrypted storage (Android Keystore / iPhone Keychain).
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Secure storage can refuse values over about 2,048 bytes and a login is often
// larger, so it is saved in parts. Each save writes a new set of parts and only
// then points to it, so a crash part-way leaves the previous login intact.
const PART = 2000;

// One operation at a time, so a read never sees a half-finished write.
let queue: Promise<unknown> = Promise.resolve();
function inTurn<T>(job: () => Promise<T>): Promise<T> {
  const result = queue.then(job, job);
  queue = result.catch(() => undefined);
  return result;
}

async function pointer(key: string) {
  const [slot, count] = ((await SecureStore.getItemAsync(key)) ?? '').split(':');
  return count ? { slot, count: Number(count) } : null;
}

async function removeParts(key: string, slot: string, count: number) {
  for (let i = 0; i < count; i++) await SecureStore.deleteItemAsync(`${key}.${slot}.${i}`);
}

const phoneStorage = {
  getItem: (key: string) =>
    inTurn(async () => {
      try {
        const at = await pointer(key);
        if (!at) return null;
        let value = '';
        for (let i = 0; i < at.count; i++) {
          const part = await SecureStore.getItemAsync(`${key}.${at.slot}.${i}`);
          if (part === null) return null;
          value += part;
        }
        return value;
      } catch {
        return null; // can't be decrypted, for example after moving to a new phone
      }
    }),

  // Supabase always passes JSON, so other alphabets can be written as \uXXXX.
  // That keeps one character to one byte, and never splits a character.
  setItem: (key: string, json: string) =>
    inTurn(async () => {
      const value = json.replace(/[^\x00-\x7f]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
      const old = await pointer(key).catch(() => null);
      const slot = old?.slot === 'a' ? 'b' : 'a';
      const count = Math.ceil(value.length / PART);
      for (let i = 0; i < count; i++) {
        await SecureStore.setItemAsync(`${key}.${slot}.${i}`, value.slice(i * PART, (i + 1) * PART));
      }
      await SecureStore.setItemAsync(key, `${slot}:${count}`);
      if (old) await removeParts(key, old.slot, old.count);
    }),

  removeItem: (key: string) =>
    inTurn(async () => {
      const old = await pointer(key).catch(() => null);
      await SecureStore.deleteItemAsync(key);
      if (old) await removeParts(key, old.slot, old.count);
    }),
};

const nothing = { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} };

// Browsers have no secure store. The web version is only for development, and
// it is also rendered once on the computer, where there is no storage at all.
export const secureStorage =
  Platform.OS !== 'web' ? phoneStorage : typeof window === 'undefined' ? nothing : AsyncStorage;
