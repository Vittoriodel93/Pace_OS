import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff, Bluetooth, Volume2, Bell, Search, BatteryFull, Gamepad2, Folder, TerminalSquare, StickyNote, Sparkles, Settings as SettingsIcon, Monitor, Plus, AppWindow, Activity } from 'lucide-react';
import type { AppId } from '@/types';
import { useOs } from '@/store/os';

export const APP_ICONS: Partial<Record<AppId, React.ReactNode>> = {
  explorer: <Folder size={20} />,
  terminal: <TerminalSquare size={20} />,
  notepad: <StickyNote size={20} />,
  paceai: <Sparkles size={20} />,
  settings: <SettingsIcon size={20} />,
  viewer: <Bell size={20} />,
  taskmanager: <Activity size={20} />,
};

export const PINNED: AppId[] = ['explorer', 'terminal', 'notepad', 'paceai', 'settings'];

function Clock() {
  const [now, setNow] = useState(new Date());
  const [calOpen, setCalOpen] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="tray-clock">
      <button className="tray-clock-btn" onClick={() => setCalOpen((o) => !o)} aria-label="Ora e data">
        <span>{now.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}</span>
        <span>{now.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' })}</span>
      </button>
      {calOpen && (
        <>
          <div className="scrim" onClick={() => setCalOpen(false)} />
          <div className="cal-pop acrylic">
            <div className="cal-head">{now.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
            <div className="cal-grid">
              {['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((d, i) => <span key={i} className="cal-dow">{d}</span>)}
              {Array.from({ length: new Date(now.getFullYear(), now.getMonth(), 1).getDay() === 0 ? 6 : new Date(now.getFullYear(), now.getMonth(), 1).getDay() - 1 }, (_, i) => <span key={'e' + i} />)}
              {Array.from({ length: new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() }, (_, i) => (
                <span key={i} className={i + 1 === now.getDate() ? 'cal-day today' : 'cal-day'}>{i + 1}</span>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function Taskbar() {
  const { s, d } = useOs();
  const st = s.settings;
  const desktopWindows = s.windows.filter((win) => win.desktopId === s.activeDesktopId);
  const [desktopMenu, setDesktopMenu] = useState<{ id: number; x: number; y: number } | null>(null);
  const [online, setOnline] = useState(() => typeof navigator !== 'undefined' ? navigator.onLine : false);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); };
  }, []);

  return (
    <footer className="taskbar acrylic">
      <div className="tb-left">
        <button className="tb-logo" onClick={() => d({ type: 'TOGGLE_START' })} aria-label="Menu Start" title="Start">
          <svg width="20" height="20" viewBox="0 0 32 32" aria-hidden="true">
            <circle cx="16" cy="16" r="13" fill="none" stroke="var(--accent)" strokeWidth="4" strokeDasharray="60 22" strokeLinecap="round" transform="rotate(-45 16 16)" />
            <circle cx="16" cy="16" r="5" fill="var(--accent)" />
          </svg>
        </button>
        <button className="tb-search" onClick={() => d({ type: 'TOGGLE_START' })} aria-label="Cerca">
          <Search size={14} /><span>Cerca</span>
        </button>
        <button className="tb-window-switcher" onClick={() => window.dispatchEvent(new Event('paceos:toggle-switcher'))} aria-label="Visualizza finestre" title="Visualizza finestre aperte">
          <AppWindow size={17} />
        </button>
      </div>
      <div className="tb-desktops" role="group" aria-label="Desktop virtuali">
        {s.desktops.map((desktop, index) => (
          <button key={desktop.id} className={`tb-desktop ${desktop.id === s.activeDesktopId ? 'active' : ''}`} onClick={() => { d({ type: 'SWITCH_DESKTOP', id: desktop.id }); setDesktopMenu(null); }} onDoubleClick={() => { const name = window.prompt('Nome del desktop', desktop.name); if (name !== null) d({ type: 'RENAME_DESKTOP', id: desktop.id, name }); }} onContextMenu={(event) => { event.preventDefault(); setDesktopMenu({ id: desktop.id, x: event.clientX, y: event.clientY }); }} aria-label={desktop.name} aria-pressed={desktop.id === s.activeDesktopId} title={`${desktop.name} · doppio clic per rinominare · tasto destro per altre opzioni`}>
            <Monitor size={14} /><span>{index + 1}</span>
          </button>
        ))}
        <button className="tb-desktop-add" onClick={() => d({ type: 'CREATE_DESKTOP' })} disabled={s.desktops.length >= 4} aria-label="Crea un nuovo desktop" title={s.desktops.length >= 4 ? 'Massimo 4 desktop' : 'Nuovo desktop'}><Plus size={15} /></button>
        {desktopMenu && <>
          <button className="tb-desktop-menu-dismiss" aria-label="Chiudi menu desktop" onClick={() => setDesktopMenu(null)} />
          <div className="tb-desktop-menu" role="menu" style={{ left: Math.max(8, Math.min(desktopMenu.x, window.innerWidth - 190)), top: Math.max(8, desktopMenu.y - 112) }}>
            <button role="menuitem" onClick={() => { const current = s.desktops.find((item) => item.id === desktopMenu.id); const name = window.prompt('Nome del desktop', current?.name ?? 'Desktop'); if (name !== null) d({ type: 'RENAME_DESKTOP', id: desktopMenu.id, name }); setDesktopMenu(null); }}>Rinomina desktop</button>
            <button role="menuitem" className="danger" disabled={s.desktops.length <= 1} onClick={() => { if (window.confirm('Eliminare questo desktop? Le finestre verranno spostate su un altro desktop.')) d({ type: 'DELETE_DESKTOP', id: desktopMenu.id }); setDesktopMenu(null); }}>Chiudi desktop</button>
          </div>
        </>}
      </div>
      <div className="tb-center">
        {PINNED.map((app) => {
          const open = desktopWindows.find((w) => w.app === app);
          return (
            <button
              key={app}
              className={`tb-app ${open ? (open.min ? 'open' : 'active') : ''}`}
              title={open?.title}
              aria-label={open?.title ?? app}
              onClick={() => open ? d({ type: open.min ? 'FOCUS' : 'MIN', id: open.id }) : d({ type: 'OPEN', app })}
            >
              {APP_ICONS[app]}
              <span className="tb-dot" style={{ background: open ? 'var(--accent)' : 'transparent' }} />
            </button>
          );
        })}
        {st.gameMode && (
          <span className="tb-game" title="Modalità Gaming attiva"><Gamepad2 size={16} /></span>
        )}
      </div>
      <div className="tb-tray">
        <button className={`tray-ico ${st.wifi && online ? "" : "tray-off"}`} title={st.wifi ? (online ? "Wi-Fi demo attivo · browser online" : "Wi-Fi demo attivo · browser offline") : "Wi-Fi demo disattivato"} aria-label="Stato Wi-Fi demo" onClick={() => d({ type: "OPEN", app: "settings" })}>{st.wifi && online ? <Wifi size={15} /> : <WifiOff size={15} />}</button>
        <button className={`tray-ico ${st.bluetooth ? "" : "tray-off"}`} title={st.bluetooth ? "Bluetooth demo attivo" : "Bluetooth demo disattivato"} aria-label="Stato Bluetooth demo" onClick={() => d({ type: "OPEN", app: "settings" })}><Bluetooth size={15} /></button>
        <span className="tray-ico tray-off" title="Volume: integrazione audio di sistema non disponibile nella demo"><Volume2 size={15} /></span>
        <button className={`tray-ico ${batteryLevel === null ? "tray-off" : ""}`} title={batteryLevel === null ? "Batteria: il browser non espone i dati" : `Batteria ${batteryLevel}%${isCharging ? " · in carica" : ""}`} aria-label={batteryLevel === null ? "Batteria non disponibile" : `Batteria ${batteryLevel}%`} onClick={() => d({ type: "OPEN", app: "settings" })}><BatteryFull size={16} />{batteryLevel !== null && <small className="tray-battery-level">{batteryLevel}%</small>}</button>
        <button className="tray-ico tray-bell" onClick={() => d({ type: 'TOGGLE_NOTIF' })} aria-label="Notifiche">
          <Bell size={15} />
          {s.notifs.length > 0 && <span className="tray-badge">{s.notifs.length}</span>}
        </button>
        <Clock />
      </div>
    </footer>
  );
}
