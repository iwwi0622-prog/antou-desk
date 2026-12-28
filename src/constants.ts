import {
  ColorTheme,
  DeskZone,
  NoteColorId,
  StickerId,
  StickyNote,
  ZoneStyleId,
} from './types';

// Crisp, high-contrast stationery colors that pop vividly on the deep forest cutting mat
export const NOTE_COLORS: Record<NoteColorId, ColorTheme> = {
  butter: {
    id: 'butter',
    name: '经典鹅黄',
    paper: '#FFEC82',
    paperBottom: '#F7DC5B',
    adhesive: 'rgba(218, 178, 32, 0.2)',
    curl: '#E6C540',
    border: 'rgba(164, 128, 18, 0.25)',
    ink: '#1E1D1A',
    mutedInk: '#6D623C',
    checkboxAccent: '#1E5B45',
    tapeColor: 'rgba(235, 108, 92, 0.72)', // coral washi tape
  },
  paper: {
    id: 'paper',
    name: '手撕白纸',
    paper: '#FFFDF8',
    paperBottom: '#F6F2E8',
    adhesive: 'rgba(28, 77, 60, 0.06)',
    curl: '#E2DCCB',
    border: 'rgba(30, 30, 28, 0.14)',
    ink: '#1D1E1C',
    mutedInk: '#6E706B',
    checkboxAccent: '#D94B3D',
    tapeColor: 'rgba(222, 206, 168, 0.84)', // kraft masking tape
  },
  mint: {
    id: 'mint',
    name: '青柠薄荷',
    paper: '#BCEAD0',
    paperBottom: '#A3DFBE',
    adhesive: 'rgba(42, 132, 88, 0.15)',
    curl: '#87CFA8',
    border: 'rgba(34, 104, 69, 0.22)',
    ink: '#152A20',
    mutedInk: '#426B56',
    checkboxAccent: '#1B5E3E',
    tapeColor: 'rgba(255, 224, 112, 0.78)',
  },
  sky: {
    id: 'sky',
    name: '晴空淡蓝',
    paper: '#C8E4FB',
    paperBottom: '#B0D6F7',
    adhesive: 'rgba(54, 122, 186, 0.16)',
    curl: '#92C1EB',
    border: 'rgba(46, 102, 156, 0.22)',
    ink: '#182534',
    mutedInk: '#4D6580',
    checkboxAccent: '#2563A6',
    tapeColor: 'rgba(244, 154, 174, 0.74)',
  },
  sakura: {
    id: 'sakura',
    name: '草莓奶昔',
    paper: '#FCD4DD',
    paperBottom: '#F6BCC9',
    adhesive: 'rgba(202, 92, 118, 0.15)',
    curl: '#E69FB0',
    border: 'rgba(176, 78, 102, 0.22)',
    ink: '#311B21',
    mutedInk: '#7D4E59',
    checkboxAccent: '#C4415E',
    tapeColor: 'rgba(148, 214, 176, 0.78)',
  },
};

export const COLOR_ORDER: NoteColorId[] = ['butter', 'paper', 'mint', 'sky', 'sakura'];

export const STICKER_ORDER: { id: StickerId; label: string }[] = [
  { id: 'star', label: '闪亮星星' },
  { id: 'sprout', label: '发芽小草' },
  { id: 'cat', label: '涂鸦小猫' },
  { id: 'coffee', label: '热咖啡' },
  { id: 'bolt', label: '灵感闪电' },
  { id: 'heart', label: '小红心' },
  { id: 'sun', label: '微笑太阳' },
  { id: 'frog', label: '小青蛙' },
];

export const ZONE_STYLES: Record<
  ZoneStyleId,
  {
    bg: string;
    border: string;
    label: string;
    subLabel: string;
    badgeBg: string;
    tapeBg: string;
    glow: string;
    pattern: 'dots' | 'grid' | 'plain';
  }
> = {
  paper: {
    bg: '#FAF7F0',
    border: 'rgba(30, 30, 28, 0.14)',
    label: '#1D2420',
    subLabel: '#67706A',
    badgeBg: 'rgba(26, 74, 58, 0.1)',
    tapeBg: 'rgba(227, 212, 175, 0.86)',
    glow: 'rgba(255, 236, 130, 0.7)',
    pattern: 'dots',
  },
  grid: {
    bg: '#F4F6F3',
    border: 'rgba(26, 74, 58, 0.16)',
    label: '#19352A',
    subLabel: '#5B7066',
    badgeBg: 'rgba(26, 74, 58, 0.1)',
    tapeBg: 'rgba(232, 118, 102, 0.72)',
    glow: 'rgba(188, 234, 208, 0.7)',
    pattern: 'grid',
  },
  cream: {
    bg: '#FDF9EC',
    border: 'rgba(128, 102, 54, 0.18)',
    label: '#332919',
    subLabel: '#7A6C52',
    badgeBg: 'rgba(168, 131, 70, 0.13)',
    tapeBg: 'rgba(148, 198, 236, 0.74)',
    glow: 'rgba(255, 236, 130, 0.7)',
    pattern: 'dots',
  },
  blush: {
    bg: '#FDF5F7',
    border: 'rgba(168, 88, 106, 0.16)',
    label: '#3A2128',
    subLabel: '#845D67',
    badgeBg: 'rgba(196, 65, 94, 0.1)',
    tapeBg: 'rgba(164, 218, 186, 0.78)',
    glow: 'rgba(252, 212, 221, 0.72)',
    pattern: 'plain',
  },
};

