import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  CloudRain,
  Coffee,
  Flame,
  GripHorizontal,
  Link2,
  LucideIcon,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Volume1,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { ambientSound, AmbientTrackId } from '../utils/ambientSound';
import { deskSound } from '../utils/sound';

export type PomodoroMode = 'focus' | 'short' | 'long';

const MODE_CONFIG: Record<PomodoroMode, { label: string; minutes: number; accent: string }> = {
  focus: { label: '专注', minutes: 25, accent: '#F25022' },
  short: { label: '短休', minutes: 5, accent: '#10B981' },
  long: { label: '长休', minutes: 15, accent: '#3B82F6' },
};

const TRACK_OPTIONS: { id: AmbientTrackId; label: string; Icon: LucideIcon }[] = [
  { id: 'rain', label: '细雨', Icon: CloudRain },
  { id: 'fire', label: '壁炉', Icon: Flame },
  { id: 'wind', label: '微风', Icon: Wind },
  { id: 'cafe', label: '咖啡馆', Icon: Coffee },
  { id: 'white', label: '柔白噪', Icon: Radio },
];

const STORAGE_POMO_KEY = 'antou_craft_pomo_stats_v1';

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function loadTodayPomodoros(): number {
  try {
    const raw = localStorage.getItem(STORAGE_POMO_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { date: string; count: number };
    return parsed.date === todayKey() ? parsed.count : 0;
  } catch {
    return 0;
  }
}

export function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface FocusSummary {
  isRunning: boolean;
  secondsLeft: number;
  mode: PomodoroMode;
  activeTrackCount: number;
}

interface FocusGadgetProps {
  visible: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onSummaryChange: (summary: FocusSummary) => void;
  onNotify: (msg: string) => void;
}

export const FocusGadget: React.FC<FocusGadgetProps> = ({
  visible,
  collapsed,
  onToggleCollapse,
  onSummaryChange,
  onNotify,
}) => {
  const [mode, setMode] = useState<PomodoroMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(MODE_CONFIG.focus.minutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completedToday, setCompletedToday] = useState<number>(() => loadTodayPomodoros());

  // White noise mixer state
  const [activeTracks, setActiveTracks] = useState<AmbientTrackId[]>([]);
  const [preferredTracks, setPreferredTracks] = useState<AmbientTrackId[]>(['rain']);
  const [volume, setVolume] = useState<number>(0.55);
  const [linkAudioWithTimer, setLinkAudioWithTimer] = useState<boolean>(true);

  // Optional free dragging offset from default bottom-center resting spot
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const totalDuration = MODE_CONFIG[mode].minutes * 60;
  const progress = Math.max(0, Math.min(1, 1 - secondsLeft / totalDuration));

  // Sync audio engine with active tracks & volume
  useEffect(() => {
    ambientSound.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    ambientSound.syncTracks(activeTracks);
  }, [activeTracks]);

  // Stop ambient audio on unmount
  useEffect(() => {
    return () => {
      ambientSound.stopAll();
    };
  }, []);

  // Push live summary up to header pill
  useEffect(() => {
    onSummaryChange({
      isRunning,
      secondsLeft,
      mode,
      activeTrackCount: activeTracks.length,
    });
  }, [isRunning, secondsLeft, mode, activeTracks.length, onSummaryChange]);

  // Persist daily completed pomodoros
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_POMO_KEY,
        JSON.stringify({ date: todayKey(), count: completedToday })
      );
    } catch {
      // ignore
    }
  }, [completedToday]);

  // Countdown tick interval
  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setIsRunning(false);
          ambientSound.playCompleteChime();

          if (mode === 'focus') {
            setCompletedToday((c) => c + 1);
            onNotify('这一轮专注完成啦！喝口水休息 5 分钟吧');
            if (linkAudioWithTimer) {
              setActiveTracks([]);
            }
            setMode('short');
            return MODE_CONFIG.short.minutes * 60;
          } else {
            onNotify('休息结束，准备好开启下一轮专注了吗？');
            setMode('focus');
            return MODE_CONFIG.focus.minutes * 60;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, mode, linkAudioWithTimer, onNotify]);

  // Update browser tab title when timer is actively running
  useEffect(() => {
    if (isRunning) {
      document.title = `${formatClock(secondsLeft)} · ${MODE_CONFIG[mode].label} - 案头`;
    } else {
      document.title = '案头 · 书桌便签待办';
    }
    return () => {
      document.title = '案头 · 书桌便签待办';
    };
  }, [isRunning, secondsLeft, mode]);

  const handleSelectMode = (nextMode: PomodoroMode) => {
    deskSound.playPenTick(false);
    setIsRunning(false);
    setMode(nextMode);
    setSecondsLeft(MODE_CONFIG[nextMode].minutes * 60);
  };

  const handleToggleRun = () => {
    deskSound.playPenTick(!isRunning);
    if (!isRunning) {
      setIsRunning(true);
      if (linkAudioWithTimer && mode === 'focus' && activeTracks.length === 0) {
        const toPlay = preferredTracks.length > 0 ? preferredTracks : (['rain'] as AmbientTrackId[]);
        setActiveTracks(toPlay);
      }
    } else {
      setIsRunning(false);
      if (linkAudioWithTimer && activeTracks.length > 0) {
        setActiveTracks([]);
      }
    }
  };

  const handleReset = () => {
    deskSound.playPaperDrop();
    setIsRunning(false);
    setSecondsLeft(MODE_CONFIG[mode].minutes * 60);
  };

  const handleToggleTrack = (id: AmbientTrackId) => {
    deskSound.playPenTick(true);
    setActiveTracks((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((t) => t !== id) : [...prev, id];
      if (next.length > 0) {
        setPreferredTracks(next);
      }
      return next;
    });
  };

  const handleDragPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, input')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: dragOffset.x,
      origY: dragOffset.y,
    };
  };

  const handleDragPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    if (!state) return;
    setDragOffset({
      x: state.origX + (e.clientX - state.startX),
      y: state.origY + (e.clientY - state.startY),
    });
  };

  const handleDragPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
  };

  if (!visible) return null;

  const ringRadius = 21;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progress);
  const accentColor = MODE_CONFIG[mode].accent;
  const isPlayingNoise = activeTracks.length > 0 && volume > 0;

  // Compact docked mini pill
  if (collapsed) {
    return (
      <section
        className="focus-gadget-mini"
        style={{
          transform: `translate3d(calc(-50% + ${dragOffset.x}px), ${dragOffset.y}px, 0)`,
        }}
        aria-label="番茄钟与白噪音迷你栏"
      >
        <span className="focus-mini-dot" style={{ backgroundColor: accentColor }} />
        <span className="focus-mini-time">{formatClock(secondsLeft)}</span>
        <button
          type="button"
          className="focus-mini-play-btn"
          onClick={handleToggleRun}
          title={isRunning ? '暂停计时' : '开始专注'}
        >
          {isRunning ? <Pause size={12} /> : <Play size={12} />}
        </button>

        <span className="focus-mini-divider" />

        <div className="focus-mini-noise-status">
          <div className={`sound-bars ${isPlayingNoise ? 'playing' : ''}`} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <span>
            {activeTracks.length > 0
              ? activeTracks
                  .map((id) => TRACK_OPTIONS.find((t) => t.id === id)?.label)
                  .join('+')
              : '白噪音已停'}
          </span>
        </div>

        <button
          type="button"
          className="focus-icon-btn"
          onClick={onToggleCollapse}
          title="展开番茄钟与白噪音面板"
        >
          <ChevronUp size={14} />
        </button>
      </section>
    );
  }

  return (
    <section
      className="focus-gadget-deck"
      style={{
        transform: `translate3d(calc(-50% + ${dragOffset.x}px), ${dragOffset.y}px, 0)`,
      }}
      aria-label="番茄钟与白噪音控制台"
    >
      {/* Subtle studio top grip strip */}
      <div
        className="focus-deck-grip"
        onPointerDown={handleDragPointerDown}
        onPointerMove={handleDragPointerMove}
        onPointerUp={handleDragPointerUp}
        onPointerCancel={handleDragPointerUp}
        title="按住可把番茄钟小电台拖到书桌任意位置"
      >
        <div className="focus-deck-grip-left">
          <GripHorizontal size={13} />
          <span className="braun-speaker-dots" aria-hidden="true" />
          <span className="focus-deck-badge">FOCUS · 01</span>
          {completedToday > 0 && (
            <span className="focus-pomo-tally" title="今日已完成番茄轮次">
              {completedToday} DONE
            </span>
          )}
        </div>

        <div className="focus-deck-grip-right">
          <button
            type="button"
            className={`focus-link-btn ${linkAudioWithTimer ? 'active' : ''}`}
            onClick={() => setLinkAudioWithTimer((prev) => !prev)}
            title="开启后：开始专注时自动播放白噪音，暂停或结束时自动淡出"
          >
            <Link2 size={11} />
            <span>随专注联动</span>
          </button>

          <button
            type="button"
            className="focus-icon-btn"
            onClick={onToggleCollapse}
            title="收起为迷你条"
          >
            <ChevronDown size={14} />
          </button>
        </div>
      </div>

      {/* Main horizontal bento body: Left Pomodoro Timer | Right White Noise Mixer */}
      <div className="focus-deck-body">
        {/* Left: Pomodoro Timer */}
        <div className="focus-pomo-pane">
          <div className="focus-dial-wrap">
            <svg viewBox="0 0 52 52" width="52" height="52" className="focus-dial-svg">
              <circle
                cx="26"
                cy="26"
                r={ringRadius}
                fill="#FFFFFF"
                stroke="rgba(30, 30, 28, 0.14)"
                strokeWidth="4"
              />
              <circle
                cx="26"
                cy="26"
                r={ringRadius}
                fill="none"
                stroke={accentColor}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                transform="rotate(-90 26 26)"
                style={{ transition: 'stroke-dashoffset 0.35s ease, stroke 0.25s ease' }}
              />
            </svg>
            <span className="focus-dial-center-label">{MODE_CONFIG[mode].label}</span>
          </div>

          <div className="focus-pomo-controls">
            <div className="focus-mode-tabs" role="tablist" aria-label="计时模式">
              {(['focus', 'short', 'long'] as PomodoroMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  className={`focus-mode-tab ${mode === m ? 'active' : ''}`}
                  onClick={() => handleSelectMode(m)}
                >
                  {MODE_CONFIG[m].label} {MODE_CONFIG[m].minutes}m
                </button>
              ))}
            </div>

            <div className="focus-time-action-row">
              <span className="focus-clock-readout">{formatClock(secondsLeft)}</span>

              <button
                type="button"
                className={`focus-primary-btn ${isRunning ? 'running' : ''}`}
                onClick={handleToggleRun}
              >
                {isRunning ? (
                  <>
                    <Pause size={12} />
                    <span>暂停</span>
                  </>
                ) : (
                  <>
                    <Play size={12} />
                    <span>开始</span>
                  </>
                )}
              </button>

              <button
                type="button"
                className="focus-reset-btn"
                onClick={handleReset}
                title="重置当前计时"
              >
                <RotateCcw size={13} />
              </button>
            </div>
          </div>
        </div>

        <div className="focus-deck-divider" aria-hidden="true" />

        {/* Right: White Noise Pocket Mixer */}
        <div className="focus-noise-pane">
          <div className="focus-noise-header">
            <div className="focus-noise-title">
              <div className={`sound-bars ${isPlayingNoise ? 'playing' : ''}`} aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <span>白噪音 · 支持多轨混音</span>
            </div>

            <div className="focus-volume-wrap">
              <button
                type="button"
                className="focus-icon-btn"
                onClick={() => setVolume((v) => (v > 0 ? 0 : 0.55))}
                title={volume > 0 ? '静音白噪音' : '恢复音量'}
              >
                {volume === 0 ? (
                  <VolumeX size={13} />
                ) : volume < 0.45 ? (
                  <Volume1 size={13} />
                ) : (
                  <Volume2 size={13} />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="focus-volume-slider"
                aria-label="白噪音音量"
              />
            </div>
          </div>

          <div className="focus-track-grid" role="group" aria-label="选择白噪音场景">
            {TRACK_OPTIONS.map(({ id, label, Icon }) => {
              const isOn = activeTracks.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isOn}
                  className={`focus-track-chip ${isOn ? 'active' : ''}`}
                  onClick={() => handleToggleTrack(id)}
                >
                  <Icon size={13} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
