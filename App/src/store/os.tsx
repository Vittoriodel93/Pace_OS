import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import type { AppId, Notification, OsSettings, Win, FsNode } from '@/types';
import { dict } from '@/i18n';

let winSeq = 1;
let notifSeq = 1;

export const APPS: Record<AppId, { titleKey: keyof typeof dict['it']; icon: string; w: number; h: number }> = {
  explorer: { titleKey: 'quickAccess', icon: 'folder', w: 860, h: 540 },
  settings: { titleKey: 'system', icon: 'settings', w: 900, h: 560 },
  terminal: { titleKey: 'apps', icon: 'terminal', w: 680, h: 420 },
  paceai: { titleKey: 'updates', icon: 'sparkles', w: 720, h: 560 },
  notepad: { titleKey: 'apps', icon: 'notepad', w: 640, h: 480 },
  viewer: { titleKey: 'pictures', icon: 'image', w: 720, h: 520 },
  snake: { titleKey: 'apps', icon: 'gamepad', w: 620, h: 590 },
  solitaire: { titleKey: 'apps', icon: 'spade', w: 850, h: 620 },
  audio: { titleKey: 'apps', icon: 'music', w: 560, h: 340 },
  store: { titleKey: 'apps', icon: 'package', w: 1040, h: 720 },
  taskmanager: { titleKey: 'apps', icon: 'activity', w: 780, h: 620 },
};

const APP_TITLES: Record<AppId, string> = {
  explorer: 'Esplora File',
  settings: 'Impostazioni',
  terminal: 'Terminale',
  paceai: 'PaceAI',
  notepad: 'Blocco note',
  viewer: 'Foto',
  snake: 'Snake',
  solitaire: 'Solitario',
  audio: 'Lettore audio',
  store: 'Pace App Center',
  taskmanager: 'Gestione attività',
};

