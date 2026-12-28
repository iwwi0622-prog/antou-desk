import React from 'react';
import { RotateCcw, Trash2, X } from 'lucide-react';
import { NOTE_COLORS } from '../constants';
import { TrashedNote } from '../types';

interface WasteBasketProps {
  basketRef: React.RefObject<HTMLButtonElement>;
  trashedNotes: TrashedNote[];
  isActiveDrop: boolean;
  justSwallowed: boolean;
  isOpen: boolean;
  onToggleOpen: () => void;
  onRestoreNote: (noteId: string) => void;
  onDeleteForever: (noteId: string) => void;
  onEmptyTrash: () => void;
}

const BALL_POSITIONS = [
  { left: '19px', top: '26px', rotate: '-18deg' },
  { left: '46px', top: '20px', rotate: '24deg' },
  { left: '28px', top: '48px', rotate: '12deg' },
  { left: '50px', top: '44px', rotate: '-30deg' },
];

export const WasteBasket: React.FC<WasteBasketProps> = ({
  basketRef,
  trashedNotes,
  isActiveDrop,
  justSwallowed,
  isOpen,
  onToggleOpen,
  onRestoreNote,
  onDeleteForever,
  onEmptyTrash,
}) => {
  const visibleBalls = trashedNotes.slice(0, 4);

  return (
    <div className="wastebasket-dock">
      {isOpen && (
        <div className="trash-popover" role="dialog" aria-label="废纸篓">
          <div className="trash-popover-header">
            <span className="trash-popover-title">纸篓里的纸团 ({trashedNotes.length})</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {trashedNotes.length > 0 && (
                <button
                  type="button"
                  className="trash-action-btn danger"
                  onClick={onEmptyTrash}
                >
                  清空
                </button>
              )}
              <button
                type="button"
                className="note-mini-btn"
                onClick={onToggleOpen}
                title="关闭"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          <div className="trash-popover-list">
            {trashedNotes.length === 0 ? (
              <div className="trash-empty">
                纸篓是空的。把完成的便签拖到这里，就会揉成纸团丢进来。
              </div>
            ) : (
              trashedNotes.map(({ note }) => {
                const theme = NOTE_COLORS[note.color] ?? NOTE_COLORS.yellow;
                const preview = note.lines
                  .map((l) => l.text.trim())
                  .filter(Boolean)
                  .join(' / ');
                return (
                  <div
                    key={note.id}
                    className="trash-item-card"
                    style={{ backgroundColor: theme.paper }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="trash-item-title">
                        {note.title.trim() || '无标题便签'}
                      </div>
                      {preview && <div className="trash-item-preview">{preview}</div>}
                    </div>
                    <div className="trash-item-actions">
                      <button
                        type="button"
                        className="trash-action-btn"
                        onClick={() => onRestoreNote(note.id)}
                        title="抚平放回桌面"
                      >
                        <RotateCcw size={12} />
                        <span>抚平</span>
                      </button>
                      <button
                        type="button"
                        className="trash-action-btn danger"
                        onClick={() => onDeleteForever(note.id)}
                        title="彻底删除"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      <button
        ref={basketRef}
        type="button"
        className={`wastebasket-btn ${isActiveDrop ? 'is-active-drop' : ''} ${
          justSwallowed ? 'just-swallowed' : ''
        }`}
        onClick={onToggleOpen}
        title="把便签拖到这里揉成纸团丢掉，点击可打开纸篓"
        aria-label={`废纸篓，内有 ${trashedNotes.length} 张纸团`}
      >
        {visibleBalls.map((item, idx) => {
          const pos = BALL_POSITIONS[idx];
          const theme = NOTE_COLORS[item.note.color] ?? NOTE_COLORS.yellow;
          return (
            <span
              key={item.note.id}
              className="bin-paper-ball"
              style={{
                left: pos.left,
                top: pos.top,
                transform: `rotate(${pos.rotate})`,
                backgroundColor: theme.paper,
              }}
            />
          );
        })}

        <span className="wastebasket-label">
          <Trash2 size={18} />
          <span>{isActiveDrop ? '松手丢入' : '废纸篓'}</span>
        </span>

        {trashedNotes.length > 0 && (
          <span className="wastebasket-count-pill">{trashedNotes.length}</span>
        )}
      </button>
    </div>
  );
};
