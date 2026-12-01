export function Footer() {
  return (
    <footer className="page-footer">
      Veriler{" "}
      <a
        href="https://rickandmortyapi.com/"
        rel="noreferrer"
        style={{
          color: "#b6ef43",
          fontWeight: 700,
          textDecoration: "underline",
          textUnderlineOffset: "3px",
        }}
        target="_blank"
      >
        Rick and Morty API
      </a>{" "}
      üzerinden alınır.
    </footer>
  );
}
