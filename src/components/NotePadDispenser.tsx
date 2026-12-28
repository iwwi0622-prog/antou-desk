import React, { useRef } from 'react';
import { StickyNote as StickyIcon } from 'lucide-react';
import { COLOR_ORDER, NOTE_COLORS } from '../constants';
import { NoteColorId } from '../types';

interface NotePadDispenserProps {
  selectedColor: NoteColorId;
  onSelectColor: (color: NoteColorId) => void;
  onClickTearNote: (color: NoteColorId) => void;
  onStartDragTearNote: (color: NoteColorId, clientX: number, clientY: number) => void;
}

export const NotePadDispenser: React.FC<NotePadDispenserProps> = ({
  selectedColor,
  onSelectColor,
  onClickTearNote,
  onStartDragTearNote,
}) => {
  const theme = NOTE_COLORS[selectedColor];
  const pressRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    dragStarted: boolean;
  }>({ active: false, startX: 0, startY: 0, dragStarted: false });

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    pressRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      dragStarted: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const state = pressRef.current;
    if (!state.active || state.dragStarted) return;
    const dist = Math.hypot(e.clientX - state.startX, e.clientY - state.startY);
    if (dist > 8) {
      state.dragStarted = true;
      state.active = false;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      onStartDragTearNote(selectedColor, e.clientX, e.clientY);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const state = pressRef.current;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (state.active && !state.dragStarted) {
      onClickTearNote(selectedColor);
    }
    pressRef.current = { active: false, startX: 0, startY: 0, dragStarted: false };
  };

  const padVars = {
    '--pad-paper': theme.paper,
    '--pad-paper-bottom': theme.paperBottom,
    '--pad-adhesive': theme.adhesive,
    '--pad-curl': theme.curl,
    '--pad-border': theme.border,
    '--pad-ink': theme.ink,
    '--pad-muted': theme.mutedInk,
  } as React.CSSProperties;

  return (
    <div className="notepad-dock" aria-label="便签纸本">
      <div className="notepad-color-tabs" role="radiogroup" aria-label="选择新便签颜色">
        {COLOR_ORDER.map((colorId) => {
          const swatch = NOTE_COLORS[colorId];
          const isActive = colorId === selectedColor;
          return (
            <button
              key={colorId}
              type="button"
              role="radio"
              aria-checked={isActive}
              className={`notepad-tab-btn ${isActive ? 'active' : ''}`}
              style={{ backgroundColor: swatch.paper }}
              onClick={() => onSelectColor(colorId)}
              title={swatch.name}
            />
          );
        })}
      </div>

      <button
        type="button"
        className="notepad-stack-btn"
        style={padVars}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          pressRef.current.active = false;
        }}
        title="点击撕一张新便签，或直接按住拖到桌面上"
      >
        <div className="notepad-stack-adhesive" />
        <div className="notepad-stack-content">
          <div className="notepad-stack-label">
            <StickyIcon size={14} />
            <span>撕一张便签</span>
          </div>
          <div className="notepad-stack-hint">点击或拖到桌上</div>
        </div>
        <div className="notepad-stack-curl" />
      </button>
    </div>
  );
};
