import React, { useRef, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { ZONE_STYLES } from '../constants';
import { DeskZone } from '../types';

interface DeskZoneMatProps {
  zone: DeskZone;
  noteCount: number;
  pendingCount: number;
  isDropTarget: boolean;
  onUpdateZone: (id: string, patch: Partial<DeskZone>) => void;
  onDeleteZone: (id: string) => void;
}

export const DeskZoneMat: React.FC<DeskZoneMatProps> = ({
  zone,
  noteCount,
  pendingCount,
  isDropTarget,
  onUpdateZone,
  onDeleteZone,
}) => {
  const palette = ZONE_STYLES[zone.style] ?? ZONE_STYLES.paper;
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(zone.title);

  const dragRef = useRef<{
    mode: 'move' | 'resize';
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, input')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      mode: 'move',
      startX: e.clientX,
      startY: e.clientY,
      origX: zone.x,
      origY: zone.y,
      origW: zone.width,
      origH: zone.height,
    };
  };

  const handleHeaderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    if (!state || state.mode !== 'move') return;
    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;
    onUpdateZone(zone.id, {
      x: Math.max(24, state.origX + dx),
      y: Math.max(72, state.origY + dy),
    });
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      dragRef.current = null;
    }
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      mode: 'resize',
      startX: e.clientX,
      startY: e.clientY,
      origX: zone.x,
      origY: zone.y,
      origW: zone.width,
      origH: zone.height,
    };
  };

  const handleResizePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    if (!state || state.mode !== 'resize') return;
    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;
    onUpdateZone(zone.id, {
      width: Math.max(260, state.origW + dx),
      height: Math.max(180, state.origH + dy),
    });
  };

  const commitTitle = () => {
    const trimmed = draftTitle.trim();
    if (trimmed) {
      onUpdateZone(zone.id, { title: trimmed });
    } else {
      setDraftTitle(zone.title);
    }
    setEditingTitle(false);
  };

  const styleVars = {
    left: `${zone.x}px`,
    top: `${zone.y}px`,
    width: `${zone.width}px`,
    height: `${zone.height}px`,
    backgroundColor: palette.bg,
    '--zone-border': palette.border,
    '--zone-label': palette.label,
    '--zone-sub-label': palette.subLabel,
    '--zone-badge-bg': palette.badgeBg,
    '--zone-tape-bg': palette.tapeBg,
    '--zone-glow': palette.glow,
  } as React.CSSProperties;

  return (
    <section
      className={`desk-zone-mat pattern-${palette.pattern} ${
        isDropTarget ? 'is-drop-target' : ''
      }`}
      style={styleVars}
      aria-label={`分区纸板：${zone.title}`}
    >
      {/* Translucent masking tape holding the sheet down on the cutting mat */}
      <div className="zone-masking-tape" aria-hidden="true" />

      <div
        className="desk-zone-header"
        onPointerDown={handleHeaderPointerDown}
        onPointerMove={handleHeaderPointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <div className="desk-zone-title-wrap">
          {editingTitle ? (
            <input
              className="desk-zone-title-input"
              value={draftTitle}
              autoFocus
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitTitle();
                if (e.key === 'Escape') {
                  setDraftTitle(zone.title);
                  setEditingTitle(false);
                }
              }}
            />
          ) : (
            <h2
              className="desk-zone-title"
              onDoubleClick={() => {
                setDraftTitle(zone.title);
                setEditingTitle(true);
              }}
              title="双击可重命名分区"
            >
              {zone.title}
            </h2>
          )}
          {zone.subtitle && <span className="desk-zone-subtitle">{zone.subtitle}</span>}
        </div>

        <div className="desk-zone-meta">
          <span className="desk-zone-count">
            {noteCount === 0
              ? '空着'
              : pendingCount > 0
                ? `${noteCount} 张 · ${pendingCount} 项待办`
                : `${noteCount} 张`}
          </span>

          <button
            type="button"
            className="desk-zone-action-btn"
            onClick={() => {
              setDraftTitle(zone.title);
              setEditingTitle(true);
            }}
            title="重命名分区"
          >
            <Pencil size={13} />
          </button>

          {!zone.builtIn && (
            <button
              type="button"
              className="desk-zone-action-btn"
              onClick={() => onDeleteZone(zone.id)}
              title="撤掉这张纸板（便签会留在切割垫上）"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>

      <div
        className="desk-zone-resize-handle"
        onPointerDown={handleResizePointerDown}
        onPointerMove={handleResizePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        title="拖动调整纸板大小"
      />
    </section>
  );
};
