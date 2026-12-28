import {
  ColorTheme,
  DeskZone,
  NoteColorId,
  PinAccessory,
  StickyNote,
  ZoneStyleId,
} from './types';

// Iconic FigJam & real Post-it industrial palette — borderless, luminous matte paper
export const NOTE_COLORS: Record<NoteColorId, ColorTheme> = {
  yellow: {
    id: 'yellow',
    name: '经典鹅黄',
    paper: '#FFF078',
    paperBottom: '#FCE55E',
    adhesive: 'rgba(184, 152, 16, 0.11)',
    curl: '#EED246',
    ink: '#181818',
    mutedInk: 'rgba(24, 24, 24, 0.56)',
    checkboxAccent: '#181818',
    tapeColor: 'rgba(255, 114, 76, 0.85)',
  },
  mint: {
    id: 'mint',
    name: '薄荷青绿',
    paper: '#9CF2CC',
    paperBottom: '#84E8BC',
    adhesive: 'rgba(16, 134, 86, 0.1)',
    curl: '#6CD7A8',
    ink: '#12241C',
    mutedInk: 'rgba(18, 36, 28, 0.56)',
    checkboxAccent: '#12241C',
    tapeColor: 'rgba(255, 102, 86, 0.85)',
  },
  sky: {
    id: 'sky',
    name: '晴空淡蓝',
    paper: '#95D6FB',
    paperBottom: '#7CC7F7',
    adhesive: 'rgba(24, 112, 178, 0.1)',
    curl: '#62B3EA',
    ink: '#12202E',
    mutedInk: 'rgba(18, 32, 46, 0.56)',
    checkboxAccent: '#12202E',
    tapeColor: 'rgba(24, 24, 24, 0.72)',
  },
  pink: {
    id: 'pink',
    name: '珊瑚玫粉',
    paper: '#FFA9C3',
    paperBottom: '#F990B0',
    adhesive: 'rgba(186, 46, 92, 0.1)',
    curl: '#EA789B',
    ink: '#29121A',
    mutedInk: 'rgba(41, 18, 26, 0.56)',
    checkboxAccent: '#29121A',
    tapeColor: 'rgba(255, 224, 92, 0.9)',
  },
  lavender: {
    id: 'lavender',
    name: '雾感丁香',
    paper: '#D5C3FF',
    paperBottom: '#C3ABFA',
    adhesive: 'rgba(104, 72, 196, 0.1)',
    curl: '#AF93F0',
    ink: '#1F1633',
    mutedInk: 'rgba(31, 22, 51, 0.56)',
    checkboxAccent: '#1F1633',
    tapeColor: 'rgba(255, 102, 86, 0.85)',
  },
  peach: {
    id: 'peach',
    name: '暖橘杏色',
    paper: '#FFC996',
    paperBottom: '#FBB577',
    adhesive: 'rgba(196, 102, 24, 0.1)',
    curl: '#EE9F5B',
    ink: '#2E1B0E',
    mutedInk: 'rgba(46, 27, 14, 0.56)',
    checkboxAccent: '#2E1B0E',
    tapeColor: 'rgba(24, 24, 24, 0.72)',
  },
};

export const COLOR_ORDER: NoteColorId[] = [
  'yellow',
  'mint',
  'sky',
  'pink',
  'lavender',
  'peach',
];

export const ACCESSORY_CYCLE: PinAccessory[] = ['none', 'pushpin', 'clip', 'tape'];

export const ACCESSORY_LABELS: Record<PinAccessory, string> = {
  none: '无固定件',
  pushpin: '红色图钉',
  clip: '金属回形针',
  tape: '工业色标胶贴',
};

export const ZONE_STYLES: Record<
  ZoneStyleId,
  {
    bg: string;
    border: string;
    pillBg: string;
    pillText: string;
    label: string;
    subLabel: string;
    badgeBg: string;
    glow: string;
  }
