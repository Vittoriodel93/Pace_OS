import React from 'react';
import { OsProvider, useOs } from '@/store/os';
import { LockScreen } from '@/components/LockScreen';
import { Desktop } from '@/components/Desktop';
import { Taskbar } from '@/components/Taskbar';
import { StartMenu } from '@/components/StartMenu';
import { NotificationCenter } from '@/components/NotificationCenter';
import { GameModeOverlay } from '@/components/GameModeOverlay';
import { WindowFrame } from '@/components/WindowFrame';
import { FileExplorer } from '@/apps/FileExplorer';
import { Settings } from '@/apps/Settings';
import { Terminal } from '@/apps/Terminal';
import { PaceAI } from '@/apps/PaceAI';
import { Notepad } from '@/apps/Notepad';
import { ImageViewer } from '@/apps/ImageViewer';
import { SnakeGame, SolitaireGame } from '@/apps/Games';
import { AudioPlayer } from '@/apps/AudioPlayer';
import { AppCenter } from '@/apps/AppCenter';
import { TaskManager } from '@/apps/TaskManager';
import type { Win } from '@/types';

function AppFor({ win }: { win: Win }) {
  switch (win.app) {
    case 'explorer': return <FileExplorer win={win} />;
    case 'settings': return <Settings />;
    case 'terminal': return <Terminal />;
    case 'paceai': return <PaceAI />;
    case 'notepad': return <Notepad win={win} />;
    case 'viewer': return <ImageViewer win={win} />;
    case 'snake': return <SnakeGame />;
    case 'solitaire': return <SolitaireGame />;
    case 'audio': return <AudioPlayer win={win} />;
    case 'store': return <AppCenter />;
    case 'taskmanager': return <TaskManager />;
  }
}

function PowerStateScreen({ mode }: { mode: 'sleeping' | 'restarting' | 'off' }) {
  const { d } = useOs();
  const copy = {
    sleeping: { title: 'PaceOS è in sospensione', detail: 'La sessione è conservata nella demo.', action: 'Riprendi sessione' },
    restarting: { title: 'Riavvio di PaceOS', detail: 'Chiusura della sessione e riavvio simulato…', action: '' },
    off: { title: 'PaceOS è spento', detail: 'La sessione demo è terminata. Puoi riaccendere il prototipo.', action: 'Riaccendi PaceOS' },
  }[mode];
  return (
    <div role="status" aria-live="polite" style={{ position: 'fixed', inset: 0, zIndex: 99999, display: 'grid', placeItems: 'center', background: '#080d16', color: '#f4f7fb', textAlign: 'center', padding: 24 }}>
      <div style={{ maxWidth: 420 }}>
        <div style={{ fontSize: 54, fontWeight: 800, letterSpacing: '-0.08em', color: '#66aaff' }}>P</div>
        <h1 style={{ fontSize: 26, margin: '18px 0 8px' }}>{copy.title}</h1>
        <p style={{ color: '#aab6c7', marginBottom: 26 }}>{copy.detail}</p>
        {copy.action && <button onClick={() => d({ type: 'POWER_WAKE' })} style={{ border: 0, borderRadius: 9, padding: '12px 20px', background: '#2b6ef2', color: 'white', fontWeight: 700, cursor: 'pointer' }}>{copy.action}</button>}
        <p style={{ color: '#738198', fontSize: 12, marginTop: 24 }}>Simulazione della demo web · nessuna azione viene eseguita sul dispositivo host.</p>
      </div>
    </div>
  );
}

