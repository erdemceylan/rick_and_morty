import Link from "next/link";
import { getLocations } from "./services";
import { sortLocationsByName } from "./store";
import { LocationSearch } from "./location-search";
import { cacheLife } from "next/cache";

export default async function LocationsPage() {
  "use cache";
  cacheLife("hours");

  const response = await getLocations();
  const locations = sortLocationsByName(response.results);

  return (
    <main className="page-shell">
      <header className="page-header">
        <p className="eyebrow">BOYUTLAR ARASI ARŞİV</p>
        <h1 className="archive-title">
          <span className="title-main">Rick &amp; Morty</span>
          <span className="title-accent"> Lokasyonları</span>
        </h1>
        <p className="intro">
          Evrenin farklı köşelerini keşfet. Arşivde toplam{" "}
          {response.info.count} lokasyon var.
        </p>
        <nav aria-label="Arşiv bölümleri" className="section-navigation">
          <Link href="/">Karakterler</Link>
          <Link aria-current="page" href="/locations">
            Lokasyonlar
          </Link>
          <Link href="/episodes">Bölümler</Link>
        </nav>
      </header>

      <LocationSearch
        initialLocations={locations}
        initialPages={response.info.pages}
      />
    </main>
  );
}
