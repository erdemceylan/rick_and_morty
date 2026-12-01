"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Location, LocationSearchParams } from "./model";
import { searchLocations } from "./store";

type LocationSearchForm = {
  name: string;
  type: string;
  dimension: string;
};

const INITIAL_FILTERS: LocationSearchForm = {
  name: "",
  type: "",
  dimension: "",
};

export function LocationSearch({
  initialLocations,
  initialPages,
}: {
  initialLocations: Location[];
  initialPages: number;
}) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [searchResults, setSearchResults] = useState<{
    filtersKey: string;
    page: number;
    pages: number;
    locations: Location[];
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorFiltersKey, setErrorFiltersKey] = useState<string | null>(null);
  const params = useMemo<LocationSearchParams>(
    () => ({
      ...(filters.name.trim() ? { name: filters.name.trim() } : {}),
      ...(filters.type.trim() ? { type: filters.type.trim() } : {}),
      ...(filters.dimension.trim()
        ? { dimension: filters.dimension.trim() }
        : {}),
    }),
    [filters],
  );
  const filtersKey = JSON.stringify(params);
  const hasActiveFilters = Object.keys(params).length > 0;
  const hasError = errorFiltersKey === filtersKey;
  const hasCurrentResults =
    searchResults?.filtersKey === filtersKey && searchResults.page === page;
  const locations =
    hasActiveFilters || page > 1
      ? hasCurrentResults
        ? searchResults.locations
        : []
      : initialLocations;
  const isSearching =
    Boolean(hasActiveFilters || page > 1) &&
    !hasError &&
    (isLoading || !hasCurrentResults);
  const pageCount = hasCurrentResults
    ? searchResults.pages
    : hasActiveFilters
      ? searchResults?.filtersKey === filtersKey
        ? searchResults.pages
        : 0
      : initialPages;

  useEffect(() => {
    if (!hasActiveFilters && page === 1) {
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      setErrorFiltersKey(null);
      setIsLoading(true);

      const result = await searchLocations(
        { ...params, page },
        controller.signal,
      );
      if (result.kind === "cancelled" || controller.signal.aborted) {
        return;
      }

      if (result.kind === "error") {
        setErrorFiltersKey(filtersKey);
      } else {
        setSearchResults({
          filtersKey,
          page,
          pages: result.pages,
          locations: result.locations,
        });
      }
      setIsLoading(false);
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [filtersKey, hasActiveFilters, page, params]);

  function updateFilter<Key extends keyof LocationSearchForm>(
    key: Key,
    value: LocationSearchForm[Key],
  ) {
    setFilters((currentFilters) => ({ ...currentFilters, [key]: value }));
    setPage(1);
  }

  return (
    <>
      <div className="character-search character-filter-panel location-filter-panel">
        <div className="character-search-heading">
          <h2>Lokasyonları filtrele</h2>
        </div>
        <div className="character-filter-grid location-filter-grid">
          <div className="character-filter-field">
            <label htmlFor="location-search">Lokasyon adı</label>
            <input
              autoComplete="off"
              id="location-search"
              onChange={(event) => updateFilter("name", event.target.value)}
              placeholder="Örn. Earth"
              type="search"
              value={filters.name}
            />
          </div>
          <div className="character-filter-field">
            <label htmlFor="location-type">Tür</label>
            <input
              autoComplete="off"
              id="location-type"
              onChange={(event) => updateFilter("type", event.target.value)}
              placeholder="Örn. Planet"
              value={filters.type}
            />
          </div>
          <div className="character-filter-field">
            <label htmlFor="location-dimension">Boyut</label>
            <input
              autoComplete="off"
              id="location-dimension"
              onChange={(event) =>
                updateFilter("dimension", event.target.value)
              }
              placeholder="Örn. Dimension C-137"
              value={filters.dimension}
            />
          </div>
        </div>
      </div>

      {isSearching && (
        <p className="search-message" role="status">
          Lokasyonlar aranıyor...
        </p>
      )}
      {hasError && (
        <p className="search-message search-error" role="alert">
          Arama sırasında bir hata oluştu. Lütfen tekrar dene.
        </p>
      )}
      {!isSearching && !hasError && locations.length === 0 && (
        <p className="search-message" role="status">
          Bu filtrelerle eşleşen lokasyon bulunamadı.
        </p>
      )}

      {!hasError && locations.length > 0 && (
        <section aria-label="Lokasyon listesi" className="location-grid">
          {locations.map((location) => (
            <article className="location-card" key={location.id}>
              <p className="location-number">LOKASYON #{location.id}</p>
              <h2>
                <Link href={`/locations/${location.id}`} prefetch={false}>
                  {location.name}
                </Link>
              </h2>
              <dl>
                <div>
                  <dt>Tür</dt>
                  <dd>{location.type}</dd>
                </div>
                <div>
                  <dt>Boyut</dt>
                  <dd>{location.dimension}</dd>
                </div>
                <div>
                  <dt>Sakin sayısı</dt>
                  <dd>{location.residents.length}</dd>
                </div>
              </dl>
            </article>
          ))}
        </section>
      )}

      {pageCount > 1 && (
        <nav aria-label="Lokasyon sayfaları" className="pagination">
          <button
            disabled={page <= 1 || isSearching}
            onClick={() => setPage((currentPage) => currentPage - 1)}
            type="button"
          >
            Önceki
          </button>
          <span>
            Sayfa {page} / {pageCount}
          </span>
          <button
            disabled={page >= pageCount || isSearching}
            onClick={() => setPage((currentPage) => currentPage + 1)}
            type="button"
          >
            Sonraki
          </button>
        </nav>
      )}
    </>
  );
}
