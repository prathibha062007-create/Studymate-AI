import React, { useState } from 'react';
import { Bookmark, Download, Search, Trash2 } from 'lucide-react';
import { useStudyMate } from '../context/StudyMateContext';
import { MarkdownRenderer } from './MarkdownRenderer';
import type { SavedNote } from '../types/studymate';

export const BookmarksAndLibraryView: React.FC = () => {
  const { notes, toggleNoteBookmark, deleteNote } = useStudyMate();
  const [filterKind, setFilterKind] = useState<'all' | 'bookmarked' | 'note' | 'summary' | 'saved_answer'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNote, setSelectedNote] = useState<SavedNote | null>(
    notes[0] || null
  );

  const filtered = notes.filter((n) => {
    if (filterKind === 'bookmarked' && !n.isBookmarked) return false;
    if (
      filterKind !== 'all' &&
      filterKind !== 'bookmarked' &&
      n.kind !== filterKind
    ) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        n.title.toLowerCase().includes(q) ||
        n.subject.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleDownload = (note: SavedNote) => {
    const blob = new Blob([`# ${note.title}\n\n${note.content}`], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-slide-up">
      <section className="lg:col-span-5 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6 flex flex-col">
        <h1 className="text-xl font-display font-bold text-[#17162B] dark:text-white">
          Saved Notes &amp; Bookmarks
        </h1>
        <p className="mt-1 text-xs text-[#5B5B78] dark:text-[#A3A8C3]">
          Access all saved answers, generated study notes, summaries, and bookmarked topics.
        </p>

        <div className="mt-4 relative">
          <Search className="h-4 w-4 text-[#8E8EA8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved notes or subjects..."
            className="w-full rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] pl-9 pr-3.5 py-2 text-sm"
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'bookmarked', label: 'Bookmarked' },
            { id: 'note', label: 'Notes' },
            { id: 'summary', label: 'Summaries' },
            { id: 'saved_answer', label: 'Saved Answers' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterKind(tab.id as typeof filterKind)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                filterKind === tab.id
                  ? 'bg-[#5B4DF0] text-white'
                  : 'bg-[#F4F2FC] dark:bg-[#1A1F36] text-[#4D4D6B] dark:text-[#B4B9D4]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-4 space-y-2 max-h-[460px] overflow-y-auto flex-1">
          {filtered.length === 0 ? (
            <p className="py-12 text-center text-xs text-[#737394] dark:text-[#8E94B2]">
              No saved items match your filter. Save answers from AI Tutor or generate notes to build your library.
            </p>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className={`rounded-xl p-3 flex items-start justify-between gap-2 transition-colors ${
                  selectedNote?.id === item.id
                    ? 'bg-[#F0EDFD] dark:bg-[#222048]'
                    : 'hover:bg-[#FAF9FE] dark:hover:bg-[#191E36]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedNote(item)}
                  className="text-left min-w-0 flex-1 cursor-pointer"
                >
                  <p className="text-sm font-semibold text-[#17162B] dark:text-white truncate">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#6B6B8A] dark:text-[#9096B5] truncate">
                    {item.subject} · {item.language}
                  </p>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleNoteBookmark(item.id)}
                    aria-label="Toggle bookmark"
                    className={`p-1 cursor-pointer ${
                      item.isBookmarked
                        ? 'text-[#5B4DF0] dark:text-[#A396FF]'
                        : 'text-[#9A9AB5]'
                    }`}
                  >
                    <Bookmark
                      className="h-3.5 w-3.5"
                      fill={item.isBookmarked ? 'currentColor' : 'none'}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedNote?.id === item.id) setSelectedNote(null);
                      void deleteNote(item.id);
                    }}
                    aria-label="Delete saved item"
                    className="p-1 text-[#9A9AB5] hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="lg:col-span-7 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6 flex flex-col min-h-[500px]">
        {!selectedNote ? (
          <div className="my-auto text-center text-sm text-[#737394] dark:text-[#8E94B2]">
            Select any saved note or answer from your library to read or download it.
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F0EDF9] dark:border-[#20253F]">
              <div className="min-w-0">
                <h2 className="text-lg font-display font-bold text-[#17162B] dark:text-white truncate">
                  {selectedNote.title}
                </h2>
                <p className="text-xs text-[#6B6B8A] dark:text-[#9096B5]">
                  {selectedNote.subject} · {selectedNote.language}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDownload(selectedNote)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#EFF4FF] dark:bg-[#222B4A] px-3 py-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#93C5FD] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download .md
              </button>
            </div>
            <div className="mt-4 flex-1 overflow-y-auto">
              <MarkdownRenderer content={selectedNote.content} />
            </div>
          </>
        )}
      </section>
    </div>
  );
};
