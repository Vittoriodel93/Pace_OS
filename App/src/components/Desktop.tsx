import { useState, type MouseEvent } from 'react';
import { Monitor, Trash2, Folder, FileText } from 'lucide-react';
import type { FsNode } from '@/types';
import { findNode } from '@/store/os';
import { useOs } from '@/store/os';

const DESKTOP_PATH = ['Questo PC', 'Desktop'];

const SYSTEM_ICONS = [
  { label: 'Questo PC', icon: <Monitor size={30} />, path: ['Questo PC'] },
  { label: 'Cestino', icon: <Trash2 size={30} />, path: ['Questo PC', 'Cestino'] },
  { label: 'Documenti', icon: <Folder size={30} fill="currentColor" className="text-amber-400" stroke="#a16207" />, path: ['Questo PC', 'Documenti'] },
];

type MenuState = { x: number; y: number; targetPath: string[] | null; system: boolean };

export function Desktop() {
  const { s, d } = useOs();
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [, setRefreshKey] = useState(0);
  const [clipboard, setClipboard] = useState<{ path: string[]; mode: 'copy' | 'move' } | null>(null);
  const desktop = findNode(DESKTOP_PATH, s.fs);
  const desktopItems = desktop?.children ?? [];

  const showMenu = (event: MouseEvent, targetPath: string[] | null = null, system = false) => {
    event.preventDefault();
    event.stopPropagation();
    setMenu({ x: event.clientX, y: event.clientY, targetPath, system });
  };

  const createEntry = (kind: 'folder' | 'txt') => {
    const name = window.prompt(kind === 'folder' ? 'Nome della nuova cartella:' : 'Nome del nuovo file:', kind === 'folder' ? 'Nuova cartella' : 'Nuovo file.txt')?.trim();
    if (!name) return;
    const targetPath = menu?.targetPath;
    const targetNode = targetPath ? findNode(targetPath, s.fs) : null;
    const parentPath = targetPath && targetNode?.type === 'folder' ? targetPath : DESKTOP_PATH;
    d({
      type: 'FS_CREATE',
      parentPath,
      node: kind === 'folder' ? { name, type: 'folder', children: [] } : { name, type: 'txt', content: '' },
    });
    setMenu(null);
  };

  const openItem = (item: FsNode, path: string[]) => {
    if (item.type === 'txt') d({ type: 'OPEN', app: 'notepad', payload: { name: item.name, content: item.content ?? '', path: JSON.stringify(path) } });
    else if (item.type === 'image') d({ type: 'OPEN', app: 'viewer', payload: { name: item.name, tint: item.tint ?? '' } });
    else d({ type: 'OPEN', app: 'explorer', payload: { path: JSON.stringify(path) } });
    setMenu(null);
  };

  const renameItem = () => {
    const path = menu?.targetPath;
    const oldName = path?.[path.length - 1];
    if (!path || !oldName || menu?.system) return;
    const name = window.prompt('Rinomina elemento:', oldName)?.trim();
    if (name && name !== oldName) d({ type: 'FS_RENAME', path, name });
    setMenu(null);
  };

  const deleteItem = () => {
    const path = menu?.targetPath;
    const name = path?.[path.length - 1];
    if (!path || !name || menu?.system) return;
    if (window.confirm('Vuoi eliminare «' + name + '» dal desktop?')) d({ type: 'FS_TRASH', path });
    setMenu(null);
  };

  const openTarget = () => {
    const path = menu?.targetPath;
    if (!path) return;
    const item = findNode(path, s.fs);
    if (item) openItem(item, path);
    else setMenu(null);
  };

  const copyOrCut = (mode: 'copy' | 'move') => {
    if (menu?.targetPath && !menu.system) setClipboard({ path: menu.targetPath, mode });
    setMenu(null);
  };

  const pasteClipboard = () => {
    if (!clipboard) return;
    const targetPath = menu?.targetPath;
    const target = targetPath ? findNode(targetPath, s.fs) : null;
    const destination = targetPath && target?.type === 'folder' ? targetPath : DESKTOP_PATH;
    d({ type: 'FS_TRANSFER', paths: [clipboard.path], destination, mode: clipboard.mode });
    if (clipboard.mode === 'move') setClipboard(null);
    setMenu(null);
  };

  return (
    <>
      <div className="desktop-context-area" onContextMenu={(event) => showMenu(event)} />
      <div className="desktop-icons" aria-label="Icone del desktop">
        {SYSTEM_ICONS.map((item) => (
          <button key={item.label} className="desk-icon" onDoubleClick={() => d({ type: 'OPEN', app: 'explorer', payload: { path: JSON.stringify(item.path) } })} onContextMenu={(event) => showMenu(event, item.path, true)}>
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
        {desktopItems.map((item) => (
          <button key={item.name} className="desk-icon" onDoubleClick={() => openItem(item, [...DESKTOP_PATH, item.name])} onContextMenu={(event) => showMenu(event, [...DESKTOP_PATH, item.name])} title={item.name}>
            {item.type === 'folder' ? <Folder size={30} fill="currentColor" className="text-amber-400" stroke="#a16207" /> : <FileText size={30} />}
            <span>{item.name}</span>
          </button>
        ))}
      </div>
      {menu && (
        <>
          <div className="fx-context-dismiss" onPointerDown={() => setMenu(null)} />
          <div className="fx-context-menu" role="menu" aria-label="Menu contestuale desktop" style={{ left: Math.min(menu.x, window.innerWidth - 210), top: Math.min(menu.y, window.innerHeight - 250) }}>
            {menu.targetPath && <button className="fx-context-item" role="menuitem" onClick={openTarget}>Apri</button>}
            {!menu.system && (!menu.targetPath || findNode(menu.targetPath, s.fs)?.type === 'folder') && <>
              <button className="fx-context-item" role="menuitem" onClick={() => createEntry('folder')}>Nuova cartella</button>
              <button className="fx-context-item" role="menuitem" onClick={() => createEntry('txt')}>Nuovo file</button>
            </>}
            {menu.targetPath && !menu.system && <button className="fx-context-item" role="menuitem" onClick={() => copyOrCut('move')}>Taglia</button>}
            {menu.targetPath && !menu.system && <button className="fx-context-item" role="menuitem" onClick={() => copyOrCut('copy')}>Copia</button>}
            {clipboard && !menu.system && <button className="fx-context-item" role="menuitem" onClick={pasteClipboard}>Incolla</button>}
            {menu.targetPath && !menu.system && <button className="fx-context-item" role="menuitem" onClick={renameItem}>Rinomina</button>}
            {menu.targetPath && !menu.system && <button className="fx-context-item danger" role="menuitem" onClick={deleteItem}>Sposta nel Cestino</button>}
            <div className="fx-context-separator" />
            <button className="fx-context-item" role="menuitem" onClick={() => { setRefreshKey((key) => key + 1); setMenu(null); }}>Aggiorna <span>F5</span></button>
          </div>
        </>
      )}
    </>
  );
}
