import { useEffect, useMemo, useState, type ReactNode, type CSSProperties } from 'react';
import { Activity, AppWindow, Clock3, Cpu, MemoryStick, Minimize2, RefreshCw, X } from 'lucide-react';
import { useOs } from '@/store/os';

type BrowserMemory = { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number };

function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return 'Non disponibile';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit += 1; }
  return value.toFixed(value >= 100 ? 0 : 1) + ' ' + units[unit];
}

export function TaskManager() {
  const { s, d } = useOs();
  const [tick, setTick] = useState(0);
  const [memory, setMemory] = useState<BrowserMemory | null>(null);
  const windows = useMemo(
    () => [...s.windows].sort((a, b) => b.z - a.z),
    [s.windows],
  );

  useEffect(() => {
    const timer = window.setInterval(() => setTick((value) => value + 1), 1000);
    const readMemory = () => {
      const perf = performance as Performance & { memory?: BrowserMemory };
      setMemory(perf.memory ?? null);
    };
    readMemory();
    const memoryTimer = window.setInterval(readMemory, 5000);
    return () => { window.clearInterval(timer); window.clearInterval(memoryTimer); };
  }, []);

  const heapPercent = memory && memory.jsHeapSizeLimit > 0 ? Math.min(100, Math.round(memory.usedJSHeapSize / memory.jsHeapSizeLimit * 100)) : 0;

  return (
    <div style={{ height: '100%', minHeight: 0, display: 'flex', flexDirection: 'column', gap: 16, padding: 18, color: 'var(--text, inherit)', overflow: 'auto' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div><div style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 20, fontWeight: 750 }}><Activity size={21} /> Gestione attività</div><div style={{ opacity: .65, fontSize: 12, marginTop: 4 }}>Finestre aperte su tutti i desktop virtuali PaceOS</div></div>
        <button onClick={() => setTick((value) => value + 1)} style={buttonStyle}><RefreshCw size={14} /> Aggiorna</button>
      </header>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 10 }}>
        <Metric icon={<AppWindow size={18} />} label="Finestre aperte" value={String(windows.length)} detail="Tutti i desktop" />
        <Metric icon={<Clock3 size={18} />} label="Sessione demo" value={Math.floor(performance.now() / 60000) + ' min'} detail={'Aggiornata ' + tick + 's'} />
        <Metric icon={<Cpu size={18} />} label="CPU host" value="Non esposta" detail="Richiede il servizio nativo" />
        <Metric icon={<MemoryStick size={18} />} label="Memoria JavaScript" value={memory ? formatBytes(memory.usedJSHeapSize) : 'Non esposta'} detail={memory ? 'Heap del browser, non RAM fisica' : 'API browser non disponibile'} />
      </section>

      {memory && <section style={panelStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 12 }}><strong>Heap JavaScript del browser</strong><span>{heapPercent}% · {formatBytes(memory.usedJSHeapSize)} / {formatBytes(memory.jsHeapSizeLimit)}</span></div>
        <div style={{ height: 7, borderRadius: 99, background: 'rgba(127,127,127,.2)', overflow: 'hidden', marginTop: 9 }}><div style={{ width: heapPercent + '%', height: '100%', background: 'var(--accent,#2b6ef2)', borderRadius: 99 }} /></div>
      </section>}

      <section style={{ ...panelStyle, padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '13px 15px', borderBottom: '1px solid rgba(127,127,127,.18)', fontWeight: 700 }}>Applicazioni aperte</div>
        {windows.length ? windows.map((win) => (
          <div key={win.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', alignItems: 'center', gap: 12, padding: '11px 14px', borderBottom: '1px solid rgba(127,127,127,.12)' }}>
            <button onClick={() => { if (win.desktopId !== s.activeDesktopId) d({ type: 'SWITCH_DESKTOP', id: win.desktopId }); d({ type: 'FOCUS', id: win.id }); }} style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, border: 0, background: 'transparent', color: 'inherit', textAlign: 'left', cursor: 'pointer' }}>
              <span style={{ width: 34, height: 34, flex: '0 0 34px', display: 'grid', placeItems: 'center', borderRadius: 9, background: 'rgba(127,127,127,.14)' }}><AppWindow size={17} /></span>
              <span style={{ minWidth: 0 }}><strong style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 13 }}>{win.title}</strong><small style={{ opacity: .62 }}>{win.app} · {s.desktops.find((desktop) => desktop.id === win.desktopId)?.name ?? 'Desktop'} · {win.min ? 'Minimizzata' : s.activeId === win.id && win.desktopId === s.activeDesktopId ? 'In primo piano' : 'In esecuzione'}</small></span>
            </button>
            <div style={{ display: 'flex', gap: 6 }}>
              <button title="Minimizza" aria-label={'Minimizza ' + win.title} onClick={() => d({ type: 'MIN', id: win.id })} style={iconButtonStyle}><Minimize2 size={14} /></button>
              <button title="Termina" aria-label={'Chiudi ' + win.title} onClick={() => d({ type: 'CLOSE', id: win.id })} style={iconButtonStyle}><X size={14} /></button>
            </div>
          </div>
        )) : <p style={{ padding: 18, opacity: .65, fontSize: 13 }}>Nessuna applicazione aperta nella sessione PaceOS.</p>}
      </section>

      <p style={{ margin: 0, fontSize: 11, lineHeight: 1.55, opacity: .62 }}>Questa versione gestisce le finestre della demo. Il browser non può elencare o terminare i processi del computer, né leggere CPU e RAM fisica. Nella versione nativa queste informazioni saranno fornite dal servizio PaceOS tramite API con permessi controllati.</p>
    </div>
  );
}

function Metric({ icon, label, value, detail }: { icon: ReactNode; label: string; value: string; detail: string }) {
  return <div style={{ ...panelStyle, padding: 13 }}><div style={{ display: 'flex', alignItems: 'center', gap: 7, opacity: .72, fontSize: 11 }}>{icon}{label}</div><div style={{ fontSize: 19, fontWeight: 750, marginTop: 8 }}>{value}</div><div style={{ opacity: .58, fontSize: 10, marginTop: 3 }}>{detail}</div></div>;
}

const panelStyle: CSSProperties = { border: '1px solid rgba(127,127,127,.2)', borderRadius: 12, background: 'rgba(127,127,127,.06)', padding: 14 };
const buttonStyle: CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 7, border: '1px solid rgba(127,127,127,.25)', borderRadius: 8, padding: '8px 11px', background: 'rgba(127,127,127,.1)', color: 'inherit', cursor: 'pointer', fontSize: 12 };
const iconButtonStyle: CSSProperties = { display: 'grid', placeItems: 'center', width: 30, height: 30, border: '1px solid rgba(127,127,127,.22)', borderRadius: 7, background: 'rgba(127,127,127,.1)', color: 'inherit', cursor: 'pointer' };
