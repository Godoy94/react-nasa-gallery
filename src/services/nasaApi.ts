import type { NasaImageItem, NasaSearchParams, NasaSearchResult } from "../types/nasa";

const NASA_API_BASE = "https://images-api.nasa.gov/search";
const MAX_PAGE_SIZE = 24;

interface RawNasaLink {
  href?: string;
  rel?: string;
  render?: string;
}

interface RawNasaData {
  nasa_id?: string;
  title?: string;
  description?: string;
  description_508?: string;
  date_created?: string;
  center?: string;
  photographer?: string;
  secondary_creator?: string;
  keywords?: string[];
  media_type?: string;
}

interface RawNasaItem {
  data?: RawNasaData[];
  links?: RawNasaLink[];
}

interface RawNasaResponse {
  collection?: {
    items?: RawNasaItem[];
    metadata?: {
      total_hits?: number;
    };
    links?: { rel?: string; href?: string }[];
  };
}

export function pickPreviewUrl(links: RawNasaLink[] = []): string {
  const imageLinks = links.filter(
    (link) => typeof link.href === "string" && link.href.length > 0 && link.render === "image",
  );
  const medium = imageLinks.find((l) => l.href?.includes("~medium."));
  if (medium?.href) return medium.href;
  const small = imageLinks.find((l) => l.href?.includes("~small."));
  if (small?.href) return small.href;
  const preview = imageLinks.find((l) => l.rel === "preview");
  if (preview?.href) return preview.href;
  return imageLinks[0]?.href ?? "";
}

export function pickHighResUrl(links: RawNasaLink[] = []): string {
  const imageLinks = links.filter(
    (link) => typeof link.href === "string" && link.href.length > 0 && link.render === "image",
  );
  const large = imageLinks.find((l) => l.href?.includes("~large."));
  if (large?.href) return large.href;
  const orig = imageLinks.find((l) => l.href?.includes("~orig."));
  if (orig?.href) return orig.href;
  const medium = imageLinks.find((l) => l.href?.includes("~medium."));
  if (medium?.href) return medium.href;
  return pickPreviewUrl(links);
}

export function normalizeNasaItem(raw: RawNasaItem): NasaImageItem | null {
  const meta = raw.data?.[0];
  if (!meta?.nasa_id || !meta.title) return null;

  const previewUrl = pickPreviewUrl(raw.links);
  if (!previewUrl) return null;

  const highResUrl = pickHighResUrl(raw.links);
  const photographer =
    meta.photographer?.trim() ||
    meta.secondary_creator?.trim() ||
    (meta.center ? `NASA / ${meta.center}` : "NASA");

  return {
    nasaId: meta.nasa_id,
    title: meta.title.trim(),
    description: (meta.description || meta.description_508 || "Sem descrição disponível nos arquivos da NASA.").trim(),
    dateCreated: meta.date_created ?? "",
    center: meta.center?.trim() || "NASA",
    photographer,
    keywords: Array.isArray(meta.keywords) ? meta.keywords.filter(Boolean).slice(0, 8) : [],
    previewUrl,
    highResUrl,
    archiveUrl: `https://images.nasa.gov/details/${encodeURIComponent(meta.nasa_id)}`,
  };
}

export function formatNasaDate(isoDate: string): string {
  if (!isoDate) return "Data não informada";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function buildNasaSearchUrl(params: NasaSearchParams): string {
  const url = new URL(NASA_API_BASE);
  const trimmedQuery = params.query.trim() || "Apollo 11";
  url.searchParams.set("q", trimmedQuery);
  url.searchParams.set("media_type", "image");
  url.searchParams.set("page", String(Math.max(1, params.page ?? 1)));
  url.searchParams.set("page_size", String(MAX_PAGE_SIZE));

  const start = params.yearStart?.trim();
  const end = params.yearEnd?.trim();
  if (start && /^\d{4}$/.test(start)) {
    url.searchParams.set("year_start", start);
  }
  if (end && /^\d{4}$/.test(end)) {
    url.searchParams.set("year_end", end);
  }

  return url.toString();
}

export async function searchNasaImages(
  params: NasaSearchParams,
  signal?: AbortSignal,
): Promise<NasaSearchResult> {
  const page = Math.max(1, params.page ?? 1);
  const url = buildNasaSearchUrl({ ...params, page });
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Erro ao consultar a API da NASA (HTTP ${response.status}).`);
  }

  const payload = (await response.json()) as RawNasaResponse;
  const rawItems = payload.collection?.items ?? [];
  const items = rawItems
    .map(normalizeNasaItem)
    .filter((item): item is NasaImageItem => item !== null);

  const totalHits = payload.collection?.metadata?.total_hits ?? items.length;
  const hasNextLink =
    payload.collection?.links?.some((link) => link.rel === "next") ??
    page * MAX_PAGE_SIZE < totalHits;

  return {
    items,
    totalHits,
    page,
    hasNextPage: hasNextLink,
  };
}
