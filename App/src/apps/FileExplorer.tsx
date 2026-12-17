import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, House, Search, LayoutGrid, List, Folder, FileText, Image as ImageIcon, File, FileSpreadsheet, Presentation, HardDrive, Trash2, Star, ChevronRight, Music, Film, Download, Monitor, Music2 } from 'lucide-react';
import type { FsNode, Win } from '@/types';
import { findNode } from '@/store/os';
import { useOs } from '@/store/os';

const ICONS: Record<FsNode['type'], React.ReactNode> = {
  folder: <Folder size={44} fill="currentColor" className="text-amber-400" strokeWidth={1} />,
  txt: <FileText size={44} className="text-sky-300" strokeWidth={1.2} />,
  doc: <File size={44} className="text-slate-300" strokeWidth={1.2} />,
  sheet: <FileSpreadsheet size={44} className="text-emerald-400" strokeWidth={1.2} />,
  slide: <Presentation size={44} className="text-orange-400" strokeWidth={1.2} />,
  pc: <Monitor size={44} className="text-slate-300" strokeWidth={1.2} />,
  drive: <HardDrive size={44} className="text-slate-300" strokeWidth={1.2} />,
  trash: <Trash2 size={44} className="text-slate-300" strokeWidth={1.2} />,
  image: <ImageIcon size={44} className="text-violet-300" strokeWidth={1.2} />,
  audio: <Music2 size={44} className="text-pink-300" strokeWidth={1.2} />,
};

function SideItem({ icon, label, onClick, depth = 0 }: { icon: React.ReactNode; label: string; onClick: () => void; depth?: number }) {
  return (
    <button className="fx-side-item" style={{ paddingLeft: 12 + depth * 14 }} onClick={onClick}>
      {icon}<span>{label}</span>
    </button>
  );
}

