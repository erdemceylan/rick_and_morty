"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import type { Episode, EpisodeSearchParams } from "./model";
import { searchEpisodes } from "./store";

type EpisodeSearchForm = {
  name: string;
  episode: string;
};

const INITIAL_FILTERS: EpisodeSearchForm = {
  name: "",
  episode: "",
};

export function EpisodeSearch({
  initialEpisodes,
}: {
  initialEpisodes: Episode[];
}) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [selectedSeason, setSelectedSeason] = useState<number | null>(null);
  const [searchResults, setSearchResults] = useState<{
    filtersKey: string;
    episodes: Episode[];
  } | null>(null);
  const [loadingFiltersKey, setLoadingFiltersKey] = useState<string | null>(
    null,
  );
  const [errorFiltersKey, setErrorFiltersKey] = useState<string | null>(null);
  const params = useMemo<EpisodeSearchParams>(
    () => ({
      ...(filters.name.trim() ? { name: filters.name.trim() } : {}),
      ...(filters.episode.trim() ? { episode: filters.episode.trim() } : {}),
    }),
    [filters],
  );
  const filtersKey = JSON.stringify(params);
  const hasActiveFilters = Object.keys(params).length > 0;
  const hasError = errorFiltersKey === filtersKey;
  const hasCurrentResults = searchResults?.filtersKey === filtersKey;
  const isLoading = loadingFiltersKey === filtersKey;
  const isSearching =
    hasActiveFilters && !hasError && (isLoading || !hasCurrentResults);

  const seasons = new Map<number, Episode[]>();

  for (const episode of initialEpisodes) {
    const seasonMatch = /^S(\d+)E\d+$/i.exec(episode.episode);
    const season = seasonMatch ? Number(seasonMatch[1]) : 0;
    const seasonEpisodes = seasons.get(season) ?? [];
    seasonEpisodes.push(episode);
    seasons.set(season, seasonEpisodes);
  }

  const seasonNumbers = [...seasons.keys()].sort(
    (first, second) => first - second,
  );
  const activeSeason =
    selectedSeason !== null && seasons.has(selectedSeason)
      ? selectedSeason
      : seasonNumbers[0];
  const availableEpisodes = hasActiveFilters
    ? hasCurrentResults
      ? searchResults.episodes
      : []
    : initialEpisodes;
  const episodes =
    activeSeason === undefined
      ? []
      : availableEpisodes.filter((episode) => {
          const seasonMatch = /^S(\d+)E\d+$/i.exec(episode.episode);
          const episodeSeason = seasonMatch
            ? Number(seasonMatch[1])
            : 0;
          return episodeSeason === activeSeason;
        });

  useEffect(() => {
    if (!hasActiveFilters) {
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      setErrorFiltersKey(null);
      setLoadingFiltersKey(filtersKey);

      const result = await searchEpisodes(params, controller.signal);
      if (result.kind === "cancelled" || controller.signal.aborted) {
        return;
      }

      if (result.kind === "error") {
        setErrorFiltersKey(filtersKey);
      } else {
        setSearchResults({ filtersKey, episodes: result.episodes });
      }
      setLoadingFiltersKey(null);
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [filtersKey, hasActiveFilters, params]);

  function updateFilter<Key extends keyof EpisodeSearchForm>(
    key: Key,
    value: EpisodeSearchForm[Key],
  ) {
    setFilters((currentFilters) => ({ ...currentFilters, [key]: value }));
  }

  return (
    <>
      <div className="character-search character-filter-panel episode-filter-panel">
        <div className="character-search-heading">
          <h2>Bölümleri filtrele</h2>
        </div>
        <div className="character-filter-grid episode-filter-grid">
          <div className="character-filter-field">
            <label htmlFor="episode-search">Bölüm adı</label>
            <input
              autoComplete="off"
              id="episode-search"
              onChange={(event) => updateFilter("name", event.target.value)}
              placeholder="Örn. Pilot"
              type="search"
              value={filters.name}
            />
          </div>
          <div className="character-filter-field">
            <label htmlFor="episode-code-search">Bölüm kodu</label>
            <input
              autoComplete="off"
              id="episode-code-search"
              onChange={(event) =>
                updateFilter("episode", event.target.value)
              }
              placeholder="Örn. S01E01"
              value={filters.episode}
            />
          </div>
        </div>
      </div>

      {seasonNumbers.length > 0 && (
        <div className="episode-season-picker">
          <p>Sezon seç</p>
          <ButtonGroup
            aria-label="Bölüm sezonları"
            className="episode-season-buttons"
          >
            {seasonNumbers.map((season) => (
              <Button
                aria-pressed={activeSeason === season}
                key={season}
                onClick={() => setSelectedSeason(season)}
                size="sm"
                type="button"
                variant={activeSeason === season ? "destructive" : "outline"}
              >
                {season === 0 ? "Özel" : `${season}. Sezon`}
              </Button>
            ))}
          </ButtonGroup>
        </div>
      )}

      {isSearching && (
        <p className="search-message" role="status">
          Bölümler aranıyor...
        </p>
      )}
      {hasError && (
        <p className="search-message search-error" role="alert">
          Arama sırasında bir hata oluştu. Lütfen tekrar dene.
        </p>
      )}
      {!isSearching && !hasError && episodes.length === 0 && (
        <p className="search-message" role="status">
          Bu sezonda bu filtrelerle eşleşen bölüm bulunamadı.
        </p>
      )}

      {!hasError && episodes.length > 0 && (
        <section aria-label="Bölüm listesi" className="location-grid">
          {episodes.map((episode) => (
            <article className="location-card" key={episode.id}>
              <p className="location-number">{episode.episode}</p>
              <h2>
                <Link href={`/episodes/${episode.id}`} prefetch={false}>
                  {episode.name}
                </Link>
              </h2>
              <dl>
                <div>
                  <dt>Yayın tarihi</dt>
                  <dd>{episode.air_date}</dd>
                </div>
                <div>
                  <dt>Karakter sayısı</dt>
                  <dd>{episode.characters.length}</dd>
                </div>
              </dl>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
