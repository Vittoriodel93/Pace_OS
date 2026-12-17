import type { Win } from '@/types';

export function ImageViewer({ win }: { win: Win }) {
  const name = win.payload?.name ?? 'Immagine';
  const tint = win.payload?.tint ?? 'linear-gradient(160deg,#334,#112)';
  const src = win.payload?.src ?? '';
  return (
    <div className="vw-root">
      <div className="vw-img" style={{ background: tint, display: "grid", placeItems: "center", overflow: "hidden" }} role="img" aria-label={name}>{src ? <img src={src} alt={name} style={{ width: "100%", height: "100%", objectFit: "contain" }} /> : null}</div>
      <div className="vw-bar">{name}</div>
    </div>
  );
}
