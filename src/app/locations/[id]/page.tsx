import Link from "next/link";
import { Suspense } from "react";
import { getLocation } from "../services";
import { getLocationResidents } from "../store";
import { ResidentSearch } from "./resident-search";
import { cacheLife } from "next/cache";

export default async function LocationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="page-shell">
      <Suspense
        fallback={
          <header className="page-header">
            <p className="eyebrow">LOKASYON YÜKLENİYOR</p>
            <h1>Lokasyon bilgileri yükleniyor...</h1>
          </header>
        }
      >
        <ResolvedLocationDetail params={params} />
      </Suspense>

      <footer className="page-footer">
        <Link href="/locations">Lokasyonlara dön</Link>
      </footer>
    </main>
  );
}

async function ResolvedLocationDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const locationId = Number(id);

  if (!Number.isInteger(locationId) || locationId < 1) {
    throw new Error("Geçersiz lokasyon kimliği.");
  }

  return <LocationDetail locationId={locationId} />;
}

async function LocationDetail({
  locationId,
}: {
  locationId: number;
}) {
  "use cache";
  cacheLife("hours");

  const location = await getLocation(locationId);
  const residents = await getLocationResidents(location.residents);

  return (
    <>
      <header className="page-header">
        <p className="eyebrow">LOKASYON #{location.id}</p>
        <h1>
          <span>{location.name}</span>
        </h1>
      </header>

      <section className="location-detail" aria-label="Lokasyon bilgileri">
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
            <dd>{residents.length}</dd>
          </div>
        </dl>
      </section>

      <header className="page-header">
        <p className="eyebrow">KAYITLI SAKİNLER</p>
        <h2>Sakinler</h2>
      </header>

      {residents.length === 0 ? (
        <p className="search-message">Bu lokasyonun kayıtlı sakini yok.</p>
      ) : (
        <ResidentSearch residents={residents} />
      )}

    </>
  );
}
