import React, { useState, useEffect } from 'react';
import { X, Keyboard } from 'lucide-react';
import type { ModuleItem } from '../data/modules';

interface ModuleSettingsModalProps {
  module: ModuleItem;
  accentColor: string;
  onClose: () => void;
  onToggleEnabled: (id: string) => void;
  onUpdateSetting: (moduleId: string, key: string, value: number | boolean | string) => void;
  onUpdateKeybind: (moduleId: string, keybind: string | null) => void;
}

export function ModuleSettingsModal({
  module,
  accentColor,
  onClose,
  onToggleEnabled,
  onUpdateSetting,
  onUpdateKeybind,
}: ModuleSettingsModalProps) {
  const [binding, setBinding] = useState(false);

  useEffect(() => {
    if (!binding) return;
    const handleKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        onUpdateKeybind(module.id, null);
      } else if (e.code !== 'ShiftRight') {
        const label = e.key.length === 1 ? e.key.toUpperCase() : e.code.replace('Key', '');
        onUpdateKeybind(module.id, label);
      }
      setBinding(false);
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [binding, module.id, onUpdateKeybind]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border bg-[#12121a]/95 p-5 shadow-2xl"
        style={{
          borderColor: `${accentColor}55`,
          boxShadow: `0 20px 60px rgba(0,0,0,0.75), 0 0 30px ${accentColor}1f`,
          ['--accent-color' as string]: accentColor,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-3.5">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <span>{module.category}</span>
              <span aria-hidden="true">/</span>
              <span style={{ color: module.enabled ? accentColor : '#a1a1aa' }}>
                {module.enabled ? 'Включено' : 'Выключено'}
              </span>
            </div>
            <h3 className="mt-0.5 text-2xl font-bold tracking-wide text-white">
              {module.name}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              {module.description}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Закрити"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* Enable Toggle */}
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5">
            <span className="text-sm text-zinc-200">Стан модуля</span>
            <button
              onClick={() => onToggleEnabled(module.id)}
              className="rounded-lg border px-3 py-1 text-xs font-semibold transition"
              style={
                module.enabled
                  ? {
                      backgroundColor: `${accentColor}26`,
                      borderColor: accentColor,
                      color: '#ffffff',
                    }
                  : {
                      backgroundColor: 'rgba(255,255,255,0.04)',
                      borderColor: 'rgba(255,255,255,0.12)',
                      color: '#a1a1aa',
                    }
              }
            >
              {module.enabled ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Keybind Selector */}
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-sm text-zinc-200">
              <Keyboard className="h-4 w-4 text-zinc-400" />
              <span>Бінд клавіші</span>
            </div>
            <button
              onClick={() => setBinding(true)}
              className="rounded-lg border px-3 py-1 font-mono-code text-xs transition"
              style={
                binding
                  ? {
                      borderColor: accentColor,
                      backgroundColor: `${accentColor}26`,
                      color: '#ffffff',
                    }
                  : {
                      borderColor: 'rgba(255,255,255,0.15)',
                      backgroundColor: 'rgba(255,255,255,0.06)',
                      color: module.keybind ? accentColor : '#a1a1aa',
                    }
              }
            >
              {binding ? 'Натисни клавішу...' : module.keybind ?? 'NONE'}
            </button>
          </div>

          {/* Module Settings */}
          <div className="space-y-3.5 pt-1">
            {module.settings.map((setting) => {
              if (setting.type === 'toggle') {
                return (
                  <div
                    key={setting.key}
                    className="flex items-center justify-between px-1"
                  >
                    <span className="text-sm text-zinc-200">{setting.label}</span>
                    <button
                      onClick={() => onUpdateSetting(module.id, setting.key, !setting.value)}
                      className="relative h-6 w-11 rounded-full border transition-colors"
                      style={{
                        backgroundColor: setting.value ? `${accentColor}55` : 'rgba(255,255,255,0.08)',
                        borderColor: setting.value ? accentColor : 'rgba(255,255,255,0.15)',
                      }}
                    >
                      <span
                        className="absolute top-0.5 h-4 w-4 rounded-full transition-transform duration-150"
                        style={{
                          left: '2px',
                          transform: setting.value ? 'translateX(20px)' : 'translateX(0)',
                          backgroundColor: setting.value ? accentColor : '#71717a',
                        }}
                      />
                    </button>
                  </div>
                );
              }

              if (setting.type === 'slider') {
                return (
                  <div key={setting.key} className="space-y-1.5 px-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-zinc-200">{setting.label}</span>
                      <span
                        className="font-mono-code text-xs font-semibold tabular-nums"
                        style={{ color: accentColor }}
                      >
                        {setting.value}
                        {setting.unit ?? ''}
                      </span>
                    </div>
                    <input
                      type="range"
                      className="gui-slider w-full"
                      min={setting.min}
                      max={setting.max}
                      step={setting.step}
                      value={setting.value}
                      onChange={(e) =>
                        onUpdateSetting(module.id, setting.key, Number(e.target.value))
                      }
                    />
                  </div>
                );
              }

              return (
                <div key={setting.key} className="space-y-1.5 px-1">
                  <span className="text-sm text-zinc-200">{setting.label}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {setting.options.map((opt) => {
                      const active = setting.value === opt;
                      return (
                        <button
                          key={opt}
                          onClick={() => onUpdateSetting(module.id, setting.key, opt)}
                          className="rounded-lg border px-2.5 py-1 text-xs transition"
                          style={
                            active
                              ? {
                                  backgroundColor: `${accentColor}2b`,
                                  borderColor: accentColor,
                                  color: '#ffffff',
                                }
                              : {
                                  backgroundColor: 'rgba(255,255,255,0.04)',
                                  borderColor: 'rgba(255,255,255,0.1)',
                                  color: '#a1a1aa',
                                }
                          }
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