> = {
  canvas: {
    bg: 'rgba(255, 255, 255, 0.72)',
    border: 'rgba(20, 20, 20, 0.11)',
    pillBg: '#161616',
    pillText: '#FFFFFF',
    label: '#161616',
    subLabel: '#7A7A76',
    badgeBg: 'rgba(20, 20, 20, 0.06)',
    glow: 'rgba(255, 87, 34, 0.32)',
  },
  warm: {
    bg: 'rgba(253, 251, 245, 0.76)',
    border: 'rgba(20, 20, 20, 0.11)',
    pillBg: '#2C2A26',
    pillText: '#FFFFFF',
    label: '#161616',
    subLabel: '#7D786E',
    badgeBg: 'rgba(20, 20, 20, 0.06)',
    glow: 'rgba(255, 193, 7, 0.38)',
  },
  cool: {
    bg: 'rgba(245, 248, 251, 0.76)',
    border: 'rgba(20, 20, 20, 0.11)',
    pillBg: '#24303C',
    pillText: '#FFFFFF',
    label: '#161616',
    subLabel: '#6D7A86',
    badgeBg: 'rgba(20, 20, 20, 0.06)',
    glow: 'rgba(124, 199, 247, 0.45)',
  },
  slate: {
    bg: 'rgba(242, 243, 241, 0.76)',
    border: 'rgba(20, 20, 20, 0.11)',
    pillBg: '#3A3E3B',
    pillText: '#FFFFFF',
    label: '#161616',
    subLabel: '#727673',
    badgeBg: 'rgba(20, 20, 20, 0.06)',
    glow: 'rgba(132, 232, 188, 0.45)',
  },
};

export const STORAGE_KEYS = {
  notes: 'antou_figjam_notes_v3',
  zones: 'antou_figjam_zones_v3',
  trash: 'antou_figjam_trash_v3',
  sound: 'antou_figjam_sound_v3',
};

export function createInitialZones(viewportW: number, viewportH: number): DeskZone[] {
  const safeW = Math.max(viewportW, 960);
  const safeH = Math.max(viewportH, 660);
  const topY = 82;
  const sideMargin = 36;
  const gap = 20;
  const usableW = Math.min(safeW - sideMargin * 2, 1420);
  const leftOffset = Math.max(sideMargin, Math.round((safeW - usableW) / 2));

  const focusW = Math.round(usableW * 0.49);
  const rightW = usableW - focusW - gap;
  const mainH = Math.max(450, Math.min(safeH - topY - 146, 590));
  const topRightH = Math.round(mainH * 0.56);
  const bottomRightH = mainH - topRightH - gap;

  return [
    {
      id: 'zone-today',
      title: '今日焦点',
      subtitle: 'TODAY',
      style: 'canvas',
      x: leftOffset,
      y: topY,
      width: focusW,
      height: mainH,
      builtIn: true,
    },
    {
      id: 'zone-later',
      title: '稍后处理',
      subtitle: 'BACKLOG',
      style: 'cool',
      x: leftOffset + focusW + gap,
      y: topY,
      width: rightW,
      height: topRightH,
      builtIn: true,
    },
    {
      id: 'zone-ideas',
      title: '灵感墙',
      subtitle: 'THOUGHTS',
      style: 'warm',
      x: leftOffset + focusW + gap,
      y: topY + topRightH + gap,
      width: rightW,
      height: bottomRightH,
      builtIn: true,
    },
  ];
}

