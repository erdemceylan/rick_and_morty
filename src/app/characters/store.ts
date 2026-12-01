import type { CharacterApiModel, CharacterSearchParams } from "./model";
import { AppError } from "@/core/types/types";
import { searchCharacters as fetchCharacters } from "./services";

export function sortCharactersByName(
  characters: CharacterApiModel[],
): CharacterApiModel[] {
  return [...characters].sort((first, second) =>
    first.name.localeCompare(second.name),
  );
}

export type CharacterSearchResult =
  | { kind: "success"; characters: CharacterApiModel[]; pages: number }
  | { kind: "error"; error: unknown }
  | { kind: "cancelled" };

export async function searchCharacters(
  params: CharacterSearchParams,
  signal: AbortSignal,
): Promise<CharacterSearchResult> {
  try {
    const response = await fetchCharacters(params, signal);
    const characters = sortCharactersByName(response.results);

    return { kind: "success", characters, pages: response.info.pages };
  } catch (error) {
    if (signal.aborted) {
      return { kind: "cancelled" };
    }

    if (error instanceof AppError && error.status === 404) {
      return { kind: "success", characters: [], pages: 0 };
    }

    return { kind: "error", error };
  }
}
