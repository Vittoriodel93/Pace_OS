export type AppId = 'explorer' | 'settings' | 'terminal' | 'paceai' | 'notepad' | 'viewer' | 'snake' | 'solitaire' | 'audio' | 'store' | 'taskmanager';

export interface Win {
  id: number;
  desktopId: number;
  app: AppId;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  min: boolean;
  max: boolean;
  snap: 'left' | 'right' | null;
  payload?: Record<string, string>;
}

export interface Notification {
  id: number;
  app: string;
  title: string;
  body: string;
  time: string;
  icon: string;
}

export interface OsSettings {
  mode: 'dark' | 'light';
  accent: string;
  transparency: number; // 0..1 panel opacity
  gameMode: boolean;
  wifi: boolean;
  bluetooth: boolean;
  volume: number;
  brightness: number;
  lang: 'it' | 'en';
  notifications: boolean;
  doNotDisturb: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
  largerText: boolean;
}

export interface FsNode {
  name: string;
  type: 'folder' | 'txt' | 'image' | 'doc' | 'sheet' | 'slide' | 'pc' | 'drive' | 'trash' | 'audio';
  children?: FsNode[];
  content?: string;
  tint?: string; // gradient tint for image placeholders
  size?: string;
  modified?: string;
  originalPath?: string[];
  originalName?: string;
}
