import React, { useState } from 'react';
import { Search, Power, Folder, TerminalSquare, StickyNote, Sparkles, Settings as SettingsIcon, Image as ImageIcon, Moon } from 'lucide-react';
import type { AppId } from '@/types';
import { useOs } from '@/store/os';

const ALL: { app: AppId; label: string; icon: React.ReactNode }[] = [
  { app: 'explorer', label: 'Esplora File', icon: <Folder size={22} /> },
  { app: 'terminal', label: 'Terminale', icon: <TerminalSquare size={22} /> },
  { app: 'notepad', label: 'Blocco note', icon: <StickyNote size={22} /> },
  { app: 'paceai', label: 'PaceAI', icon: <Sparkles size={22} /> },
  { app: 'settings', label: 'Impostazioni', icon: <SettingsIcon size={22} /> },
  { app: 'viewer', label: 'Foto', icon: <ImageIcon size={22} /> },
];

const SUGGESTED = new Set<AppId>(['explorer', 'settings', 'paceai']);

export function StartMenu() {
  const { d, t, notify } = useOs();
  const [q, setQ] = useState('');
  const filtered = ALL.filter((a) => a.label.toLowerCase().includes(q.toLowerCase()));

  const power = (kind: string) => {
    d({ type: 'CLOSE_PANELS' });
    if (kind === 'lock') { d({ type: 'LOCK' }); return; }
    notify('Sistema', 'PaceOS', kind === 'off' ? 'Spegnimento simulato — il prototipo resta attivo.' : 'Riavvio simulato — il prototipo resta attivo.', 'power');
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
              onContextMenu={(e) => { e.preventDefault(); SUGGESTED.has(a.app) ? SUGGESTED.delete(a.app) : SUGGESTED.add(a.app); }}
            >
              <span className="start-app-ico">{a.icon}</span>
              {a.label}
            </button>
          ))}
          {filtered.length === 0 && <p className="start-empty">Nessuna app trovata</p>}
        </div>
        <h4 className="start-h">{t('allApps')}</h4>
        <div className="start-list">
          {ALL.map((a) => (
            <button key={a.app} className="start-list-item" onClick={() => { d({ type: 'OPEN', app: a.app }); setQ(''); }}>
              {a.icon}{a.label}
            </button>
          ))}
        </div>
      </div>
      <footer className="start-footer">
        <div className="start-user">
          <span className="start-avatar">V</span>
          <span>Vittorio</span>
        </div>
        <div className="start-power">
          <button onClick={() => power('off')} title={t('powerOff')} aria-label={t('powerOff')}><Power size={16} /></button>
          <button onClick={() => power('lock')} title={t('suspend')} aria-label="Blocca"><Moon size={16} /></button>
        </div>
      </footer>
    </div>
  );
}
