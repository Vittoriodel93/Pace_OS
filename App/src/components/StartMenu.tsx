import React, { useEffect, useState } from 'react';
import { Search, Power, Folder, TerminalSquare, StickyNote, Sparkles, Settings as SettingsIcon, Image as ImageIcon, Moon, RotateCw, LockKeyhole, Server, Gamepad2, Spade, Music, ShoppingBag, Activity } from 'lucide-react';
import type { AppId } from '@/types';
import { useOs } from '@/store/os';

const ALL: { app: AppId; label: string; icon: React.ReactNode }[] = [
  { app: 'explorer', label: 'Esplora File', icon: <Folder size={22} /> },
  { app: 'terminal', label: 'Terminale', icon: <TerminalSquare size={22} /> },
  { app: 'notepad', label: 'Blocco note', icon: <StickyNote size={22} /> },
  { app: 'paceai', label: 'PaceAI', icon: <Sparkles size={22} /> },
  { app: 'settings', label: 'Impostazioni', icon: <SettingsIcon size={22} /> },
  { app: 'viewer', label: 'Foto', icon: <ImageIcon size={22} /> },
  { app: 'snake', label: 'Snake', icon: <Gamepad2 size={22} /> },
  { app: 'solitaire', label: 'Solitario', icon: <Spade size={22} /> },
  { app: 'audio', label: 'Lettore audio', icon: <Music size={22} /> },
  { app: 'store', label: 'Pace App Center', icon: <ShoppingBag size={22} /> },
  { app: 'taskmanager', label: 'Gestione attività', icon: <Activity size={22} /> },
];



export function StartMenu() {
  const { d, t } = useOs();
  const [q, setQ] = useState('');
  const [pinned, setPinned] = useState<AppId[]>(() => {
    try {
      const saved = window.localStorage.getItem('paceos-pinned-apps');
      if (!saved) return ['explorer', 'settings', 'paceai', 'snake', 'solitaire', 'store', 'taskmanager'];
      const parsed = JSON.parse(saved) as AppId[];
      return parsed.filter((app) => ALL.some((entry) => entry.app === app));
    } catch {
      return ['explorer', 'settings', 'paceai', 'snake', 'solitaire', 'taskmanager'];
    }
  });
  const [powerMenuOpen, setPowerMenuOpen] = useState(false);
  const filtered = ALL.filter((a) => pinned.includes(a.app) && a.label.toLowerCase().includes(q.toLowerCase()));

  useEffect(() => {
    try {
      window.localStorage.setItem('paceos-pinned-apps', JSON.stringify(pinned));
    } catch {
      // Pinning remains available for the current session if storage is disabled.
    }
  }, [pinned]);

  const power = (kind: 'sleep' | 'restart' | 'off' | 'lock') => {
    d({ type: 'CLOSE_PANELS' });
    setPowerMenuOpen(false);
    if (kind === 'lock') { d({ type: 'LOCK' }); return; }
    if (kind !== 'sleep' && !window.confirm(kind === 'restart' ? 'Riavviare la sessione PaceOS della demo?' : 'Spegnere la sessione PaceOS della demo?')) return;
    d({ type: 'POWER', mode: kind === 'off' ? 'shutdown' : kind });
  };

  return (
    <div className="start-menu acrylic" role="dialog" aria-label="Menu Start">
      <label className="start-search">
        <Search size={14} />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('searchApps')} aria-label="Cerca applicazioni" />
      </label>
      <div className="start-scroll">
        <h4 className="start-h">{t('pinned')}</h4>
        <div className="start-grid">
          {filtered.map((a) => (
            <button
              key={a.app}
              className="start-app"
              onClick={() => { d({ type: 'OPEN', app: a.app }); setQ(''); }}
              onContextMenu={(e) => { e.preventDefault(); setPinned((current) => current.includes(a.app) ? current.filter((app) => app !== a.app) : [...current, a.app]); }}
            >
              <span className="start-app-ico">{a.icon}</span>
              {a.label}
            </button>
          ))}
          {filtered.length === 0 && <p className="start-empty">Nessuna app trovata</p>}
        </div>
        <h4 className="start-h">{t('allApps')}</h4>
        <div className="start-list">
          {ALL.filter((a) => a.label.toLowerCase().includes(q.toLowerCase())).map((a) => (
            <button key={a.app} className="start-list-item" onClick={() => { d({ type: 'OPEN', app: a.app }); setQ(''); }} onContextMenu={(e) => { e.preventDefault(); setPinned((current) => current.includes(a.app) ? current.filter((app) => app !== a.app) : [...current, a.app]); }}>
              {a.icon}{a.label}
            </button>
          ))}
          {'pace nas'.includes(q.toLowerCase()) || 'nas demo web'.includes(q.toLowerCase()) || !q ? (
            <button className="start-list-item" onClick={() => { window.open('../demo/', '_blank', 'noopener,noreferrer'); setQ(''); }} title="Apre la demo NAS web separata">
              <Server size={22} />Pace NAS · Demo Web
            </button>
          ) : null}
        </div>
      </div>
      <footer className="start-footer">
        <div className="start-user">
          <span className="start-avatar">P</span>
          <span>PaceOS</span>
        </div>
        <div className="start-power">
          <button onClick={() => setPowerMenuOpen((open) => !open)} title="Alimentazione" aria-label="Alimentazione"><Power size={16} /></button>
          {powerMenuOpen && (
            <div className="start-power-menu">
              <button onClick={() => power('sleep')}><Moon size={15} /> Sospendi</button>
              <button onClick={() => power('restart')}><RotateCw size={15} /> Riavvia</button>
              <button onClick={() => power('off')}><Power size={15} /> Arresta il sistema</button>
              <button onClick={() => power('lock')}><LockKeyhole size={15} /> Blocca</button>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}
