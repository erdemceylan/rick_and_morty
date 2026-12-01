import type { CharacterApiModel, CharacterSearchParams } from "./model";
import apiClient from "@/core/network/http/api-client";
import type { ApiResponse } from "@/core/types/api-response";

const CHARACTERS_API_URL = "https://rickandmortyapi.com/api/character";

export async function getCharacters(
  page = 1,
): Promise<ApiResponse<CharacterApiModel>> {
  const response = await apiClient.get<ApiResponse<CharacterApiModel>>(
    CHARACTERS_API_URL,
    { params: { page } },
  );

  return response.data;
}

export async function getCharacter(id: number): Promise<CharacterApiModel> {
  const response = await apiClient.get<CharacterApiModel>(
    `https://rickandmortyapi.com/api/character/${id}`,
  );

  return response.data;
}

export async function searchCharacters(
  params: CharacterSearchParams,
  signal: AbortSignal,
): Promise<ApiResponse<CharacterApiModel>> {
  const response = await apiClient.get<ApiResponse<CharacterApiModel>>(
    CHARACTERS_API_URL,
    {
      params,
      signal,
    },
  );

  return response.data;
}