export function createStarterNotes(zones: DeskZone[]): StickyNote[] {
  const today = zones[0];
  const later = zones[1];
  const ideas = zones[2];
  const now = Date.now();

  return [
    {
      id: 'note-welcome-1',
      title: '今天要先搞定的事',
      color: 'yellow',
      x: today.x + 28,
      y: today.y + 66,
      width: 230,
      minHeight: 214,
      rotation: -1.4,
      zIndex: 3,
      pinned: true,
      accessory: 'pushpin',
      createdAt: now - 3600_000 * 3,
      updatedAt: now - 1800_000,
      lines: [
        { id: 'l-1', kind: 'todo', text: '过一遍下周产品评审原型', done: true },
        { id: 'l-2', kind: 'todo', text: '回复视觉修改意见', done: false },
        { id: 'l-3', kind: 'todo', text: '把接口字段同步到团队', done: false },
        { id: 'l-4', kind: 'text', text: '下午三点前尽量清空。', done: false },
      ],
    },
    {
      id: 'note-welcome-2',
      title: '便签墙使用方式',
      color: 'mint',
      x: today.x + Math.min(282, Math.max(196, today.width - 252)),
      y: today.y + 92,
      width: 226,
      minHeight: 212,
      rotation: 1.9,
      zIndex: 4,
      pinned: true,
      accessory: 'clip',
      createdAt: now - 3600_000 * 2,
      updatedAt: now - 900_000,
      lines: [
        { id: 'l-5', kind: 'todo', text: '左下角点击或直接拖出新便签', done: false },
        { id: 'l-6', kind: 'todo', text: '行首输入「- 」自动变勾选框', done: false },
        { id: 'l-7', kind: 'todo', text: '顶部可切换图钉 / 回形针 / 胶贴', done: false },
        { id: 'l-8', kind: 'todo', text: '拖去右下角纸篓揉成纸团归档', done: false },
      ],
    },
    {
      id: 'note-welcome-3',
      title: '周末采购清单',
      color: 'sky',
      x: later.x + 28,
      y: later.y + 60,
      width: 216,
      minHeight: 184,
      rotation: -1.1,
      zIndex: 2,
      pinned: false,
      accessory: 'clip',
      createdAt: now - 3600_000 * 5,
      updatedAt: now - 3600_000,
      lines: [
        { id: 'l-9', kind: 'todo', text: '浅烘埃塞咖啡豆 250g', done: false },
        { id: 'l-10', kind: 'todo', text: '换一根 4000K 台灯灯泡', done: true },
        { id: 'l-11', kind: 'todo', text: '补货便利贴与细字中性笔', done: false },
      ],
    },
    {
      id: 'note-welcome-4',
      title: '跟进事项',
      color: 'lavender',
      x: later.x + Math.min(266, Math.max(185, later.width - 234)),
      y: later.y + 68,
      width: 212,
      minHeight: 174,
      rotation: 1.6,
      zIndex: 5,
      pinned: true,
      accessory: 'pushpin',
      createdAt: now - 3600_000 * 4,
      updatedAt: now - 2400_000,
      lines: [
        { id: 'l-12', kind: 'todo', text: '确认周四下午牙医预约', done: false },
        { id: 'l-13', kind: 'todo', text: '续费个人域名与图床', done: false },
      ],
    },
    {
      id: 'note-welcome-5',
      title: 'Post Your Thoughts',
      color: 'pink',
      x: ideas.x + 28,
      y: ideas.y + 56,
      width: 238,
      minHeight: 146,
      rotation: -1.5,
      zIndex: 1,
      pinned: false,
      accessory: 'tape',
      createdAt: now - 3600_000,
      updatedAt: now - 600_000,
      lines: [
        {
          id: 'l-14',
          kind: 'text',
          text: '把每张做完撕掉的便签留在纸篓里，周五翻开就像一面贴满彩纸的展览墙。',
          done: false,
        },
      ],
    },
    {
      id: 'note-welcome-6',
      title: '下午阅读',
      color: 'peach',
      x: ideas.x + Math.min(288, Math.max(210, ideas.width - 248)),
      y: ideas.y + 62,
      width: 204,
      minHeight: 138,
      rotation: 1.3,
      zIndex: 6,
      pinned: false,
      accessory: 'none',
      createdAt: now - 2400_000,
      updatedAt: now - 300_000,
      lines: [
        {
          id: 'l-15',
          kind: 'text',
          text: 'Dieter Rams：好的设计是尽可能少的设计。',
          done: false,
        },
      ],
    },
  ];
}

export function randomTilt(): number {
  const tilts = [-2.6, -1.8, -1.1, -0.5, 0.6, 1.2, 1.8, 2.5];
  return tilts[Math.floor(Math.random() * tilts.length)];
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
