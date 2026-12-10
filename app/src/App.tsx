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

function Screen() {
  const { s, d } = useOs();
  const { settings } = s;

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') d({ type: 'CLOSE_PANELS' });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (s.locked) return <LockScreen />;

  return (
    <div className="os-root" data-theme={settings.mode} style={{ ['--accent' as string]: settings.accent, ['--panel-alpha' as string]: settings.transparency }}>
      <div className="wallpaper" aria-hidden="true" />
      {(s.startOpen || s.notifOpen) && (
        <div className="scrim scrim-full" onClick={() => d({ type: 'CLOSE_PANELS' })} aria-hidden="true" />
      )}
      <Desktop />
      {s.windows.filter((w) => !w.min).map((w) => (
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