function Screen() {
  const { s, d } = useOs();
  const { settings } = s;
  const [altTabOpen, setAltTabOpen] = React.useState(false);

  React.useEffect(() => {
    if (s.powerState !== 'restarting') return;
    const timer = window.setTimeout(() => d({ type: 'POWER_COMPLETE' }), 1600);
    return () => window.clearTimeout(timer);
  }, [s.powerState, d]);

  React.useEffect(() => {
    const isEditable = (target: EventTarget | null) => {
      const element = target as HTMLElement | null;
      return !!element && (element.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName));
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'Escape') {
        e.preventDefault();
        d({ type: 'OPEN', app: 'taskmanager' });
        return;
      }
      if (e.key === 'Escape') {
        d({ type: 'CLOSE_PANELS' });
        setAltTabOpen(false);
        return;
      }
      if (e.altKey && e.key === 'Tab') {
        e.preventDefault();
        const candidates = s.windows.filter((win) => win.desktopId === s.activeDesktopId).sort((a, b) => b.z - a.z);
        if (!candidates.length) return;
        const current = candidates.findIndex((win) => win.id === s.activeId);
        const direction = e.shiftKey ? -1 : 1;
        const nextIndex = current < 0 ? 0 : (current + direction + candidates.length) % candidates.length;
        d({ type: 'FOCUS', id: candidates[nextIndex].id });
        setAltTabOpen(true);
        return;
      }
      if (e.altKey && e.key === 'F4' && s.activeId !== null) {
        e.preventDefault();
        d({ type: 'CLOSE', id: s.activeId });
        return;
      }
      if (isEditable(e.target)) return;
      if (e.ctrlKey && e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        const index = s.desktops.findIndex((desktop) => desktop.id === s.activeDesktopId);
        const next = s.desktops[index + (e.key === 'ArrowRight' ? 1 : -1)];
        if (next) d({ type: 'SWITCH_DESKTOP', id: next.id });
      } else if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        d({ type: 'CREATE_DESKTOP' });
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Alt' || !e.altKey) setAltTabOpen(false);
    };
    const onBlur = () => setAltTabOpen(false);
    const onToggleSwitcher = () => setAltTabOpen((open) => !open);
    window.addEventListener('paceos:toggle-switcher', onToggleSwitcher);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('paceos:toggle-switcher', onToggleSwitcher);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [s.windows, s.activeDesktopId, s.activeId, s.desktops, d]);

  if (s.powerState !== 'running') return <PowerStateScreen mode={s.powerState} />;
  if (s.locked) return <LockScreen />;

  return (
    <div className={`os-root ${settings.highContrast ? "demo-high-contrast" : ""} ${settings.reduceMotion ? "demo-reduce-motion" : ""} ${settings.largerText ? "demo-larger-text" : ""}`} data-theme={settings.mode} style={{ ['--accent' as string]: settings.accent, ['--panel-alpha' as string]: settings.transparency }}>
      <div className="wallpaper" aria-hidden="true" />
      {(s.startOpen || s.notifOpen) && (
        <div className="scrim scrim-full" onClick={() => d({ type: 'CLOSE_PANELS' })} aria-hidden="true" />
      )}
      <Desktop />
      {s.windows.map((w) => (
        <WindowFrame key={w.id} win={w} active={s.activeId === w.id} visible={w.desktopId === s.activeDesktopId}>
          <AppFor win={w} />
        </WindowFrame>
      ))}
      {s.startOpen && <StartMenu />}
      {s.notifOpen && <NotificationCenter />}
      <GameModeOverlay />
      <div className="brightness-overlay" style={{ opacity: (100 - settings.brightness) / 220 }} aria-hidden="true" />
      {altTabOpen && (
        <div className="window-switcher" role="dialog" aria-label="Selettore finestre">
          {s.windows.filter((win) => win.desktopId === s.activeDesktopId).sort((a, b) => b.z - a.z).map((win) => (
            <button key={win.id} className={`window-switcher-item ${s.activeId === win.id ? 'selected' : ''}`} onClick={() => { d({ type: 'FOCUS', id: win.id }); setAltTabOpen(false); }}>
              <span className="window-switcher-icon">{win.app === 'paceai' ? '✦' : win.app === 'explorer' ? '▰' : win.app === 'terminal' ? '>_' : '▣'}</span>
              <span>{win.title}</span>
              {win.min && <small>Minimizzata</small>}
            </button>
          ))}
        </div>
      )}
      <Taskbar />
    </div>
  );
}

export default function App() {
  return (
    <OsProvider>
      <Screen />
    </OsProvider>
  );
}