export const FS: FsNode = {
  name: 'Questo PC', type: 'pc',
  children: [
    { name: 'Desktop', type: 'folder', children: [] },
    { name: 'Documenti', type: 'folder', modified: '22/05/2025 09:41', children: [
      { name: 'Lavoro', type: 'folder', modified: '20/05/2025 14:02', children: [
        { name: 'Riunione.txt', type: 'txt', size: '2 KB', modified: '21/05/2025 18:30', content: 'Riunione di progetto — venerdì alle 15:00\n\nOrdine del giorno:\n1. Stato del prototipo PaceOS\n2. Roadmap del desktop environment\n3. Compatibilità applicazioni Windows (Wine/Proton)\n\nPortare il portatile con l\'ultima build.' },
        { name: 'Budget.xlsx', type: 'sheet', size: '18 KB', modified: '19/05/2025 11:12' },
      ]},
      { name: 'Scuola', type: 'folder', modified: '12/05/2025 08:15', children: [
        { name: 'Appunti.txt', type: 'txt', size: '5 KB', modified: '12/05/2025 08:20', content: 'Appunti di sistemi operativi\n\n- Kernel: cuore del sistema, gestisce CPU, memoria e dispositivi\n- Syscall: interfaccia tra programmi utente e kernel\n- Scheduling: round-robin, priorità, completely fair scheduler\n- Memoria virtuale: paging, page fault, TLB' },
      ]},
      { name: 'Progetti', type: 'folder', modified: '02/05/2025 16:44', children: [
        { name: 'PaceOS-idea.md', type: 'txt', size: '3 KB', modified: '02/05/2025 16:45', content: '# PaceOS — Idee\n\nSemplice. Veloce. Tuo.\n\n- Avvio in pochi secondi\n- Desktop elegante\n- PaceAI integrata ovunque\n- Game Mode\n- PaceCloud\n- Compatibilità Windows tramite Wine/Proton' },
      ]},
      { name: 'Note.txt', type: 'txt', size: '1 KB', modified: '22/05/2025 09:40', content: 'Benvenuto in PaceOS!\nQuesto è il file system virtuale del prototipo.\nProva ad aprire le cartelle e i file.' },
      { name: 'Presentazione.pptx', type: 'slide', size: '2.4 MB', modified: '15/05/2025 10:05' },
      { name: 'Benvenuto in PaceOS.txt', type: 'txt', size: '1 KB', content: 'Benvenuto!\n\nQuesta è la cartella Documenti del tuo profilo PaceOS.\n\nQui puoi organizzare appunti, progetti e file personali.' },
    ]},
    { name: 'Immagini', type: 'folder', modified: '18/05/2025 20:11', children: [
      { name: 'Lago al tramonto.jpg', type: 'image', size: '3.1 MB', modified: '18/05/2025 20:12', tint: 'linear-gradient(160deg,#f7b733,#7f4a8c,#1a2a6c)' },
      { name: 'Montagne.jpg', type: 'image', size: '2.8 MB', modified: '17/05/2025 09:03', tint: 'linear-gradient(160deg,#a8c0ff,#3f2b96)' },
      { name: 'Bosco.jpg', type: 'image', size: '2.2 MB', modified: '10/05/2025 16:47', tint: 'linear-gradient(160deg,#56ab2f,#a8e063)' },
      { name: 'Mare.svg', type: 'image', size: '2 KB', modified: '17/12/2026', tint: 'linear-gradient(160deg,#00c6ff,#0072ff,#062b59)', content: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22640%22%20height%3D%22400%22%20viewBox%3D%220%200%20640%20400%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22s%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%23ffcf70%22%2F%3E%3Cstop%20offset%3D%22.55%22%20stop-color%3D%22%23d86b83%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23182b58%22%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%22w%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%23f8a65b%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23273c77%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22640%22%20height%3D%22400%22%20fill%3D%22url%28%23s%29%22%2F%3E%3Ccircle%20cx%3D%22460%22%20cy%3D%22145%22%20r%3D%2258%22%20fill%3D%22%23ffe5a0%22%2F%3E%3Cpath%20d%3D%22M0%20260%20Q150%20200%20280%20260%20T640%20250%20V400%20H0Z%22%20fill%3D%22%233d416d%22%2F%3E%3Cpath%20d%3D%22M0%20300%20Q160%20260%20330%20310%20T640%20285%20V400%20H0Z%22%20fill%3D%22url%28%23w%29%22%2F%3E%3Cpath%20d%3D%22M0%20335%20Q140%20300%20290%20345%20T640%20320%20V400%20H0Z%22%20fill%3D%22%23142b50%22%2F%3E%3Cpath%20d%3D%22M0%20360%20Q180%20340%20350%20365%20T640%20350%22%20fill%3D%22none%22%20stroke%3D%22%23ffd28a%22%20stroke-width%3D%223%22%20opacity%3D%22.7%22%2F%3E%3C%2Fsvg%3E' },
      { name: 'Aurora.svg', type: 'image', size: '2 KB', modified: '17/12/2026', tint: 'linear-gradient(160deg,#00f5a0,#00d9f5,#4326a8)', content: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22640%22%20height%3D%22400%22%20viewBox%3D%220%200%20640%20400%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22a%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%23111e54%22%2F%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%23116a89%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2370d5b3%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22640%22%20height%3D%22400%22%20fill%3D%22url%28%23a%29%22%2F%3E%3Ccircle%20cx%3D%22470%22%20cy%3D%2295%22%20r%3D%2244%22%20fill%3D%22%23c6fff0%22%20opacity%3D%22.85%22%2F%3E%3Cpath%20d%3D%22M0%20250%20L120%20115%20205%20225%20315%2095%20450%20250%20530%20155%20640%20260%20V400%20H0Z%22%20fill%3D%22%23183f68%22%2F%3E%3Cpath%20d%3D%22M0%20285%20L135%20185%20240%20295%20380%20155%20515%20295%20590%20215%20640%20265%20V400%20H0Z%22%20fill%3D%22%230c5966%22%2F%3E%3Cpath%20d%3D%22M0%20325%20Q170%20285%20320%20330%20T640%20315%20V400%20H0Z%22%20fill%3D%22%23062e48%22%2F%3E%3Cpath%20d%3D%22M70%20400%20Q180%20330%20300%20400%20M360%20400%20Q460%20320%20580%20400%22%20stroke%3D%22%238fffe0%22%20stroke-width%3D%225%22%20fill%3D%22none%22%20opacity%3D%22.55%22%2F%3E%3C%2Fsvg%3E' },
    ]},
    { name: 'Musica', type: 'folder', modified: '11/05/2025 13:29', children: [
      { name: 'Campanella.wav', type: 'audio', size: '1 KB', modified: '17/12/2026', content: 'data:audio/wav;base64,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' },
      { name: 'Avvio PaceOS.wav', type: 'audio', size: '1 KB', modified: '17/12/2026', content: 'data:audio/wav;base64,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' },
    ]},
    { name: 'Video', type: 'folder', modified: '08/05/2025 19:54', children: [
      { name: 'Video di esempio.txt', type: 'txt', size: '1 KB', content: 'La cartella Video è pronta per i tuoi contenuti.' },
    ] },
    { name: 'Download', type: 'folder', modified: '22/05/2025 08:12', children: [
      { name: 'paceos-wallpaper.zip', type: 'doc', size: '12 MB', modified: '22/05/2025 08:12' },
    ]},
    { name: 'Disco locale (C:)', type: 'drive', children: [] },
    { name: 'Dati (D:)', type: 'drive', children: [] },
    { name: 'Cestino', type: 'trash', children: [] },
  ],
};

export function findNode(path: string[], root: FsNode = FS): FsNode | null {
  if (path.length === 0) return null;
  let node: FsNode | undefined = root;
  for (const seg of path.slice(1)) {
    node = node.children?.find((c) => c.name === seg);
    if (!node) return null;
  }
  return node ?? null;
}

function updateFolder(root: FsNode, path: string[], update: (children: FsNode[]) => FsNode[]): FsNode {
  const walk = (node: FsNode, segments: string[]): FsNode => {
    if (segments.length === 0) return { ...node, children: update(node.children ?? []) };
    const [head, ...tail] = segments;
    return {
      ...node,
      children: (node.children ?? []).map((child) =>
        child.name === head ? walk(child, tail) : child
      ),
    };
  };
  return walk(root, path.slice(1));
}

interface OsState {
  locked: boolean;
  powerState: 'running' | 'sleeping' | 'restarting' | 'off';
  windows: Win[];
  desktops: { id: number; name: string }[];
  activeDesktopId: number;
  nextDesktopId: number;
  activeId: number | null;
  startOpen: boolean;
  notifOpen: boolean;
  notifs: Notification[];
  settings: OsSettings;
  fs: FsNode;
  zTop: number;
}

type Action =
  | { type: 'POWER'; mode: 'sleep' | 'restart' | 'shutdown' }
  | { type: 'POWER_WAKE' }
  | { type: 'POWER_COMPLETE' }
  | { type: 'UNLOCK' }
  | { type: 'LOCK' }
  | { type: 'OPEN'; app: AppId; payload?: Record<string, string> }
  | { type: 'CREATE_DESKTOP' }
  | { type: 'SWITCH_DESKTOP'; id: number }
  | { type: 'RENAME_DESKTOP'; id: number; name: string }
  | { type: 'DELETE_DESKTOP'; id: number }
  | { type: 'MOVE_WINDOW'; id: number; desktopId: number }
  | { type: 'CLOSE'; id: number }
  | { type: 'FOCUS'; id: number }
  | { type: 'MIN'; id: number }
  | { type: 'TOGGLE_MAX'; id: number }
  | { type: 'MOVE'; id: number; x: number; y: number }
  | { type: 'RESIZE'; id: number; x: number; y: number; w: number; h: number }
  | { type: 'SNAP'; id: number; snap: 'left' | 'right' | null }
  | { type: 'TOGGLE_START' }
  | { type: 'TOGGLE_NOTIF' }
  | { type: 'CLOSE_PANELS' }
  | { type: 'SET'; patch: Partial<OsSettings> }
  | { type: 'FS_CREATE'; parentPath: string[]; node: FsNode }
  | { type: 'FS_RENAME'; path: string[]; name: string }
  | { type: 'FS_DELETE'; path: string[] }
  | { type: 'FS_TRASH'; path: string[] }
  | { type: 'FS_RESTORE'; path: string[] }
  | { type: 'FS_EMPTY_TRASH' }
  | { type: 'FS_WRITE'; path: string[]; content: string }
  | { type: 'FS_TRANSFER'; paths: string[][]; destination: string[]; mode: 'copy' | 'move' }
  | { type: 'PUSH_NOTIF'; n: Omit<Notification, 'id' | 'time'> }
  | { type: 'CLEAR_NOTIFS' };

const now = () => new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });

