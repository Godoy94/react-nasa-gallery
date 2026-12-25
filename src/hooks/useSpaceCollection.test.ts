import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import type { NasaImageItem } from "../types/nasa";
import { COLLECTION_STORAGE_KEY, useSpaceCollection } from "./useSpaceCollection";

const sampleItem: NasaImageItem = {
  nasaId: "as11-40-5874",
  title: "Apollo 11 Lunar Surface",
  description: "Pegada e módulo lunar.",
  dateCreated: "1969-07-20T00:00:00Z",
  center: "JSC",
  photographer: "Neil Armstrong",
  keywords: ["Apollo 11"],
  previewUrl: "https://img/apollo~medium.jpg",
  highResUrl: "https://img/apollo~large.jpg",
  archiveUrl: "https://images.nasa.gov/details/as11-40-5874",
};

const secondItem: NasaImageItem = {
  ...sampleItem,
  nasaId: "jwst-carina",
  title: "Carina Nebula",
};

describe("useSpaceCollection", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("starts with an empty collection when localStorage has no data", () => {
    const { result } = renderHook(() => useSpaceCollection());
    expect(result.current.collection).toEqual([]);
    expect(result.current.isSaved(sampleItem.nasaId)).toBe(false);
  });

  it("loads previously saved items from localStorage", () => {
    window.localStorage.setItem(COLLECTION_STORAGE_KEY, JSON.stringify([sampleItem]));
    const { result } = renderHook(() => useSpaceCollection());
    expect(result.current.collection).toHaveLength(1);
    expect(result.current.isSaved(sampleItem.nasaId)).toBe(true);
  });

  it("recovers gracefully from invalid JSON in localStorage", () => {
    window.localStorage.setItem(COLLECTION_STORAGE_KEY, "{invalid-json");
    const { result } = renderHook(() => useSpaceCollection());
    expect(result.current.collection).toEqual([]);
  });

  it("toggles an item on and off and persists to localStorage", () => {
    const { result } = renderHook(() => useSpaceCollection());

    act(() => {
      result.current.toggleItem(sampleItem);
    });
    expect(result.current.collection).toHaveLength(1);
    expect(result.current.isSaved(sampleItem.nasaId)).toBe(true);
    expect(JSON.parse(window.localStorage.getItem(COLLECTION_STORAGE_KEY) || "[]")).toHaveLength(1);

    act(() => {
      result.current.toggleItem(sampleItem);
    });
    expect(result.current.collection).toHaveLength(0);
    expect(result.current.isSaved(sampleItem.nasaId)).toBe(false);
  });

  it("removes a specific item by nasaId", () => {
    const { result } = renderHook(() => useSpaceCollection());
    act(() => {
      result.current.toggleItem(sampleItem);
      result.current.toggleItem(secondItem);
    });
    act(() => {
      result.current.removeItem(sampleItem.nasaId);
    });
    expect(result.current.collection.map((i) => i.nasaId)).toEqual(["jwst-carina"]);
  });

  it("clears the entire collection", () => {
    const { result } = renderHook(() => useSpaceCollection());
    act(() => {
      result.current.toggleItem(sampleItem);
      result.current.toggleItem(secondItem);
    });
    act(() => {
      result.current.clearCollection();
    });
    expect(result.current.collection).toEqual([]);
  });
});
