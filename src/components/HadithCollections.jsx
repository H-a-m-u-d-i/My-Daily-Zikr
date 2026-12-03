import React, { useState, useMemo, useEffect } from 'react';
import {
  Book, ChevronLeft, ChevronRight, Search, Loader2, AlertCircle, Bookmark, BookmarkCheck, X
} from 'lucide-react';
import {
  HADITH_COLLECTIONS,
  fetchBookSections,
  fetchSectionHadiths,
} from '../services/hadithApi';

export default function HadithCollections({ savedHadiths = [], onToggleSaveHadith }) {
  const [selectedBook, setSelectedBook] = useState(null);
  const [sections, setSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState(null);
  const [hadiths, setHadiths] = useState([]);
  const [activeHadith, setActiveHadith] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filterText, setFilterText] = useState('');

  useEffect(() => {
    document.body.style.overflow = activeHadith ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [activeHadith]);

  useEffect(() => {
    const onPopState = () => {
      if (activeHadith) {
        setActiveHadith(null);
      } else if (selectedSection) {
        setSelectedSection(null);
        setHadiths([]);
      } else if (selectedBook) {
        setSelectedBook(null);
        setSections([]);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [activeHadith, selectedSection, selectedBook]);

  const handleSelectBook = async (book) => {
    window.history.pushState({ book: book.id }, '');
    window.scrollTo({ top: 0, behavior: 'instant' });
    setSelectedBook(book);
    setSelectedSection(null);
    setHadiths([]);
    setFilterText('');
    setLoading(true);
    setError('');
    try {
      const list = await fetchBookSections(book);
      setSections(list);
    } catch (err) {
      setError(err.message || 'Could not load chapters. Check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSection = async (section) => {
    window.history.pushState({ section: section.id }, '');
    window.scrollTo({ top: 0, behavior: 'instant' });
    setSelectedSection(section);
    setFilterText('');
    setLoading(true);
    setError('');
    try {
      const list = await fetchSectionHadiths(selectedBook, section.id);
      setHadiths(list);
    } catch (err) {
      setError(err.message || 'Could not load hadiths. Check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  const filteredSections = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return sections;
    return sections.filter(
      (s) => s.title.toLowerCase().includes(q) || s.id.includes(q)
    );
  }, [sections, filterText]);

  const filteredHadiths = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return hadiths;
    return hadiths.filter(
      (h) =>
        h.text.toLowerCase().includes(q) ||
        String(h.hadithnumber).includes(q)
    );
  }, [hadiths, filterText]);

  // View 1: Books / Compilers Grid
  if (!selectedBook) {
    return (
      <div className="space-y-4">
        <div className="px-1">
          <h2 className="text-lg font-bold text-slate-100">Hadith Collections</h2>
          <p className="text-xs text-slate-400">
            Select a classical book to browse its chapters &amp; authentic narrations
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {HADITH_COLLECTIONS.map((book) => (
            <button
              key={book.id}
              onClick={() => handleSelectBook(book)}
              className="text-left rounded-2xl bg-slate-900 p-4 border border-slate-800 hover:border-sky-500/50 transition group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-800 text-sky-400 flex items-center justify-center shrink-0">
                  <Book className="w-4 h-4" />
                </div>
                <span className="font-arabic text-xl text-sky-300 font-bold">
                  {book.arabicName}
                </span>
              </div>
              <h3 className="font-bold text-slate-100 mt-3 text-base">{book.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5">{book.compiler}</p>
              <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-sky-400 font-medium">{book.hadithCount} Hadiths</span>
                <span className="text-slate-500 group-hover:text-sky-400 transition">Browse →</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // View 2: Chapters / Sub-topics inside a Book
  if (!selectedSection) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              setSelectedBook(null);
              setSections([]);
              setFilterText('');
            }}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:border-sky-500/50 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="font-bold text-slate-100 text-base leading-tight">
              {selectedBook.name}
            </h2>
            <p className="text-xs text-slate-400">{selectedBook.compiler}</p>
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter chapters (e.g. Prayer, Fasting, Food)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>

        {loading && (
          <div className="flex items-center justify-center py-12 text-sky-400 gap-2 text-sm">
            <Loader2 className="w-5 h-5 animate-spin" />
            Loading chapters...
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-950/40 border border-red-900/60 p-4 text-sm text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="space-y-2">
            {filteredSections.map((sec) => (
              <button
                key={sec.id}
                onClick={() => handleSelectSection(sec)}
                className="w-full text-left rounded-xl bg-slate-900 px-4 py-3 border border-slate-800 hover:border-sky-500/50 transition flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-slate-800 text-sky-400 text-xs font-bold flex items-center justify-center shrink-0">
                    {sec.id}
                  </span>
                  <span className="font-medium text-sm text-slate-200">{sec.title}</span>
                </div>
                <span className="text-xs text-slate-500">Open →</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // View 3: Compact Hadiths List + Click-to-Expand Full Reader Modal
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2.5">
        <button
          onClick={() => {
            setSelectedSection(null);
            setHadiths([]);
            setFilterText('');
          }}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:border-sky-500/50 transition"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="min-w-0">
          <h2 className="font-bold text-slate-100 text-base truncate">
            {selectedSection.id}. {selectedSection.title}
          </h2>
          <p className="text-xs text-slate-400">{selectedBook.name}</p>
        </div>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder="Search within this chapter or by hadith #..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
        />
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12 text-sky-400 gap-2 text-sm">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading hadiths...
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-950/40 border border-red-900/60 p-4 text-sm text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-2.5">
          {filteredHadiths.map((h) => {
            const saveId = `${selectedBook.id}-${h.hadithnumber}`;
            const isSaved = savedHadiths.some((s) => s.id === saveId);
            const primaryGrade =
              h.grades?.[0]?.grade ||
              (selectedBook.id === 'bukhari' || selectedBook.id === 'muslim' ? 'Sahih' : '');

            return (
              <div
                key={h.hadithnumber}
                onClick={() => {
                  window.history.pushState({ hadith: h.hadithnumber }, '');
                  setActiveHadith({ ...h, primaryGrade, saveId });
                }}
                className="cursor-pointer rounded-2xl bg-slate-900 p-4 border border-slate-800 hover:border-sky-500/50 transition space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-sky-400">
                    {selectedBook.name} #{h.hadithnumber}
                  </span>
                  <div className="flex items-center gap-2">
                    {primaryGrade && (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {primaryGrade}
                      </span>
                    )}
                    {onToggleSaveHadith && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSaveHadith({
                            id: saveId,
                            title: `${selectedBook.name} #${h.hadithnumber}`,
                            arabic: h.arabic,
                            translation: h.text,
                            source: `${selectedBook.name} ${h.hadithnumber}`,
                            grade: primaryGrade || 'Authentic',
                          });
                        }}
                        title={isSaved ? 'Remove Bookmark' : 'Bookmark Hadith'}
                        className={`p-1.5 rounded-lg border transition ${
                          isSaved
                            ? 'bg-sky-500/15 border-sky-500/40 text-sky-400'
                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-sky-400'
                        }`}
                      >
                        {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-slate-300 line-clamp-2 leading-relaxed">
                  {h.text}
                </p>
                <div className="text-[11px] text-slate-500">Tap to read full Arabic &amp; translation</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Hadith Reader Modal */}
      {activeHadith && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActiveHadith(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-slate-100 text-base">
                  {selectedBook.name} #{activeHadith.hadithnumber}
                </h3>
                {activeHadith.primaryGrade && (
                  <span className="text-xs text-sky-400 font-medium">
                    Grade: {activeHadith.primaryGrade}
                  </span>
                )}
              </div>
              <button
                onClick={() => setActiveHadith(null)}
                className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeHadith.arabic && (
              <p className="font-arabic text-2xl sm:text-3xl leading-loose text-right text-slate-50" dir="rtl">
                {activeHadith.arabic}
              </p>
            )}

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed whitespace-pre-line">
              {activeHadith.text}
            </p>

            {/* Prev / Next Hadith Navigation */}
            {(() => {
              const idx = filteredHadiths.findIndex((h) => h.hadithnumber === activeHadith.hadithnumber);
              const prevH = idx > 0 ? filteredHadiths[idx - 1] : null;
              const nextH = idx >= 0 && idx < filteredHadiths.length - 1 ? filteredHadiths[idx + 1] : null;
              const openItem = (h) => {
                if (!h) return;
                const primaryGrade =
                  h.grades?.[0]?.grade ||
                  (selectedBook.id === 'bukhari' || selectedBook.id === 'muslim' ? 'Sahih' : '');
                setActiveHadith({ ...h, primaryGrade, saveId: `${selectedBook.id}-${h.hadithnumber}` });
              };
              return (
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                  <button
                    disabled={!prevH}
                    onClick={() => openItem(prevH)}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-medium disabled:opacity-35 hover:bg-slate-700 transition flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>
                  <span className="text-xs text-slate-500">
                    {idx + 1} / {filteredHadiths.length}
                  </span>
                  <button
                    disabled={!nextH}
                    onClick={() => openItem(nextH)}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-medium disabled:opacity-35 hover:bg-slate-700 transition flex items-center gap-1"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
