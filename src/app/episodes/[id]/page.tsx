import Link from "next/link";
import { Suspense } from "react";
import { cacheLife } from "next/cache";
import { getEpisode } from "../services";
import { getEpisodeCharacters } from "../store";
import { EpisodeCharacterGrid } from "./episode-character-grid";

export default async function EpisodeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="page-shell">
      <Suspense
        fallback={
          <header className="page-header">
            <p className="eyebrow">BÖLÜM YÜKLENİYOR</p>
            <h1>Bölüm bilgileri yükleniyor...</h1>
          </header>
        }
      >
        <ResolvedEpisodeDetail params={params} />
      </Suspense>

      <footer className="page-footer">
        <Link href="/episodes">Bölümlere dön</Link>
      </footer>
    </main>
  );
}

async function ResolvedEpisodeDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const episodeId = Number(id);

  if (!Number.isInteger(episodeId) || episodeId < 1) {
    throw new Error("Geçersiz bölüm kimliği.");
  }

  return <EpisodeDetail episodeId={episodeId} />;
}

async function EpisodeDetail({ episodeId }: { episodeId: number }) {
  "use cache";
  cacheLife("hours");

  const episode = await getEpisode(episodeId);
  const characters = await getEpisodeCharacters(episode.characters);

  return (
    <>
      <header className="page-header">
        <p className="eyebrow">{episode.episode}</p>
        <h1>
          <span>{episode.name}</span>
        </h1>
      </header>

      <section aria-label="Bölüm bilgileri" className="location-detail">
        <dl>
          <div>
            <dt>Yayın tarihi</dt>
            <dd>{episode.air_date}</dd>
          </div>
          <div>
            <dt>Karakter sayısı</dt>
            <dd>{characters.length}</dd>
          </div>
        </dl>
      </section>

      <header className="page-header">
        <p className="eyebrow">BÖLÜMDE GÖRÜNENLER</p>
        <h2>Karakterler</h2>
      </header>

      {characters.length === 0 ? (
        <p className="search-message">Bu bölümde kayıtlı karakter yok.</p>
      ) : (
        <EpisodeCharacterGrid characters={characters} />
      )}
    </>
  );
}
