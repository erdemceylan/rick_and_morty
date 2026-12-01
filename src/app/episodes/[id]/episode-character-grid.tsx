"use client";

import Image from "next/image";
import Link from "next/link";
import type { EpisodeCharacterApiModel } from "../model";

export function EpisodeCharacterGrid({
  characters,
}: {
  characters: EpisodeCharacterApiModel[];
}) {
  return (
    <section aria-label="Bölüm karakterleri" className="resident-grid">
      {characters.map((character) => (
        <article className="resident-card" key={character.id}>
          <Link href={`/characters/${character.id}`} prefetch={false}>
            <div className="resident-image">
              <span className="resident-fallback" aria-hidden="true">
                {character.name.charAt(0).toUpperCase()}
              </span>
              <Image
                alt={character.name}
                fill
                sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 25vw"
                src={character.image}
                unoptimized
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            </div>
            <div className="resident-details">
              <h3>{character.name}</h3>
              <p>
                {character.status} · {character.species}
              </p>
            </div>
          </Link>
        </article>
      ))}
    </section>
  );
}