export const STORAGE_KEYS = {
  notes: 'antou_craft_notes_v2',
  zones: 'antou_craft_zones_v2',
  trash: 'antou_craft_trash_v2',
  sound: 'antou_craft_sound_v2',
};

export function createInitialZones(viewportW: number, viewportH: number): DeskZone[] {
  const safeW = Math.max(viewportW, 960);
  const safeH = Math.max(viewportH, 660);
  const topY = 82;
  const sideMargin = 46; // leave breathing room for cutting mat ruler edge
  const gap = 24;
  const usableW = Math.min(safeW - sideMargin * 2, 1400);
  const leftOffset = Math.max(sideMargin, Math.round((safeW - usableW) / 2));

  const focusW = Math.round(usableW * 0.48);
  const rightW = usableW - focusW - gap;
  const mainH = Math.max(450, Math.min(safeH - topY - 128, 600));
  const topRightH = Math.round(mainH * 0.56);
  const bottomRightH = mainH - topRightH - gap;

  return [
    {
      id: 'zone-today',
      title: '今日焦点',
      subtitle: 'TODAY · 优先清空这几张',
      style: 'paper',
      x: leftOffset,
      y: topY,
      width: focusW,
      height: mainH,
      builtIn: true,
    },
    {
      id: 'zone-later',
      title: '稍后处理',
      subtitle: 'LATER · 缓一缓但别忘',
      style: 'grid',
      x: leftOffset + focusW + gap,
      y: topY,
      width: rightW,
      height: topRightH,
      builtIn: true,
    },
    {
      id: 'zone-ideas',
      title: '灵感草稿',
      subtitle: 'SCRAP · 随手贴的念头',
      style: 'cream',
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
      color: 'butter',
      x: today.x + 26,
      y: today.y + 66,
      width: 238,
      minHeight: 214,
      rotation: -1.8,
      zIndex: 3,
      pinned: true,
      sticker: 'star',
      createdAt: now - 3600_000 * 3,
      updatedAt: now - 1800_000,
      lines: [
        { id: 'l-1', kind: 'todo', text: '过一遍下周产品评审原型', done: true },
        { id: 'l-2', kind: 'todo', text: '回复视觉修改意见', done: false },
        { id: 'l-3', kind: 'todo', text: '把接口文档同步到群里', done: false },
        { id: 'l-4', kind: 'text', text: '下午三点前尽量清空！', done: false },
      ],
    },
    {
      id: 'note-welcome-2',
      title: '切割垫书桌指南',
      color: 'paper',
      x: today.x + Math.min(284, Math.max(195, today.width - 256)),
      y: today.y + 98,
      width: 232,
      minHeight: 212,
      rotation: 2.0,
      zIndex: 4,
      pinned: true,
      sticker: 'cat',
      createdAt: now - 3600_000 * 2,
      updatedAt: now - 900_000,
      lines: [
        { id: 'l-5', kind: 'todo', text: '从左下角便签本点击或拖出新纸', done: false },
        { id: 'l-6', kind: 'todo', text: '行首输入「- 」自动变勾选框', done: false },
        { id: 'l-7', kind: 'todo', text: '点便签顶部笑脸贴一枚手绘贴纸', done: false },
        { id: 'l-8', kind: 'todo', text: '拖去右下角废纸篓揉成纸团', done: false },
      ],
    },
    {
      id: 'note-welcome-3',
      title: '周末采购清单',
      color: 'mint',
      x: later.x + 26,
      y: later.y + 62,
      width: 218,
      minHeight: 186,
      rotation: -1.3,
      zIndex: 2,
      pinned: false,
      sticker: 'coffee',
      createdAt: now - 3600_000 * 5,
      updatedAt: now - 3600_000,
      lines: [
        { id: 'l-9', kind: 'todo', text: '浅烘埃塞咖啡豆 250g', done: false },
        { id: 'l-10', kind: 'todo', text: '换一根暖光台灯灯泡', done: true },
        { id: 'l-11', kind: 'todo', text: '补充方格活页纸和胶带', done: false },
      ],
    },
    {
      id: 'note-welcome-4',
      title: '别忘了跟进',
      color: 'sky',
      x: later.x + Math.min(264, Math.max(185, later.width - 234)),
      y: later.y + 72,
      width: 212,
      minHeight: 174,
      rotation: 1.6,
      zIndex: 5,
      pinned: true,
      sticker: 'bolt',
      createdAt: now - 3600_000 * 4,
      updatedAt: now - 2400_000,
      lines: [
        { id: 'l-12', kind: 'todo', text: '确认周四下午牙医预约', done: false },
        { id: 'l-13', kind: 'todo', text: '续费域名与图床空间', done: false },
      ],
    },
    {
      id: 'note-welcome-5',
      title: '随手记的灵感',
      color: 'sakura',
      x: ideas.x + 28,
      y: ideas.y + 58,
      width: 248,
      minHeight: 146,
      rotation: -1.0,
      zIndex: 1,
      pinned: false,
      sticker: 'sprout',
      createdAt: now - 3600_000,
      updatedAt: now - 600_000,
      lines: [
        {
          id: 'l-14',
          kind: 'text',
          text: '把每天做完撕掉的便签收进纸篓，周五晚上打开看看，就像一罐攒满的小成就。',
          done: false,
        },
      ],
    },
  ];
}

export function randomTilt(): number {
  const tilts = [-2.5, -1.8, -1.2, -0.7, 0.7, 1.3, 1.9, 2.4];
  return tilts[Math.floor(Math.random() * tilts.length)];
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
