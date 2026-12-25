import { useCallback, useEffect, useState } from "react";
import type { NasaImageItem } from "../types/nasa";

export const COLLECTION_STORAGE_KEY = "react-nasa-gallery:collection:v1";

function readInitialCollection(): NasaImageItem[] {
  try {
    const raw = window.localStorage.getItem(COLLECTION_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is NasaImageItem =>
        typeof entry === "object" &&
        entry !== null &&
        typeof (entry as NasaImageItem).nasaId === "string" &&
        typeof (entry as NasaImageItem).title === "string",
    );
  } catch {
    return [];
  }
}

export function useSpaceCollection() {
  const [collection, setCollection] = useState<NasaImageItem[]>(readInitialCollection);

  useEffect(() => {
    try {
      window.localStorage.setItem(COLLECTION_STORAGE_KEY, JSON.stringify(collection));
    } catch {
      // Ignore storage quota or private mode errors
    }
  }, [collection]);

  const isSaved = useCallback(
    (nasaId: string) => collection.some((item) => item.nasaId === nasaId),
    [collection],
  );

  const toggleItem = useCallback((item: NasaImageItem) => {
    setCollection((prev) => {
      const exists = prev.some((entry) => entry.nasaId === item.nasaId);
      if (exists) {
        return prev.filter((entry) => entry.nasaId !== item.nasaId);
      }
      return [item, ...prev];
    });
  }, []);

  const removeItem = useCallback((nasaId: string) => {
    setCollection((prev) => prev.filter((entry) => entry.nasaId !== nasaId));
  }, []);

  const clearCollection = useCallback(() => {
    setCollection([]);
  }, []);

  return {
    collection,
    isSaved,
    toggleItem,
    removeItem,
    clearCollection,
  };
}
