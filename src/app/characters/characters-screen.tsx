import Link from "next/link";
import { getCharacters } from "./services";
import { sortCharactersByName } from "./store";
import { CharacterSearch } from "./character-search";
import { cacheLife } from "next/cache";

export async function CharactersScreen() {
  "use cache";
  cacheLife("hours");

  const response = await getCharacters();
  const characters = sortCharactersByName(response.results);

  return (
    <main className="page-shell">
      <header className="page-header">
        <p className="eyebrow">BOYUTLAR ARASI ARŞİV</p>
        <h1 className="archive-title">
          Rick &amp; Morty <span>Karakterleri</span>
        </h1>
        <p className="intro">
          Bilinen evrenlerden karakterleri keşfet. Arşivde toplam{" "}
          {response.info.count} karakter var.
        </p>
        <nav aria-label="Arşiv bölümleri" className="section-navigation">
          <Link aria-current="page" href="/">
            Karakterler
          </Link>
          <Link href="/locations">Lokasyonlar</Link>
          <Link href="/episodes">Bölümler</Link>
        </nav>
      </header>

      <CharacterSearch
        initialCharacters={characters}
        initialPages={response.info.pages}
      />
    </main>
  );
}
