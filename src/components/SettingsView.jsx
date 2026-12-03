import React from 'react';
import { Sliders, Type, Brain, Trash2, RotateCcw } from 'lucide-react';

export default function SettingsView({
  settings,
  onUpdateSettings,
  onResetProgress,
  onClearCache,
}) {
  return (
    <div className="space-y-5">
      <div className="px-1">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <Sliders className="w-5 h-5 text-sky-400" />
          Settings
        </h2>
        <p className="text-xs text-slate-400">
          Customize reading, transliteration, memorization, and offline storage
        </p>
      </div>

      {/* Reading & Display */}
      <section className="rounded-3xl bg-slate-900/90 border border-slate-800 p-5 space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-400 flex items-center gap-2">
          <Type className="w-4 h-4" />
          Reading &amp; Display
        </h3>

        <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-800/80">
          <div>
            <div className="text-sm font-medium text-slate-100">Appearance</div>
            <div className="text-xs text-slate-400">Switch between Dark and Light theme</div>
          </div>
          <div className="flex gap-1.5">
            {['dark', 'light'].map((t) => (
              <button
                key={t}
                onClick={() => onUpdateSettings({ theme: t })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border transition ${
                  (settings.theme || 'dark') === t
                    ? 'bg-blue-500 text-white border-blue-400'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-slate-100">Show Transliteration</div>
            <div className="text-xs text-slate-400">
              Display Latin pronunciation alongside Arabic (when available)
            </div>
          </div>
          <button
            onClick={() =>
              onUpdateSettings({ showTransliteration: !settings.showTransliteration })
            }
            className={`w-12 h-7 rounded-full transition p-1 flex items-center ${
              settings.showTransliteration ? 'bg-sky-500 justify-end' : 'bg-slate-700 justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white shadow" />
          </button>
        </div>

        <div className="pt-3 border-t border-slate-800/80">
          <div className="text-sm font-medium text-slate-100 mb-2">Arabic Font Size</div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'normal', label: 'Normal' },
              { id: 'large', label: 'Large' },
              { id: 'xlarge', label: 'Extra Large' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => onUpdateSettings({ arabicSize: opt.id })}
                className={`py-2 rounded-xl text-xs font-medium border transition ${
                  settings.arabicSize === opt.id
                    ? 'bg-sky-500 text-slate-950 border-sky-400 font-semibold'
                    : 'bg-slate-950/60 text-slate-300 border-slate-800 hover:border-sky-500/40'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Memorization (Hifz) */}
      <section className="rounded-3xl bg-slate-900/90 border border-slate-800 p-5 space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-400 flex items-center gap-2">
          <Brain className="w-4 h-4" />
          Memorization (Hifz)
        </h3>

        <div>
          <div className="text-sm font-medium text-slate-100 mb-2">
            Default Hifz Masking Level
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[25, 50, 75, 100].map((lvl) => (
              <button
                key={lvl}
                onClick={() => onUpdateSettings({ hifzLevel: lvl })}
                className={`py-2 rounded-xl text-xs font-medium border transition ${
                  settings.hifzLevel === lvl
                    ? 'bg-sky-500 text-slate-950 border-sky-400 font-semibold'
                    : 'bg-slate-950/60 text-slate-300 border-slate-800 hover:border-sky-500/40'
                }`}
              >
                {lvl}%
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Data & Storage */}
      <section className="rounded-3xl bg-slate-900/90 border border-slate-800 p-5 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Data &amp; Storage
        </h3>

        <button
          onClick={onClearCache}
          className="w-full py-2.5 px-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-sky-500/40 text-sm text-slate-200 flex items-center justify-between transition"
        >
          <span>Clear Offline Hadith Cache</span>
          <Trash2 className="w-4 h-4 text-slate-400" />
        </button>

        <button
          onClick={onResetProgress}
          className="w-full py-2.5 px-4 rounded-2xl bg-red-950/30 border border-red-900/50 hover:border-red-500/50 text-sm text-red-300 flex items-center justify-between transition"
        >
          <span>Reset Memorization Progress</span>
          <RotateCcw className="w-4 h-4 text-red-400" />
        </button>
      </section>
    </div>
  );
}
