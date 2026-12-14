import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Minus, Square, X, Copy } from 'lucide-react';
import type { Win } from '@/types';
import { useOs } from '@/store/os';

function useDrag(win: Win, onDrag: (x: number, y: number) => void, onSnapHint: (snap: 'left' | 'right' | null) => void) {
  const start = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || win.max) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    start.current = { px: e.clientX, py: e.clientY, x: win.x, y: win.y };
    setDragging(true);
    onSnapHint(null);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!start.current) return;
    const nx = start.current.x + e.clientX - start.current.px;
    const ny = Math.max(0, start.current.y + e.clientY - start.current.py);
    onDrag(nx, ny);
    onSnapHint(e.clientX < 8 ? 'left' : e.clientX > window.innerWidth - 8 ? 'right' : null);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!start.current) return;
    setDragging(false);
    const snap = e.clientX < 8 ? 'left' : e.clientX > window.innerWidth - 8 ? 'right' : null;
    onSnapHint(snap);
    start.current = null;
  };
  return { onPointerDown, onPointerMove, onPointerUp, dragging };
}

const RESIZE = 7;

function useResize(win: Win, onResize: (x: number, y: number, w: number, h: number) => void) {
  const start = useRef<{ px: number; py: number; x: number; y: number; w: number; h: number; dir: string } | null>(null);
  const dirOf = (el: HTMLElement): string => el.dataset.dir || '';

  const onPointerDown = (e: React.PointerEvent) => {
    if (win.max) return;
    const dir = dirOf(e.currentTarget as HTMLElement);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    e.stopPropagation();
    start.current = { px: e.clientX, py: e.clientY, x: win.x, y: win.y, w: win.w, h: win.h, dir };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!start.current) return;
    const { px, py, x, y, w, h, dir } = start.current;
    const dx = e.clientX - px, dy = e.clientY - py;
    let nx = x, ny = y, nw = w, nh = h;
    if (dir.includes('e')) nw = Math.max(420, w + dx);
    if (dir.includes('s')) nh = Math.max(280, h + dy);
    if (dir.includes('w')) { nw = Math.max(420, w - dx); nx = x + (w - nw); }
    if (dir.includes('n')) { nh = Math.max(280, h - dy); ny = Math.max(0, y + (h - nh)); }
    onResize(nx, ny, nw, nh);
  };
  const onPointerUp = () => { start.current = null; };
  return { onPointerDown, onPointerMove, onPointerUp };
}

export function WindowFrame({ win, active, visible = true, children }: { win: Win; active: boolean; visible?: boolean; children: React.ReactNode }) {
  const { s, d } = useOs();
  const [snapHint, setSnapHint] = useState<'left' | 'right' | null>(null);
  const [windowMenu, setWindowMenu] = useState<{ x: number; y: number } | null>(null);
  const drag = useDrag(win, (x, y) => d({ type: 'MOVE', id: win.id, x, y }), setSnapHint);
  const rsz = useResize(win, (x, y, w, h) => d({ type: 'RESIZE', id: win.id, x, y, w, h }));

  useEffect(() => {
    if (!drag.dragging && snapHint) {
      d({ type: 'SNAP', id: win.id, snap: snapHint });
      setSnapHint(null);
    }
  }, [drag.dragging, snapHint]);

  const rect = win.max
    ? { x: 0, y: 0, w: window.innerWidth, h: window.innerHeight - 56 }
    : win.snap === 'left'
      ? { x: 0, y: 0, w: window.innerWidth / 2, h: window.innerHeight - 56 }
      : win.snap === 'right'
        ? { x: window.innerWidth / 2, y: 0, w: window.innerWidth / 2, h: window.innerHeight - 56 }
        : { x: win.x, y: win.y, w: win.w, h: win.h };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && active) d({ type: 'CLOSE', id: win.id });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, win.id]);

  const maximize = useCallback(() => d({ type: 'TOGGLE_MAX', id: win.id }), [win.id]);

  const dirs = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
  const cursor: Record<string, string> = {
    n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize',
    ne: 'nesw-resize', sw: 'nesw-resize', nw: 'nwse-resize', se: 'nwse-resize',
  };

  return (
    <section
      aria-label={win.title}
      className={`os-window ${active ? 'is-active' : 'is-inactive'} ${drag.dragging ? 'dragging' : ''}`}
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h, zIndex: win.z, display: visible && !win.min ? 'flex' : 'none' }}
      onPointerDown={() => d({ type: 'FOCUS', id: win.id })}
    >
      <header
        className="win-titlebar"
        onPointerDown={drag.onPointerDown}
        onPointerMove={drag.onPointerMove}
        onPointerUp={drag.onPointerUp}
        onDoubleClick={maximize}
        onContextMenu={(event) => { event.preventDefault(); setWindowMenu({ x: event.clientX, y: event.clientY }); }}
      >
        <div className="win-title">
          <span className="win-title-dot" />
          {win.title}
        </div>
        <div className="win-controls">
          <button className="win-btn" title="Riduci a icona" onClick={(e) => { e.stopPropagation(); d({ type: 'MIN', id: win.id }); }} onPointerDown={(e) => e.stopPropagation()}>
            <Minus size={14} />
          </button>
          <button className="win-btn" title="Ingrandisci" onClick={(e) => { e.stopPropagation(); maximize(); }} onPointerDown={(e) => e.stopPropagation()}>
            {win.max ? <Copy size={13} /> : <Square size={12} />}
          </button>
          <button className="win-btn close" title="Chiudi" onClick={(e) => { e.stopPropagation(); d({ type: 'CLOSE', id: win.id }); }} onPointerDown={(e) => e.stopPropagation()}>
            <X size={15} />
          </button>
        </div>
      </header>
      <div className="win-body">{children}</div>
      {windowMenu && <>
        <button aria-label="Chiudi menu finestra" className="win-menu-dismiss" onClick={() => setWindowMenu(null)} />
        <div className="win-context-menu" role="menu" style={{ left: Math.max(8, Math.min(windowMenu.x, window.innerWidth - 210)), top: Math.max(8, Math.min(windowMenu.y, window.innerHeight - 230)) }}>
          <div className="win-context-heading">Sposta in un altro desktop</div>
          {s.desktops.filter((desktop) => desktop.id !== win.desktopId).map((desktop) => (
            <button key={desktop.id} role="menuitem" onClick={() => { d({ type: 'MOVE_WINDOW', id: win.id, desktopId: desktop.id }); setWindowMenu(null); }}>{desktop.name}</button>
          ))}
          {s.desktops.length <= 1 && <span className="win-context-empty">Crea prima un altro desktop</span>}
        </div>
      </>}
      {!win.max && dirs.map((dir) => (
        <div
          key={dir}
          data-dir={dir}
          className="win-resize"
          style={{
            position: 'absolute',
            ...(dir.includes('n') ? { top: -RESIZE, height: RESIZE * 2 } : dir.includes('s') ? { bottom: -RESIZE, height: RESIZE * 2 } : { top: RESIZE, bottom: RESIZE }),
            ...(dir.includes('w') ? { left: -RESIZE, width: RESIZE * 2 } : dir.includes('e') ? { right: -RESIZE, width: RESIZE * 2 } : { left: RESIZE, right: RESIZE }),
            cursor: cursor[dir],
          }}
          onPointerDown={rsz.onPointerDown}
          onPointerMove={rsz.onPointerMove}
          onPointerUp={rsz.onPointerUp}
        />
      ))}
    </section>
  );
}
