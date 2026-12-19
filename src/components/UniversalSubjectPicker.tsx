import React, { useMemo, useState } from 'react';
import { ChevronDown, Plus, Search, Sparkles, X } from 'lucide-react';
import {
  ALL_SUBJECTS,
  AUTO_DETECT_SUBJECT,
  createCustomSubject,
  SUBJECT_CATEGORIES,
} from '../data/subjects';
import type { SubjectCategoryId, SubjectDefinition } from '../types/studymate';

interface UniversalSubjectPickerProps {
  value: SubjectDefinition;
  onChange: (subj: SubjectDefinition) => void;
  allowAutoDetect?: boolean;
  compact?: boolean;
}

export const UniversalSubjectPicker: React.FC<UniversalSubjectPickerProps> = ({
  value,
  onChange,
  allowAutoDetect = false,
  compact = false,
}) => {
  const [open, setOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<
    SubjectCategoryId | 'all'
  >('all');
  const [search, setSearch] = useState('');
  const [customInput, setCustomInput] = useState('');

  const filteredSubjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_SUBJECTS.filter((s) => {
      if (activeCategory !== 'all' && s.categoryId !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.categoryLabel.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, search]);

  const handleUseCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = customInput.trim();
    if (!clean) return;
    onChange(createCustomSubject(clean));
    setCustomInput('');
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center justify-between gap-2 rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] hover:border-[#6D5DFC] text-left transition-colors cursor-pointer ${
          compact ? 'px-3 py-1.5 text-xs' : 'w-full px-3.5 py-2.5 text-sm'
        }`}
      >
        <span className="truncate font-semibold text-[#17162B] dark:text-white">
          {value.name}
        </span>
        <ChevronDown className="h-4 w-4 text-[#6B6B8A] shrink-0" />
      </button>

      {open && (
        <>
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-black/25"
          />
          <div className="fixed left-1/2 top-1/2 z-50 w-[min(94vw,680px)] max-h-[84vh] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[#E2DDF5] dark:border-[#282E4F] bg-white dark:bg-[#14182B] shadow-xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-[#F0EDF9] dark:border-[#20253F] flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-display font-bold text-[#17162B] dark:text-white">
                  Choose Any Subject, Exam, or Custom Topic
                </h2>
                <p className="text-xs text-[#5B5B78] dark:text-[#A3A8C3]">
                  School, Engineering, Degree, Competitive Exams, Skills, or type your own.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close subject picker"
                className="p-1.5 rounded-lg text-[#6B6B8A] hover:bg-[#F4F2FC] dark:hover:bg-[#1F2440] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 border-b border-[#F0EDF9] dark:border-[#20253F] space-y-3">
              {/* Custom Subject Entry */}
              <form onSubmit={handleUseCustom} className="flex items-center gap-2">
                <input
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="Enter any unlisted subject (e.g. Astrophysics, Chartered Accountancy, Robotics)..."
                  className="flex-1 min-w-0 rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3.5 py-2 text-xs md:text-sm text-[#17162B] dark:text-white focus:outline-none focus:border-[#5B4DF0]"
                />
                <button
                  type="submit"
                  disabled={!customInput.trim()}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#5B4DF0] hover:bg-[#4A3CE0] disabled:opacity-50 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Use Custom
                </button>
              </form>

              {/* Search & Auto-Detect */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="h-3.5 w-3.5 text-[#8E8EA8] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search 60+ subjects, degrees, or exams..."
                    className="w-full rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] pl-8 pr-3 py-1.5 text-xs text-[#17162B] dark:text-white focus:outline-none focus:border-[#5B4DF0]"
                  />
                </div>
                {allowAutoDetect && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange(AUTO_DETECT_SUBJECT);
                      setOpen(false);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      value.id === 'auto-detect'
                        ? 'bg-[#5B4DF0] text-white'
                        : 'bg-[#F0EDFD] dark:bg-[#232048] text-[#4C3EE0] dark:text-[#B4A9FF]'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Auto-Detect from Question
                  </button>
                )}
              </div>

              {/* Category Filter Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                    activeCategory === 'all'
                      ? 'bg-[#5B4DF0] text-white'
                      : 'bg-[#F4F2FC] dark:bg-[#1A1F36] text-[#4D4D6B] dark:text-[#B4B9D4]'
                  }`}
                >
                  All ({ALL_SUBJECTS.length})
                </button>
                {SUBJECT_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                      activeCategory === cat.id
                        ? 'bg-[#5B4DF0] text-white'
                        : 'bg-[#F4F2FC] dark:bg-[#1A1F36] text-[#4D4D6B] dark:text-[#B4B9D4]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredSubjects.length === 0 ? (
                <div className="sm:col-span-2 py-8 text-center text-xs text-[#6B6B8A] dark:text-[#9096B5]">
                  No matching subject in the directory — enter "{search}" in the custom subject box above to study it immediately.
                </div>
              ) : (
                filteredSubjects.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      onChange(s);
                      setOpen(false);
                    }}
                    className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
                      value.id === s.id
                        ? 'border-[#5B4DF0] bg-[#F3F0FE] dark:bg-[#232048]'
                        : 'border-[#EAE6F8] dark:border-[#242946] hover:border-[#6D5DFC] bg-[#FAF9FE] dark:bg-[#181D34]'
                    }`}
                  >
                    <p className="text-[11px] font-medium text-[#5B4DF0] dark:text-[#A396FF]">
                      {s.categoryLabel}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#17162B] dark:text-white">
                      {s.name}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
