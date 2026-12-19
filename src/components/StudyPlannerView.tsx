import React, { useMemo, useState } from 'react';
import { CalendarDays, Clock, Loader2, Plus, X } from 'lucide-react';
import { SUBJECT_CATEGORIES } from '../data/subjects';
import { useStudyMate } from '../context/StudyMateContext';
import { generateStudyTimetable } from '../lib/api';
import { MarkdownRenderer } from './MarkdownRenderer';
import type { StudyPlan, SubjectCategoryId } from '../types/studymate';

export const StudyPlannerView: React.FC = () => {
  const { language, educationLevel, studyPlans, saveStudyPlan } =
    useStudyMate();

  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([
    'Mathematics',
    'Physics',
    'Computer Science',
  ]);
  const [activeCategory, setActiveCategory] =
    useState<SubjectCategoryId>('school');
  const [customSubjectInput, setCustomSubjectInput] = useState('');
  const [dailyHours, setDailyHours] = useState(3);
  const [examDate, setExamDate] = useState('');
  const [weakTopics, setWeakTopics] = useState('');
  const [activePlan, setActivePlan] = useState<StudyPlan | null>(
    studyPlans[0] || null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeCategorySubjects = useMemo(
    () =>
      SUBJECT_CATEGORIES.find((c) => c.id === activeCategory)?.subjects || [],
    [activeCategory]
  );

  const toggleSubject = (name: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]
    );
  };

  const handleAddCustomSubject = () => {
    const clean = customSubjectInput.trim();
    if (!clean) return;
    if (!selectedSubjects.includes(clean)) {
      setSelectedSubjects((prev) => [...prev, clean]);
    }
    setCustomSubjectInput('');
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (selectedSubjects.length === 0) {
      setError('Please pick at least one subject.');
      return;
    }
    setLoading(true);
    try {
      const res = await generateStudyTimetable({
        subjects: selectedSubjects,
        dailyHours,
        examDate,
        weakTopics: weakTopics.trim(),
        language,
        educationLevel,
      });
      const saved = await saveStudyPlan({
        title: res.title,
        examDate: examDate || 'Flexible Target',
        dailyHours,
        subjects: selectedSubjects,
        scheduleMarkdown: res.scheduleMarkdown,
        slots: res.slots,
      });
      setActivePlan(saved);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to build study plan.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-slide-up">
      <section className="lg:col-span-4 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6">
        <h1 className="text-xl font-display font-bold text-[#17162B] dark:text-white">
          AI Study Planner
        </h1>
        <p className="mt-1 text-xs text-[#5B5B78] dark:text-[#A3A8C3]">
          Build a personalized timetable across any school, engineering, degree, competitive exam, or skill subject.
        </p>

        <form onSubmit={handleGenerate} className="mt-5 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3]">
                Subjects to Include ({selectedSubjects.length})
              </label>
            </div>

            {selectedSubjects.length > 0 && (
              <div className="mb-2.5 flex flex-wrap gap-1.5">
                {selectedSubjects.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => toggleSubject(name)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#5B4DF0] px-2.5 py-1 text-xs font-medium text-white cursor-pointer"
                    title="Click to remove"
                  >
                    <span className="truncate max-w-[160px]">{name}</span>
                    <X className="h-3 w-3 shrink-0" />
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-1 mb-2 border-b border-[#F0EDF9] dark:border-[#20253F] pb-2">
              {SUBJECT_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                    activeCategory === cat.id
                      ? 'bg-[#EFEBFB] dark:bg-[#24204D] text-[#4C3EE0] dark:text-[#C1B8FF]'
                      : 'text-[#6B6B8A] dark:text-[#9096B5] hover:bg-[#FAF9FE] dark:hover:bg-[#191E36]'
                  }`}
                >
                  {cat.label.split(' ')[0]}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
              {activeCategorySubjects.map((s) => {
                const active = selectedSubjects.includes(s.name);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleSubject(s.name)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E9E6FC] dark:bg-[#262452] text-[#4C3EE0] dark:text-[#C1B8FF] border border-[#5B4DF0]/40'
                        : 'bg-[#F4F2FC] dark:bg-[#1A1F36] text-[#4D4D6B] dark:text-[#B4B9D4]'
                    }`}
                  >
                    {s.shortName}
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5 flex items-center gap-1.5">
              <input
                type="text"
                value={customSubjectInput}
                onChange={(e) => setCustomSubjectInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomSubject();
                  }
                }}
                placeholder="Add any custom subject (e.g. Thermodynamics)"
                className="flex-1 min-w-0 rounded-lg border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={handleAddCustomSubject}
                className="inline-flex items-center gap-1 rounded-lg bg-[#EFF4FF] dark:bg-[#1D2847] px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#93C5FD] cursor-pointer shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
                Daily Study Hours
              </label>
              <input
                type="number"
                min={1}
                max={14}
                value={dailyHours}
                onChange={(e) => setDailyHours(Number(e.target.value))}
                className="w-full rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3.5 py-2 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
                Target Exam Date
              </label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
              Weak Topics / Focus Priorities
            </label>
            <textarea
              rows={3}
              value={weakTopics}
              onChange={(e) => setWeakTopics(e.target.value)}
              placeholder="e.g. Calculus integration, Pointer arithmetic in C, Flip-flops"
              className="w-full rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3.5 py-2 text-sm"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#5B4DF0] hover:bg-[#4A3CE0] disabled:opacity-60 px-4 py-3 text-sm font-semibold text-white cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? 'Generating Timetable...' : 'Create Study Timetable'}
          </button>
        </form>

        {studyPlans.length > 0 && (
          <div className="mt-6 pt-5 border-t border-[#F0EDF9] dark:border-[#20253F]">
            <h3 className="text-xs font-semibold text-[#5B5B78] dark:text-[#A3A8C3]">
              Saved Timetables
            </h3>
            <div className="mt-2 space-y-1.5 max-h-40 overflow-y-auto">
              {studyPlans.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActivePlan(p)}
                  className={`w-full text-left rounded-xl p-2.5 text-xs transition-colors cursor-pointer ${
                    activePlan?.id === p.id
                      ? 'bg-[#F0EDFD] dark:bg-[#222048] font-semibold'
                      : 'hover:bg-[#FAF9FE] dark:hover:bg-[#191E36]'
                  }`}
                >
                  <p className="truncate">{p.title}</p>
                  <p className="text-[11px] text-[#6B6B8A] dark:text-[#9096B5] tabular-nums">
                    {p.dailyHours} hrs/day · {p.examDate}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="lg:col-span-8 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6">
        {loading ? (
          <div className="py-20 flex flex-col items-center text-sm text-[#6B6B8A]">
            <Loader2 className="h-6 w-6 animate-spin text-[#5B4DF0] mb-3" />
            Balancing subjects, practice blocks, and revision cycles...
          </div>
        ) : !activePlan ? (
          <div className="py-20 text-center text-sm text-[#737394] dark:text-[#8E94B2]">
            Select your subjects and daily availability to generate a structured study timetable.
          </div>
        ) : (
          <div className="space-y-6">
            <div className="pb-4 border-b border-[#F0EDF9] dark:border-[#20253F] flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-display font-bold text-[#17162B] dark:text-white">
                  {activePlan.title}
                </h2>
                <div className="mt-1 flex items-center gap-4 text-xs text-[#6B6B8A] dark:text-[#9096B5] tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {activePlan.dailyHours} hrs / day
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5" />
                    Target: {activePlan.examDate}
                  </span>
                </div>
              </div>
            </div>

            {activePlan.slots.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#EAE6F8] dark:border-[#252B49] text-xs text-[#6B6B8A] dark:text-[#9096B5]">
                      <th className="py-2.5 pr-3 font-semibold">Day</th>
                      <th className="py-2.5 pr-3 font-semibold">Time Block</th>
                      <th className="py-2.5 pr-3 font-semibold">Subject</th>
                      <th className="py-2.5 pr-3 font-semibold">Focus Topic</th>
                      <th className="py-2.5 text-right font-semibold">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3F0FA] dark:divide-[#1F243F]">
                    {activePlan.slots.map((slot, idx) => (
                      <tr key={idx} className="hover:bg-[#FAF9FE] dark:hover:bg-[#191E36]">
                        <td className="py-2.5 pr-3 font-medium whitespace-nowrap">
                          {slot.dayLabel}
                        </td>
                        <td className="py-2.5 pr-3 text-xs font-mono tabular-nums whitespace-nowrap text-[#5B5B78] dark:text-[#A3A8C3]">
                          {slot.timeBlock}
                        </td>
                        <td className="py-2.5 pr-3 font-medium text-[#5B4DF0] dark:text-[#A396FF]">
                          {slot.subject}
                        </td>
                        <td className="py-2.5 pr-3 text-[#3E3E5C] dark:text-[#C5CAE3]">
                          {slot.focusTopic} ·{' '}
                          <span className="text-xs text-[#6B6B8A]">
                            {slot.activityType}
                          </span>
                        </td>
                        <td className="py-2.5 text-right font-mono tabular-nums text-xs">
                          {slot.durationMinutes}m
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activePlan.scheduleMarkdown && (
              <div className="pt-4 border-t border-[#F0EDF9] dark:border-[#20253F]">
                <MarkdownRenderer content={activePlan.scheduleMarkdown} />
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
