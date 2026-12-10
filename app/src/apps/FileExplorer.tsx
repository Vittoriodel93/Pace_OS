import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, House, Search, LayoutGrid, List, Folder, FileText, Image as ImageIcon, File, FileSpreadsheet, Presentation, HardDrive, Trash2, Star, ChevronRight, Music, Film, Download, Monitor } from 'lucide-react';
import type { FsNode, Win } from '@/types';
import { findNode, FS } from '@/store/os';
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
};

function SideItem({ icon, label, onClick, depth = 0 }: { icon: React.ReactNode; label: string; onClick: () => void; depth?: number }) {
  return (
    <button className="fx-side-item" style={{ paddingLeft: 12 + depth * 14 }} onClick={onClick}>
      {icon}<span>{label}</span>
    </button>
  );
}

export function FileExplorer({ win }: { win: Win }) {
  const { d } = useOs();
  const initPath: string[] = win.payload?.path ? JSON.parse(win.payload.path) : ['Questo PC'];
  const [path, setPath] = useState<string[]>(initPath);
  const [back, setBack] = useState<string[][]>([]);
  const [fwd, setFwd] = useState<string[][]>([]);
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');

  const node = findNode(path) ?? FS;
  const items = useMemo(() => {
    const list = node.children ?? [];
    if (!query) return list;
    const q = query.toLowerCase();
    return list.filter((c) => c.name.toLowerCase().includes(q));
  }, [node, query]);

  const nav = (p: string[]) => {
    setBack((b) => [...b, path]);
    setFwd([]);
    setPath(p);
    setQuery('');
  };
  const goBack = () => { const prev = back[back.length - 1]; if (prev) { setFwd((f) => [...f, path]); setPath(prev); setBack((b) => b.slice(0, -1)); } };
  const goFwd = () => { const next = fwd[fwd.length - 1]; if (next) { setBack((b) => [...b, path]); setPath(next); setFwd((f) => f.slice(0, -1)); } };

  const openNode = (c: FsNode) => {
    if (c.type === 'txt') d({ type: 'OPEN', app: 'notepad', payload: { name: c.name, content: c.content ?? '' } });
    else if (c.type === 'image') d({ type: 'OPEN', app: 'viewer', payload: { name: c.name, tint: c.tint ?? '' } });
    else nav([...path, c.name]);
  };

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
        <div className="fx-content">
          {view === 'grid' ? (
            <div className="fx-grid">
              {items.map((c) => (
                <button key={c.name} className="fx-item" onDoubleClick={() => openNode(c)} onClick={() => {}} title={c.name}>
                  {c.type === 'image'
                    ? <span className="fx-thumb" style={{ background: c.tint }} />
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
                  <tr key={c.name} onDoubleClick={() => openNode(c)}>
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
        <span>{items.length} elementi</span>
        <span className="fx-status-right">
          <button className="fx-tbtn" onClick={() => setView('grid')} title="Visualizzazione griglia"><LayoutGrid size={14} /></button>
          <button className="fx-tbtn" onClick={() => setView('list')} title="Visualizzazione elenco"><List size={14} /></button>
        </span>
      </footer>
    </div>
  );
}
