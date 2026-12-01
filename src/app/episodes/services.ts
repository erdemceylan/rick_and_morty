import apiClient from "@/core/network/http/api-client";
import type { ApiResponse } from "@/core/types/api-response";
import type {
  Episode,
  EpisodeCharacterApiModel,
  EpisodeSearchParams,
} from "./model";

const EPISODES_API_URL = "https://rickandmortyapi.com/api/episode";
const CHARACTERS_API_URL = "https://rickandmortyapi.com/api/character";

export async function getEpisodes(
  page = 1,
): Promise<ApiResponse<Episode>> {
  const response = await apiClient.get<ApiResponse<Episode>>(
    EPISODES_API_URL,
    { params: { page } },
  );

  return response.data;
}

export async function getAllEpisodes(): Promise<Episode[]> {
  const firstPage = await getEpisodes();
  const episodes = [...firstPage.results];

  for (let page = 2; page <= firstPage.info.pages; page += 1) {
    const response = await getEpisodes(page);
    episodes.push(...response.results);
  }

  return episodes;
}

export async function searchEpisodes(
  params: EpisodeSearchParams,
  signal: AbortSignal,
): Promise<ApiResponse<Episode>> {
  const response = await apiClient.get<ApiResponse<Episode>>(
    EPISODES_API_URL,
    {
      params,
      signal,
    },
  );

  return response.data;
}

export async function getEpisode(id: number): Promise<Episode> {
  const response = await apiClient.get<Episode>(
    `${EPISODES_API_URL}/${id}`,
  );

  return response.data;
}

export async function getEpisodeCharacters(
  characterUrls: string[],
): Promise<EpisodeCharacterApiModel[]> {
  if (characterUrls.length === 0) {
    return [];
  }

  const characterIds = characterUrls.map((characterUrl) => {
    const pathParts = new URL(characterUrl).pathname
      .split("/")
      .filter(Boolean);
    const characterId = Number(pathParts[pathParts.length - 1]);

    if (!Number.isInteger(characterId) || characterId < 1) {
      throw new Error(`Invalid character URL: ${characterUrl}`);
    }

    return characterId;
  });
  const response = await apiClient.get<
    EpisodeCharacterApiModel | EpisodeCharacterApiModel[]
  >(`${CHARACTERS_API_URL}/${characterIds.join(",")}`);

  return Array.isArray(response.data) ? response.data : [response.data];
}
