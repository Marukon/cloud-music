import Dexie from "dexie";
import type { PersistStorage, StorageValue } from "zustand/middleware";

const db = new Dexie("cloud-music");
const STORE_NAME = "song-cache";
// Dexie 的版本号乘以 10 即为原生版本号；沿用原有 v1、表和外部主键。
db.version(0.1).stores({ [STORE_NAME]: "" });
db.on("blocked", () => db.close());

// 仅把指定的歌曲列表存入 IndexedDB，其他持久化字段仍留在 localStorage。
export function createSongCacheStorage<S extends object>(
  ...songKeys: (keyof S)[]
): PersistStorage<Partial<S>, void> {
  type Songs = Partial<S>;
  type Value = StorageValue<Songs>;
  const cache = db.table<Songs | Value, string, Songs>(STORE_NAME);
  let canWriteCache = false;
  let lastSongs: Songs | undefined;
  let lastLocalValue: string | null | undefined;

  const isWrapped = (record: Songs | Value): record is Value =>
    Object.hasOwn(record, "state");

  const splitState = (state?: Partial<S>) => {
    const songs: Songs = {};
    const settings: Partial<S> = { ...state };
    for (const key of songKeys) {
      if (state && Object.hasOwn(state, key)) songs[key] = state[key];
      delete settings[key];
    }
    return { songs, settings };
  };

  const readLocal = (name: string) => {
    try {
      const raw = localStorage.getItem(name);
      const value: Value | null = raw === null ? null : JSON.parse(raw);
      return { raw, value };
    } catch (error) {
      console.warn("读取本地歌曲缓存失败", error);
      return { raw: undefined, value: null };
    }
  };

  const writeLocal = (name: string, value: Value) => {
    try {
      const raw = Object.keys(value.state).length ? JSON.stringify(value) : null;
      if (raw === lastLocalValue) return;
      if (raw === null) localStorage.removeItem(name);
      else localStorage.setItem(name, raw);
      lastLocalValue = raw;
    } catch (error) {
      console.warn("保存本地播放设置失败", error);
    }
  };

  return {
    async getItem(name) {
      const local = readLocal(name);
      const { songs, settings: localSettings } = splitState(local.value?.state);
      const legacy = Object.keys(songs).length ? songs : undefined;

      let cached: Songs | undefined;
      let wrappedSongs: Songs | undefined;
      try {
        // 优先保留 IndexedDB 数据，并在同一个事务内去掉旧记录的 Zustand 外层。
        cached = await db.transaction("rw", cache, async () => {
          const existing = await cache.get(name);
          if (existing && !isWrapped(existing)) return existing;

          if (existing) wrappedSongs = splitState(existing.state).songs;
          const migrated = wrappedSongs ?? legacy;
          if (migrated) await cache.put(migrated, name);
          return migrated;
        });
      } catch (error) {
        canWriteCache = false;
        console.warn("恢复 IndexedDB 歌曲缓存失败，保留旧缓存", error);
        return wrappedSongs
          ? { ...local.value, state: { ...localSettings, ...wrappedSongs } }
          : local.value;
      }

      canWriteCache = true;
      lastSongs = cached;
      // 只在事务提交后清理旧歌曲数据；期间若其他标签页更新过设置，使用最新值。
      const latest = legacy ? readLocal(name) : local;
      const { settings } = splitState(latest.value?.state);
      lastLocalValue = latest.raw;
      if (legacy && latest.value) {
        writeLocal(name, { state: settings, version: latest.value.version });
      }

      return cached || latest.value
        ? {
            state: { ...settings, ...cached },
            version: latest.value?.version,
          }
        : null;
    },
    setItem(name, value) {
      const { songs, settings } = splitState(value.state);
      if (Object.keys(settings).length) {
        // 迁移失败时仍保存播放设置，但不能覆盖尚未迁移的旧歌曲列表。
        const legacy = canWriteCache
          ? {}
          : splitState(readLocal(name).value?.state).songs;
        writeLocal(name, { ...value, state: { ...legacy, ...settings } });
      }
      if (
        !canWriteCache ||
        songKeys.every((key) => songs[key] === lastSongs?.[key])
      ) {
        return;
      }

      lastSongs = songs;
      void cache.put(songs, name).catch((error) => {
        if (lastSongs === songs) lastSongs = undefined;
        console.warn("保存 IndexedDB 歌曲缓存失败", error);
      });
    },
    removeItem(name) {
      lastSongs = undefined;
      writeLocal(name, { state: {} });
      void cache.delete(name).catch((error) => {
        console.warn("清除 IndexedDB 歌曲缓存失败", error);
      });
    },
  };
}
