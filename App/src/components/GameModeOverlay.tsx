import { Gamepad2, Info } from 'lucide-react';
import { useOs } from '@/store/os';

export function GameModeOverlay() {
  const { s } = useOs();
  if (!s.settings.gameMode) return null;

  return (
    <div className="gm-overlay" role="status" aria-label="Modalità Gaming demo">
      <div className="gm-head"><Gamepad2 size={13} /> GAME MODE · DEMO</div>
      <div className="gm-row"><Info size={12} /><span>Indicatore dimostrativo attivo</span></div>
      <p className="gm-note">Ottimizzazioni CPU/GPU, priorità processi, overlay FPS e driver non sono ancora collegati ai servizi nativi PaceOS.</p>
    </div>
  );
}
