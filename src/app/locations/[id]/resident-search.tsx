"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { LocationResidentApiModel } from "../model";

export function ResidentSearch({
  residents,
}: {
  residents: LocationResidentApiModel[];
}) {
  const [query, setQuery] = useState("");
  const searchQuery = query.trim().toLocaleLowerCase("tr");
  const filteredResidents = searchQuery
    ? residents.filter((resident) =>
        resident.name.toLocaleLowerCase("tr").includes(searchQuery),
      )
    : residents;

  return (
    <>
      <div className="character-search">
        <label htmlFor="resident-search">Sakin ara</label>
        <input
          autoComplete="off"
          id="resident-search"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Sakin adını yaz..."
          type="search"
          value={query}
        />
      </div>

      {filteredResidents.length === 0 ? (
        <p className="search-message" role="status">
          Bu isimle eşleşen sakin bulunamadı.
        </p>
      ) : (
        <section aria-label="Lokasyon sakinleri" className="resident-grid">
          {filteredResidents.map((resident) => (
            <article className="resident-card" key={resident.id}>
              <Link href={`/characters/${resident.id}`} prefetch={false}>
                <div className="resident-image">
                  <span className="resident-fallback" aria-hidden="true">
                    {resident.name.charAt(0).toUpperCase()}
                  </span>
                  <Image
                    alt={resident.name}
                    fill
                    sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 25vw"
                    src={resident.image}
                    unoptimized
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                </div>
                <div className="resident-details">
                  <h3>{resident.name}</h3>
                  <p>
                    {resident.status} · {resident.species}
                  </p>
                </div>
              </Link>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
