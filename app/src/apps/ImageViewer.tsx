import type { Win } from '@/types';

export function ImageViewer({ win }: { win: Win }) {
  const name = win.payload?.name ?? 'Immagine';
  const tint = win.payload?.tint ?? 'linear-gradient(160deg,#334,#112)';
  return (
    <div className="vw-root">
      <div className="vw-img" style={{ background: tint }} role="img" aria-label={name} />
      <div className="vw-bar">{name}</div>
    </div>
  );
}
