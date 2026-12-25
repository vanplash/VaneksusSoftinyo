import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { ChevronRight, ChevronDown, Search, X } from 'lucide-react';
import {
  COLOR_PALETTE,
  INITIAL_MODULES,
  type ModuleCategory,
  type ModuleItem,
} from './data/modules';
import { ModuleSettingsModal } from './components/ModuleSettingsModal';

const STORAGE_KEY = 'vaneksus_softinyo_state_v1';

interface SavedState {
  modules: ModuleItem[];
  accentColor: string;
  rgbMode: boolean;
  hudVisible: boolean;
}

function loadSavedState(): SavedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    if (!Array.isArray(parsed.modules)) return null;
    return {
      modules: parsed.modules,
      accentColor: typeof parsed.accentColor === 'string' ? parsed.accentColor : '#9B5CFF',
      rgbMode: Boolean(parsed.rgbMode),
      hudVisible: parsed.hudVisible !== undefined ? Boolean(parsed.hudVisible) : true,
    };
  } catch {
    return null;
  }
}

function hslToHex(h: number, s: number, l: number): string {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const a = sNorm * Math.min(lNorm, 1 - lNorm);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = lNorm - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

export default function App() {
  const initial = useMemo(() => loadSavedState(), []);

  const [menuOpen, setMenuOpen] = useState(true);
  const [modules, setModules] = useState<ModuleItem[]>(() => initial?.modules ?? INITIAL_MODULES);
  const [accentColor, setAccentColor] = useState<string>(() => initial?.accentColor ?? '#9B5CFF');
  const [rgbMode, setRgbMode] = useState<boolean>(() => initial?.rgbMode ?? false);
  const [rgbHue, setRgbHue] = useState(268);
  const [hudVisible, setHudVisible] = useState<boolean>(() => initial?.hudVisible ?? true);
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredModuleId, setHoveredModuleId] = useState<string>('killaura');
  const [settingsModuleId, setSettingsModuleId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<Record<ModuleCategory, boolean>>({
    Combat: false,
    Movement: false,
    Render: false,
    Player: false,
  });
  const [copiedHex, setCopiedHex] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const effectiveColor = rgbMode ? hslToHex(rgbHue, 85, 65) : accentColor;

  // Persist user configuration in localStorage
  useEffect(() => {
    try {
      const payload: SavedState = {
        modules,
        accentColor,
        rgbMode,
        hudVisible,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [modules, accentColor, rgbMode, hudVisible]);

  // RGB accent cycle
  useEffect(() => {
    if (!rgbMode) return;
    const speedSetting = modules
      .find((m) => m.id === 'clientcolor')
      ?.settings.find((s) => s.key === 'rgbSpeed');
    const speed = speedSetting && speedSetting.type === 'slider' ? speedSetting.value : 4;
    const id = window.setInterval(() => {
      setRgbHue((h) => (h + speed * 0.8) % 360);
    }, 45);
    return () => window.clearInterval(id);
  }, [rgbMode, modules]);

  // Soft click feedback sound
  const playClick = useCallback((turningOn?: boolean) => {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new Ctx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const base = turningOn === undefined ? 520 : turningOn ? 640 : 410;
      osc.frequency.setValueAtTime(base, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(base * 0.72, ctx.currentTime + 0.045);
      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.045);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch {
      // Ignore audio failures
    }
  }, []);

  const toggleModule = useCallback(
    (id: string) => {
      setModules((prev) =>
        prev.map((m) => {
          if (m.id !== id) return m;
          const next = !m.enabled;
          playClick(next);
          return { ...m, enabled: next };
        })
      );
      setHoveredModuleId(id);
    },
    [playClick]
  );

  const updateSetting = useCallback(
    (moduleId: string, key: string, value: number | boolean | string) => {
      setModules((prev) =>
        prev.map((m) => {
          if (m.id !== moduleId) return m;
          return {
            ...m,
            settings: m.settings.map((s) => {
              if (s.key !== key) return s;
              if (s.type === 'slider' && typeof value === 'number') {
                return { ...s, value };
              }
              if (s.type === 'toggle' && typeof value === 'boolean') {
                return { ...s, value };
              }
              if (s.type === 'mode' && typeof value === 'string') {
                return { ...s, value };
              }
              return s;
            }),
          };
        })
      );
    },
    []
  );

  const updateKeybind = useCallback((moduleId: string, keybind: string | null) => {
    setModules((prev) =>
      prev.map((m) => (m.id === moduleId ? { ...m, keybind } : m))
    );
  }, []);

  // Global keyboard handler: Right Shift toggles ClickGUI; bound keys toggle modules
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (e.code === 'ShiftRight') {
        e.preventDefault();
        setSettingsModuleId(null);
        setMenuOpen((prev) => {
          playClick(!prev);
          return !prev;
        });
        return;
      }

      if (e.code === 'Escape' && settingsModuleId) {
        setSettingsModuleId(null);
        return;
      }

      if (isTyping || settingsModuleId) return;

      const pressed = e.key.length === 1 ? e.key.toUpperCase() : e.code.replace('Key', '');
      const matched = modules.find((m) => m.keybind && m.keybind.toUpperCase() === pressed);
      if (matched) {
        toggleModule(matched.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modules, settingsModuleId, toggleModule, playClick]);

  const enabledModules = useMemo(() => modules.filter((m) => m.enabled), [modules]);
  const enabledCount = enabledModules.length;

  const filterList = useCallback(
    (category: ModuleCategory, column?: 1 | 2) => {
      const q = searchQuery.trim().toLowerCase();
      return modules.filter((m) => {
        if (m.category !== category) return false;
        if (column && m.column !== column) return false;
        if (q && !m.name.toLowerCase().includes(q)) return false;
        return true;
      });
    },
    [modules, searchQuery]
  );

  const focusedModule = useMemo(
    () => modules.find((m) => m.id === hoveredModuleId) ?? modules[0],
    [modules, hoveredModuleId]
  );

  const settingsModule = useMemo(
    () => modules.find((m) => m.id === settingsModuleId) ?? null,
    [modules, settingsModuleId]
  );

  const hudModule = useMemo(() => modules.find((m) => m.id === 'hud'), [modules]);
  const hudEnabled = hudVisible && (hudModule?.enabled ?? true);
  const showWatermark = hudModule?.settings.find((s) => s.key === 'watermark')?.value ?? true;
  const showArrayList = hudModule?.settings.find((s) => s.key === 'arrayList')?.value ?? true;
  const showCoords = hudModule?.settings.find((s) => s.key === 'coords')?.value ?? true;

  const skyModule = useMemo(() => modules.find((m) => m.id === 'sky'), [modules]);
  const skyTime =
    skyModule?.enabled
      ? (skyModule.settings.find((s) => s.key === 'time')?.value as string) ?? 'Night'
      : 'Night';

  const backdropStyle = useMemo(() => {
    if (skyTime === 'Sunset') {
      return 'linear-gradient(180deg, #1b1533 0%, #3a224d 45%, #7c3b52 76%, #181320 100%)';
    }
    if (skyTime === 'Dawn') {
      return 'linear-gradient(180deg, #161d36 0%, #2a3559 48%, #524b75 78%, #121520 100%)';
    }
    if (skyTime === 'Day') {
      return 'linear-gradient(180deg, #1d3557 0%, #2e5682 48%, #48709b 78%, #141e2e 100%)';
    }
    return 'linear-gradient(180deg, #0b0d1b 0%, #14172b 48%, #221d38 78%, #0d0e16 100%)';
  }, [skyTime]);

  const handleCopyHex = () => {
    playClick();
    try {
      void navigator.clipboard.writeText(effectiveColor);
      setCopiedHex(true);
      window.setTimeout(() => setCopiedHex(false), 1400);
    } catch {
      // Ignore clipboard failures
    }
  };

  const renderCategoryRow = (mod: ModuleItem) => {
    const isActive = mod.enabled;
    const isFocused = hoveredModuleId === mod.id;
    return (
      <div
        key={mod.id}
        onMouseEnter={() => setHoveredModuleId(mod.id)}
        onContextMenu={(e) => {
          e.preventDefault();
          playClick();
          setHoveredModuleId(mod.id);
          setSettingsModuleId(mod.id);
        }}
        className="group flex h-[34px] items-center justify-between rounded-[9px] border px-2.5 text-[15px] transition-all duration-150"
        style={
          isActive
            ? {
                backgroundColor: `${effectiveColor}24`,
                borderColor: `${effectiveColor}80`,
                color: '#ffffff',
              }
            : isFocused
              ? {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                  color: '#f4f4f5',
                }
              : {
                  backgroundColor: 'transparent',
                  borderColor: 'transparent',
                  color: '#d4d4d8',
                }
        }
      >
        <button
          type="button"
          onClick={() => toggleModule(mod.id)}
          className="flex h-full flex-1 items-center gap-2 truncate text-left tracking-wide focus-visible:outline-none"
        >
          <span
            className="h-3.5 w-[2px] shrink-0 rounded-full transition-opacity"
            style={{
              backgroundColor: effectiveColor,
              opacity: isActive ? 1 : 0,
            }}
          />
          <span className="truncate">{mod.name}</span>
        </button>
        <button
          type="button"
          title="Налаштування (ПКМ)"
          onClick={(e) => {
            e.stopPropagation();
            playClick();
            setHoveredModuleId(mod.id);
            setSettingsModuleId(mod.id);
          }}
          className="ml-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition hover:bg-white/10 focus-visible:outline-none"
          style={{ color: isActive ? effectiveColor : '#71717a' }}
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  };

  const renderCategoryHeader = (category: ModuleCategory) => {
    const isCollapsed = collapsed[category];
    return (
      <button
        type="button"
        onClick={() => {
          playClick();
          setCollapsed((prev) => ({ ...prev, [category]: !prev[category] }));
        }}
        className="mb-2 flex w-full items-center justify-between border-b border-white/10 px-2 pb-2 text-left text-[17px] font-medium text-white transition hover:opacity-90"
      >
        <span className="flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: effectiveColor }}
          />
          <span>{category}</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 text-zinc-400 transition-transform duration-150 ${
            isCollapsed ? '-rotate-90' : ''
          }`}
        />
      </button>
    );
  };

  return (
    <div
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden p-4 md:p-6"
      style={{
        background: backdropStyle,
        ['--accent-color' as string]: effectiveColor,
      }}
    >
      {/* Subtle blocky night horizon silhouette */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(1.5px 1.5px at 14% 18%, #fff, transparent), radial-gradient(1px 1px at 28% 34%, #fff, transparent), radial-gradient(1.5px 1.5px at 66% 14%, #fff, transparent), radial-gradient(1px 1px at 82% 28%, #fff, transparent), radial-gradient(1.5px 1.5px at 46% 24%, #fff, transparent), radial-gradient(1px 1px at 91% 12%, #fff, transparent), radial-gradient(1px 1px at 8% 42%, #fff, transparent), radial-gradient(1px 1px at 56% 40%, #fff, transparent)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-44 opacity-35"
          style={{
            background:
              'linear-gradient(180deg, transparent 0%, #0b0c12 100%)',
          }}
        />
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-32 w-full opacity-55"
        >
          <path
            d="M0 160V96h64V80h96V64h80v16h112v16h96V72h128V56h96v24h112v16h128V68h88v12h120v16h112V80h104v16h144v64H0Z"
            fill="#0a0b11"
          />
          <path
            d="M0 160v-42h88v-14h104v14h120v-18h140v18h112v-10h136v14h128v-20h144v20h124v-12h168v12h176v42H0Z"
            fill="#0f111a"
          />
        </svg>
      </div>

      {/* Live HUD Overlay preview (toggled via HUD button) */}
      {hudEnabled && (
        <>
          {showWatermark && (
            <div className="pointer-events-none fixed left-4 top-4 z-10 flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#0d0d14]/75 px-3 py-1.5 backdrop-blur-md">
              <div className="h-6 w-6 shrink-0 overflow-hidden vaneksus-hex-clip">
                {!logoError ? (
                  <img
                    src="/assets/aistudio/image_6ef1bc99.png"
                    alt="Vaneksus Softinyo"
                    className="h-full w-full scale-110 object-cover"
                    onError={() => setLogoError(true)}
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center text-xs font-bold text-white"
                    style={{ backgroundColor: effectiveColor }}
                  >
                    V
                  </div>
                )}
              </div>
              <span
                className="text-sm font-bold tracking-wider"
                style={{ color: effectiveColor }}
              >
                Vaneksus Softinyo
              </span>
              <span className="text-xs text-zinc-400">·</span>
              <span className="font-mono-code text-[11px] tabular-nums text-zinc-300">
                1.21.11
              </span>
            </div>
          )}

          {showArrayList && !menuOpen && (
            <div className="pointer-events-none fixed right-4 top-4 z-10 flex flex-col items-end gap-1">
              {[...enabledModules]
                .sort((a, b) => b.name.length - a.name.length)
                .map((m) => (
                  <div
                    key={m.id}
                    className="rounded-md border border-white/10 bg-[#0d0d14]/70 px-2.5 py-0.5 text-sm tracking-wide text-white backdrop-blur-sm"
                    style={{
                      borderRightWidth: '2px',
                      borderRightColor: effectiveColor,
                    }}
                  >
                    {m.name}
                  </div>
                ))}
            </div>
          )}

          {showCoords && !menuOpen && (
            <div className="pointer-events-none fixed bottom-4 left-4 z-10 rounded-lg border border-white/10 bg-[#0d0d14]/70 px-3 py-1 font-mono-code text-xs tabular-nums text-zinc-300 backdrop-blur-sm">
              XYZ <span style={{ color: effectiveColor }}>124.5</span> /{' '}
              <span style={{ color: effectiveColor }}>68.0</span> /{' '}
              <span style={{ color: effectiveColor }}>-312.8</span>
            </div>
          )}
        </>
      )}

      {/* Subtle reopen trigger when menu is closed via Right Shift */}
      {!menuOpen && (
        <div className="relative z-20 flex flex-col items-center gap-4 text-center">
          <div className="h-24 w-24 animate-float-slow overflow-hidden vaneksus-hex-clip drop-shadow-[0_0_25px_rgba(155,92,255,0.45)]">
            {!logoError ? (
              <img
                src="/assets/aistudio/image_6ef1bc99.png"
                alt="Vaneksus Softinyo"
                className="h-full w-full scale-105 object-cover"
                onError={() => setLogoError(true)}
              />
            ) : (
              <div
                className="flex h-full w-full items-center justify-center text-4xl font-bold text-white"
                style={{ backgroundColor: effectiveColor }}
              >
                V
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              playClick(true);
              setMenuOpen(true);
            }}
            className="rounded-xl border px-5 py-2.5 text-sm font-medium text-white backdrop-blur-md transition hover:scale-[1.02]"
            style={{
              backgroundColor: 'rgba(13, 13, 20, 0.8)',
              borderColor: `${effectiveColor}80`,
              boxShadow: `0 0 24px ${effectiveColor}28`,
            }}
          >
            Відкрити меню (Right Shift)
          </button>
        </div>
      )}

      {/* Main ClickGUI Window — faithful layout to reference screenshot */}
      {menuOpen && (
        <div className="relative z-20 flex w-full max-w-[1160px] flex-col gap-3">
          {/* Top Info Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 px-2 text-[17px] tracking-wide">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-1">
              <span
                className="text-[20px] font-bold tracking-wider"
                style={{ color: effectiveColor }}
              >
                Vaneksus Softinyo
              </span>
              <span className="flex items-center gap-3 text-zinc-200">
                <span>SOLO</span>
                <span className="text-zinc-500">/</span>
                <span className="tabular-nums">{enabledCount} ON</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[15px] text-zinc-200">
              <span>
                <span className="text-zinc-400">ЛКМ</span> Вкл / выкл
              </span>
              <span>
                <span className="text-zinc-400">ПКМ</span> Настройки
              </span>
              <button
                type="button"
                onClick={() => {
                  playClick(false);
                  setMenuOpen(false);
                }}
                className="rounded-lg border border-white/15 bg-black/35 px-2.5 py-0.5 text-xs text-zinc-300 transition hover:border-white/30 hover:text-white"
              >
                Right Shift
              </button>
            </div>
          </div>

          {/* 5-Panel Main Grid: PREVIEW | Combat | Movement | Render | Player (2-col) */}
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-[190px_190px_190px_190px_1fr]">
            {/* PREVIEW Panel with Vaneksus Logo instead of 3D Character */}
            <div className="flex flex-col rounded-[20px] border border-white/10 bg-[#0d0d13]/82 p-4 shadow-2xl backdrop-blur-md">
              <div className="mb-3 text-center text-[15px] tracking-wider text-zinc-100">
                PREVIEW
              </div>

              <div className="relative flex min-h-[270px] flex-1 flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/30 p-3">
                <div
                  className="pointer-events-none absolute inset-0 rounded-2xl opacity-30"
                  style={{
                    background: `radial-gradient(circle at 50% 48%, ${effectiveColor}55 0%, transparent 65%)`,
                  }}
                />
                <div
                  className="relative z-10 h-32 w-32 animate-float-slow overflow-hidden vaneksus-hex-clip"
                  style={{
                    filter: `drop-shadow(0 0 18px ${effectiveColor}70)`,
                  }}
                >
                  {!logoError ? (
                    <img
                      src="/assets/aistudio/image_6ef1bc99.png"
                      alt="Vaneksus Softinyo logo"
                      className="h-full w-full scale-105 object-cover"
                      onError={() => setLogoError(true)}
                    />
                  ) : (
                    <div
                      className="flex h-full w-full items-center justify-center text-5xl font-bold text-white"
                      style={{ backgroundColor: effectiveColor }}
                    >
                      V
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-3 text-center leading-tight">
                <div
                  className="text-[17px] font-semibold tracking-wide"
                  style={{ color: effectiveColor }}
                >
                  Vaneksus
                </div>
                <div className="text-[12px] tracking-wider text-zinc-400">
                  Softinyo
                </div>
              </div>
            </div>

            {/* Combat Column */}
            <div className="flex flex-col rounded-[20px] border border-white/10 bg-[#0d0d13]/82 p-3.5 shadow-2xl backdrop-blur-md">
              {renderCategoryHeader('Combat')}
              {!collapsed.Combat && (
                <div className="gui-scroll flex max-h-[372px] flex-col gap-0.5 overflow-y-auto pr-0.5">
                  {filterList('Combat').map(renderCategoryRow)}
                </div>
              )}
            </div>

            {/* Movement Column */}
            <div className="flex flex-col rounded-[20px] border border-white/10 bg-[#0d0d13]/82 p-3.5 shadow-2xl backdrop-blur-md">
              {renderCategoryHeader('Movement')}
              {!collapsed.Movement && (
                <div className="gui-scroll flex max-h-[372px] flex-col gap-0.5 overflow-y-auto pr-0.5">
                  {filterList('Movement').map(renderCategoryRow)}
                </div>
              )}
            </div>

            {/* Render Column */}
            <div className="flex flex-col rounded-[20px] border border-white/10 bg-[#0d0d13]/82 p-3.5 shadow-2xl backdrop-blur-md">
              {renderCategoryHeader('Render')}
              {!collapsed.Render && (
                <div className="gui-scroll flex max-h-[372px] flex-col gap-0.5 overflow-y-auto pr-0.5">
                  {filterList('Render').map(renderCategoryRow)}
                </div>
              )}
            </div>

            {/* Player Column (wide 2 sub-columns matching reference screenshot) */}
            <div className="flex flex-col rounded-[20px] border border-white/10 bg-[#0d0d13]/82 p-3.5 shadow-2xl backdrop-blur-md md:col-span-2 lg:col-span-1">
              {renderCategoryHeader('Player')}
              {!collapsed.Player && (
                <div className="gui-scroll grid max-h-[372px] grid-cols-1 gap-x-2.5 gap-y-0.5 overflow-y-auto pr-0.5 sm:grid-cols-2">
                  <div className="flex flex-col gap-0.5">
                    {filterList('Player', 1).map(renderCategoryRow)}
                  </div>
                  <div className="flex flex-col gap-0.5 border-white/10 sm:border-l sm:pl-2.5">
                    {filterList('Player', 2).map(renderCategoryRow)}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Control Strip */}
          <div className="mt-1 flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-center gap-3">
              {/* Search Box */}
              <div className="relative flex h-[44px] w-full max-w-[250px] items-center rounded-[14px] border border-white/10 bg-[#0d0d13]/85 px-3.5 backdrop-blur-md">
                <Search className="mr-2 h-4 w-4 shrink-0 text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Поиск..."
                  className="w-full bg-transparent text-[15px] text-white placeholder-zinc-400 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Очистити пошук"
                    onClick={() => setSearchQuery('')}
                    className="ml-1 text-zinc-400 transition hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Color Swatches Pill */}
              <div className="flex h-[44px] items-center gap-2 rounded-[14px] border border-white/10 bg-[#0d0d13]/85 px-3.5 backdrop-blur-md">
                {COLOR_PALETTE.map((swatch) => {
                  const selected = !rgbMode && accentColor.toUpperCase() === swatch.hex;
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      title={swatch.name}
                      onClick={() => {
                        playClick();
                        setRgbMode(false);
                        setAccentColor(swatch.hex);
                      }}
                      className="h-5 w-5 rounded-full transition-transform hover:scale-110 focus-visible:outline-none"
                      style={{
                        backgroundColor: swatch.hex,
                        boxShadow: selected
                          ? '0 0 0 2px #0d0d13, 0 0 0 3.5px #ffffff'
                          : 'none',
                        transform: selected ? 'scale(1.1)' : undefined,
                      }}
                    />
                  );
                })}
              </div>

              {/* Active Hex Chip */}
              <button
                type="button"
                onClick={handleCopyHex}
                className="flex h-[44px] items-center gap-2 rounded-[14px] border px-4 font-mono-code text-[15px] font-semibold tracking-wide transition hover:brightness-110"
                style={{
                  backgroundColor: effectiveColor,
                  borderColor: effectiveColor,
                  color: '#111116',
                }}
              >
                <span>{copiedHex ? 'COPIED' : effectiveColor}</span>
                <ChevronRight className="h-4 w-4" />
              </button>

              {/* RGB Mode Toggle */}
              <button
                type="button"
                onClick={() => {
                  playClick(!rgbMode);
                  setRgbMode((prev) => !prev);
                }}
                className="flex h-[44px] items-center rounded-[14px] border px-3.5 text-[15px] font-semibold tracking-wide transition"
                style={
                  rgbMode
                    ? {
                        backgroundColor: `${effectiveColor}2b`,
                        borderColor: effectiveColor,
                        color: '#ffffff',
                      }
                    : {
                        backgroundColor: 'rgba(13, 13, 19, 0.85)',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        color: '#e4e4e7',
                      }
                }
              >
                RGB
              </button>

              {/* HUD Toggle Button */}
              <button
                type="button"
                onClick={() => {
                  playClick(!hudVisible);
                  setHudVisible((prev) => !prev);
                }}
                className="flex h-[44px] items-center gap-1.5 rounded-[14px] border px-4 text-[15px] font-medium tracking-wide transition"
                style={
                  hudVisible
                    ? {
                        backgroundColor: 'rgba(13, 13, 19, 0.92)',
                        borderColor: `${effectiveColor}80`,
                        color: '#ffffff',
                      }
                    : {
                        backgroundColor: 'rgba(13, 13, 19, 0.85)',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        color: '#a1a1aa',
                      }
                }
              >
                <span>HUD</span>
                <ChevronRight className="h-4 w-4" style={{ color: hudVisible ? effectiveColor : '#71717a' }} />
              </button>
            </div>

            {/* Live hovered/selected module status line under search */}
            <div className="flex items-center justify-start px-2 text-[14px] tracking-wide lg:pl-[124px]">
              {focusedModule && (
                <div className="flex items-center gap-3">
                  <span className="text-zinc-200">{focusedModule.name}</span>
                  <span className="text-zinc-500">/</span>
                  <span style={{ color: focusedModule.enabled ? effectiveColor : '#a1a1aa' }}>
                    {focusedModule.enabled ? 'Включено' : 'Выключено'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Subtle Minecraft-style Hotbar decoration at bottom center */}
          <div className="pointer-events-none mx-auto mt-1 hidden grid-cols-9 gap-0.5 rounded-md border border-white/15 bg-black/45 p-0.5 opacity-60 sm:grid">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div
                key={idx}
                className="h-8 w-8 rounded-[3px] border border-white/10 bg-white/5"
                style={
                  idx === 0
                    ? {
                        borderColor: effectiveColor,
                        backgroundColor: `${effectiveColor}20`,
                      }
                    : undefined
                }
              />
            ))}
          </div>
        </div>
      )}

      {/* Bottom Quote & Photo Card */}
      <div
        className="relative z-20 mt-6 flex w-full max-w-[780px] flex-col items-center gap-4 rounded-[20px] border border-white/10 bg-[#0d0d13]/82 p-4 shadow-2xl backdrop-blur-md sm:flex-row sm:gap-5 sm:p-5"
        style={{
          borderColor: `${effectiveColor}40`,
        }}
      >
        <div className="w-full shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-black/40 sm:w-44">
          <img
            src="/assets/aistudio/virus_kaka_4d333970.jpg"
            alt="Vaneksus Softinyo meme"
            className="aspect-[3/4] w-full object-cover"
          />
        </div>
        <div className="flex flex-1 flex-col items-center gap-2 text-center sm:items-start sm:text-left">
          <p className="text-[20px] leading-snug tracking-wide text-white sm:text-[22px]">
            «Ехх,я не крутий поцик но з ванексус софітінью я стану потужним окаком»
          </p>
          <span
            className="text-sm tracking-wider"
            style={{ color: effectiveColor }}
          >
            Vaneksus Softinyo
          </span>
        </div>
      </div>

      {/* Right-Click (ПКМ) Module Settings Modal */}
      {settingsModule && (
        <ModuleSettingsModal
          module={settingsModule}
          accentColor={effectiveColor}
          onClose={() => setSettingsModuleId(null)}
          onToggleEnabled={toggleModule}
          onUpdateSetting={updateSetting}
          onUpdateKeybind={updateKeybind}
        />
      )}
    </div>
  );
}
