"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="page-shell error-state">
      <p className="eyebrow">BAĞLANTI KURULAMADI</p>
      <h1>Arşiv şu an erişilemiyor.</h1>
      <p>API bağlantısını kontrol edip yeniden deneyebilirsin.</p>
      <button onClick={reset} type="button">
        Yeniden dene
      </button>
    </main>
  );
}
