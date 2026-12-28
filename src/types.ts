export type NoteColorId = 'yellow' | 'mint' | 'sky' | 'pink' | 'lavender' | 'peach';

export type LineKind = 'text' | 'todo';

export type PinAccessory = 'none' | 'pushpin' | 'clip' | 'tape';

export interface NoteLine {
  id: string;
  kind: LineKind;
  text: string;
  done: boolean;
}

export interface StickyNote {
  id: string;
  title: string;
  lines: NoteLine[];
  color: NoteColorId;
  x: number;
  y: number;
  width: number;
  minHeight: number;
  rotation: number; // degrees
  zIndex: number;
  pinned: boolean; // legacy compat
  accessory?: PinAccessory; // realistic red pushpin, metallic paperclip, or translucent tape tab
  createdAt: number;
  updatedAt: number;
  justTorn?: boolean;
}

export interface TrashedNote {
  note: StickyNote;
  trashedAt: number;
}

export type ZoneStyleId = 'canvas' | 'warm' | 'cool' | 'slate';

export interface DeskZone {
  id: string;
  title: string;
  subtitle: string;
  style: ZoneStyleId;
  x: number;
  y: number;
  width: number;
  height: number;
  builtIn?: boolean;
}

export interface CrumpleFlight {
  id: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  color: NoteColorId;
}

export interface ColorTheme {
  id: NoteColorId;
  name: string;
  paper: string;
  paperBottom: string;
  adhesive: string;
  curl: string;
  ink: string;
  mutedInk: string;
  checkboxAccent: string;
  tapeColor: string;
}
