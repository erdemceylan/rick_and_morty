"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import type { CharacterApiModel, CharacterSearchParams } from "./model";
import { searchCharacters } from "./store";

type CharacterSearchForm = {
  name: string;
  status: CharacterSearchParams["status"] | "";
  species: string;
  type: string;
  gender: CharacterSearchParams["gender"] | "";
};

const INITIAL_FILTERS: CharacterSearchForm = {
  name: "",
  status: "",
  species: "",
  type: "",
  gender: "",
};

const STATUS_OPTIONS = [
  { value: "alive", label: "Yaşıyor" },
  { value: "dead", label: "Ölü" },
  { value: "unknown", label: "Bilinmiyor" },
] as const;

const GENDER_OPTIONS = [
  { value: "female", label: "Kadın" },
  { value: "male", label: "Erkek" },
  { value: "genderless", label: "Cinsiyetsiz" },
  { value: "unknown", label: "Bilinmiyor" },
] as const;

function isCharacterStatus(
  value: string,
): value is NonNullable<CharacterSearchParams["status"]> {
  return STATUS_OPTIONS.some((option) => option.value === value);
}

function isCharacterGender(
  value: string,
): value is NonNullable<CharacterSearchParams["gender"]> {
  return GENDER_OPTIONS.some((option) => option.value === value);
}

export function CharacterSearch({
  initialCharacters,
  initialPages,
}: {
  initialCharacters: CharacterApiModel[];
  initialPages: number;
}) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [searchResults, setSearchResults] = useState<{
    filtersKey: string;
    page: number;
    pages: number;
    characters: CharacterApiModel[];
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorFiltersKey, setErrorFiltersKey] = useState<string | null>(null);

  const params = useMemo<CharacterSearchParams>(
    () => ({
      ...(filters.name.trim() ? { name: filters.name.trim() } : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.species.trim()
        ? { species: filters.species.trim() }
        : {}),
      ...(filters.type.trim() ? { type: filters.type.trim() } : {}),
      ...(filters.gender ? { gender: filters.gender } : {}),
    }),
    [filters],
  );
  const filtersKey = JSON.stringify(params);
  const hasActiveFilters = Object.keys(params).length > 0;
  const hasError = errorFiltersKey === filtersKey;
  const hasCurrentResults =
    searchResults?.filtersKey === filtersKey && searchResults.page === page;
  const characters = hasActiveFilters
    ? hasCurrentResults
      ? searchResults.characters
      : []
    : page > 1
      ? hasCurrentResults
        ? searchResults.characters
        : []
      : initialCharacters;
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

      const result = await searchCharacters(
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
          characters: result.characters,
        });
      }
      setIsLoading(false);
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [filtersKey, hasActiveFilters, page, params]);

  function updateFilter<Key extends keyof CharacterSearchForm>(
    key: Key,
    value: CharacterSearchForm[Key],
  ) {
    setFilters((currentFilters) => ({ ...currentFilters, [key]: value }));
    setPage(1);
  }

  return (
    <>
      <div className="character-search character-filter-panel">
        <div className="character-search-heading">
          <h2>Karakterleri filtrele</h2>
        </div>
        <div className="character-filter-field character-name-field">
          <label htmlFor="character-search">Karakter adı</label>
          <input
            autoComplete="off"
            id="character-search"
            onChange={(event) => updateFilter("name", event.target.value)}
            placeholder="Örn. Rick Sanchez"
            type="search"
            value={filters.name}
          />
        </div>
        <div className="character-filter-grid">
          <div className="character-filter-field">
            <label htmlFor="character-status">Durum</label>
            <select
              id="character-status"
              onChange={(event) => {
                const value = event.target.value;
                updateFilter("status", isCharacterStatus(value) ? value : "");
              }}
              value={filters.status}
            >
              <option value="">Tüm durumlar</option>
              {STATUS_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="character-filter-field">
            <label htmlFor="character-species">Tür</label>
            <input
              autoComplete="off"
              id="character-species"
              onChange={(event) => updateFilter("species", event.target.value)}
              placeholder="Örn. Human"
              value={filters.species}
            />
          </div>
          <div className="character-filter-field">
            <label htmlFor="character-type">Alt tür</label>
            <input
              autoComplete="off"
              id="character-type"
              onChange={(event) => updateFilter("type", event.target.value)}
              placeholder="Örn. Parasite"
              value={filters.type}
            />
          </div>
          <div className="character-filter-field">
            <label htmlFor="character-gender">Cinsiyet</label>
            <select
              id="character-gender"
              onChange={(event) => {
                const value = event.target.value;
                updateFilter("gender", isCharacterGender(value) ? value : "");
              }}
              value={filters.gender}
            >
              <option value="">Tüm cinsiyetler</option>
              {GENDER_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {isSearching && (
        <p className="search-message" role="status">
          Karakterler aranıyor...
        </p>
      )}
      {hasError && (
        <p className="search-message search-error" role="alert">
          Arama sırasında bir hata oluştu. Lütfen tekrar dene.
        </p>
      )}
      {!isSearching && !hasError && characters.length === 0 && (
        <p className="search-message" role="status">
          Bu filtrelerle eşleşen karakter bulunamadı.
        </p>
      )}

      {!hasError && characters.length > 0 && (
        <section aria-label="Karakter listesi" className="character-grid">
          {characters.map((character) => (
            <article className="character-card" key={character.id}>
              <Link href={`/characters/${character.id}`} prefetch={false}>
                <div className="character-image">
                  <Image
                    alt={character.name}
                    fill
                    sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 25vw"
                    src={character.image}
                    unoptimized
                  />
                </div>
                <div className="character-details">
                  <div className="character-title">
                    <h2>{character.name}</h2>
                    <span
                      className={`status-dot status-${character.status.toLowerCase()}`}
                      title={character.status}
                    />
                  </div>
                  <p>
                    {character.status} · {character.species}
                  </p>
                  <dl>
                    <div>
                      <dt>Cinsiyet</dt>
                      <dd>{character.gender}</dd>
                    </div>
                    <div>
                      <dt>Köken</dt>
                      <dd>{character.origin.name}</dd>
                    </div>
                  </dl>
                </div>
              </Link>
            </article>
          ))}
        </section>
      )}

      {pageCount > 1 && (
        <nav aria-label="Karakter sayfaları" className="pagination">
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
