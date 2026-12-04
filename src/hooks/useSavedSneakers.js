import { useState, useEffect, useCallback } from 'react';

const SAVED_STORAGE_KEY = 'sneakvault_saved_sneakers';
const SAVED_EVENT = 'sneakvault:saved-updated';

function readSavedFromStorage() {
  try {
    const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSavedToStorage(items) {
  try {
    window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent(SAVED_EVENT));
  } catch {
    // Ignore quota or storage restriction errors gracefully
  }
}

export function useSavedSneakers() {
  const [savedSneakers, setSavedSneakers] = useState(() => readSavedFromStorage());

  useEffect(() => {
    const sync = () => setSavedSneakers(readSavedFromStorage());
    window.addEventListener(SAVED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SAVED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const isSaved = useCallback(
    (id) => Boolean(id) && savedSneakers.some((item) => item.id === String(id)),
    [savedSneakers]
  );

  const toggleSave = useCallback((sneaker) => {
    if (!sneaker?.id) return;
    const id = String(sneaker.id);
    const current = readSavedFromStorage();
    const exists = current.some((item) => item.id === id);

    const next = exists
      ? current.filter((item) => item.id !== id)
      : [
          {
            id,
            name: sneaker.name,
            brand: sneaker.brand,
            price: sneaker.price ?? null,
            image_url: sneaker.image_url ?? null,
            colorway: sneaker.colorway ?? null,
            savedAt: Date.now(),
          },
          ...current,
        ];

    writeSavedToStorage(next);
    setSavedSneakers(next);
  }, []);

  const clearSaved = useCallback(() => {
    writeSavedToStorage([]);
    setSavedSneakers([]);
  }, []);

  return {
    savedSneakers,
    savedIds: savedSneakers.map((s) => s.id),
    isSaved,
    toggleSave,
    clearSaved,
  };
}
