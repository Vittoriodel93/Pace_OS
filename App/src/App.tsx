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
import type { Win } from '@/types';

function AppFor({ win }: { win: Win }) {
  switch (win.app) {
    case 'explorer': return <FileExplorer win={win} />;
    case 'settings': return <Settings />;
    case 'terminal': return <Terminal />;
    case 'paceai': return <PaceAI />;
    case 'notepad': return <Notepad win={win} />;
    case 'viewer': return <ImageViewer win={win} />;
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

  React.useEffect(() => {
    if (s.powerState !== 'restarting') return;
    const timer = window.setTimeout(() => d({ type: 'POWER_COMPLETE' }), 1600);
    return () => window.clearTimeout(timer);
  }, [s.powerState, d]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') d({ type: 'CLOSE_PANELS' });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (s.powerState !== 'running') return <PowerStateScreen mode={s.powerState} />;
  if (s.locked) return <LockScreen />;

  return (
    <div className="os-root" data-theme={settings.mode} style={{ ['--accent' as string]: settings.accent, ['--panel-alpha' as string]: settings.transparency }}>
      <div className="wallpaper" aria-hidden="true" />
      {(s.startOpen || s.notifOpen) && (
        <div className="scrim scrim-full" onClick={() => d({ type: 'CLOSE_PANELS' })} aria-hidden="true" />
      )}
      <Desktop />
      {s.windows.filter((w) => w.desktopId === s.activeDesktopId && !w.min).map((w) => (
        <WindowFrame key={w.id} win={w} active={s.activeId === w.id}>
          <AppFor win={w} />
        </WindowFrame>
      ))}
      {s.startOpen && <StartMenu />}
      {s.notifOpen && <NotificationCenter />}
      <GameModeOverlay />
      <div className="brightness-overlay" style={{ opacity: (100 - settings.brightness) / 220 }} aria-hidden="true" />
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