function fsFailure(s: OsState, body: string): OsState {
  const n: Notification = { id: notifSeq++, app: 'Esplora File', title: 'Operazione non riuscita', body, time: now(), icon: 'folder' };
  return { ...s, notifs: [n, ...s.notifs].slice(0, 30) };
}

function reducer(s: OsState, a: Action): OsState {
  switch (a.type) {
    case 'POWER':
      return {
        ...s,
        powerState: a.mode === 'sleep' ? 'sleeping' : a.mode === 'restart' ? 'restarting' : 'off',
        windows: a.mode === 'sleep' ? s.windows : [],
        activeId: null,
        startOpen: false,
        notifOpen: false,
      };
    case 'POWER_WAKE':
      return {
        ...s,
        powerState: 'running',
        locked: true,
        windows: s.powerState === 'sleeping' ? s.windows : [],
        activeId: null,
        startOpen: false,
        notifOpen: false,
      };
    case 'POWER_COMPLETE':
      return { ...s, powerState: 'running', locked: true, windows: [], activeId: null, startOpen: false, notifOpen: false };
    case 'UNLOCK': return { ...s, locked: false };
    case 'LOCK': return { ...s, locked: true, startOpen: false, notifOpen: false };
    case 'CREATE_DESKTOP': {
      if (s.desktops.length >= 4) return s;
      const id = s.nextDesktopId;
      return { ...s, desktops: [...s.desktops, { id, name: 'Desktop ' + id }], activeDesktopId: id, nextDesktopId: id + 1, activeId: null, startOpen: false, notifOpen: false };
    }
    case 'SWITCH_DESKTOP': {
      if (!s.desktops.some((desktop) => desktop.id === a.id) || a.id === s.activeDesktopId) return s;
      const nextActive = s.windows.filter((w) => w.desktopId === a.id && !w.min).sort((x, y) => y.z - x.z)[0];
      return { ...s, activeDesktopId: a.id, activeId: nextActive?.id ?? null, startOpen: false, notifOpen: false };
    }
    case 'RENAME_DESKTOP': {
      const name = a.name.trim().slice(0, 28);
      if (!name || !s.desktops.some((desktop) => desktop.id === a.id)) return s;
      if (s.desktops.some((desktop) => desktop.id !== a.id && desktop.name.toLocaleLowerCase() === name.toLocaleLowerCase())) return s;
      return { ...s, desktops: s.desktops.map((desktop) => desktop.id === a.id ? { ...desktop, name } : desktop) };
    }
    case 'DELETE_DESKTOP': {
      if (s.desktops.length <= 1 || !s.desktops.some((desktop) => desktop.id === a.id)) return s;
      const oldIndex = s.desktops.findIndex((desktop) => desktop.id === a.id);
      const remaining = s.desktops.filter((desktop) => desktop.id !== a.id);
      const destinationId = remaining[Math.min(oldIndex, remaining.length - 1)].id;
      const moved = s.windows.map((win) => win.desktopId === a.id ? { ...win, desktopId: destinationId } : win);
      const activeDesktopId = a.id === s.activeDesktopId ? destinationId : s.activeDesktopId;
      const activeWindow = moved.filter((win) => win.desktopId === activeDesktopId && !win.min).sort((x, y) => y.z - x.z)[0];
      return { ...s, desktops: remaining, windows: moved, activeDesktopId, activeId: activeWindow?.id ?? null, startOpen: false, notifOpen: false };
    }
    case 'MOVE_WINDOW': {
      if (!s.desktops.some((desktop) => desktop.id === a.desktopId)) return s;
      const target = s.windows.find((win) => win.id === a.id);
      if (!target || target.desktopId === a.desktopId) return s;
      const windows = s.windows.map((win) => win.id === a.id ? { ...win, desktopId: a.desktopId } : win);
      const activeId = s.activeId === a.id ? (windows.filter((win) => win.desktopId === s.activeDesktopId && !win.min && win.id !== a.id).sort((x, y) => y.z - x.z)[0]?.id ?? null) : s.activeId;
      return { ...s, windows, activeId };
    }
    case 'OPEN': {
      const existing = s.windows.find((w) => w.desktopId === s.activeDesktopId && w.app === a.app && !a.payload);
      if (existing) {
        return { ...s, windows: s.windows.map((w) => w.id === existing.id ? { ...w, min: false, z: s.zTop + 1 } : w), activeId: existing.id, zTop: s.zTop + 1, startOpen: false };
      }
      const app = APPS[a.app];
      const id = winSeq++;
      const w = Math.min(app.w, window.innerWidth - 40);
      const h = Math.min(app.h, window.innerHeight - 120);
      const win: Win = {
        id, desktopId: s.activeDesktopId, app: a.app, title: APP_TITLES[a.app],
        x: Math.max(20, (window.innerWidth - w) / 2 + (s.windows.length % 5) * 28 - 56),
        y: Math.max(16, (window.innerHeight - h) / 2 - 40 + (s.windows.length % 5) * 24),
        w, h, z: s.zTop + 1, min: false, max: false, snap: null, payload: a.payload,
      };
      return { ...s, windows: [...s.windows, win], activeId: id, zTop: s.zTop + 1, startOpen: false };
    }
    case 'CLOSE': return { ...s, windows: s.windows.filter((w) => w.id !== a.id), activeId: s.activeId === a.id ? null : s.activeId };
    case 'FOCUS': return { ...s, windows: s.windows.map((w) => w.id === a.id ? { ...w, min: false, z: s.zTop + 1 } : w), activeId: a.id, zTop: s.zTop + 1 };
    case 'MIN': return { ...s, windows: s.windows.map((w) => w.id === a.id ? { ...w, min: true } : w), activeId: s.activeId === a.id ? null : s.activeId };
    case 'TOGGLE_MAX': return { ...s, windows: s.windows.map((w) => w.id === a.id ? { ...w, max: !w.max, snap: null } : w) };
    case 'MOVE': return { ...s, windows: s.windows.map((w) => w.id === a.id ? { ...w, x: a.x, y: a.y } : w) };
    case 'RESIZE': return { ...s, windows: s.windows.map((w) => w.id === a.id ? { ...w, x: a.x, y: a.y, w: a.w, h: a.h } : w) };
    case 'SNAP': return { ...s, windows: s.windows.map((w) => w.id === a.id ? { ...w, snap: a.snap, max: false } : w) };
    case 'TOGGLE_START': return { ...s, startOpen: !s.startOpen, notifOpen: false };
    case 'TOGGLE_NOTIF': return { ...s, notifOpen: !s.notifOpen, startOpen: false };
    case 'CLOSE_PANELS': return { ...s, startOpen: false, notifOpen: false };
    case 'SET': return { ...s, settings: { ...s.settings, ...a.patch } };
    case 'FS_CREATE': {
      const parent = findNode(a.parentPath, s.fs);
      const name = a.node.name.trim();
      if (!parent || !['folder', 'pc', 'drive'].includes(parent.type) || parent.type === 'trash') return fsFailure(s, 'La cartella di destinazione non è disponibile.');
      if (!name || /[\\/:*?"<>|]/.test(name)) return fsFailure(s, 'Il nome contiene caratteri non consentiti.');
      if ((parent.children ?? []).some((item) => item.name.toLocaleLowerCase() === name.toLocaleLowerCase())) return fsFailure(s, 'Esiste già un elemento con questo nome.');
      return { ...s, fs: updateFolder(s.fs, a.parentPath, (children) => [...children, { ...a.node, name }]) };
    }
    case 'FS_RENAME': {
      const oldName = a.path[a.path.length - 1];
      const parentPath = a.path.slice(0, -1);
      const parent = findNode(parentPath, s.fs);
      const newName = a.name.trim();
      if (!oldName || !parent || !findNode(a.path, s.fs)) return fsFailure(s, 'L’elemento da rinominare non esiste più.');
      if (!newName || /[\\/:*?"<>|]/.test(newName)) return fsFailure(s, 'Il nuovo nome è vuoto o contiene caratteri non consentiti.');
      if ((parent.children ?? []).some((item) => item.name !== oldName && item.name.toLocaleLowerCase() === newName.toLocaleLowerCase())) return fsFailure(s, 'Esiste già un elemento con questo nome.');
      return {
        ...s,
        fs: updateFolder(s.fs, parentPath, (children) => children.map((item) =>
          item.name === oldName ? { ...item, name: newName } : item
        )),
      };
    }
    case 'FS_DELETE': {
      const name = a.path[a.path.length - 1];
      const parentPath = a.path.slice(0, -1);
      if (!name || parentPath.length === 0 || !findNode(a.path, s.fs)) return fsFailure(s, 'L’elemento da eliminare non esiste più.');
      if (a.path.length <= 2 || ['Questo PC', 'Disco locale (C:)', 'Dati (D:)', 'Cestino'].includes(name)) return fsFailure(s, 'Non è consentito eliminare un elemento di sistema.');
      return { ...s, fs: updateFolder(s.fs, parentPath, (children) => children.filter((item) => item.name !== name)) };
    }
    case 'FS_TRASH': {
      const name = a.path[a.path.length - 1];
      const parentPath = a.path.slice(0, -1);
      const trashPath = ['Questo PC', 'Cestino'];
      if (!name || parentPath.length < 1 || a.path.slice(0, 2).join('/') === trashPath.join('/')) return fsFailure(s, 'Questo elemento non può essere spostato nel Cestino.');
      if (a.path.length <= 2 || ['Questo PC', 'Disco locale (C:)', 'Dati (D:)', 'Cestino'].includes(name)) return fsFailure(s, 'Non è consentito spostare un elemento di sistema nel Cestino.');
      const target = findNode(a.path, s.fs);
      const trash = findNode(trashPath, s.fs);
      if (!target || !trash) return fsFailure(s, 'L’elemento o il Cestino non è disponibile.');
      const trashNames = new Set((trash.children ?? []).map((item) => item.name));
      const dot = target.name.lastIndexOf('.');
      const base = dot > 0 ? target.name.slice(0, dot) : target.name;
      const extension = dot > 0 ? target.name.slice(dot) : '';
      let trashName = target.name;
      let suffix = 2;
      while (trashNames.has(trashName)) {
        trashName = base + ' (' + suffix + ')' + extension;
        suffix += 1;
      }
      let next = updateFolder(s.fs, parentPath, (children) => children.filter((item) => item.name !== name));
      next = updateFolder(next, trashPath, (children) => [...children, { ...target, name: trashName, originalName: target.name, originalPath: parentPath }]);
      return { ...s, fs: next };
    }
    case 'FS_RESTORE': {
      const trashName = a.path[a.path.length - 1];
      const trashPath = ['Questo PC', 'Cestino'];
      if (!trashName || a.path.slice(0, 2).join('/') !== trashPath.join('/')) return fsFailure(s, 'Seleziona un elemento presente nel Cestino.');
      const target = findNode(a.path, s.fs);
      if (!target) return fsFailure(s, 'L’elemento da ripristinare non è più nel Cestino.');
      const originalName = target.originalName ?? target.name;
      const preferred = target.originalPath ?? ['Questo PC', 'Documenti'];
      const destination = findNode(preferred, s.fs) ?? findNode(['Questo PC', 'Documenti'], s.fs);
      const destinationPath = findNode(preferred, s.fs) ? preferred : ['Questo PC', 'Documenti'];
      if (!destination) return fsFailure(s, 'La cartella originale non è disponibile e non è stato possibile ripristinare l’elemento.');
      const names = new Set((destination.children ?? []).map((item) => item.name.toLocaleLowerCase()));
      const dot = originalName.lastIndexOf('.');
      const base = dot > 0 ? originalName.slice(0, dot) : originalName;
      const extension = dot > 0 ? originalName.slice(dot) : '';
      let restoreName = originalName;
      let suffix = 2;
      while (names.has(restoreName.toLocaleLowerCase())) {
        restoreName = base + ' (' + suffix + ')' + extension;
        suffix += 1;
      }
      const restored = { ...target, name: restoreName };
      delete restored.originalPath;
      delete restored.originalName;
      let next = updateFolder(s.fs, trashPath, (children) => children.filter((item) => item.name !== trashName));
      next = updateFolder(next, destinationPath, (children) => [...children, restored]);
      return { ...s, fs: next };
    }
    case 'FS_EMPTY_TRASH': {
      const trashPath = ['Questo PC', 'Cestino'];
      if (!findNode(trashPath, s.fs)) return s;
      return { ...s, fs: updateFolder(s.fs, trashPath, () => []) };
    }
    case 'FS_WRITE': {
      const name = a.path[a.path.length - 1];
      const parentPath = a.path.slice(0, -1);
      const parent = findNode(parentPath, s.fs);
      if (!name || !parent) return s;
      const existing = (parent.children ?? []).find((item) => item.name === name);
      if (!existing || existing.type !== 'txt') return s;
      const size = Math.max(1, Math.ceil(new TextEncoder().encode(a.content).length / 1024));
      const modified = new Date().toLocaleString('it-IT');
      return {
        ...s,
        fs: updateFolder(s.fs, parentPath, (children) => children.map((item) =>
          item.name === name ? { ...item, content: a.content, size: size + ' KB', modified } : item
        )),
      };
    }
    case 'FS_TRANSFER': {
      const destination = findNode(a.destination, s.fs);
      if (!destination || destination.type !== 'folder') return fsFailure(s, 'La destinazione non è una cartella disponibile.');
      if (a.destination.slice(0, 2).join('/') === 'Questo PC/Cestino') return fsFailure(s, 'Non è possibile incollare direttamente nel Cestino.');
      const unique = a.paths.filter((candidate, index, all) =>
        all.findIndex((other) => other.join('/') === candidate.join('/')) === index
      ).filter((candidate, _index, all) =>
        !all.some((other) => other.length < candidate.length && other.every((part, i) => candidate[i] === part))
      );
      let next = s.fs;
      let changed = false;
      for (const sourcePath of unique) {
        const sourceName = sourcePath[sourcePath.length - 1];
        const sourceParentPath = sourcePath.slice(0, -1);
        if (!sourceName || sourceParentPath.length === 0 || ['Questo PC', 'Disco locale (C:)', 'Dati (D:)', 'Cestino'].includes(sourceName)) continue;
        if (a.mode === 'move' && a.destination.length >= sourcePath.length && sourcePath.every((part, index) => a.destination[index] === part)) return fsFailure(s, 'Non puoi spostare una cartella dentro sé stessa o dentro una sua sottocartella.');
        if (a.mode === 'move' && sourceParentPath.join('/') === a.destination.join('/')) continue;
        const source = findNode(sourcePath, next);
        const parent = findNode(sourceParentPath, next);
        if (!source || !parent || parent.type === 'trash') continue;
        const currentDestination = findNode(a.destination, next);
        if (!currentDestination || currentDestination.type !== 'folder') return fsFailure(s, 'La destinazione non è più disponibile.');
        const names = new Set((currentDestination.children ?? []).map((item) => item.name.toLocaleLowerCase()));
        const dot = sourceName.lastIndexOf('.');
        const base = dot > 0 ? sourceName.slice(0, dot) : sourceName;
        const extension = dot > 0 ? sourceName.slice(dot) : '';
        let newName = sourceName;
        let suffix = 2;
        while (names.has(newName.toLocaleLowerCase())) {
          newName = base + ' (' + suffix + ')' + extension;
          suffix += 1;
        }
        let transferred: FsNode;
        if (a.mode === 'copy') {
          transferred = JSON.parse(JSON.stringify(source)) as FsNode;
          transferred.name = newName;
          delete transferred.originalPath;
          delete transferred.originalName;
        } else {
          transferred = { ...source, name: newName };
          next = updateFolder(next, sourceParentPath, (children) => children.filter((item) => item.name !== sourceName));
        }
        next = updateFolder(next, a.destination, (children) => [...children, transferred]);
        changed = true;
      }
      return changed ? { ...s, fs: next } : fsFailure(s, 'Nessun elemento è stato trasferito. Controlla la selezione e la destinazione.');
    }
    case 'PUSH_NOTIF': {
      const n: Notification = { ...a.n, id: notifSeq++, time: now() };
      return { ...s, notifs: [n, ...s.notifs].slice(0, 30) };
    }
    case 'CLEAR_NOTIFS': return { ...s, notifs: [] };
    default: return s;
  }
}

const initial: OsState = {
  locked: true,
  powerState: 'running',
  windows: [],
  desktops: [{ id: 1, name: 'Desktop 1' }],
  activeDesktopId: 1,
  nextDesktopId: 2,
  activeId: null,
  startOpen: false,
  notifOpen: false,
  notifs: [{
    id: notifSeq++,
    app: 'PaceAI', title: 'Benvenuto in PaceOS', body: 'Il prototipo del desktop è pronto. Esplora le app!', time: now(), icon: 'sparkles',
  }],
  settings: { mode: 'dark', accent: '#2b6ef2', transparency: 0.78, gameMode: false, wifi: true, bluetooth: false, volume: 60, brightness: 80, lang: 'it', notifications: true, doNotDisturb: false, highContrast: false, reduceMotion: false, largerText: false },
  fs: FS,
  zTop: 10,
};

const OsCtx = createContext<{
  s: OsState; d: React.Dispatch<Action>;
  t: (k: keyof typeof dict['it']) => string;
  notify: (app: string, title: string, body: string, icon?: string) => void;
}>(null as never);

function createInitialState(): OsState {
  const base: OsState = { ...initial, fs: JSON.parse(JSON.stringify(FS)) as FsNode };
  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem('paceos-desktop-v2') ?? window.localStorage.getItem('paceos-desktop-v1');
    if (!raw) return base;
    const saved = JSON.parse(raw) as {
      settings?: Partial<OsSettings>;
      fs?: FsNode;
      windows?: Win[];
      desktops?: { id: number; name: string }[];
      activeDesktopId?: number;
      nextDesktopId?: number;
      activeId?: number | null;
      zTop?: number;
    };
    const validFs = saved.fs && saved.fs.name === FS.name && Array.isArray(saved.fs.children);
    const validDesktops = Array.isArray(saved.desktops) && saved.desktops.length > 0 && saved.desktops.length <= 4 && saved.desktops.every((desktop) => Number.isInteger(desktop.id) && typeof desktop.name === 'string');
    const desktops = validDesktops ? saved.desktops! : base.desktops;
    const desktopIds = new Set(desktops.map((desktop) => desktop.id));
    const windows = Array.isArray(saved.windows) ? saved.windows.filter((win) => Number.isInteger(win.id) && desktopIds.has(win.desktopId) && typeof win.app === 'string') : base.windows;
    const activeDesktopId = desktopIds.has(saved.activeDesktopId ?? -1) ? saved.activeDesktopId! : desktops[0].id;
    const activeWindow = windows.find((win) => win.id === saved.activeId && win.desktopId === activeDesktopId && !win.min);
    winSeq = Math.max(winSeq, ...windows.map((win) => win.id + 1), 1);
    return {
      ...base,
      settings: { ...base.settings, ...(saved.settings ?? {}) },
      fs: validFs ? mergeDemoSeed(saved.fs as FsNode, base.fs) : base.fs,
      windows,
      desktops,
      activeDesktopId,
      nextDesktopId: Math.max(saved.nextDesktopId ?? 1, ...desktops.map((desktop) => desktop.id + 1)),
      activeId: activeWindow?.id ?? null,
      zTop: Math.max(saved.zTop ?? 10, ...windows.map((win) => win.z + 1), 10),
    };
  } catch {
    return base;
  }
}

function mergeDemoSeed(current: FsNode, defaults: FsNode): FsNode {
  if (current.type !== 'folder' && current.type !== 'pc') return current;
  const existing = current.children ?? [];
  const seeded = (defaults.children ?? []).map((item) => {
    const found = existing.find((child) => child.name === item.name);
    if (!found) return item;
    if ((found.type === 'folder' || found.type === 'pc') && (item.type === 'folder' || item.type === 'pc')) return mergeDemoSeed(found, item);
    return found;
  });
  const extras = existing.filter((child) => !(defaults.children ?? []).some((item) => item.name === child.name));
  return { ...current, children: [...seeded, ...extras] };
}

export function OsProvider({ children }: { children: React.ReactNode }) {
  const [s, d] = useReducer(reducer, undefined, createInitialState);
  useEffect(() => {
    try {
      window.localStorage.setItem('paceos-desktop-v2', JSON.stringify({
        settings: s.settings,
        fs: s.fs,
        windows: s.windows,
        desktops: s.desktops,
        activeDesktopId: s.activeDesktopId,
        nextDesktopId: s.nextDesktopId,
        activeId: s.activeId,
        zTop: s.zTop,
      }));
    } catch {
      // Storage may be disabled or full; the desktop remains usable for this session.
    }
  }, [s.settings, s.fs, s.windows, s.desktops, s.activeDesktopId, s.nextDesktopId, s.activeId, s.zTop]);
  const t = (k: keyof typeof dict['it']) => dict[s.settings.lang][k] ?? dict.it[k];
  const notify = (app: string, title: string, body: string, icon = 'bell') => {
    if (!s.settings.notifications || s.settings.doNotDisturb) return;
    d({ type: 'PUSH_NOTIF', n: { app, title, body, icon } });
  };
  const v = useMemo(() => ({ s, d, t, notify }), [s, t, notify]);
  return <OsCtx.Provider value={v}>{children}</OsCtx.Provider>;
}

export const useOs = () => useContext(OsCtx);
