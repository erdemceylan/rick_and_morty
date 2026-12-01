import type { ApiEntity } from "@/core/types/api-response";

export interface Location extends ApiEntity {
  type: string;
  dimension: string;
  residents: string[];
}

export interface LocationSearchParams {
  name?: string;
  type?: string;
  dimension?: string;
  page?: number;
}

export interface LocationResidentApiModel extends ApiEntity {
  status: string;
  species: string;
  image: string;
}
