import apiClient from "@/core/network/http/api-client";
import type {
  Location,
  LocationResidentApiModel,
  LocationSearchParams,
} from "./model";
import type { ApiResponse } from "@/core/types/api-response";

const LOCATIONS_API_URL = "https://rickandmortyapi.com/api/location";
const CHARACTERS_API_URL = "https://rickandmortyapi.com/api/character";

export async function getLocations(
  page = 1,
): Promise<ApiResponse<Location>> {
  const response = await apiClient.get<ApiResponse<Location>>(
    LOCATIONS_API_URL,
    { params: { page } },
  );

  return response.data;
}

export async function searchLocations(
  params: LocationSearchParams,
  signal: AbortSignal,
): Promise<ApiResponse<Location>> {
  const response = await apiClient.get<ApiResponse<Location>>(
    LOCATIONS_API_URL,
    {
      params,
      signal,
    },
  );

  return response.data;
}

export async function getLocation(id: number): Promise<Location> {
  const response = await apiClient.get<Location>(
    `${LOCATIONS_API_URL}/${id}`,
  );

  return response.data;
}

export async function getLocationResidents(
  residentUrls: string[],
): Promise<LocationResidentApiModel[]> {
  if (residentUrls.length === 0) {
    return [];
  }

  const residentIds = residentUrls.map((residentUrl) => {
    const pathParts = new URL(residentUrl).pathname.split("/").filter(Boolean);
    const residentId = Number(pathParts[pathParts.length - 1]);

    if (!Number.isInteger(residentId) || residentId < 1) {
      throw new Error(`Invalid resident URL: ${residentUrl}`);
    }

    return residentId;
  });
  const response = await apiClient.get<
    LocationResidentApiModel | LocationResidentApiModel[]
  >(`${CHARACTERS_API_URL}/${residentIds.join(",")}`);

  return Array.isArray(response.data) ? response.data : [response.data];
}
