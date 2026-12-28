export type NoteColorId = 'butter' | 'paper' | 'sakura' | 'mint' | 'sky';

export type LineKind = 'text' | 'todo';

export type StickerId =
  | 'star'
  | 'sprout'
  | 'cat'
  | 'coffee'
  | 'bolt'
  | 'heart'
  | 'sun'
  | 'frog';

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
  pinned: boolean; // colorful washi tape strip across top
  sticker?: StickerId | null; // hand-drawn ink doodle sticker stamped on the note
  createdAt: number;
  updatedAt: number;
  justTorn?: boolean;
}

export interface TrashedNote {
  note: StickyNote;
  trashedAt: number;
}

export type ZoneStyleId = 'paper' | 'grid' | 'cream' | 'blush';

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
  border: string;
  ink: string;
  mutedInk: string;
  checkboxAccent: string;
  tapeColor: string;
}
