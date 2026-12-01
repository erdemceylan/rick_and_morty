import type { ApiEntity } from "@/core/types/api-response";

export interface Episode extends ApiEntity {
  air_date: string;
  episode: string;
  characters: string[];
}

export interface EpisodeSearchParams {
  name?: string;
  episode?: string;
  page?: number;
}

export interface EpisodeCharacterApiModel extends ApiEntity {
  status: string;
  species: string;
  image: string;
}
