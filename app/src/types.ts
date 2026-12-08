export type AppId = 'explorer' | 'settings' | 'terminal' | 'paceai' | 'notepad' | 'viewer';

export interface Win {
  id: number;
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
  transparency: number;
  gameMode: boolean;
  wifi: boolean;
  bluetooth: boolean;
  volume: number;
  brightness: number;
  lang: 'it' | 'en';
}

export interface FsNode {
  name: string;
  type: 'folder' | 'txt' | 'image' | 'doc' | 'sheet' | 'slide' | 'pc' | 'drive' | 'trash';
  children?: FsNode[];
  content?: string;
  tint?: string;
  size?: string;
  modified?: string;
}