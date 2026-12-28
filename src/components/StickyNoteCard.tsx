import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Check,
  CheckSquare,
  Copy,
  Palette,
  Paperclip,
  Smile,
  Trash2,
} from 'lucide-react';
import { COLOR_ORDER, NOTE_COLORS, STICKER_ORDER, uid } from '../constants';
import { NoteColorId, NoteLine, StickerId, StickyNote } from '../types';
import { deskSound } from '../utils/sound';
import { DoodleSticker } from './DoodleSticker';

interface AutoGrowTextareaProps {
  value: string;
  placeholder?: string;
  className?: string;
  inputRef?: (el: HTMLTextAreaElement | null) => void;
  onChange: (value: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onFocus?: () => void;
}

const AutoGrowTextarea: React.FC<AutoGrowTextareaProps> = ({
  value,
  placeholder,
  className,
  inputRef,
  onChange,
  onKeyDown,
  onFocus,
}) => {
  const localRef = useRef<HTMLTextAreaElement | null>(null);

  useLayoutEffect(() => {
    const el = localRef.current;
    if (!el) return;
    const resize = () => {
      el.style.height = 'auto';
      el.style.height = `${Math.max(20, el.scrollHeight)}px`;
    };
    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(el);
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) resize();
    });
    return () => {
      cancelled = true;
      ro?.disconnect();
    };
  }, [value]);

  return (
    <textarea
      ref={(el) => {
        localRef.current = el;
        inputRef?.(el);
      }}
      rows={1}
      value={value}
      placeholder={placeholder}
      className={className}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
    />
  );
};

interface StickyNoteCardProps {
  note: StickyNote;
  isDimmed: boolean;
  isDraggingExternal: boolean;
  isOverTrash: boolean;
  shouldAutoFocus: boolean;
  onAutoFocused: () => void;
  onBringToFront: (id: string) => void;
  onUpdateNote: (id: string, patch: Partial<StickyNote>) => void;
  onDragStart: (id: string) => void;
  onDragMove: (id: string, x: number, y: number, pointerX: number, pointerY: number) => void;
  onDragEnd: (id: string, pointerX: number, pointerY: number) => void;
  onDuplicateNote: (id: string) => void;
  onTrashNote: (id: string, originX: number, originY: number) => void;
}

