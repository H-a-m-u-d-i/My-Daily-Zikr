import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpen, Utensils, Sun, Sunrise, Moon, Home, Compass,
  Shuffle, CheckCircle2, Circle, Eye, EyeOff, RotateCcw, Search,
  Smartphone, ChevronRight, Library, SlidersHorizontal, Loader2,
  Bookmark, BookmarkCheck, X
} from 'lucide-react';
import { CATEGORIES, AZKAR_DATA } from './data/azkar';
import { fetchDynamicZikrHadiths, fetchRandomHadith } from './services/hadithApi';
import HadithCollections from './components/HadithCollections';
import SettingsView from './components/SettingsView';

const ICON_MAP = {
  Sparkles: BookOpen,
  Utensils,
  Sun,
  Sunrise,
  Moon,
  Home,
  HeartHandshake: Compass,
};

const EXTRA_CATEGORIES = [
  { id: 'invocations', name: 'Bukhari Invocations', icon: 'BookOpen' },
];

function getTimeOfDay() {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 12) return 'morning';
  if (hour >= 15 && hour < 19) return 'evening';
  if (hour >= 20 || hour < 4) return 'night';
  return 'any';
}

export default function App() {
  const [activeTab, setActiveTab] = useState('zikr'); // 'zikr' | 'collections' | 'hifz' | 'bookmarks' | 'settings'
  const [hifzFilter, setHifzFilter] = useState('all'); // 'all' | 'learning' | 'memorized'
  const [activeZikrModal, setActiveZikrModal] = useState(null);

  const [settings, setSettings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('daily_zikr_settings') || 'null') || {
        showTransliteration: false,
        arabicSize: 'large',
        hifzLevel: 50,
      };
    } catch {
      return { showTransliteration: false, arabicSize: 'large', hifzLevel: 50 };
    }
  });

  const [savedHadiths, setSavedHadiths] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('daily_zikr_saved_hadiths') || '[]');
    } catch {
      return [];
    }
  });

  const [dynamicZikr, setDynamicZikr] = useState([]);
  const [loadingDynamic, setLoadingDynamic] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Mastery map: { [id]: 'learning' | 'memorized' }
  const [masteryMap, setMasteryMap] = useState(() => {
    try {
      const legacy = JSON.parse(localStorage.getItem('daily_zikr_memorized') || '[]');
      const saved = JSON.parse(localStorage.getItem('daily_zikr_mastery') || 'null');
      if (saved) return saved;
      const initial = {};
      legacy.forEach(id => { initial[id] = 'memorized'; });
      return initial;
    } catch {
      return {};
    }
  });

  const [counts, setCounts] = useState({});
  const [hifzMode, setHifzMode] = useState(false);
  const [revealedWords, setRevealedWords] = useState({});
  const [widgetFlip, setWidgetFlip] = useState(false);
  const [widgetIndex, setWidgetIndex] = useState(0);
  const [randomWidgetHadith, setRandomWidgetHadith] = useState(null);
  const [loadingRandomWidget, setLoadingRandomWidget] = useState(false);

  const loadRandomWidgetHadith = async () => {
    setLoadingRandomWidget(true);
    try {
      const item = await fetchRandomHadith();
      if (item) setRandomWidgetHadith(item);
      else setWidgetIndex(i => i + 1);
    } catch {
      setWidgetIndex(i => i + 1);
    } finally {
      setLoadingRandomWidget(false);
    }
  };

  useEffect(() => {
    localStorage.setItem('daily_zikr_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('daily_zikr_mastery', JSON.stringify(masteryMap));
  }, [masteryMap]);

  useEffect(() => {
    localStorage.setItem('daily_zikr_saved_hadiths', JSON.stringify(savedHadiths));
  }, [savedHadiths]);

  // Lock background scroll when modal is open + handle Android/browser back button
  useEffect(() => {
    document.body.style.overflow = activeZikrModal ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [activeZikrModal]);

  useEffect(() => {
    const onPopState = () => {
      if (activeZikrModal) {
        setActiveZikrModal(null);
      } else if (activeTab !== 'zikr') {
        setActiveTab('zikr');
      }
    };
    window.addEventListener('popstate', onPopState);
    const CapApp = window.Capacitor?.Plugins?.App;
    let capListener;
    if (CapApp) {
      capListener = CapApp.addListener('backButton', ({ canGoBack }) => {
        if (canGoBack) {
          window.history.back();
        } else if (activeTab !== 'zikr' || activeZikrModal) {
          onPopState();
        } else {
          CapApp.exitApp();
        }
      });
    }
    return () => {
      window.removeEventListener('popstate', onPopState);
      if (capListener && typeof capListener.then === 'function') {
        capListener.then(h => h.remove()).catch(() => {});
      }
    };
  }, [activeZikrModal, activeTab]);

  const openZikrModal = (item) => {
    window.history.pushState({ modal: true }, '');
    setActiveZikrModal(item);
  };

  const switchTab = (tabId) => {
    if (tabId !== activeTab) {
      window.history.pushState({ tab: tabId }, '');
      window.scrollTo({ top: 0, behavior: 'instant' });
      setActiveTab(tabId);
    }
  };

  useEffect(() => {
    let mounted = true;
    setLoadingDynamic(true);
    fetchDynamicZikrHadiths()
      .then((items) => {
        if (mounted) setDynamicZikr(items);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoadingDynamic(false);
      });
    return () => { mounted = false; };
  }, []);

  const updateSettings = (patch) => {
    setSettings(prev => ({ ...prev, ...patch }));
  };

  const toggleSaveHadith = (hadith) => {
    setSavedHadiths(prev =>
      prev.some(h => h.id === hadith.id)
        ? prev.filter(h => h.id !== hadith.id)
        : [{ ...hadith, category: 'saved', timeOfDay: 'any', repeat: 1, narrator: 'Bookmarked Hadith' }, ...prev]
    );
  };

  const allAzkar = useMemo(() => {
    return [...savedHadiths, ...dynamicZikr, ...AZKAR_DATA];
  }, [savedHadiths, dynamicZikr]);

  const timeOfDay = getTimeOfDay();

  const widgetPool = useMemo(() => {
    const unmemorized = allAzkar.filter(item => masteryMap[item.id] !== 'memorized');
    const pool = unmemorized.length > 0 ? unmemorized : allAzkar;
    const timeMatched = pool.filter(item => item.timeOfDay === timeOfDay || item.timeOfDay === 'any');
    return timeMatched.length > 0 ? timeMatched : pool;
  }, [allAzkar, masteryMap, timeOfDay]);

  const currentWidgetZikr = randomWidgetHadith || widgetPool[widgetIndex % widgetPool.length] || allAzkar[0];

  const filteredAzkar = useMemo(() => {
    return allAzkar.filter(item => {
      const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch = !q ||
        item.title.toLowerCase().includes(q) ||
        item.translation.toLowerCase().includes(q) ||
        (item.transliteration || '').toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [allAzkar, selectedCategory, searchQuery]);

  const hifzItems = useMemo(() => {
    return allAzkar.filter(item => {
      const status = masteryMap[item.id];
      if (!status) return false;
      if (hifzFilter === 'all') return true;
      return status === hifzFilter;
    });
  }, [allAzkar, masteryMap, hifzFilter]);

  const cycleMastery = (id) => {
    setMasteryMap(prev => {
      const cur = prev[id];
      const next = !cur ? 'learning' : cur === 'learning' ? 'memorized' : undefined;
      const copy = { ...prev };
      if (next) copy[id] = next;
      else delete copy[id];
      return copy;
    });
  };

  const incrementCount = (id, target) => {
    setCounts(prev => {
      const next = (prev[id] || 0) + 1;
      return { ...prev, [id]: next > target ? 0 : next };
    });
  };

  const shouldMaskWord = (idx, level) => {
    if (level === 100) return true;
    if (level === 75) return idx % 4 !== 0;
    if (level === 50) return idx % 2 === 1;
    if (level === 25) return idx % 4 === 3;
    return false;
  };

  const renderInteractiveWords = (text, itemId, isArabic = false) => {
    if (!hifzMode) return text;
    const words = text.split(/\s+/);
    return (
      <span className="inline-flex flex-wrap gap-x-1.5 gap-y-1">
        {words.map((word, idx) => {
          const key = `${itemId}-${isArabic ? 'ar' : 'tr'}-${idx}`;
          const masked = shouldMaskWord(idx, settings.hifzLevel) && !revealedWords[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => setRevealedWords(r => ({ ...r, [key]: !r[key] }))}
              className={`rounded-md px-1 transition ${
                masked
                  ? 'bg-slate-800 text-transparent border border-sky-500/40 select-none'
                  : 'hover:bg-slate-800'
              }`}
            >
              {word}
            </button>
          );
        })}
      </span>
    );
  };

  const arabicSizeClass =
    settings.arabicSize === 'xlarge'
      ? 'text-3xl sm:text-4xl'
      : settings.arabicSize === 'large'
      ? 'text-2xl sm:text-3xl'
      : 'text-xl sm:text-2xl';

  const memorizedCount = Object.values(masteryMap).filter(v => v === 'memorized').length;
  const learningCount = Object.values(masteryMap).filter(v => v === 'learning').length;
  const allCategories = [...CATEGORIES, ...EXTRA_CATEGORIES];

  const isLight = settings.theme === 'light';

  return (
    <div className={`min-h-screen pb-24 transition-colors ${isLight ? 'theme-light bg-stone-100 text-slate-900' : 'bg-slate-950 text-slate-100'}`}>
      {/* Top Header */}
      <header className={`sticky top-0 z-20 backdrop-blur-md border-b ${isLight ? 'bg-white/90 border-stone-200' : 'bg-slate-950/90 border-slate-800'}`}>
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${isLight ? 'bg-stone-100 border-stone-200' : 'bg-slate-900 border-slate-800'}`}>
              <BookOpen className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight tracking-tight">
                Daily Zikr
              </h1>
              <p className="text-xs text-blue-500">Sahih Hadith &amp; Azkar</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => updateSettings({ theme: isLight ? 'dark' : 'light' })}
              title="Toggle Light/Dark Theme"
              className={`p-2 rounded-xl border transition ${isLight ? 'bg-stone-100 border-stone-200 text-slate-700' : 'bg-slate-900 border-slate-800 text-slate-300'}`}
            >
              {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
            <div className="text-right">
              <div className={`text-[11px] uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Memorized</div>
              <div className="text-sm font-semibold text-blue-500">
                {memorizedCount} / {allAzkar.length}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-5 space-y-6">
        {activeTab === 'collections' ? (
          <HadithCollections
            savedHadiths={savedHadiths}
            onToggleSaveHadith={toggleSaveHadith}
          />
        ) : activeTab === 'hifz' ? (
          /* Dedicated Hifz Management Section */
          <div className="space-y-6">
            <div className="px-1">
              <h2 className="text-lg font-bold">Hifz Management</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Track your memorization progress and review items you are learning
              </p>
            </div>

            {/* Clean Progress Summary Card */}
            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Overall Mastery</span>
                <span className="font-semibold text-blue-400">
                  {allAzkar.length > 0 ? Math.round((memorizedCount / allAzkar.length) * 100) : 0}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden flex">
                <div
                  className="bg-blue-500 transition-all"
                  style={{ width: `${allAzkar.length > 0 ? (memorizedCount / allAzkar.length) * 100 : 0}%` }}
                />
                <div
                  className="bg-amber-400/80 transition-all"
                  style={{ width: `${allAzkar.length > 0 ? (learningCount / allAzkar.length) * 100 : 0}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-3 pt-1 text-center">
                <div>
                  <div className="text-xl font-bold text-blue-400">{memorizedCount}</div>
                  <div className="text-[11px] text-slate-400">Memorized</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-amber-400">{learningCount}</div>
                  <div className="text-[11px] text-slate-400">Learning</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-slate-200">{allAzkar.length}</div>
                  <div className="text-[11px] text-slate-400">Total Pool</div>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              {[
                { id: 'all', label: 'All Tracked' },
                { id: 'learning', label: 'Learning' },
                { id: 'memorized', label: 'Memorized' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setHifzFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                    hifzFilter === tab.id
                      ? 'bg-blue-500/15 text-blue-400 border-blue-400/50'
                      : 'bg-transparent text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {hifzItems.length === 0 ? (
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-8 text-center text-sm text-slate-400">
                No items marked as Learning or Memorized yet. Tap &ldquo;Mark Learning&rdquo; on any Zikr to start tracking.
              </div>
            ) : (
              <div className="space-y-2.5">
                {hifzItems.map(item => (
                  <div
                    key={item.id}
                    onClick={() => openZikrModal(item)}
                    className="cursor-pointer rounded-2xl bg-slate-900 border border-slate-800 hover:border-sky-500/50 p-4 flex items-center justify-between gap-3 transition"
                  >
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm text-slate-100 truncate">{item.title}</h3>
                      <p className="text-xs text-slate-400 truncate mt-0.5">{item.translation}</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        cycleMastery(item.id);
                      }}
                      className={`shrink-0 px-3 py-1 rounded-lg text-xs font-medium border ${
                        masteryMap[item.id] === 'memorized'
                          ? 'bg-sky-500/15 text-sky-400 border-sky-500/30'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {masteryMap[item.id] === 'memorized' ? 'Memorized' : 'Learning'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : activeTab === 'bookmarks' ? (
          /* Dedicated Bookmarks Section */
          <div className="space-y-4">
            <div className="px-1">
              <h2 className="text-lg font-bold text-slate-100">Bookmarks</h2>
              <p className="text-xs text-slate-400">
                Hadiths you saved from the classical collections
              </p>
            </div>

            {savedHadiths.length === 0 ? (
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-8 text-center text-sm text-slate-400">
                No bookmarked hadiths yet. Open <strong className="text-slate-200">Hadith Books</strong> and tap the bookmark icon on any hadith.
              </div>
            ) : (
              <div className="space-y-2.5">
                {savedHadiths.map(item => (
                  <div
                    key={item.id}
                    onClick={() => openZikrModal(item)}
                    className="cursor-pointer rounded-2xl bg-slate-900 border border-slate-800 hover:border-sky-500/50 p-4 space-y-2 transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-sky-400">{item.title}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSaveHadith(item);
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 text-sky-400 hover:text-red-400 transition"
                        title="Remove Bookmark"
                      >
                        <BookmarkCheck className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-slate-300 line-clamp-2">{item.translation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : activeTab === 'settings' ? (
          <SettingsView
            settings={settings}
            onUpdateSettings={updateSettings}
            onResetProgress={() => {
              setMasteryMap({});
              setRevealedWords({});
            }}
            onClearCache={() => {
              Object.keys(localStorage)
                .filter(k => k.startsWith('hadith_'))
                .forEach(k => localStorage.removeItem(k));
              alert('Offline Hadith cache cleared.');
            }}
          />
        ) : (
          <>
            {/* Flat Samsung One UI Widget Card (No Preview Title) */}
            {currentWidgetZikr && (
              <section aria-label="Daily Zikr Card">
                <div
                  onClick={() => openZikrModal(currentWidgetZikr)}
                  className="cursor-pointer rounded-2xl bg-slate-900 text-slate-100 p-4 border border-slate-800 hover:border-blue-400/40 transition"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-800 text-blue-300">
                      {currentWidgetZikr.title}
                    </span>
                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={loadRandomWidgetHadith}
                        title="Random Hadith from All Collections"
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                      >
                        {loadingRandomWidget ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Shuffle className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => cycleMastery(currentWidgetZikr.id)}
                        title="Cycle Mastery"
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                      >
                        {masteryMap[currentWidgetZikr.id] === 'memorized' ? (
                          <CheckCircle2 className="w-4 h-4 text-blue-400" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {!widgetFlip ? (
                    <p className="font-arabic text-xl leading-relaxed text-right text-slate-100 line-clamp-2" dir="rtl">
                      {currentWidgetZikr.arabic}
                    </p>
                  ) : (
                    <p className="text-sm leading-relaxed text-slate-200 line-clamp-2">
                      “{currentWidgetZikr.translation}”
                    </p>
                  )}

                  <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                    <span>{currentWidgetZikr.source}</span>
                    <span className="text-blue-400">Tap for full view →</span>
                  </div>
                </div>
              </section>
            )}

            {/* Search Bar */}
            <section>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search hadith, occasion, or source..."
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:border-blue-500 ${
                    isLight
                      ? 'bg-white border-stone-200 text-slate-900 placeholder:text-slate-400'
                      : 'bg-slate-900 border-slate-800 text-slate-100 placeholder:text-slate-500'
                  }`}
                />
              </div>
            </section>

            {/* Modern Minimal Categories */}
            <section className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {allCategories.map(cat => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition border ${
                      active
                        ? 'bg-blue-500/15 text-blue-400 border-blue-400/50'
                        : 'bg-transparent text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </section>

            {loadingDynamic && (
              <div className="flex items-center gap-2 text-xs text-sky-400 px-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Loading authentic invocations from Sahih al-Bukhari &amp; Al-Adab Al-Mufrad...
              </div>
            )}

            {/* Compact Azkar List (Click to open full view + inline Tasbih counter) */}
            <section className="space-y-2.5">
              {filteredAzkar.map(item => {
                const mastery = masteryMap[item.id];
                const currentCount = counts[item.id] || 0;
                const isDone = item.repeat > 1 && currentCount >= item.repeat;

                return (
                  <div
                    key={item.id}
                    onClick={() => openZikrModal(item)}
                    className="cursor-pointer rounded-2xl bg-slate-900 p-4 border border-slate-800 hover:border-slate-700 transition space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="font-semibold text-slate-100 text-sm truncate">
                        {item.title}
                      </h2>
                      <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                        {item.repeat > 1 && (
                          <button
                            onClick={() => incrementCount(item.id, item.repeat)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                              isDone
                                ? 'bg-blue-500/20 text-blue-300 border-blue-400/40'
                                : 'bg-slate-800 text-slate-200 border-slate-700 hover:border-blue-400/50'
                            }`}
                          >
                            {currentCount} / {item.repeat}
                          </button>
                        )}
                        <button
                          onClick={() => cycleMastery(item.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                            mastery === 'memorized'
                              ? 'bg-slate-800 text-blue-300 border-blue-400/30'
                              : mastery === 'learning'
                              ? 'bg-slate-800 text-amber-300 border-amber-400/30'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                        >
                          {mastery === 'memorized'
                            ? 'Memorized'
                            : mastery === 'learning'
                            ? 'Learning'
                            : 'Track'}
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed">
                      {item.translation}
                    </p>

                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{item.source}</span>
                      <span>{item.grade}</span>
                    </div>
                  </div>
                );
              })}
            </section>
          </>
        )}
      </main>

      {/* Full Zikr / Hadith Reader Modal */}
      {activeZikrModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActiveZikrModal(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-slate-100 text-base">{activeZikrModal.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {activeZikrModal.source} • <span className="text-sky-400">{activeZikrModal.grade}</span>
                </p>
              </div>
              <button
                onClick={() => setActiveZikrModal(null)}
                className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeZikrModal.arabic && (
              <p
                className={`font-arabic ${arabicSizeClass} leading-loose text-right text-slate-50`}
                dir="rtl"
              >
                {renderInteractiveWords(activeZikrModal.arabic, activeZikrModal.id, true)}
              </p>
            )}

            {settings.showTransliteration && activeZikrModal.transliteration && (
              <div className="bg-slate-950 rounded-xl p-3.5 border border-slate-800">
                <p className="text-sm text-sky-300 leading-relaxed">
                  {renderInteractiveWords(activeZikrModal.transliteration, activeZikrModal.id, false)}
                </p>
              </div>
            )}

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed whitespace-pre-line">
              {activeZikrModal.translation}
            </p>

            {activeZikrModal.benefit && (
              <p className="text-xs text-sky-300 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5">
                <strong>Virtue:</strong> {activeZikrModal.benefit}
              </p>
            )}

            <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => cycleMastery(activeZikrModal.id)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 text-blue-300 text-xs font-semibold hover:bg-slate-700 transition"
                >
                  Status: {masteryMap[activeZikrModal.id] || 'Untracked'}
                </button>
                <button
                  onClick={() => {
                    setHifzMode(h => !h);
                    setRevealedWords({});
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 ${
                    hifzMode
                      ? 'bg-blue-500/15 border-blue-400/40 text-blue-300'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  {hifzMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  Hifz {hifzMode ? 'ON' : 'OFF'}
                </button>
              </div>

              {activeZikrModal.repeat > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => incrementCount(activeZikrModal.id, activeZikrModal.repeat)}
                    className="px-5 py-2.5 rounded-xl bg-blue-500 text-white text-sm font-semibold hover:bg-blue-400 active:scale-95 transition flex items-center gap-2"
                  >
                    Tap to Count: {counts[activeZikrModal.id] || 0} / {activeZikrModal.repeat}
                  </button>
                  {(counts[activeZikrModal.id] || 0) > 0 && (
                    <button
                      onClick={() => setCounts(p => ({ ...p, [activeZikrModal.id]: 0 }))}
                      className="p-2 text-slate-400 hover:text-slate-200"
                      title="Reset counter"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Prev / Next Zikr Navigation */}
            {(() => {
              const idx = filteredAzkar.findIndex((z) => z.id === activeZikrModal.id);
              const prevZ = idx > 0 ? filteredAzkar[idx - 1] : null;
              const nextZ = idx >= 0 && idx < filteredAzkar.length - 1 ? filteredAzkar[idx + 1] : null;
              return (
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                  <button
                    disabled={!prevZ}
                    onClick={() => prevZ && setActiveZikrModal(prevZ)}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-medium disabled:opacity-35 hover:bg-slate-700 transition"
                  >
                    ← Previous
                  </button>
                  <span className="text-xs text-slate-500">
                    {idx >= 0 ? `${idx + 1} / ${filteredAzkar.length}` : ''}
                  </span>
                  <button
                    disabled={!nextZ}
                    onClick={() => nextZ && setActiveZikrModal(nextZ)}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-medium disabled:opacity-35 hover:bg-slate-700 transition"
                  >
                    Next →
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-slate-950/95 backdrop-blur-md border-t border-slate-800">
        <div className="max-w-3xl mx-auto px-2 py-2 flex items-center justify-around">
          {[
            { id: 'zikr', label: 'Daily Zikr', icon: BookOpen },
            { id: 'collections', label: 'Hadith Books', icon: Library },
            { id: 'hifz', label: 'Hifz', icon: CheckCircle2 },
            { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark },
            { id: 'settings', label: 'Settings', icon: SlidersHorizontal },
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => switchTab(tab.id)}
                className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition ${
                  active
                    ? 'text-sky-400 bg-slate-900 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px]">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
