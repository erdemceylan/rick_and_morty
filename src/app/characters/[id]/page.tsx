import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { getCharacter } from "../services";
import { cacheLife } from "next/cache";

export default async function CharacterDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="page-shell">
      <Suspense
        fallback={
          <header className="page-header">
            <p className="eyebrow">KARAKTER YÜKLENİYOR</p>
            <h1>Karakter bilgileri yükleniyor...</h1>
          </header>
        }
      >
        <ResolvedCharacterDetail params={params} />
      </Suspense>

      <footer className="page-footer">
        <Link href="/">Karakterlere dön</Link>
      </footer>
    </main>
  );
}

async function ResolvedCharacterDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const characterId = Number(id);

  if (!Number.isInteger(characterId) || characterId < 1) {
    throw new Error("Geçersiz karakter kimliği.");
  }

  return <CharacterDetail characterId={characterId} />;
}

async function CharacterDetail({
  characterId,
}: {
  characterId: number;
}) {
  "use cache";
  cacheLife("hours");

  const character = await getCharacter(characterId);

  return (
    <>
      <header className="page-header">
        <p className="eyebrow">KARAKTER #{character.id}</p>
        <h1>
          <span>{character.name}</span>
        </h1>
      </header>

      <article className="character-card location-detail">
        <div className="character-image">
          <Image
            alt={character.name}
            fill
            sizes="(max-width: 600px) 100vw, 720px"
            src={character.image}
            unoptimized
          />
        </div>
        <div className="character-details">
          <dl>
            <div>
              <dt>Durum</dt>
              <dd>{character.status}</dd>
            </div>
            <div>
              <dt>Tür</dt>
              <dd>{character.species}</dd>
            </div>
            <div>
              <dt>Cinsiyet</dt>
              <dd>{character.gender}</dd>
            </div>
            <div>
              <dt>Köken</dt>
              <dd>{character.origin.name}</dd>
            </div>
            <div>
              <dt>Bulunduğu konum</dt>
              <dd>{character.location.name}</dd>
            </div>
          </dl>
        </div>
      </article>

    </>
  );
}
