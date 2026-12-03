import React from 'react';
import { SlidersHorizontal, Type, BookOpen, Trash2, RotateCcw } from 'lucide-react';

export default function SettingsView({
  settings,
  onUpdateSettings,
  onResetProgress,
  onClearCache,
}) {
  const isLight = settings.theme === 'light';

  const cardClass = isLight
    ? 'rounded-2xl bg-white border border-stone-200 divide-y divide-stone-100'
    : 'rounded-2xl bg-slate-900 border border-slate-800 divide-y divide-slate-800/80';

  const segWrapClass = isLight
    ? 'inline-flex p-1 rounded-xl bg-stone-100 border border-stone-200'
    : 'inline-flex p-1 rounded-xl bg-slate-950 border border-slate-800';

  const segBtn = (active) =>
    `px-3 py-1.5 rounded-lg text-xs font-medium transition ${
      active
        ? isLight
          ? 'bg-white text-slate-900 shadow-sm'
          : 'bg-slate-800 text-slate-100 shadow-sm'
        : isLight
        ? 'text-slate-500 hover:text-slate-800'
        : 'text-slate-400 hover:text-slate-200'
    }`;

  return (
    <div className="space-y-6">
      <div className="px-1">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-blue-500" />
          Settings
        </h2>
        <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
          Appearance, reading preferences, and offline storage
        </p>
      </div>

      {/* Appearance & Reading */}
      <div className="space-y-2">
        <h3 className={`px-1 text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
          <Type className="w-3.5 h-3.5" />
          Appearance &amp; Reading
        </h3>
        <section className={cardClass}>
          <div className="p-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium">Theme</div>
              <div className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Choose Dark or Light mode
              </div>
            </div>
            <div className={segWrapClass}>
              {['dark', 'light'].map((t) => (
                <button
                  key={t}
                  onClick={() => onUpdateSettings({ theme: t })}
                  className={`${segBtn((settings.theme || 'dark') === t)} capitalize`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium">Transliteration</div>
              <div className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Show Latin pronunciation when available
              </div>
            </div>
            <button
              onClick={() =>
                onUpdateSettings({ showTransliteration: !settings.showTransliteration })
              }
              className={`w-11 h-6 rounded-full transition p-0.5 flex items-center ${
                settings.showTransliteration
                  ? 'bg-blue-500 justify-end'
                  : isLight
                  ? 'bg-stone-300 justify-start'
                  : 'bg-slate-700 justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
            </button>
          </div>

          <div className="p-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium">Arabic Size</div>
              <div className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Adjust script readability
              </div>
            </div>
            <div className={segWrapClass}>
              {[
                { id: 'normal', label: 'S' },
                { id: 'large', label: 'M' },
                { id: 'xlarge', label: 'L' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => onUpdateSettings({ arabicSize: opt.id })}
                  className={segBtn(settings.arabicSize === opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Memorization (Hifz) */}
      <div className="space-y-2">
        <h3 className={`px-1 text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
          <BookOpen className="w-3.5 h-3.5" />
          Memorization (Hifz)
        </h3>
        <section className={cardClass}>
          <div className="p-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium">Masking Level</div>
              <div className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Default hidden words in Hifz mode
              </div>
            </div>
            <div className={segWrapClass}>
              {[25, 50, 75, 100].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => onUpdateSettings({ hifzLevel: lvl })}
                  className={segBtn(settings.hifzLevel === lvl)}
                >
                  {lvl}%
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Data & Storage */}
      <div className="space-y-2">
        <h3 className={`px-1 text-[11px] font-semibold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
          Data &amp; Storage
        </h3>
        <section className={cardClass}>
          <button
            onClick={onClearCache}
            className={`w-full p-4 text-sm flex items-center justify-between transition ${
              isLight ? 'hover:bg-stone-50 text-slate-800' : 'hover:bg-slate-800/40 text-slate-200'
            }`}
          >
            <span>Clear Offline Hadith Cache</span>
            <Trash2 className="w-4 h-4 text-slate-400" />
          </button>

          <button
            onClick={onResetProgress}
            className={`w-full p-4 text-sm flex items-center justify-between transition ${
              isLight ? 'hover:bg-red-50 text-red-600' : 'hover:bg-red-950/30 text-red-400'
            }`}
          >
            <span>Reset Memorization Progress</span>
            <RotateCcw className="w-4 h-4" />
          </button>
        </section>
      </div>
    </div>
  );
}