export function FileExplorer({ win }: { win: Win }) {
  const { s, d } = useOs();
  const initPath: string[] = win.payload?.path ? JSON.parse(win.payload.path) : ['Questo PC'];
  const [path, setPath] = useState<string[]>(initPath);
  const [back, setBack] = useState<string[][]>([]);
  const [fwd, setFwd] = useState<string[][]>([]);
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [selectedPaths, setSelectedPaths] = useState<string[][]>([]);
  const [selectionMode, setSelectionMode] = useState(false);
  const [anchorPath, setAnchorPath] = useState<string[] | null>(null);
  const [clipboard, setClipboard] = useState<{ paths: string[][]; mode: 'copy' | 'move' } | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; targetPath: string[] | null } | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [properties, setProperties] = useState<{ node: FsNode; path: string[] } | null>(null);

  const showContextMenu = (event: React.MouseEvent, targetPath: string[] | null = null) => {
    event.preventDefault();
    event.stopPropagation();
    if (targetPath && !selectedPaths.some((p) => p.join('/') === targetPath.join('/'))) setSelectedPaths([targetPath]);
    if (!targetPath) setSelectedPaths([]);
    setContextMenu({ x: event.clientX, y: event.clientY, targetPath });
  };

  const createEntry = (kind: 'folder' | 'txt') => {
    const defaultName = kind === 'folder' ? 'Nuova cartella' : 'Nuovo file.txt';
    const name = window.prompt(kind === 'folder' ? 'Nome della nuova cartella:' : 'Nome del nuovo file:', defaultName)?.trim();
    if (!name) return;
    const targetPath = contextMenu?.targetPath;
    const targetNode = targetPath ? findNode(targetPath, s.fs) : null;
    const parentPath = targetPath && targetNode?.type === 'folder' ? targetPath : path;
    d({
      type: 'FS_CREATE',
      parentPath,
      node: kind === 'folder' ? { name, type: 'folder', children: [] } : { name, type: 'txt', content: '' },
    });
    setContextMenu(null);
  };

  const renameEntry = () => {
    const target = contextMenu?.targetPath ?? selectedPaths[0];
    const oldName = target?.[target.length - 1];
    if (!target || !oldName) return;
    const name = window.prompt('Rinomina elemento:', oldName)?.trim();
    if (name && name !== oldName) d({ type: 'FS_RENAME', path: target, name });
    setContextMenu(null);
  };

  const deleteEntry = () => {
    const rawTargets = contextMenu?.targetPath && !selectedPaths.some((p) => p.join('/') === contextMenu.targetPath?.join('/'))
      ? [contextMenu.targetPath] : selectedPaths;
    const targets = rawTargets.filter((candidate) =>
      !rawTargets.some((other) => other.length < candidate.length && other.every((part, index) => candidate[index] === part))
    );
    if (!targets.length) return;
    const inTrash = path.slice(0, 2).join('/') === 'Questo PC/Cestino';
    if (window.confirm(inTrash ? 'Eliminare definitivamente ' + targets.length + ' elemento/i?' : 'Spostare nel Cestino ' + targets.length + ' elemento/i?')) {
      targets.forEach((target) => d({ type: inTrash ? 'FS_DELETE' : 'FS_TRASH', path: target }));
      setSelectedPaths([]);
    }
    setContextMenu(null);
  };

  const restoreSelected = () => {
    const targets = contextMenu?.targetPath && !selectedPaths.some((p) => p.join('/') === contextMenu.targetPath?.join('/')) ? [contextMenu.targetPath] : selectedPaths;
    targets.forEach((target) => d({ type: 'FS_RESTORE', path: target }));
    setSelectedPaths([]);
    setContextMenu(null);
  };
  
  const copyOrCut = (mode: 'copy' | 'move') => {
    const targets = contextMenu?.targetPath && !selectedPaths.some((p) => p.join('/') === contextMenu.targetPath?.join('/'))
      ? [contextMenu.targetPath] : selectedPaths;
    if (targets.length) setClipboard({ paths: targets, mode });
    setContextMenu(null);
  };

  const pasteClipboard = (targetPath?: string[]) => {
    if (!clipboard) return;
    const targetNode = targetPath ? findNode(targetPath, s.fs) : null;
    const destination = targetPath && targetNode?.type === 'folder' ? targetPath : path;
    d({ type: 'FS_TRANSFER', paths: clipboard.paths, destination, mode: clipboard.mode });
    if (clipboard.mode === 'move') setClipboard(null);
    setSelectedPaths([]);
    setContextMenu(null);
  };

  const selectItem = (event: React.MouseEvent, targetPath: string[]) => {
    const key = targetPath.join('/');
    const has = selectedPaths.some((p) => p.join('/') === key);
    if (event.ctrlKey || event.metaKey || selectionMode) {
      setSelectedPaths((current) => has ? current.filter((p) => p.join('/') !== key) : [...current, targetPath]);
      setAnchorPath(targetPath);
      return;
    }
    if (event.shiftKey && anchorPath && anchorPath.slice(0, -1).join('/') === path.join('/')) {
      const start = items.findIndex((item) => item.name === anchorPath[anchorPath.length - 1]);
      const end = items.findIndex((item) => item.name === targetPath[targetPath.length - 1]);
      if (start >= 0 && end >= 0) {
        const from = Math.min(start, end);
        const to = Math.max(start, end);
        setSelectedPaths(items.slice(from, to + 1).map((item) => [...path, item.name]));
        return;
      }
    }
    setSelectedPaths([targetPath]);
    setAnchorPath(targetPath);
  };

  const openTarget = () => {
    const target = contextMenu?.targetPath ?? selectedPaths[0];
    const item = target ? findNode(target, s.fs) : null;
    if (item && target) openNode(item, target);
    setContextMenu(null);
  };

  const node = findNode(path, s.fs) ?? s.fs;
  const items = useMemo(() => {
    const list = node.children ?? [];
    if (!query) return list;
    const q = query.toLowerCase();
    return list.filter((c) => c.name.toLowerCase().includes(q));
  }, [node, query, refreshKey]);

  const nav = (p: string[]) => {
    setBack((b) => [...b, path]);
    setFwd([]);
    setPath(p);
    setQuery('');
    setSelectedPaths([]);
    setContextMenu(null);
  };
  const goBack = () => { const prev = back[back.length - 1]; if (prev) { setFwd((f) => [...f, path]); setPath(prev); setBack((b) => b.slice(0, -1)); } };
  const goFwd = () => { const next = fwd[fwd.length - 1]; if (next) { setBack((b) => [...b, path]); setPath(next); setFwd((f) => f.slice(0, -1)); } };

  const openNode = (c: FsNode, fullPath: string[] = [...path, c.name]) => {
    if (c.type === 'txt') d({ type: 'OPEN', app: 'notepad', payload: { name: c.name, content: c.content ?? '', path: JSON.stringify(fullPath) } });
    else if (c.type === 'image') d({ type: 'OPEN', app: 'viewer', payload: { name: c.name, tint: c.tint ?? '', src: c.content ?? '' } });
    else if (c.type === 'audio') d({ type: 'OPEN', app: 'audio', payload: { name: c.name, src: c.content ?? '' } });
    else nav(fullPath);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;
      if (event.key === 'Escape') setContextMenu(null);
      if (event.altKey && event.key === 'ArrowLeft') {
        event.preventDefault();
        goBack();
      }
      if (event.altKey && event.key === 'ArrowRight') {
        event.preventDefault();
        goFwd();
      }
      if (event.key === 'Backspace' && path.length > 1) {
        event.preventDefault();
        nav(path.slice(0, -1));
      }
      if (event.key === 'F5') {
        event.preventDefault();
        setRefreshKey((key) => key + 1);
        setContextMenu(null);
      }
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'n') {
        event.preventDefault();
        createEntry('folder');
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
        event.preventDefault();
        setSelectedPaths(items.map((item) => [...path, item.name]));
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'c' && selectedPaths.length) {
        event.preventDefault();
        setClipboard({ paths: selectedPaths, mode: 'copy' });
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'x' && selectedPaths.length) {
        event.preventDefault();
        setClipboard({ paths: selectedPaths, mode: 'move' });
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'v' && clipboard) {
        event.preventDefault();
        pasteClipboard();
      }
      if (event.key === 'Delete' && selectedPaths.length) {
        const inTrash = path.slice(0, 2).join('/') === 'Questo PC/Cestino';
        if (window.confirm(inTrash ? 'Eliminare definitivamente gli elementi selezionati?' : 'Spostare gli elementi selezionati nel Cestino?')) {
          selectedPaths.forEach((target) => d({ type: inTrash ? 'FS_DELETE' : 'FS_TRASH', path: target }));
          setSelectedPaths([]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [createEntry, selectedPaths, items, path, d, clipboard, pasteClipboard, goBack, goFwd, nav]);

  const crumbs = path.map((seg, i) => ({ seg, p: path.slice(0, i + 1) }));

  return (
    <div className="fx-root">
      <div className="fx-toolbar">
        <button className="fx-tbtn" disabled={back.length === 0} onClick={goBack} title="Indietro"><ArrowLeft size={16} /></button>
        <button className="fx-tbtn" disabled={fwd.length === 0} onClick={goFwd} title="Avanti"><ArrowRight size={16} /></button>
        <button className="fx-tbtn" onClick={() => nav(['Questo PC'])} title="Questo PC"><House size={15} /></button>
        <nav className="fx-crumbs" aria-label="Percorso">
          {crumbs.map((c, i) => (
            <React.Fragment key={c.p.join('/')}>
              {i > 0 && <ChevronRight size={13} className="fx-crumb-sep" />}
              <button className="fx-crumb" onClick={() => nav(c.p)}>{c.seg}</button>
            </React.Fragment>
          ))}
        </nav>
        <label className="fx-search">
          <Search size={13} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Cerca in ${node.name}`} />
        </label>
      </div>
      <div className="fx-main">
        <aside className="fx-side">
          <SideItem icon={<Star size={15} className="text-amber-300" />} label="Accesso rapido" onClick={() => nav(['Questo PC', 'Documenti'])} />
          <SideItem icon={<Monitor size={15} />} label="Desktop" onClick={() => nav(['Questo PC', 'Desktop'])} />
          <SideItem icon={<Download size={15} />} label="Download" onClick={() => nav(['Questo PC', 'Download'])} />
          <SideItem icon={<Folder size={15} className="text-amber-400" />} label="Documenti" onClick={() => nav(['Questo PC', 'Documenti'])} depth={1} />
          <SideItem icon={<ImageIcon size={15} className="text-violet-300" />} label="Immagini" onClick={() => nav(['Questo PC', 'Immagini'])} depth={1} />
          <SideItem icon={<Music size={15} className="text-rose-300" />} label="Musica" onClick={() => nav(['Questo PC', 'Musica'])} depth={1} />
          <SideItem icon={<Film size={15} className="text-sky-300" />} label="Video" onClick={() => nav(['Questo PC', 'Video'])} depth={1} />
          <div className="fx-side-sep" />
          <SideItem icon={<Monitor size={15} />} label="Questo PC" onClick={() => nav(['Questo PC'])} />
          <SideItem icon={<HardDrive size={15} />} label="Disco locale (C:)" onClick={() => nav(['Questo PC', 'Disco locale (C:)'])} depth={1} />
          <SideItem icon={<HardDrive size={15} />} label="Dati (D:)" onClick={() => nav(['Questo PC', 'Dati (D:)'])} depth={1} />
          <SideItem icon={<Trash2 size={15} />} label="Cestino" onClick={() => nav(['Questo PC', 'Cestino'])} />
        </aside>
        <div className="fx-content" onContextMenu={(event) => showContextMenu(event)}>
          {view === 'grid' ? (
            <div className="fx-grid">
              {items.map((c) => (
                <button key={c.name} className={`fx-item ${selectedPaths.some((p) => p.join('/') === [...path, c.name].join('/')) ? 'selected' : ''}`} onDoubleClick={() => !selectionMode && openNode(c)} onClick={(event) => selectItem(event, [...path, c.name])} onContextMenu={(event) => showContextMenu(event, [...path, c.name])} title={c.name}>
                  {c.type === 'image'
                    ? <span className="fx-thumb" style={{ background: c.tint, ...(c.content ? { backgroundImage: `url("${c.content}")`, backgroundSize: "cover", backgroundPosition: "center" } : {}) }} />
                    : ICONS[c.type]}
                  <span className="fx-item-name">{c.name}</span>
                </button>
              ))}
              {items.length === 0 && <p className="fx-empty">Questa cartella è vuota</p>}
            </div>
          ) : (
            <table className="fx-table">
              <thead><tr><th>Nome</th><th>Data di modifica</th><th>Dimensione</th></tr></thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c.name} className={selectedPaths.some((p) => p.join('/') === [...path, c.name].join('/')) ? 'selected' : '' } onClick={(event) => selectItem(event, [...path, c.name])} onContextMenu={(event) => showContextMenu(event, [...path, c.name])} onDoubleClick={() => !selectionMode && openNode(c)}>
                    <td><span className="fx-row-name">{ICONS[c.type]}{c.name}</span></td>
                    <td>{c.modified ?? '—'}</td>
                    <td>{c.type === 'folder' ? '—' : (c.size ?? '—')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
      <footer className="fx-status">
        <span>{items.length} elementi · {selectedPaths.length} selezionati</span>
        <span className="fx-status-right">
          <button className="fx-tbtn" onClick={() => setSelectionMode((enabled) => !enabled)} title={selectionMode ? 'Disattiva selezione multipla' : 'Attiva selezione multipla'}>{selectionMode ? '✓' : '□'}</button>
          {path.slice(0, 2).join('/') === 'Questo PC/Cestino' && <button className="fx-tbtn" onClick={() => { if (window.confirm('Svuotare definitivamente il Cestino?')) d({ type: 'FS_EMPTY_TRASH' }); }} title="Svuota Cestino"><Trash2 size={14} /></button>}
          <button className="fx-tbtn" onClick={() => setView('grid')} title="Visualizzazione griglia"><LayoutGrid size={14} /></button>
          <button className="fx-tbtn" onClick={() => setView('list')} title="Visualizzazione elenco"><List size={14} /></button>
        </span>
      </footer>
      {contextMenu && (
        <>
          <div className="fx-context-dismiss" onPointerDown={() => setContextMenu(null)} />
          <div className="fx-context-menu" role="menu" aria-label="Menu contestuale" style={{ left: Math.min(contextMenu.x, window.innerWidth - 210), top: Math.min(contextMenu.y, window.innerHeight - 250) }}>
            {contextMenu.targetPath && <button className="fx-context-item" role="menuitem" onClick={path.slice(0, 2).join('/') === 'Questo PC/Cestino' ? restoreSelected : openTarget}>{path.slice(0, 2).join('/') === 'Questo PC/Cestino' ? 'Ripristina' : 'Apri'}</button>}
            {path.slice(0, 2).join('/') !== 'Questo PC/Cestino' && <><button className="fx-context-item" role="menuitem" onClick={() => createEntry('folder')}>Nuova cartella</button>
            <button className="fx-context-item" role="menuitem" onClick={() => createEntry('txt')}>Nuovo file</button>
            <button className="fx-context-item" role="menuitem" onClick={() => { setSelectedPaths(items.map((item) => [...path, item.name])); setContextMenu(null); }}>Seleziona tutto <span>Ctrl+A</span></button></>}
            {selectedPaths.length > 0 && path.slice(0, 2).join('/') !== 'Questo PC/Cestino' && <><button className="fx-context-item" role="menuitem" onClick={() => copyOrCut('move')}>Taglia <span>Ctrl+X</span></button><button className="fx-context-item" role="menuitem" onClick={() => copyOrCut('copy')}>Copia <span>Ctrl+C</span></button></>}
            {clipboard && path.slice(0, 2).join('/') !== 'Questo PC/Cestino' && <button className="fx-context-item" role="menuitem" onClick={() => pasteClipboard(contextMenu.targetPath ?? undefined)}>Incolla <span>Ctrl+V</span></button>}
            {contextMenu.targetPath && path.slice(0, 2).join('/') !== 'Questo PC/Cestino' && selectedPaths.length === 1 && <button className="fx-context-item" role="menuitem" onClick={renameEntry}>Rinomina</button>}
            {(contextMenu.targetPath || selectedPaths.length === 1) && <button className="fx-context-item" role="menuitem" onClick={() => { const target = contextMenu.targetPath ?? selectedPaths[0]; const item = target ? findNode(target, s.fs) : null; if (item && target) setProperties({ node: item, path: target }); setContextMenu(null); }}>Proprietà</button>}
            {(contextMenu.targetPath || selectedPaths.length > 0) && <button className="fx-context-item danger" role="menuitem" onClick={deleteEntry}>{path.slice(0, 2).join('/') === 'Questo PC/Cestino' ? 'Elimina definitivamente' : 'Sposta nel Cestino'}</button>}
            <div className="fx-context-separator" />
            <button className="fx-context-item" role="menuitem" onClick={() => { setRefreshKey((key) => key + 1); setContextMenu(null); }}>Aggiorna <span>F5</span></button>
          </div>
        </>
      )}
      {properties && (
        <div role="presentation" onPointerDown={(event) => { if (event.target === event.currentTarget) setProperties(null); }} style={{ position: 'absolute', inset: 0, zIndex: 50, display: 'grid', placeItems: 'center', padding: 18, background: 'rgba(0,0,0,.42)' }}>
          <section role="dialog" aria-modal="true" aria-labelledby="fx-properties-title" style={{ width: 'min(430px,100%)', border: '1px solid rgba(127,127,127,.3)', borderRadius: 14, padding: 18, background: 'var(--window-bg,#20232b)', color: 'var(--text,inherit)', boxShadow: '0 18px 60px rgba(0,0,0,.35)' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <strong id="fx-properties-title">Proprietà elemento</strong>
              <button onClick={() => setProperties(null)} aria-label="Chiudi proprietà" style={{ border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer', fontSize: 20 }}>×</button>
            </header>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(100px,.7fr) minmax(0,1.3fr)', gap: '10px 14px', fontSize: 12 }}>
              <span style={{ opacity: .65 }}>Nome</span><strong style={{ overflowWrap: 'anywhere' }}>{properties.node.name}</strong>
              <span style={{ opacity: .65 }}>Tipo</span><strong>{properties.node.type === 'folder' ? 'Cartella' : properties.node.type === 'pc' ? 'Questo PC' : properties.node.type === 'drive' ? 'Unità' : properties.node.type === 'trash' ? 'Cestino' : properties.node.type.toUpperCase()}</strong>
              <span style={{ opacity: .65 }}>Percorso</span><span style={{ overflowWrap: 'anywhere' }}>{properties.path.join(' / ')}</span>
              <span style={{ opacity: .65 }}>Dimensione indicata</span><span>{properties.node.size ?? (properties.node.children ? properties.node.children.length + ' elementi' : 'Non disponibile')}</span>
              <span style={{ opacity: .65 }}>Modificato</span><span>{properties.node.modified ?? 'Non disponibile'}</span>
              {properties.node.children && <><span style={{ opacity: .65 }}>Contenuto</span><span>{properties.node.children.length} elementi</span></>}
            </div>
            <p style={{ fontSize: 11, lineHeight: 1.5, opacity: .58, margin: '16px 0 0' }}>Metadati del filesystem virtuale della demo. Proprietà, permessi, dimensione effettiva e date del disco reale saranno disponibili nell'applicazione nativa.</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}><button onClick={() => setProperties(null)} style={{ border: 0, borderRadius: 8, padding: '8px 16px', background: 'var(--accent,#2b6ef2)', color: '#fff', cursor: 'pointer' }}>Chiudi</button></div>
          </section>
        </div>
      )}
    </div>
  );
}
