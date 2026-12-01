import { AppError } from "@/core/types/types";
import type { Location, LocationSearchParams } from "./model";
import type { LocationResidentApiModel } from "./model";
import {
  getLocationResidents as fetchLocationResidents,
  searchLocations as fetchLocations,
} from "./services";

export function sortLocationsByName(locations: Location[]): Location[] {
  return [...locations].sort((first, second) =>
    first.name.localeCompare(second.name),
  );
}

export async function getLocationResidents(
  residentUrls: string[],
): Promise<LocationResidentApiModel[]> {
  return fetchLocationResidents(residentUrls);
}

export type LocationSearchResult =
  | { kind: "success"; locations: Location[]; pages: number }
  | { kind: "error"; error: unknown }
  | { kind: "cancelled" };

export async function searchLocations(
  params: LocationSearchParams,
  signal: AbortSignal,
): Promise<LocationSearchResult> {
  try {
    const response = await fetchLocations(params, signal);

    return {
      kind: "success",
      locations: sortLocationsByName(response.results),
      pages: response.info.pages,
    };
  } catch (error) {
    if (signal.aborted) {
      return { kind: "cancelled" };
    }

    if (error instanceof AppError && error.status === 404) {
      return { kind: "success", locations: [], pages: 0 };
    }

    return { kind: "error", error };
  }
}
