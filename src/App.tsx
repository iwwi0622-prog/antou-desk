import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CrumpleFlightLayer } from './components/CrumpleFlightLayer';
import { CuttingMatDecor } from './components/CuttingMatDecor';
import { DeskHeader, FontPresetId } from './components/DeskHeader';
import { DeskZoneMat } from './components/DeskZoneMat';
import { FocusGadget, FocusSummary } from './components/FocusGadget';
import { NotePadDispenser } from './components/NotePadDispenser';
import { StickyNoteCard } from './components/StickyNoteCard';
import { WasteBasket } from './components/WasteBasket';
import {
  createInitialZones,
  createStarterNotes,
  randomTilt,
  STORAGE_KEYS,
  uid,
  ZONE_STYLES,
} from './constants';
import {
  CrumpleFlight,
  DeskZone,
  NoteColorId,
  StickyNote,
  TrashedNote,
  ZoneStyleId,
} from './types';
import { deskSound } from './utils/sound';

function loadFromStorage<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function getNoteCenter(note: StickyNote): { cx: number; cy: number } {
  return {
    cx: note.x + note.width / 2,
    cy: note.y + note.minHeight / 2,
  };
}

function findZoneForPoint(zones: DeskZone[], cx: number, cy: number): DeskZone | null {
  // Check top-most (last) zone first in case mats overlap
  for (let i = zones.length - 1; i >= 0; i--) {
    const z = zones[i];
    if (cx >= z.x && cx <= z.x + z.width && cy >= z.y && cy <= z.y + z.height) {
      return z;
    }
  }
  return null;
}

const ZONE_STYLE_LABELS: { id: ZoneStyleId; name: string }[] = [
  { id: 'paper', name: '点阵白纸' },
  { id: 'grid', name: '方格稿纸' },
  { id: 'cream', name: '暖米纸张' },
  { id: 'blush', name: '浅樱纸张' },
];

