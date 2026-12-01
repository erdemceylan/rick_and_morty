import Link from "next/link";
import { cacheLife } from "next/cache";
import { EpisodeSearch } from "./episode-search";
import { getAllEpisodes } from "./services";
import { sortEpisodesByCode } from "./store";

export default async function EpisodesPage() {
  "use cache";
  cacheLife("hours");

  const episodes = sortEpisodesByCode(await getAllEpisodes());
  const seasonCount = new Set(
    episodes
      .map((episode) => /^S(\d+)E\d+$/i.exec(episode.episode)?.[1])
      .filter((season): season is string => season !== undefined),
  ).size;

  return (
    <main className="page-shell">
      <header className="page-header">
        <p className="eyebrow">BOYUTLAR ARASI ARŞİV</p>
        <h1 className="archive-title">
          <span className="title-main">Rick &amp; Morty</span>
          <span className="title-accent"> Bölümleri</span>
        </h1>
        <p className="intro">
          Maceraları sezon sezon keşfet. Arşivde toplam {seasonCount} sezon ve{" "}
          {episodes.length} bölüm var.
        </p>
        <nav aria-label="Arşiv bölümleri" className="section-navigation">
          <Link href="/">Karakterler</Link>
          <Link href="/locations">Lokasyonlar</Link>
          <Link aria-current="page" href="/episodes">
            Bölümler
          </Link>
        </nav>
      </header>

      <EpisodeSearch initialEpisodes={episodes} />
    </main>
  );
}
