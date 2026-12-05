/** Ilustrácie na dlaždice balíkov (čisté SVG, kým nie sú fotky). */
export type ArtKind = "lotus" | "stones" | "sun" | "back" | "face" | "drop" | "lash" | "sparkle" | "body";

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Icon({ kind }: { kind: ArtKind }) {
  switch (kind) {
    case "lotus":
      return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <path {...stroke} d="M32 50c-6-6-8-14-0-28 8 14 6 22 0 28Z" />
          <path {...stroke} d="M30 50c-9-1-16-7-18-18 9 0 15 5 18 12" />
          <path {...stroke} d="M34 50c9-1 16-7 18-18-9 0-15 5-18 12" />
          <path {...stroke} d="M14 54c6-2 12-3 18-3s12 1 18 3" />
        </svg>
      );
    case "stones":
      return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <ellipse {...stroke} cx="32" cy="50" rx="19" ry="6" />
          <ellipse {...stroke} cx="32" cy="38" rx="14" ry="5.5" />
          <ellipse {...stroke} cx="32" cy="27.5" rx="9.5" ry="4.5" />
          <path {...stroke} d="M38 19c2-7 8-10 14-9-1 6-6 10-14 9Zm0 0c3-3 6-5 9-6" />
        </svg>
      );
    case "sun":
      return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle {...stroke} cx="32" cy="32" r="10" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return <path key={i} {...stroke} d={`M${32 + Math.cos(a) * 16} ${32 + Math.sin(a) * 16}L${32 + Math.cos(a) * 23} ${32 + Math.sin(a) * 23}`} />;
          })}
          <path {...stroke} strokeWidth={1.6} d="M48 50l4-4m0 4-4-4m2-2v8m-4-4h8" />
        </svg>
      );
    case "back":
      return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <path {...stroke} d="M20 14c4 6 4 12 0 18s-4 14 2 20M44 14c-4 6-4 12 0 18s4 14-2 20" />
          {[18, 25, 32, 39, 46].map((y) => (
            <rect key={y} {...stroke} x="28.5" y={y - 2.5} width="7" height="5" rx="2" />
          ))}
        </svg>
      );
    case "face":
      return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <path {...stroke} d="M32 10c-10 0-16 8-16 19 0 12 7 23 16 23s16-11 16-23c0-11-6-19-16-19Z" />
          <path {...stroke} d="M24 29c2-1.5 4-1.5 6 0M34 29c2-1.5 4-1.5 6 0M29 42c2 1.5 4 1.5 6 0" />
          <path {...stroke} strokeWidth={1.6} d="M50 14v6m-3-3h6M12 40v5m-2.5-2.5h5" />
        </svg>
      );
    case "drop":
      return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <path {...stroke} d="M32 8C24 20 17 29 17 38a15 15 0 0 0 30 0c0-9-7-18-15-30Z" />
          <path {...stroke} d="M25 40a7 7 0 0 0 7 7" />
          <path {...stroke} strokeWidth={1.6} d="M50 16v6m-3-3h6" />
        </svg>
      );
    case "lash":
      return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <path {...stroke} d="M8 34c8-10 16-14 24-14s16 4 24 14c-8 8-16 11-24 11S16 42 8 34Z" />
          <circle {...stroke} cx="32" cy="33" r="7" />
          <path {...stroke} d="M14 26l-4-6m12 1-2-7m12 4v-7m10 3 2-7m8 12 4-6" />
        </svg>
      );
    case "sparkle":
      return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <path {...stroke} d="M30 10c2 12 6 16 18 18-12 2-16 6-18 18-2-12-6-16-18-18 12-2 16-6 18-18Z" />
          <path {...stroke} d="M48 40c1 5 3 7 8 8-5 1-7 3-8 8-1-5-3-7-8-8 5-1 7-3 8-8Z" />
        </svg>
      );
    case "body":
      return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle {...stroke} cx="32" cy="12" r="5" />
          <path {...stroke} d="M20 22c8 3 16 3 24 0M32 23v14m0 0-7 17m7-17 7 17M22 22l-4 14m24-14 4 14" />
          <path {...stroke} strokeWidth={1.6} d="M10 54h44" />
        </svg>
      );
  }
}

/** Obrázok dlaždice: farebný „baliaci papier“ so zlatou stuhou a ikonou procedúry. */
export default function ShopArt({ kind }: { kind: ArtKind }) {
  return (
    <span className={`xp-art xp-art--${kind}`} aria-hidden="true">
      <span className="xp-art__ribbon" />
      <svg className="xp-art__bow" viewBox="0 0 40 24">
        <path d="M20 12C14 2 4 2 4 8s8 6 16 4Zm0 0c6-10 16-10 16-4s-8 6-16 4Z" fill="currentColor" />
        <path d="M18 13l-5 10m9-10 5 10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="20" cy="12" r="3.2" fill="currentColor" />
      </svg>
      <span className="xp-art__icon">
        <Icon kind={kind} />
      </span>
    </span>
  );
}
