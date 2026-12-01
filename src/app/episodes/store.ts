import { AppError } from "@/core/types/types";
import type {
  Episode,
  EpisodeCharacterApiModel,
  EpisodeSearchParams,
} from "./model";
import {
  getEpisodeCharacters as fetchEpisodeCharacters,
  searchEpisodes as fetchEpisodes,
} from "./services";

export function sortEpisodesByCode(episodes: Episode[]): Episode[] {
  return [...episodes].sort((first, second) =>
    first.episode.localeCompare(second.episode, undefined, { numeric: true }),
  );
}

export async function getEpisodeCharacters(
  characterUrls: string[],
): Promise<EpisodeCharacterApiModel[]> {
  return fetchEpisodeCharacters(characterUrls);
}

export type EpisodeSearchResult =
  | { kind: "success"; episodes: Episode[]; pages: number }
  | { kind: "error"; error: unknown }
  | { kind: "cancelled" };

export async function searchEpisodes(
  params: EpisodeSearchParams,
  signal: AbortSignal,
): Promise<EpisodeSearchResult> {
  try {
    const firstResponse = await fetchEpisodes(
      { ...params, page: 1 },
      signal,
    );
    const episodes = [...firstResponse.results];

    for (let page = 2; page <= firstResponse.info.pages; page += 1) {
      const response = await fetchEpisodes({ ...params, page }, signal);
      episodes.push(...response.results);
    }

    return {
      kind: "success",
      episodes: sortEpisodesByCode(episodes),
      pages: firstResponse.info.pages,
    };
  } catch (error) {
    if (signal.aborted) {
      return { kind: "cancelled" };
    }

    if (error instanceof AppError && error.status === 404) {
      return { kind: "success", episodes: [], pages: 0 };
    }

    return { kind: "error", error };
  }
}