export const StickyNoteCard: React.FC<StickyNoteCardProps> = ({
  note,
  isDimmed,
  isDraggingExternal,
  isOverTrash,
  shouldAutoFocus,
  onAutoFocused,
  onBringToFront,
  onUpdateNote,
  onDragStart,
  onDragMove,
  onDragEnd,
  onDuplicateNote,
  onTrashNote,
}) => {
  const theme = NOTE_COLORS[note.color] ?? NOTE_COLORS.butter;
  const cardRef = useRef<HTMLElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const lineRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});

  const [isDraggingLocal, setIsDraggingLocal] = useState(false);
  const [openMenu, setOpenMenu] = useState<'none' | 'color' | 'sticker'>('none');
  const [pendingFocusLineId, setPendingFocusLineId] = useState<string | null>(null);

  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const resizeRef = useRef<{
    startX: number;
    startY: number;
    origW: number;
    origH: number;
  } | null>(null);

  useEffect(() => {
    if (shouldAutoFocus && titleInputRef.current) {
      titleInputRef.current.focus();
      onAutoFocused();
    }
  }, [shouldAutoFocus, onAutoFocused]);

  useEffect(() => {
    if (!pendingFocusLineId) return;
    const target = lineRefs.current[pendingFocusLineId];
    if (target) {
      target.focus();
      const len = target.value.length;
      target.setSelectionRange(len, len);
    }
    setPendingFocusLineId(null);
  }, [pendingFocusLineId, note.lines]);

  useEffect(() => {
    if (openMenu === 'none') return;
    const handleOutside = (e: PointerEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        setOpenMenu('none');
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, [openMenu]);

  const handleDragPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.stopPropagation();
    onBringToFront(note.id);
    setOpenMenu('none');
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: note.x,
      origY: note.y,
    };
    setIsDraggingLocal(true);
    onDragStart(note.id);
  };

  const handleDragPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    if (!state) return;
    const nextX = Math.max(-40, Math.min(window.innerWidth - 60, state.origX + (e.clientX - state.startX)));
    const nextY = Math.max(54, Math.min(window.innerHeight - 50, state.origY + (e.clientY - state.startY)));
    onDragMove(note.id, nextX, nextY, e.clientX, e.clientY);
  };

  const handleDragPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
    setIsDraggingLocal(false);
    onDragEnd(note.id, e.clientX, e.clientY);
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    onBringToFront(note.id);
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origW: note.width,
      origH: note.minHeight,
    };
  };

  const handleResizePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = resizeRef.current;
    if (!state) return;
    const nextW = Math.max(196, Math.min(420, state.origW + (e.clientX - state.startX)));
    const nextH = Math.max(145, Math.min(520, state.origH + (e.clientY - state.startY)));
    onUpdateNote(note.id, { width: Math.round(nextW), minHeight: Math.round(nextH) });
  };

  const handleResizePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!resizeRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resizeRef.current = null;
  };

  const updateLines = (nextLines: NoteLine[]) => {
    onUpdateNote(note.id, {
      lines: nextLines,
      updatedAt: Date.now(),
    });
  };

  const handleLineTextChange = (lineId: string, rawText: string) => {
    const nextLines = note.lines.map((line) => {
      if (line.id !== lineId) return line;
      if (line.kind === 'text') {
        const todoPrefix = /^(?:- |\* |\[\] |\[ \] )/;
        if (todoPrefix.test(rawText)) {
          deskSound.playPenTick(false);
          return {
            ...line,
            kind: 'todo' as const,
            text: rawText.replace(todoPrefix, ''),
            done: false,
          };
        }
      }
      return { ...line, text: rawText };
    });
    updateLines(nextLines);
  };

  const handleToggleTodo = (lineId: string) => {
    let nextChecked = false;
    const nextLines = note.lines.map((line) => {
      if (line.id !== lineId) return line;
      nextChecked = !line.done;
      return { ...line, done: nextChecked };
    });
    deskSound.playPenTick(nextChecked);
    updateLines(nextLines);
  };

  const handleLineKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
    line: NoteLine,
    index: number
  ) => {
    if (e.nativeEvent.isComposing) return;

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (line.kind === 'todo' && line.text.trim() === '') {
        const nextLines = note.lines.map((l) =>
          l.id === line.id ? { ...l, kind: 'text' as const, done: false } : l
        );
        updateLines(nextLines);
        return;
      }

      const newLine: NoteLine = {
        id: uid('line'),
        kind: line.kind === 'todo' ? 'todo' : 'text',
        text: '',
        done: false,
      };
      const nextLines = [...note.lines];
      nextLines.splice(index + 1, 0, newLine);
      updateLines(nextLines);
      setPendingFocusLineId(newLine.id);
      return;
    }

    if (e.key === 'Backspace' && line.text === '') {
      if (line.kind === 'todo') {
        e.preventDefault();
        const nextLines = note.lines.map((l) =>
          l.id === line.id ? { ...l, kind: 'text' as const, done: false } : l
        );
        updateLines(nextLines);
        return;
      }
      if (note.lines.length > 1) {
        e.preventDefault();
        const prevLine = note.lines[Math.max(0, index - 1)];
        const nextLines = note.lines.filter((l) => l.id !== line.id);
        updateLines(nextLines);
        if (prevLine) {
          setPendingFocusLineId(prevLine.id);
        }
      }
    }
  };

  const handleAddTodoLine = () => {
    onBringToFront(note.id);
    const lastLine = note.lines[note.lines.length - 1];
    if (lastLine && lastLine.kind === 'text' && lastLine.text.trim() === '') {
      const nextLines = note.lines.map((l) =>
        l.id === lastLine.id ? { ...l, kind: 'todo' as const, done: false } : l
      );
      updateLines(nextLines);
      setPendingFocusLineId(lastLine.id);
      return;
    }
    const newLine: NoteLine = {
      id: uid('line'),
      kind: 'todo',
      text: '',
      done: false,
    };
    updateLines([...note.lines, newLine]);
    setPendingFocusLineId(newLine.id);
  };

  const handleTrashClick = () => {
    const rect = cardRef.current?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width / 2 : note.x + note.width / 2;
    const cy = rect ? rect.top + rect.height / 2 : note.y + note.minHeight / 2;
    onTrashNote(note.id, cx, cy);
  };

  const isDragging = isDraggingLocal || isDraggingExternal;
  const todos = note.lines.filter((l) => l.kind === 'todo');
  const completedTodos = todos.filter((l) => l.done).length;

  let transformValue = `rotate(${note.rotation}deg)`;
  if (isDragging && isOverTrash) {
    transformValue = `scale(0.54) rotate(${note.rotation * 2.5 + 14}deg)`;
  } else if (isDragging) {
    transformValue = `scale(1.035) rotate(${(note.rotation * 0.35).toFixed(2)}deg)`;
  }

  const cardVars = {
    left: `${note.x}px`,
    top: `${note.y}px`,
    width: `${note.width}px`,
    minHeight: `${note.minHeight}px`,
    zIndex: isDragging ? 980 : note.zIndex,
    transform: transformValue,
    '--note-rot': `${note.rotation}deg`,
    '--note-paper': theme.paper,
    '--note-paper-bottom': theme.paperBottom,
    '--note-adhesive': theme.adhesive,
    '--note-curl': theme.curl,
    '--note-border': theme.border,
    '--note-ink': theme.ink,
    '--note-muted-ink': theme.mutedInk,
    '--note-checkbox-accent': theme.checkboxAccent,
    '--note-tape-color': theme.tapeColor,
  } as React.CSSProperties;

  return (
    <article
      ref={cardRef}
      className={`sticky-note ${isDragging ? 'is-dragging' : ''} ${
        isOverTrash ? 'is-over-trash' : ''
      } ${isDimmed ? 'is-dimmed' : ''} ${note.justTorn ? 'just-torn' : ''} ${
        openMenu !== 'none' ? 'is-menu-open' : ''
      }`}
      style={cardVars}
      onPointerDown={() => onBringToFront(note.id)}
      aria-label={note.title || '便签纸'}
    >
      {/* Translucent colorful washi tape holding the sticky note */}
      {note.pinned && (
        <button
          type="button"
          className="sticky-washi-tape"
          onClick={(e) => {
            e.stopPropagation();
            onUpdateNote(note.id, { pinned: false });
          }}
          title="撕掉和纸胶带"
          aria-label="已贴和纸胶带，点击揭掉"
        />
      )}

      {/* Hand-drawn die-cut vinyl doodle sticker on top-right corner */}
      {note.sticker && (
        <button
          type="button"
          className="sticky-sticker-badge"
          onClick={(e) => {
            e.stopPropagation();
            onBringToFront(note.id);
            setOpenMenu((prev) => (prev === 'sticker' ? 'none' : 'sticker'));
          }}
          title="点击更换或移除手绘贴纸"
          aria-label="更换贴纸"
        >
          <DoodleSticker id={note.sticker} size={36} />
        </button>
      )}

      {/* Top adhesive drag strip */}
      <div
        className="sticky-adhesive-bar"
        onPointerDown={handleDragPointerDown}
        onPointerMove={handleDragPointerMove}
        onPointerUp={handleDragPointerUp}
        onPointerCancel={handleDragPointerUp}
        title="按住拖动便签"
      >
        <div style={{ width: '24px' }} />

        <div className="sticky-bar-actions">
          <button
            type="button"
            className={`note-mini-btn ${note.pinned ? 'active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onUpdateNote(note.id, { pinned: !note.pinned });
            }}
            title={note.pinned ? '撕掉和纸胶带' : '贴一条和纸胶带'}
          >
            <Paperclip size={13} />
          </button>

          <button
            type="button"
            className={`note-mini-btn ${note.sticker ? 'active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenu((prev) => (prev === 'sticker' ? 'none' : 'sticker'));
            }}
            title="贴一枚手绘贴纸"
          >
            <Smile size={13} />
          </button>

          <button
            type="button"
            className="note-mini-btn"
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenu((prev) => (prev === 'color' ? 'none' : 'color'));
            }}
            title="换一张纸色"
          >
            <Palette size={13} />
          </button>

          <button
            type="button"
            className="note-mini-btn"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicateNote(note.id);
            }}
            title="再抄一张一样的"
          >
            <Copy size={13} />
          </button>

          <button
            type="button"
            className="note-mini-btn danger"
            onClick={(e) => {
              e.stopPropagation();
              handleTrashClick();
            }}
            title="揉成纸团丢进废纸篓"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {openMenu === 'color' && (
        <div
          className="note-color-popover"
          onPointerDown={(e) => e.stopPropagation()}
        >
          {COLOR_ORDER.map((colorId: NoteColorId) => {
            const c = NOTE_COLORS[colorId];
            return (
              <button
                key={colorId}
                type="button"
                className={`note-color-chip ${note.color === colorId ? 'selected' : ''}`}
                style={{ backgroundColor: c.paper }}
                title={c.name}
                onClick={() => {
                  onUpdateNote(note.id, { color: colorId, updatedAt: Date.now() });
                  setOpenMenu('none');
                }}
              />
            );
          })}
        </div>
      )}

      {openMenu === 'sticker' && (
        <div
          className="note-sticker-popover"
          onPointerDown={(e) => e.stopPropagation()}
          role="menu"
          aria-label="选择手绘贴纸"
        >
          {STICKER_ORDER.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className={`note-sticker-option ${note.sticker === id ? 'selected' : ''}`}
              title={label}
              onClick={() => {
                deskSound.playPaperDrop();
                onUpdateNote(note.id, {
                  sticker: id as StickerId,
                  updatedAt: Date.now(),
                });
                setOpenMenu('none');
              }}
            >
              <DoodleSticker id={id} size={28} />
            </button>
          ))}
          {note.sticker && (
            <button
              type="button"
              className="note-sticker-clear"
              onClick={() => {
                onUpdateNote(note.id, { sticker: null, updatedAt: Date.now() });
                setOpenMenu('none');
              }}
            >
              揭掉贴纸
            </button>
          )}
        </div>
      )}

      {/* Editable Title + Mixed Note & Todo Lines */}
      <div className="sticky-body">
        <input
          ref={titleInputRef}
          type="text"
          className="sticky-title-input"
          value={note.title}
          placeholder="写个标题..."
          onChange={(e) =>
            onUpdateNote(note.id, { title: e.target.value, updatedAt: Date.now() })
          }
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === 'Enter') {
              e.preventDefault();
              const firstLine = note.lines[0];
              if (firstLine) {
                setPendingFocusLineId(firstLine.id);
              }
            }
          }}
        />

        <div className="sticky-lines">
          {note.lines.map((line, index) => (
            <div key={line.id} className="sticky-line-row">
              {line.kind === 'todo' && (
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={line.done}
                  className={`sticky-checkbox-btn ${line.done ? 'checked' : ''}`}
                  onClick={() => handleToggleTodo(line.id)}
                  title={line.done ? '取消完成' : '勾选完成'}
                >
                  {line.done && <Check size={11} strokeWidth={3} />}
                </button>
              )}

              <div className="sticky-line-input-wrap">
                <AutoGrowTextarea
                  value={line.text}
                  placeholder={
                    line.kind === 'todo'
                      ? '待办事项...'
                      : index === 0
                        ? '随手写点什么，输入「- 」可加勾选框'
                        : ''
                  }
                  className={`sticky-line-textarea ${
                    line.kind === 'todo' && line.done ? 'is-done' : ''
                  }`}
                  inputRef={(el) => {
                    lineRefs.current[line.id] = el;
                  }}
                  onChange={(val) => handleLineTextChange(line.id, val)}
                  onKeyDown={(e) => handleLineKeyDown(e, line, index)}
                  onFocus={() => onBringToFront(note.id)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer + Bottom-right curled paper corner resize handle */}
      <div className="sticky-footer">
        <button
          type="button"
          className="sticky-add-todo-btn"
          onClick={handleAddTodoLine}
          title="新增一条可勾选的待办"
        >
          <CheckSquare size={12} />
          <span>加待办</span>
        </button>

        {todos.length > 0 && (
          <span
            className={`sticky-progress-badge ${
              completedTodos === todos.length ? 'all-done' : ''
            }`}
          >
            {completedTodos === todos.length
              ? `DONE ✓`
              : `${completedTodos}/${todos.length}`}
          </span>
        )}
      </div>

      <div
        className="sticky-corner-curl"
        onPointerDown={handleResizePointerDown}
        onPointerMove={handleResizePointerMove}
        onPointerUp={handleResizePointerUp}
        onPointerCancel={handleResizePointerUp}
        title="拖动折角调整便签尺寸"
      />
    </article>
  );
};