export default function App() {
  const [zones, setZones] = useState<DeskZone[]>(() => {
    const saved = loadFromStorage<DeskZone[]>(STORAGE_KEYS.zones);
    if (saved && saved.length > 0) return saved;
    return createInitialZones(window.innerWidth, window.innerHeight);
  });

  const [notes, setNotes] = useState<StickyNote[]>(() => {
    const saved = loadFromStorage<StickyNote[]>(STORAGE_KEYS.notes);
    if (saved) return saved;
    const initialZones =
      loadFromStorage<DeskZone[]>(STORAGE_KEYS.zones) ??
      createInitialZones(window.innerWidth, window.innerHeight);
    return createStarterNotes(initialZones);
  });

  const [trashedNotes, setTrashedNotes] = useState<TrashedNote[]>(() => {
    return loadFromStorage<TrashedNote[]>(STORAGE_KEYS.trash) ?? [];
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    const saved = loadFromStorage<boolean>(STORAGE_KEYS.sound);
    const val = saved ?? true;
    deskSound.enabled = val;
    return val;
  });

  const [fontPreset, setFontPreset] = useState<FontPresetId>(() => {
    const saved = loadFromStorage<FontPresetId>('antou_craft_font_v1');
    return saved ?? 'rounded';
  });

  const [focusCollapsed, setFocusCollapsed] = useState<boolean>(false);
  const [focusSummary, setFocusSummary] = useState<FocusSummary>({
    isRunning: false,
    secondsLeft: 25 * 60,
    mode: 'focus',
    activeTrackCount: 0,
  });

  const [padColor, setPadColor] = useState<NoteColorId>('butter');
  const [searchQuery, setSearchQuery] = useState('');
  const [colorFilter, setColorFilter] = useState<NoteColorId | null>(null);
  const [autoFocusNoteId, setAutoFocusNoteId] = useState<string | null>(null);

  // Dragging & drop-target visual states
  const [draggingNoteId, setDraggingNoteId] = useState<string | null>(null);
  const [padTearNoteId, setPadTearNoteId] = useState<string | null>(null);
  const [hoveredZoneId, setHoveredZoneId] = useState<string | null>(null);
  const [isOverTrash, setIsOverTrash] = useState(false);

  // Trash & animations
  const [isTrashOpen, setIsTrashOpen] = useState(false);
  const [basketSwallowed, setBasketSwallowed] = useState(false);
  const [crumpleFlights, setCrumpleFlights] = useState<CrumpleFlight[]>([]);

  // Modals / Popovers / Toast
  const [showAddZone, setShowAddZone] = useState(false);
  const [newZoneTitle, setNewZoneTitle] = useState('');
  const [newZoneSubtitle, setNewZoneSubtitle] = useState('');
  const [newZoneStyle, setNewZoneStyle] = useState<ZoneStyleId>('paper');
  const [showHelp, setShowHelp] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const basketRef = useRef<HTMLButtonElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2200);
  }, []);

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notes));
    } catch {
      // ignore quota errors
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.zones, JSON.stringify(zones));
    } catch {
      // ignore
    }
  }, [zones]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.trash, JSON.stringify(trashedNotes));
    } catch {
      // ignore
    }
  }, [trashedNotes]);

  useEffect(() => {
    deskSound.enabled = soundEnabled;
    try {
      localStorage.setItem(STORAGE_KEYS.sound, JSON.stringify(soundEnabled));
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem('antou_craft_font_v1', JSON.stringify(fontPreset));
    } catch {
      // ignore
    }
  }, [fontPreset]);

  const handleCycleFontPreset = useCallback(() => {
    const order: FontPresetId[] = ['rounded', 'cute', 'heiti'];
    const labels: Record<FontPresetId, string> = {
      rounded: '方圆体（阿里妈妈方圆体 + 鸿蒙黑体）',
      cute: '快乐手写（站酷快乐体 + 方圆体）',
      heiti: '现代黑体（MiSans + 鸿蒙黑体）',
    };
    setFontPreset((prev) => {
      const next = order[(order.indexOf(prev) + 1) % order.length];
      showToast(`已切换字体：${labels[next]}`);
      return next;
    });
  }, [showToast]);

  const maxZIndex = useMemo(
    () => notes.reduce((acc, n) => Math.max(acc, n.zIndex), 10),
    [notes]
  );

  const isPointerOverBasket = useCallback((clientX: number, clientY: number): boolean => {
    const el = basketRef.current;
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.hypot(clientX - cx, clientY - cy) <= 78;
  }, []);

  const getBasketCenter = useCallback((): { x: number; y: number } => {
    const el = basketRef.current;
    if (!el) return { x: window.innerWidth - 72, y: window.innerHeight - 68 };
    const rect = el.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }, []);

  const handleBringToFront = useCallback((id: string) => {
    setNotes((prev) => {
      const top = prev.reduce((acc, n) => Math.max(acc, n.zIndex), 10);
      const target = prev.find((n) => n.id === id);
      if (!target || target.zIndex === top) return prev;
      return prev.map((n) => (n.id === id ? { ...n, zIndex: top + 1 } : n));
    });
  }, []);

  const handleUpdateNote = useCallback((id: string, patch: Partial<StickyNote>) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch } : n)));
  }, []);

  const handleTrashNote = useCallback(
    (id: string, originX: number, originY: number) => {
      const target = notes.find((n) => n.id === id);
      if (!target) return;

      deskSound.playPaperCrumple();

      const end = getBasketCenter();
      const flightId = uid('flight');
      setCrumpleFlights((prev) => [
        ...prev,
        {
          id: flightId,
          startX: originX,
          startY: originY,
          endX: end.x,
          endY: end.y,
          color: target.color,
        },
      ]);

      setNotes((prev) => prev.filter((n) => n.id !== id));
      setTrashedNotes((prev) => [
        { note: { ...target, justTorn: false }, trashedAt: Date.now() },
        ...prev.slice(0, 39),
      ]);

      window.setTimeout(() => {
        setBasketSwallowed(true);
        setCrumpleFlights((prev) => prev.filter((f) => f.id !== flightId));
        window.setTimeout(() => setBasketSwallowed(false), 440);
      }, 540);
    },
    [notes, getBasketCenter]
  );

  // Tear a fresh sticky note by clicking the pad or pressing 'N'
  const handleClickTearNote = useCallback(
    (color: NoteColorId) => {
      deskSound.playPaperTear();
      const firstZone = zones[0];
      const baseX = firstZone
        ? firstZone.x + 34 + (notes.length % 4) * 34
        : Math.round(window.innerWidth * 0.32);
      const baseY = firstZone
        ? firstZone.y + 68 + (notes.length % 3) * 32
        : 140;

      const x = Math.min(window.innerWidth - 260, Math.max(24, baseX));
      const y = Math.min(window.innerHeight - 240, Math.max(82, baseY));
      const newId = uid('note');
      const now = Date.now();

      const freshNote: StickyNote = {
        id: newId,
        title: '',
        lines: [{ id: uid('line'), kind: 'todo', text: '', done: false }],
        color,
        x,
        y,
        width: 234,
        minHeight: 196,
        rotation: randomTilt(),
        zIndex: maxZIndex + 1,
        pinned: false,
        createdAt: now,
        updatedAt: now,
        justTorn: true,
      };

      setNotes((prev) => [...prev, freshNote]);
      setAutoFocusNoteId(newId);

      // Clear justTorn flag after animation settles so future renders don't replay it
      window.setTimeout(() => {
        setNotes((prev) =>
          prev.map((n) => (n.id === newId ? { ...n, justTorn: false } : n))
        );
      }, 450);
    },
    [zones, notes.length, maxZIndex]
  );

  // Seamless tear-and-drag directly off the bottom-left sticky note pad!
  const handleStartDragTearNote = useCallback(
    (color: NoteColorId, clientX: number, clientY: number) => {
      deskSound.playPaperTear();
      const newId = uid('note');
      const width = 234;
      const minHeight = 196;
      const now = Date.now();

      const freshNote: StickyNote = {
        id: newId,
        title: '',
        lines: [{ id: uid('line'), kind: 'todo', text: '', done: false }],
        color,
        x: clientX - width / 2,
        y: clientY - 22,
        width,
        minHeight,
        rotation: randomTilt(),
        zIndex: maxZIndex + 2,
        pinned: false,
        createdAt: now,
        updatedAt: now,
        justTorn: false,
      };

      setNotes((prev) => [...prev, freshNote]);
      setPadTearNoteId(newId);
      setDraggingNoteId(newId);
    },
    [maxZIndex]
  );

  // Global pointer listener while dragging a freshly torn note off the pad
  useEffect(() => {
    if (!padTearNoteId) return;

    const handleMove = (e: PointerEvent) => {
      const nextX = Math.max(-20, Math.min(window.innerWidth - 80, e.clientX - 117));
      const nextY = Math.max(58, Math.min(window.innerHeight - 60, e.clientY - 22));

      setNotes((prev) =>
        prev.map((n) => (n.id === padTearNoteId ? { ...n, x: nextX, y: nextY } : n))
      );

      const overTrash = isPointerOverBasket(e.clientX, e.clientY);
      setIsOverTrash(overTrash);
      if (overTrash) {
        setHoveredZoneId(null);
      } else {
        const hitZone = findZoneForPoint(zones, nextX + 117, nextY + 98);
        setHoveredZoneId(hitZone ? hitZone.id : null);
      }
    };

    const handleUp = (e: PointerEvent) => {
      const overTrash = isPointerOverBasket(e.clientX, e.clientY);
      const id = padTearNoteId;
      setPadTearNoteId(null);
      setDraggingNoteId(null);
      setHoveredZoneId(null);
      setIsOverTrash(false);

      if (overTrash) {
        handleTrashNote(id, e.clientX, e.clientY);
      } else {
        deskSound.playPaperDrop();
        setAutoFocusNoteId(id);
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [padTearNoteId, zones, isPointerOverBasket, handleTrashNote]);

  // Note drag callbacks
  const handleNoteDragStart = useCallback((id: string) => {
    setDraggingNoteId(id);
  }, []);

  const handleNoteDragMove = useCallback(
    (id: string, x: number, y: number, pointerX: number, pointerY: number) => {
      let noteW = 234;
      let noteH = 196;
      setNotes((prev) =>
        prev.map((n) => {
          if (n.id !== id) return n;
          noteW = n.width;
          noteH = n.minHeight;
          return { ...n, x, y };
        })
      );

      const overTrash = isPointerOverBasket(pointerX, pointerY);
      setIsOverTrash(overTrash);
      if (overTrash) {
        setHoveredZoneId(null);
      } else {
        const hitZone = findZoneForPoint(zones, x + noteW / 2, y + noteH / 2);
        setHoveredZoneId(hitZone ? hitZone.id : null);
      }
    },
    [zones, isPointerOverBasket]
  );

  const handleNoteDragEnd = useCallback(
    (id: string, pointerX: number, pointerY: number) => {
      const overTrash = isPointerOverBasket(pointerX, pointerY);
      setDraggingNoteId(null);
      setHoveredZoneId(null);
      setIsOverTrash(false);

      if (overTrash) {
        handleTrashNote(id, pointerX, pointerY);
      } else {
        deskSound.playPaperDrop();
      }
    },
    [isPointerOverBasket, handleTrashNote]
  );

  const handleDuplicateNote = useCallback(
    (id: string) => {
      const source = notes.find((n) => n.id === id);
      if (!source) return;
      deskSound.playPaperTear();
      const newId = uid('note');
      const now = Date.now();
      const copy: StickyNote = {
        ...source,
        id: newId,
        x: Math.min(window.innerWidth - source.width - 20, source.x + 26),
        y: Math.min(window.innerHeight - 160, source.y + 26),
        rotation: randomTilt(),
        zIndex: maxZIndex + 1,
        pinned: false,
        lines: source.lines.map((l) => ({ ...l, id: uid('line') })),
        createdAt: now,
        updatedAt: now,
        justTorn: true,
      };
      setNotes((prev) => [...prev, copy]);
      window.setTimeout(() => {
        setNotes((prev) =>
          prev.map((n) => (n.id === newId ? { ...n, justTorn: false } : n))
        );
      }, 450);
    },
    [notes, maxZIndex]
  );

  // Restore crumpled note from wastebasket
  const handleRestoreNote = useCallback(
    (noteId: string) => {
      const entry = trashedNotes.find((t) => t.note.id === noteId);
      if (!entry) return;
      deskSound.playUnfold();
      const restored: StickyNote = {
        ...entry.note,
        x: Math.min(window.innerWidth - 280, Math.max(40, entry.note.x)),
        y: Math.min(window.innerHeight - 240, Math.max(90, entry.note.y)),
        zIndex: maxZIndex + 1,
        justTorn: true,
      };
      setTrashedNotes((prev) => prev.filter((t) => t.note.id !== noteId));
      setNotes((prev) => [...prev, restored]);
      showToast('便签已抚平放回桌面');
      window.setTimeout(() => {
        setNotes((prev) =>
          prev.map((n) => (n.id === noteId ? { ...n, justTorn: false } : n))
        );
      }, 450);
    },
    [trashedNotes, maxZIndex, showToast]
  );

  // Tidy notes neatly inside whichever zone they belong to
  const handleTidyDesk = useCallback(() => {
    deskSound.playPaperDrop();
    setNotes((prev) => {
      const buckets = new Map<string, StickyNote[]>();
      const loose: StickyNote[] = [];

      prev.forEach((n) => {
        const { cx, cy } = getNoteCenter(n);
        const zone = findZoneForPoint(zones, cx, cy);
        if (zone) {
          const list = buckets.get(zone.id) ?? [];
          list.push(n);
          buckets.set(zone.id, list);
        } else {
          loose.push(n);
        }
      });

      const updated = new Map<string, Partial<StickyNote>>();

      zones.forEach((zone) => {
        const list = buckets.get(zone.id);
        if (!list || list.length === 0) return;
        list.sort((a, b) => a.y - b.y || a.x - b.x);
        const padX = 20;
        const padTop = 58;
        const gap = 16;
        let curX = zone.x + padX;
        let curY = zone.y + padTop;
        let rowMaxH = 0;

        list.forEach((note, idx) => {
          if (curX + note.width > zone.x + zone.width - 14 && curX > zone.x + padX) {
            curX = zone.x + padX;
            curY += rowMaxH + gap;
            rowMaxH = 0;
          }
          updated.set(note.id, {
            x: Math.round(curX),
            y: Math.round(curY),
            rotation: idx % 2 === 0 ? -0.8 : 0.8,
          });
          curX += note.width + gap;
          rowMaxH = Math.max(rowMaxH, note.minHeight);
        });
      });

      // Gently line up any loose notes along the bottom wooden edge
      loose.forEach((note, idx) => {
        updated.set(note.id, {
          x: Math.min(window.innerWidth - note.width - 130, 175 + idx * (note.width + 18)),
          y: Math.max(90, window.innerHeight - note.minHeight - 40),
          rotation: idx % 2 === 0 ? -1.1 : 1.1,
        });
      });

      return prev.map((n) => {
        const patch = updated.get(n.id);
        return patch ? { ...n, ...patch } : n;
      });
    });
    showToast('已把各分区里的便签码放整齐');
  }, [zones, showToast]);

  const handleUpdateZone = useCallback((id: string, patch: Partial<DeskZone>) => {
    setZones((prev) => prev.map((z) => (z.id === id ? { ...z, ...patch } : z)));
  }, []);

  const handleDeleteZone = useCallback(
    (id: string) => {
      setZones((prev) => prev.filter((z) => z.id !== id));
      showToast('已收起分区桌垫，便签仍留在书桌上');
    },
    [showToast]
  );

  const handleCreateZone = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newZoneTitle.trim();
    if (!title) return;
    const offset = (zones.length % 4) * 28;
    const newZone: DeskZone = {
      id: uid('zone'),
      title,
      subtitle: newZoneSubtitle.trim(),
      style: newZoneStyle,
      x: Math.round(window.innerWidth * 0.24) + offset,
      y: 120 + offset,
      width: 360,
      height: 280,
      builtIn: false,
    };
    setZones((prev) => [...prev, newZone]);
    setNewZoneTitle('');
    setNewZoneSubtitle('');
    setShowAddZone(false);
    showToast(`已铺好「${title}」桌垫`);
  };

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (e.key === 'Escape') {
        setShowHelp(false);
        setShowAddZone(false);
        setIsTrashOpen(false);
        if (isEditing && target) {
          target.blur();
        }
        return;
      }

      if (!isEditing && e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        handleClickTearNote(padColor);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleClickTearNote, padColor]);

  // Stats per zone & overall
  const pendingTodoCount = useMemo(() => {
    return notes.reduce(
      (sum, n) => sum + n.lines.filter((l) => l.kind === 'todo' && !l.done && l.text.trim() !== '').length,
      0
    );
  }, [notes]);

  const zoneStats = useMemo(() => {
    const map = new Map<string, { noteCount: number; pendingCount: number }>();
    zones.forEach((z) => map.set(z.id, { noteCount: 0, pendingCount: 0 }));

    notes.forEach((n) => {
      const { cx, cy } = getNoteCenter(n);
      const z = findZoneForPoint(zones, cx, cy);
      if (!z) return;
      const stat = map.get(z.id);
      if (!stat) return;
      stat.noteCount += 1;
      stat.pendingCount += n.lines.filter(
        (l) => l.kind === 'todo' && !l.done && l.text.trim() !== ''
      ).length;
    });
    return map;
  }, [zones, notes]);

  // Search / color filter matching
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isNoteMatched = (note: StickyNote): boolean => {
    if (colorFilter && note.color !== colorFilter) return false;
    if (!normalizedQuery) return true;
    if (note.title.toLowerCase().includes(normalizedQuery)) return true;
    return note.lines.some((l) => l.text.toLowerCase().includes(normalizedQuery));
  };

  return (
    <main className="desk-stage" data-font={fontPreset}>
      <CuttingMatDecor />

      <DeskHeader
        pendingTodoCount={pendingTodoCount}
        totalNoteCount={notes.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        colorFilter={colorFilter}
        onToggleColorFilter={(c) => setColorFilter((prev) => (prev === c ? null : c))}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        fontPreset={fontPreset}
        onCycleFontPreset={handleCycleFontPreset}
        focusOpen={!focusCollapsed}
        focusSummary={focusSummary}
        onToggleFocusPanel={() => setFocusCollapsed((prev) => !prev)}
        onTidyDesk={handleTidyDesk}
        onOpenAddZone={() => setShowAddZone(true)}
        showHelp={showHelp}
        onToggleHelp={() => setShowHelp((prev) => !prev)}
        searchInputRef={searchInputRef}
      />

      {showHelp && (
        <aside className="help-popover" aria-label="书桌操作指南">
          <div className="help-popover-title">书桌小技巧</div>
          <div className="help-row">
            <span>快速撕一张新便签</span>
            <span className="help-kbd">N</span>
          </div>
          <div className="help-row">
            <span>聚焦搜索便签</span>
            <span className="help-kbd">Ctrl + K</span>
          </div>
          <div className="help-row">
            <span>行首输入变勾选框</span>
            <span className="help-kbd">- 空格</span>
          </div>
          <div className="help-row">
            <span>拖动便签右下折角</span>
            <span>自由调尺寸</span>
          </div>
          <div className="help-row">
            <span>双击分区桌垫标题</span>
            <span>重命名分区</span>
          </div>
          <div className="help-row">
            <span>拖到右下角废纸篓</span>
            <span>揉成纸团归档</span>
          </div>
        </aside>
      )}

      {/* Fabric / Linen Desk Zone Mats */}
      {zones.map((zone) => {
        const stat = zoneStats.get(zone.id) ?? { noteCount: 0, pendingCount: 0 };
        return (
          <DeskZoneMat
            key={zone.id}
            zone={zone}
            noteCount={stat.noteCount}
            pendingCount={stat.pendingCount}
            isDropTarget={hoveredZoneId === zone.id}
            onUpdateZone={handleUpdateZone}
            onDeleteZone={handleDeleteZone}
          />
        );
      })}

      {/* Freeform Draggable Sticky Notes */}
      {notes.map((note) => {
        const isCurrentDrag = draggingNoteId === note.id;
        return (
          <StickyNoteCard
            key={note.id}
            note={note}
            isDimmed={!isNoteMatched(note)}
            isDraggingExternal={padTearNoteId === note.id}
            isOverTrash={isCurrentDrag && isOverTrash}
            shouldAutoFocus={autoFocusNoteId === note.id}
            onAutoFocused={() => setAutoFocusNoteId(null)}
            onBringToFront={handleBringToFront}
            onUpdateNote={handleUpdateNote}
            onDragStart={handleNoteDragStart}
            onDragMove={handleNoteDragMove}
            onDragEnd={handleNoteDragEnd}
            onDuplicateNote={handleDuplicateNote}
            onTrashNote={handleTrashNote}
          />
        );
      })}

      {/* Physical Stacked Sticky Note Pad (Bottom-Left) */}
      <NotePadDispenser
        selectedColor={padColor}
        onSelectColor={setPadColor}
        onClickTearNote={handleClickTearNote}
        onStartDragTearNote={handleStartDragTearNote}
      />

      {/* Studio Pomodoro Timer & White Noise Radio (Bottom-Center, Draggable) */}
      <FocusGadget
        visible={true}
        collapsed={focusCollapsed}
        onToggleCollapse={() => setFocusCollapsed((prev) => !prev)}
        onSummaryChange={setFocusSummary}
        onNotify={showToast}
      />

      {/* Physical Wire-Mesh Wastebasket (Bottom-Right) */}
      <WasteBasket
        basketRef={basketRef}
        trashedNotes={trashedNotes}
        isActiveDrop={Boolean(draggingNoteId) && isOverTrash}
        justSwallowed={basketSwallowed}
        isOpen={isTrashOpen}
        onToggleOpen={() => setIsTrashOpen((prev) => !prev)}
        onRestoreNote={handleRestoreNote}
        onDeleteForever={(id) =>
          setTrashedNotes((prev) => prev.filter((t) => t.note.id !== id))
        }
        onEmptyTrash={() => {
          setTrashedNotes([]);
          showToast('废纸篓已倒空');
        }}
      />

      {/* Flying Crumpled Paper Ball Layer */}
      <CrumpleFlightLayer flights={crumpleFlights} />

      {/* Add Custom Zone Modal */}
      {showAddZone && (
        <div
          className="modal-backdrop"
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) setShowAddZone(false);
          }}
        >
          <form className="modal-card" onSubmit={handleCreateZone}>
            <h3>铺一块新分区桌垫</h3>
            <div className="modal-field">
              <label htmlFor="zone-title-input">分区名称</label>
              <input
                id="zone-title-input"
                type="text"
                autoFocus
                maxLength={16}
                placeholder="例如：本周项目 / 等待回复 / 读书笔记"
                value={newZoneTitle}
                onChange={(e) => setNewZoneTitle(e.target.value)}
              />
            </div>

            <div className="modal-field">
              <label htmlFor="zone-sub-input">小注释（可选）</label>
              <input
                id="zone-sub-input"
                type="text"
                maxLength={28}
                placeholder="简短写一句这个区域的用途"
                value={newZoneSubtitle}
                onChange={(e) => setNewZoneSubtitle(e.target.value)}
              />
            </div>

            <div className="modal-field">
              <label>桌垫面料颜色</label>
              <div className="zone-style-swatches">
                {ZONE_STYLE_LABELS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`zone-style-swatch ${
                      newZoneStyle === item.id ? 'selected' : ''
                    }`}
                    style={{ backgroundColor: ZONE_STYLES[item.id].bg }}
                    onClick={() => setNewZoneStyle(item.id)}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowAddZone(false)}
              >
                取消
              </button>
              <button type="submit" className="btn-primary">
                铺到书桌上
              </button>
            </div>
          </form>
        </div>
      )}

      {toastMsg && (
        <div className="desk-toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </main>
  );
}
