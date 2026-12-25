export interface NasaImageItem {
  nasaId: string;
  title: string;
  description: string;
  dateCreated: string;
  center: string;
  photographer: string;
  keywords: string[];
  previewUrl: string;
  highResUrl: string;
  archiveUrl: string;
}

export interface NasaSearchResult {
  items: NasaImageItem[];
  totalHits: number;
  page: number;
  hasNextPage: boolean;
}

export interface NasaSearchParams {
  query: string;
  page?: number;
  yearStart?: string;
  yearEnd?: string;
}

export interface MissionPreset {
  id: string;
  label: string;
  query: string;
  description: string;
}

export interface YearPreset {
  id: string;
  label: string;
  yearStart: string;
  yearEnd: string;
}
