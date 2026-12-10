import { Monitor, Trash2, Folder } from 'lucide-react';
import { useOs } from '@/store/os';

const ICONS = [
  { label: 'Questo PC', icon: <Monitor size={30} />, app: 'explorer' as const, path: ['Questo PC'] },
  { label: 'Cestino', icon: <Trash2 size={30} />, app: 'explorer' as const, path: ['Questo PC', 'Cestino'] },
  { label: 'Documenti', icon: <Folder size={30} fill="currentColor" className="text-amber-400" stroke="#a16207" />, app: 'explorer' as const, path: ['Questo PC', 'Documenti'] },
];

export function Desktop() {
  const { d } = useOs();
  return (
    <div className="desktop-icons" role="list" aria-label="Icone del desktop">
      {ICONS.map((ic) => (
        <button
          key={ic.label}
          className="desk-icon"
          role="listitem"
          onDoubleClick={() => d({ type: 'OPEN', app: ic.app, payload: { path: JSON.stringify(ic.path) } })}
        >
          {ic.icon}
          <span>{ic.label}</span>
        </button>
      ))}
    </div>
  );
}
