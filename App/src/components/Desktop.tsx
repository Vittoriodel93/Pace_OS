import { useEffect, useState, type MouseEvent, type DragEvent } from 'react';
import { Monitor, Trash2, Folder, FileText } from 'lucide-react';
import type { FsNode } from '@/types';
import { findNode, useOs } from '@/store/os';

const DESKTOP_PATH = ['Questo PC', 'Desktop'];
const TRASH_PATH = ['Questo PC', 'Cestino'];

const SYSTEM_ICONS = [
  { label: 'Questo PC', icon: <Monitor size={30} />, path: ['Questo PC'], kind: 'system' as const },
  { label: 'Cestino', icon: <Trash2 size={30} />, path: TRASH_PATH, kind: 'trash' as const },
  { label: 'Documenti', icon: <Folder size={30} fill="currentColor" className="text-amber-400" stroke="#a16207" />, path: ['Questo PC', 'Documenti'], kind: 'folder' as const },
];

type MenuState = { x: number; y: number; targetPath: string[] | null; system: boolean };

function isEditableTarget(target: EventTarget | null) {
  return target instanceof HTMLElement && (
    target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
  );
}

export function Desktop() {
  const { s, d, notify } = useOs();
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [selectedPath, setSelectedPath] = useState<string[] | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [clipboard, setClipboard] = useState<{ path: string[]; mode: 'copy' | 'move' } | null>(null);
  const [dragPath, setDragPath] = useState<string[] | null>(null);
  const desktop = findNode(DESKTOP_PATH, s.fs);
  const desktopItems = desktop?.children ?? [];

  const showMenu = (event: MouseEvent, targetPath: string[] | null = null, system = false) => {
    event.preventDefault();
    event.stopPropagation();
    setSelectedPath(targetPath);
    setMenu({ x: event.clientX, y: event.clientY, targetPath, system });
  };

  const createEntryAt = (parentPath: string[], kind: 'folder' | 'txt') => {
    const isFolder = kind === 'folder';
    const name = window.prompt(isFolder ? 'Nome della nuova cartella:' : 'Nome del nuovo file:', isFolder ? 'Nuova cartella' : 'Nuovo file.txt')?.trim();
    if (!name) return;
    d({
      type: 'FS_CREATE',
      parentPath,
      node: isFolder ? { name, type: 'folder', children: [] } : { name, type: 'txt', content: '' },
    });
    setSelectedPath([...parentPath, name]);
    setMenu(null);
  };

  const createEntry = (kind: 'folder' | 'txt') => {
    const targetPath = menu?.targetPath;
    const targetNode = targetPath ? findNode(targetPath, s.fs) : null;
    const parentPath = targetPath && targetNode?.type === 'folder' ? targetPath : DESKTOP_PATH;
    createEntryAt(parentPath, kind);
  };

  const openItem = (item: FsNode, path: string[]) => {
    if (item.type === 'txt') d({ type: 'OPEN', app: 'notepad', payload: { name: item.name, content: item.content ?? '', path: JSON.stringify(path) } });
    else if (item.type === 'image') d({ type: 'OPEN', app: 'viewer', payload: { name: item.name, tint: item.tint ?? '', src: item.content ?? '' } });
    else d({ type: 'OPEN', app: 'explorer', payload: { path: JSON.stringify(path) } });
    setMenu(null);
  };

  const renamePath = (path: string[]) => {
    if (path.length <= DESKTOP_PATH.length || path.slice(0, DESKTOP_PATH.length).join('/') !== DESKTOP_PATH.join('/')) return;
    const oldName = path[path.length - 1];
    const name = window.prompt('Rinomina elemento:', oldName)?.trim();
    if (name && name !== oldName) {
      d({ type: 'FS_RENAME', path, name });
      setSelectedPath([...path.slice(0, -1), name]);
    }
    setMenu(null);
  };

  const renameItem = () => {
    if (menu?.targetPath && !menu.system) renamePath(menu.targetPath);
  };

  const trashPath = (path: string[]) => {
    const name = path[path.length - 1];
    if (path.length <= DESKTOP_PATH.length || path.slice(0, DESKTOP_PATH.length).join('/') !== DESKTOP_PATH.join('/')) return;
    if (window.confirm('Vuoi spostare «' + name + '» nel Cestino?')) {
      d({ type: 'FS_TRASH', path });
      setSelectedPath(null);
    }
    setMenu(null);
  };

  const deleteItem = () => {
    if (menu?.targetPath && !menu.system) trashPath(menu.targetPath);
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

  const pasteTo = (destination: string[]) => {
    if (!clipboard) return;
    d({ type: 'FS_TRANSFER', paths: [clipboard.path], destination, mode: clipboard.mode });
    if (clipboard.mode === 'move') setClipboard(null);
    setMenu(null);
  };

  const pasteClipboard = () => {
    const targetPath = menu?.targetPath;
    const target = targetPath ? findNode(targetPath, s.fs) : null;
    pasteTo(targetPath && target?.type === 'folder' ? targetPath : DESKTOP_PATH);
  };

  const handleDrop = (event: DragEvent, destination: string[], trash = false) => {
    event.preventDefault();
    event.stopPropagation();
    const raw = event.dataTransfer.getData('text/plain');
    let sourcePath = dragPath;
    try {
      if (raw) sourcePath = JSON.parse(raw) as string[];
    } catch {
      sourcePath = dragPath;
    }
    if (!sourcePath || sourcePath.length <= DESKTOP_PATH.length || sourcePath.slice(0, DESKTOP_PATH.length).join('/') !== DESKTOP_PATH.join('/')) {
      setDragPath(null);
      return;
    }
    if (trash) {
      d({ type: 'FS_TRASH', path: sourcePath });
      notify('Esplora File', 'Elemento spostato nel Cestino', sourcePath[sourcePath.length - 1], 'bell');
    } else {
      d({ type: 'FS_TRANSFER', paths: [sourcePath], destination, mode: 'move' });
      setSelectedPath([...destination, sourcePath[sourcePath.length - 1]]);
    }
    setDragPath(null);
  };

  const handleShortcuts = (event: KeyboardEvent) => {
    if (isEditableTarget(event.target)) return;
    if (event.key === 'Escape' && menu) {
      event.preventDefault();
      setMenu(null);
      return;
    }
    if (event.key === 'F5') {
      event.preventDefault();
      setRefreshKey((key) => key + 1);
      setSelectedPath(null);
      setMenu(null);
      notify('Desktop', 'Desktop aggiornato', 'Le icone e i contenuti mostrati riflettono lo stato corrente della demo.', 'bell');
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'n') {
      event.preventDefault();
      createEntryAt(DESKTOP_PATH, 'folder');
      return;
    }
    if (!selectedPath) return;
    const isDesktopItem = selectedPath.length > DESKTOP_PATH.length &&
      selectedPath.slice(0, DESKTOP_PATH.length).join('/') === DESKTOP_PATH.join('/');
    if (event.key === 'F2' && isDesktopItem) {
      event.preventDefault();
      renamePath(selectedPath);
    } else if (event.key === 'Delete' && isDesktopItem) {
      event.preventDefault();
      trashPath(selectedPath);
    } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'c' && isDesktopItem) {
      event.preventDefault();
      setClipboard({ path: selectedPath, mode: 'copy' });
    } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'x' && isDesktopItem) {
      event.preventDefault();
      setClipboard({ path: selectedPath, mode: 'move' });
    } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'v' && clipboard) {
      event.preventDefault();
      pasteTo(DESKTOP_PATH);
    } else if (event.key === 'Enter') {
      const item = findNode(selectedPath, s.fs);
      if (item) {
        event.preventDefault();
        openItem(item, selectedPath);
      }
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleShortcuts);
    return () => window.removeEventListener('keydown', handleShortcuts);
  });

  return (
    <>
      <div
        className="desktop-context-area"
        data-refresh={refreshKey}
        onContextMenu={(event) => showMenu(event)}
        onDragOver={(event) => { if (dragPath) event.preventDefault(); }}
        onDrop={(event) => handleDrop(event, DESKTOP_PATH)}
        onClick={() => { setSelectedPath(null); setMenu(null); }}
      />
      <div className="desktop-icons" aria-label="Icone del desktop">
        {SYSTEM_ICONS.map((item) => (
          <button
            key={item.label}
            className={`desk-icon ${selectedPath?.join('/') === item.path.join('/') ? 'selected' : ''}`}
            onClick={() => { setSelectedPath(item.path); setMenu(null); }}
            onDoubleClick={() => d({ type: 'OPEN', app: 'explorer', payload: { path: JSON.stringify(item.path) } })}
            onContextMenu={(event) => showMenu(event, item.path, true)}
            onDragOver={item.kind !== 'system' ? (event) => { if (dragPath) event.preventDefault(); } : undefined}
            onDrop={item.kind === 'folder' ? (event) => handleDrop(event, item.path) : item.kind === 'trash' ? (event) => handleDrop(event, TRASH_PATH, true) : undefined}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
        {desktopItems.map((item) => {
          const path = [...DESKTOP_PATH, item.name];
          return (
            <button
              key={item.name}
              className={`desk-icon ${selectedPath?.join('/') === path.join('/') ? 'selected' : ''} ${dragPath?.join('/') === path.join('/') ? 'dragging' : ''}`}
              draggable
              onClick={() => { setSelectedPath(path); setMenu(null); }}
              onDoubleClick={() => openItem(item, path)}
              onContextMenu={(event) => showMenu(event, path)}
              onDragStart={(event) => {
                setDragPath(path);
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', JSON.stringify(path));
              }}
              onDragEnd={() => setDragPath(null)}
              onDragOver={item.type === 'folder' ? (event) => { event.preventDefault(); event.stopPropagation(); } : undefined}
              onDrop={item.type === 'folder' ? (event) => handleDrop(event, path) : undefined}
              title={item.name}
            >
              {item.type === 'folder' ? <Folder size={30} fill="currentColor" className="text-amber-400" stroke="#a16207" /> : <FileText size={30} />}
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>
      {menu && (
        <>
          <div className="fx-context-dismiss" onPointerDown={() => setMenu(null)} />
          <div className="fx-context-menu" role="menu" aria-label="Menu contestuale desktop" style={{ left: Math.max(8, Math.min(menu.x, window.innerWidth - 210)), top: Math.max(8, Math.min(menu.y, window.innerHeight - 310)) }}>
            {menu.targetPath && <button className="fx-context-item" role="menuitem" onClick={openTarget}>Apri</button>}
            {!menu.system && (!menu.targetPath || findNode(menu.targetPath, s.fs)?.type === 'folder') && <>
              <button className="fx-context-item" role="menuitem" onClick={() => createEntry('folder')}>Nuova cartella <span>Ctrl+Shift+N</span></button>
              <button className="fx-context-item" role="menuitem" onClick={() => createEntry('txt')}>Nuovo file</button>
            </>}
            {menu.targetPath && !menu.system && <button className="fx-context-item" role="menuitem" onClick={() => copyOrCut('move')}>Taglia <span>Ctrl+X</span></button>}
            {menu.targetPath && !menu.system && <button className="fx-context-item" role="menuitem" onClick={() => copyOrCut('copy')}>Copia <span>Ctrl+C</span></button>}
            {clipboard && !menu.system && <button className="fx-context-item" role="menuitem" onClick={pasteClipboard}>Incolla <span>Ctrl+V</span></button>}
            {menu.targetPath && !menu.system && <button className="fx-context-item" role="menuitem" onClick={renameItem}>Rinomina <span>F2</span></button>}
            {menu.targetPath && !menu.system && <button className="fx-context-item danger" role="menuitem" onClick={deleteItem}>Sposta nel Cestino <span>Del</span></button>}
            <div className="fx-context-separator" />
            <button className="fx-context-item" role="menuitem" onClick={() => { setRefreshKey((key) => key + 1); setSelectedPath(null); setMenu(null); }}>Aggiorna <span>F5</span></button>
          </div>
        </>
      )}
    </>
  );
}
