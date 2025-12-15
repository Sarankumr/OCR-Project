// store.ts
import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createMMKV } from "react-native-mmkv";
import type { Storage as ReduxPersistStorage } from "redux-persist";

import { rootReducer } from "./root-reducer";

/**
 * Create a redux-persist storage adapter for MMKV (wraps synchronous API into promises)
 */
function makeMMKVAdapter(storageInstance: ReturnType<typeof createMMKV>): ReduxPersistStorage {
  return {
    setItem: (key: string, value: string) => {
      storageInstance.set(key, value);
      return Promise.resolve();
    },
    getItem: (key: string) => {
      const res = storageInstance.getString(key);
      // redux-persist expects null when not found
      return Promise.resolve(res ?? null);
    },
    removeItem: (key: string) => {
      storageInstance.delete(key);
      return Promise.resolve();
    },
  } as unknown as ReduxPersistStorage;
}

/**
 * Choose the storage: MMKV when available, otherwise AsyncStorage.
 * This prevents app crash if MMKV native module isn't ready.
 */
let chosenStorage: ReduxPersistStorage | typeof AsyncStorage = AsyncStorage;

try {
  // Ensure AsyncStorage is present
  if (!AsyncStorage) {
    throw new Error("AsyncStorage is not available");
  }

  // Try to initialize MMKV and use it for persistence
  try {
    const storageInstance = createMMKV({ id: "default" });
    chosenStorage = makeMMKVAdapter(storageInstance);
    console.log("Using MMKV for redux-persist");
  } catch (mmkvError) {
    // If MMKV initialization fails, fall back to AsyncStorage
    console.warn("MMKV failed, falling back to AsyncStorage:", mmkvError);
    chosenStorage = AsyncStorage;
  }
} catch (asyncStorageError) {
  // If AsyncStorage itself is unavailable, use a minimal no-op storage
  console.error("AsyncStorage is not available:", asyncStorageError);
  chosenStorage = {
    getItem: () => Promise.resolve(null),
    setItem: () => Promise.resolve(),
    removeItem: () => Promise.resolve(),
  } as unknown as ReduxPersistStorage;
}

/* Persist config */
const persistConfig = {
  key: "root",
  storage: chosenStorage,
  whitelist: ["userAuth", "chat", "leads", "chatConversation", 'notification' ],
};

const persistedReducer = persistReducer(persistConfig as any, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // ignore redux-persist actions which might contain non-serializable payloads
        ignoredActions: ["persist/PERSIST", "persist/REHYDRATE", "persist/PAUSE", "persist/FLUSH", "persist/PURGE", "persist/REGISTER"],
      },
      immutableCheck: false,
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
