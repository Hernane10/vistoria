// Drop-in replacement for the `window.storage` API available inside Claude
// artifacts. Outside of Claude, we persist everything to the browser's
// localStorage instead. The `shared` parameter (2nd/3rd arg in the original
// calls) is accepted but ignored, since a plain Vite app has no concept of
// "shared between users" storage without a real backend.

const PREFIX = "vistoria-app:";

export const storage = {
  async get(key) {
    try {
      const raw = window.localStorage.getItem(PREFIX + key);
      if (raw === null) return null;
      return { key, value: raw, shared: false };
    } catch (err) {
      console.error("storage.get failed", err);
      return null;
    }
  },

  async set(key, value) {
    try {
      window.localStorage.setItem(PREFIX + key, value);
      return { key, value, shared: false };
    } catch (err) {
      console.error("storage.set failed", err);
      return null;
    }
  },

  async delete(key) {
    try {
      window.localStorage.removeItem(PREFIX + key);
      return { key, deleted: true, shared: false };
    } catch (err) {
      console.error("storage.delete failed", err);
      return null;
    }
  },

  async list(prefix = "") {
    try {
      const keys = Object.keys(window.localStorage)
        .filter((k) => k.startsWith(PREFIX + prefix))
        .map((k) => k.slice(PREFIX.length));
      return { keys, prefix, shared: false };
    } catch (err) {
      console.error("storage.list failed", err);
      return null;
    }
  },
};
