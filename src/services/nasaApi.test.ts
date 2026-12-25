import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildNasaSearchUrl,
  formatNasaDate,
  normalizeNasaItem,
  pickHighResUrl,
  pickPreviewUrl,
  searchNasaImages,
} from "./nasaApi";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("nasaApi helpers", () => {
  it("picks medium url first for preview, then small, then preview rel", () => {
    expect(
      pickPreviewUrl([
        { href: "https://ex.com/a~thumb.jpg", rel: "preview", render: "image" },
        { href: "https://ex.com/a~medium.jpg", rel: "alternate", render: "image" },
      ]),
    ).toBe("https://ex.com/a~medium.jpg");

    expect(
      pickPreviewUrl([
        { href: "https://ex.com/a~thumb.jpg", rel: "preview", render: "image" },
        { href: "https://ex.com/a~small.jpg", rel: "alternate", render: "image" },
      ]),
    ).toBe("https://ex.com/a~small.jpg");

    expect(
      pickPreviewUrl([{ href: "https://ex.com/a~thumb.jpg", rel: "preview", render: "image" }]),
    ).toBe("https://ex.com/a~thumb.jpg");
  });

  it("ignores non-image links when picking preview", () => {
    expect(
      pickPreviewUrl([{ href: "https://ex.com/captions.srt", rel: "captions", render: "text" }]),
    ).toBe("");
  });

  it("picks large or orig url for high resolution preview", () => {
    expect(
      pickHighResUrl([
        { href: "https://ex.com/a~medium.jpg", render: "image" },
        { href: "https://ex.com/a~large.jpg", render: "image" },
      ]),
    ).toBe("https://ex.com/a~large.jpg");

    expect(
      pickHighResUrl([
        { href: "https://ex.com/a~medium.jpg", render: "image" },
        { href: "https://ex.com/a~orig.jpg", render: "image" },
      ]),
    ).toBe("https://ex.com/a~orig.jpg");
  });

  it("normalizes a valid NASA item with full metadata", () => {
    const item = normalizeNasaItem({
      data: [
        {
          nasa_id: "as11-40-5874",
          title: "  Buzz Aldrin on the Moon  ",
          description: "Apollo 11 lunar surface photo.",
          date_created: "1969-07-20T00:00:00Z",
          center: "JSC",
          photographer: "Neil Armstrong",
          keywords: ["Apollo 11", "Moon", "EVA"],
        },
      ],
      links: [
        { href: "https://img/a~medium.jpg", render: "image" },
        { href: "https://img/a~large.jpg", render: "image" },
      ],
    });

    expect(item).toEqual({
      nasaId: "as11-40-5874",
      title: "Buzz Aldrin on the Moon",
      description: "Apollo 11 lunar surface photo.",
      dateCreated: "1969-07-20T00:00:00Z",
      center: "JSC",
      photographer: "Neil Armstrong",
      keywords: ["Apollo 11", "Moon", "EVA"],
      previewUrl: "https://img/a~medium.jpg",
      highResUrl: "https://img/a~large.jpg",
      archiveUrl: "https://images.nasa.gov/details/as11-40-5874",
    });
  });

  it("uses fallbacks for photographer and description when absent", () => {
    const item = normalizeNasaItem({
      data: [
        {
          nasa_id: "jwst-001",
          title: "Carina Nebula",
          center: "STScI",
        },
      ],
      links: [{ href: "https://img/jwst~medium.jpg", render: "image" }],
    });

    expect(item?.photographer).toBe("NASA / STScI");
    expect(item?.description).toContain("Sem descrição disponível");
  });

  it("returns null when nasa_id, title, or image link is missing", () => {
    expect(normalizeNasaItem({ data: [{ title: "Sem ID" }], links: [] })).toBeNull();
    expect(
      normalizeNasaItem({ data: [{ nasa_id: "x1", title: "Sem imagem" }], links: [] }),
    ).toBeNull();
  });

  it("formats ISO dates in pt-BR and handles invalid/empty values", () => {
    expect(formatNasaDate("1969-07-20T00:00:00Z")).toContain("1969");
    expect(formatNasaDate("")).toBe("Data não informada");
    expect(formatNasaDate("not-a-date")).toBe("not-a-date");
  });

  it("builds search URL with default query, page, and valid 4-digit years only", () => {
    const url = buildNasaSearchUrl({
      query: "  James Webb  ",
      page: 2,
      yearStart: "2021",
      yearEnd: "2026",
    });
    const parsed = new URL(url);
    expect(parsed.searchParams.get("q")).toBe("James Webb");
    expect(parsed.searchParams.get("media_type")).toBe("image");
    expect(parsed.searchParams.get("page")).toBe("2");
    expect(parsed.searchParams.get("year_start")).toBe("2021");
    expect(parsed.searchParams.get("year_end")).toBe("2026");

    const invalidYearUrl = buildNasaSearchUrl({
      query: "",
      yearStart: "99",
      yearEnd: "abcd",
    });
    const parsedInvalid = new URL(invalidYearUrl);
    expect(parsedInvalid.searchParams.get("q")).toBe("Apollo 11");
    expect(parsedInvalid.searchParams.get("year_start")).toBeNull();
    expect(parsedInvalid.searchParams.get("year_end")).toBeNull();
  });

  it("fetches and normalizes NASA images with pagination metadata", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({
        collection: {
          metadata: { total_hits: 120 },
          links: [{ rel: "next", href: "https://images-api.nasa.gov/search?page=2" }],
          items: [
            {
              data: [
                {
                  nasa_id: "PIA001",
                  title: "Saturno Cassini",
                  description: "Anéis de Saturno.",
                  date_created: "2017-09-15T00:00:00Z",
                  center: "JPL",
                },
              ],
              links: [{ href: "https://img/saturn~medium.jpg", render: "image" }],
            },
            {
              data: [{ nasa_id: "BROKEN" }],
              links: [],
            },
          ],
        },
      }),
    } as Response);

    const result = await searchNasaImages({ query: "Saturn", page: 1 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.items).toHaveLength(1);
    expect(result.items[0].nasaId).toBe("PIA001");
    expect(result.totalHits).toBe(120);
    expect(result.hasNextPage).toBe(true);
  });

  it("throws descriptive error when NASA API returns non-OK HTTP status", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 503,
    } as Response);

    await expect(searchNasaImages({ query: "Mars" })).rejects.toThrow("HTTP 503");
  });
});
