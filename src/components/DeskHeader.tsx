import React from 'react';
import {
  HelpCircle,
  LayoutGrid,
  PlusSquare,
  Search,
  Timer,
  Type,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { COLOR_ORDER, NOTE_COLORS } from '../constants';
import { NoteColorId } from '../types';
import { FocusSummary, formatClock } from './FocusGadget';

export type FontPresetId = 'rounded' | 'cute' | 'heiti';

const FONT_PRESET_LABELS: Record<FontPresetId, string> = {
  rounded: '方圆体',
  cute: '快乐手写',
  heiti: '现代黑体',
};

interface DeskHeaderProps {
  pendingTodoCount: number;
  totalNoteCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  colorFilter: NoteColorId | null;
  onToggleColorFilter: (color: NoteColorId) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  fontPreset: FontPresetId;
  onCycleFontPreset: () => void;
  focusOpen: boolean;
  focusSummary: FocusSummary;
  onToggleFocusPanel: () => void;
  onTidyDesk: () => void;
  onOpenAddZone: () => void;
  showHelp: boolean;
  onToggleHelp: () => void;
  searchInputRef: React.RefObject<HTMLInputElement>;
}

function formatTodayLabel(): string {
  const now = new Date();
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return `${now.getMonth() + 1}月${now.getDate()}日 ${weekdays[now.getDay()]}`;
}

export const DeskHeader: React.FC<DeskHeaderProps> = ({
  pendingTodoCount,
  totalNoteCount,
  searchQuery,
  onSearchChange,
  colorFilter,
  onToggleColorFilter,
  soundEnabled,
  onToggleSound,
  fontPreset,
  onCycleFontPreset,
  focusOpen,
  focusSummary,
  onToggleFocusPanel,
  onTidyDesk,
  onOpenAddZone,
  showHelp,
  onToggleHelp,
  searchInputRef,
}) => {
  return (
    <header className="desk-topbar" aria-label="书桌工具栏">
      <div className="desk-topbar-group">
        <div className="desk-brand-pill">
          <span className="brand-mark" aria-hidden="true">
            纸
          </span>
          <span className="brand-title">案头</span>
          <span className="brand-divider" />
          <span className="brand-status">{formatTodayLabel()}</span>
          <span className="brand-divider" />
          <span className="brand-status">
            {pendingTodoCount > 0 ? (
              <>
                还剩 <strong>{pendingTodoCount}</strong> 项待办
              </>
            ) : totalNoteCount > 0 ? (
              <>待办已清空</>
            ) : (
              <>桌面很清爽</>
            )}
          </span>
        </div>
      </div>

      <div className="desk-topbar-group">
        <div className="desk-toolbar-pill">
          <div className="search-box">
            <Search size={13} color="#8a7662" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="找一张便签..."
              aria-label="搜索便签"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => onSearchChange('')}
                title="清空搜索"
              >
                <X size={12} />
              </button>
            )}
          </div>

          <div className="color-filter-group" role="group" aria-label="按纸色筛选">
            {COLOR_ORDER.map((colorId) => {
              const theme = NOTE_COLORS[colorId];
              const isActive = colorFilter === colorId;
              return (
                <button
                  key={colorId}
                  type="button"
                  className={`color-filter-dot ${isActive ? 'active' : ''}`}
                  style={{ backgroundColor: theme.paper }}
                  onClick={() => onToggleColorFilter(colorId)}
                  title={isActive ? `取消筛选「${theme.name}」` : `只看「${theme.name}」`}
                />
              );
            })}
          </div>

          <span className="brand-divider" />

          <button
            type="button"
            className={`tool-btn focus-header-pill-btn ${
              focusOpen || focusSummary.isRunning ? 'active' : ''
            }`}
            onClick={onToggleFocusPanel}
            title="展开或收起番茄钟与白噪音面板"
          >
            {focusSummary.isRunning ? (
              <span className="focus-live-dot" aria-hidden="true" />
            ) : (
              <Timer size={14} />
            )}
            <span>
              {focusSummary.isRunning
                ? formatClock(focusSummary.secondsLeft)
                : '番茄钟'}
            </span>
          </button>

          <button
            type="button"
            className="tool-btn"
            onClick={onCycleFontPreset}
            title="点击切换字体风格：方圆体 / 快乐手写 / 现代黑体"
          >
            <Type size={14} />
            <span>{FONT_PRESET_LABELS[fontPreset]}</span>
          </button>

          <button
            type="button"
            className="tool-btn"
            onClick={onTidyDesk}
            title="把各分区里的便签整齐排好"
          >
            <LayoutGrid size={14} />
            <span>整理桌面</span>
          </button>

          <button
            type="button"
            className="tool-btn"
            onClick={onOpenAddZone}
            title="在书桌上铺一块新的分区桌垫"
          >
            <PlusSquare size={14} />
            <span>新分区</span>
          </button>

          <button
            type="button"
            className={`tool-btn icon-only ${soundEnabled ? '' : 'active'}`}
            onClick={onToggleSound}
            title={soundEnabled ? '关闭纸张音效' : '开启纸张音效'}
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          <button
            type="button"
            className={`tool-btn icon-only ${showHelp ? 'active' : ''}`}
            onClick={onToggleHelp}
            title="快捷键与小技巧"
          >
            <HelpCircle size={15} />
          </button>
        </div>
      </div>
    </header>
  );
};
