import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  HelpCircle,
  MessageSquare,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  ALL_SUBJECTS,
  createCustomSubject,
  SUBJECT_CATEGORIES,
  SUBJECTS,
} from '../data/subjects';
import { useStudyMate } from '../context/StudyMateContext';
import type { SubjectDefinition, TutorMode } from '../types/studymate';

interface DashboardViewProps {
  onNavigateTab: (tab: string) => void;
  onLaunchTutor: (options: {
    subject?: SubjectDefinition;
    prompt?: string;
    mode?: TutorMode;
    sessionId?: string;
  }) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigateTab,
  onLaunchTutor,
}) => {
  const {
    profile,
    sessions,
    quizzes,
    goals,
    addLearningGoal,
    toggleLearningGoal,
    deleteLearningGoal,
    updateDailyGoalTarget,
  } = useStudyMate();

  const [goalTitle, setGoalTitle] = useState('');
  const [goalSubject, setGoalSubject] = useState(SUBJECTS[0].name);
  const [customGoalSubject, setCustomGoalSubject] = useState('');
  const [goalMinutes, setGoalMinutes] = useState(30);
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetInput, setTargetInput] = useState(profile.dailyGoalMinutes);

  const completedGoalMinutes = goals
    .filter((g) => g.completed)
    .reduce((sum, g) => sum + g.targetMinutes, 0);

  const overallProgressValues = Object.values(profile.subjectProgress);
  const averageProgress =
    overallProgressValues.length > 0
      ? Math.round(
          overallProgressValues.reduce((a, b) => a + b, 0) /
            overallProgressValues.length
        )
      : 0;

  const avgQuizScore =
    quizzes.length > 0
      ? Math.round(
          quizzes.reduce((sum, q) => sum + q.percentage, 0) / quizzes.length
        )
      : 0;

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    const resolvedSubject =
      goalSubject === '__custom__'
        ? customGoalSubject.trim() || 'General Studies'
        : goalSubject;
    await addLearningGoal({
      title: goalTitle.trim(),
      subject: resolvedSubject,
      targetMinutes: Number(goalMinutes) || 25,
    });
    setGoalTitle('');
  };

  const handleSaveTarget = async () => {
    await updateDailyGoalTarget(targetInput);
    setEditingTarget(false);
  };

  // Combine core subjects plus any additional universal/custom subjects with logged progress
  const trackedSubjects: SubjectDefinition[] = (() => {
    const coreNames = new Set(SUBJECTS.map((s) => s.name));
    const extras = Object.entries(profile.subjectProgress)
      .filter(([name, pct]) => !coreNames.has(name) && pct > 0)
      .map(
        ([name]) =>
          ALL_SUBJECTS.find((s) => s.name === name) || createCustomSubject(name)
      );
    return [...extras, ...SUBJECTS].slice(0, 10);
  })();

  // Recommend topics across all 5 categories prioritizing lowest progress
  const recommendedSubjects = SUBJECT_CATEGORIES.map((cat) => {
    const sorted = [...cat.subjects].sort(
      (a, b) =>
        (profile.subjectProgress[a.name] ?? 0) -
        (profile.subjectProgress[b.name] ?? 0)
    );
    return sorted[0];
  }).slice(0, 4);

  return (
    <div className="space-y-8 animate-fade-slide-up">
      {/* Greeting & Quick Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-[#17162B] dark:text-white">
            Welcome back, {profile.displayName.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-[#5B5B78] dark:text-[#A3A8C3]">
            {profile.educationLevel} track · {profile.preferredLanguage} medium · Daily target {profile.dailyGoalMinutes} min
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onLaunchTutor({ mode: 'doubt' })}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DDD8F6] dark:border-[#2B3154] bg-white dark:bg-[#161A2E] hover:bg-[#F3F0FC] dark:hover:bg-[#1E2340] px-4 py-2.5 text-sm font-semibold text-[#17162B] dark:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Solve a Doubt
          </button>
          <button
            type="button"
            onClick={() => onLaunchTutor({ mode: 'tutor' })}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5B4DF0] hover:bg-[#4A3CE0] px-4 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            New AI Session
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 4 Key KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6B6B8A] dark:text-[#9096B5]">
            <span>Total Learning Sessions</span>
            <MessageSquare className="h-4 w-4 text-[#5B4DF0] dark:text-[#9D8FFF]" />
          </div>
          <p className="mt-3 text-3xl font-display font-bold text-[#17162B] dark:text-white tabular-nums">
            {Math.max(profile.totalSessions, sessions.length)}
          </p>
          <p className="mt-1 text-xs text-[#5B5B78] dark:text-[#A3A8C3]">
            Across your active subjects
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6B6B8A] dark:text-[#9096B5]">
            <span>Completed Quizzes</span>
            <HelpCircle className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" />
          </div>
          <p className="mt-3 text-3xl font-display font-bold text-[#17162B] dark:text-white tabular-nums">
            {Math.max(profile.completedQuizzes, quizzes.length)}
          </p>
          <p className="mt-1 text-xs text-[#5B5B78] dark:text-[#A3A8C3] tabular-nums">
            {quizzes.length > 0 ? `Average score: ${avgQuizScore}%` : 'Take your first quiz'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6B6B8A] dark:text-[#9096B5]">
            <span>Study Time Logged</span>
            <Clock className="h-4 w-4 text-[#0284C7] dark:text-[#38BDF8]" />
          </div>
          <p className="mt-3 text-3xl font-display font-bold text-[#17162B] dark:text-white tabular-nums">
            {profile.totalStudyMinutes} min
          </p>
          <p className="mt-1 text-xs text-[#5B5B78] dark:text-[#A3A8C3] tabular-nums">
            {completedGoalMinutes} min from daily goals
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6B6B8A] dark:text-[#9096B5]">
            <span>Learning Progress</span>
            <BookOpen className="h-4 w-4 text-[#7C3AED] dark:text-[#C4B5FD]" />
          </div>
          <p className="mt-3 text-3xl font-display font-bold text-[#17162B] dark:text-white tabular-nums">
            {averageProgress}%
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-[#EFEBFB] dark:bg-[#222742] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#5B4DF0] to-[#3B82F6] transition-all"
              style={{ width: `${averageProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Two-Column Grid: Subject Progress + Daily Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Subject-wise Progress */}
        <section className="lg:col-span-7 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-display font-bold text-[#17162B] dark:text-white">
                Subject-wise progress
              </h2>
              <p className="text-xs text-[#5B5B78] dark:text-[#A3A8C3]">
                Progress grows automatically as you complete tutoring sessions, notes, flashcards, and quizzes.
              </p>
            </div>
          </div>

          <div className="mt-5 divide-y divide-[#F1EEF9] dark:divide-[#20253F]">
            {trackedSubjects.map((subj) => {
              const pct = profile.subjectProgress[subj.name] ?? 0;
              return (
                <div
                  key={subj.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <button
                    type="button"
                    onClick={() => onLaunchTutor({ subject: subj, mode: 'tutor' })}
                    className="text-left min-w-0 flex-1 group cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[#17162B] dark:text-white group-hover:text-[#5B4DF0] dark:group-hover:text-[#A396FF] truncate">
                        {subj.name}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-[#5B5B78] dark:text-[#A3A8C3] shrink-0">
                        {pct}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#F1EEF9] dark:bg-[#222742] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: subj.accentColor,
                        }}
                      />
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Daily Learning Goals */}
        <section className="lg:col-span-5 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-display font-bold text-[#17162B] dark:text-white">
                  Daily learning goals
                </h2>
                <p className="text-xs text-[#5B5B78] dark:text-[#A3A8C3] tabular-nums">
                  Completed {completedGoalMinutes} / {profile.dailyGoalMinutes} min today
                </p>
              </div>
              {!editingTarget ? (
                <button
                  type="button"
                  onClick={() => {
                    setTargetInput(profile.dailyGoalMinutes);
                    setEditingTarget(true);
                  }}
                  className="text-xs font-semibold text-[#5B4DF0] dark:text-[#A396FF] hover:underline cursor-pointer whitespace-nowrap"
                >
                  Edit target
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={10}
                    max={480}
                    value={targetInput}
                    onChange={(e) => setTargetInput(Number(e.target.value))}
                    className="w-16 rounded-lg border border-[#D8D2F2] dark:border-[#2F3559] bg-[#F9F8FE] dark:bg-[#1B2038] px-2 py-1 text-xs tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={handleSaveTarget}
                    className="rounded-lg bg-[#5B4DF0] px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              )}
            </div>

            <form onSubmit={handleAddGoal} className="mt-4 space-y-2.5">
              <input
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="e.g. Revise Integration by Parts"
                className="w-full rounded-xl border border-[#E0DCF5] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3.5 py-2 text-sm text-[#17162B] dark:text-white placeholder:text-[#8E8EA8] focus:outline-none focus:border-[#5B4DF0]"
              />
              <div className="flex items-center gap-2">
                <select
                  value={goalSubject}
                  onChange={(e) => setGoalSubject(e.target.value)}
                  className="flex-1 min-w-0 rounded-xl border border-[#E0DCF5] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3 py-2 text-xs text-[#17162B] dark:text-white focus:outline-none focus:border-[#5B4DF0]"
                >
                  {SUBJECT_CATEGORIES.map((cat) => (
                    <optgroup key={cat.id} label={cat.label}>
                      {cat.subjects.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.shortName}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                  <option value="__custom__">Other / Custom Subject...</option>
                </select>
                <input
                  type="number"
                  min={5}
                  max={240}
                  value={goalMinutes}
                  onChange={(e) => setGoalMinutes(Number(e.target.value))}
                  className="w-20 rounded-xl border border-[#E0DCF5] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-2.5 py-2 text-xs tabular-nums text-[#17162B] dark:text-white"
                  aria-label="Target minutes"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-[#5B4DF0] hover:bg-[#4A3CE0] px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
              {goalSubject === '__custom__' && (
                <input
                  type="text"
                  value={customGoalSubject}
                  onChange={(e) => setCustomGoalSubject(e.target.value)}
                  placeholder="Enter any subject (e.g. VLSI Design, UPSC Polity, Pharmacology)"
                  className="w-full rounded-xl border border-[#E0DCF5] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3.5 py-2 text-xs text-[#17162B] dark:text-white placeholder:text-[#8E8EA8] focus:outline-none focus:border-[#5B4DF0]"
                />
              )}
            </form>

            <div className="mt-4 divide-y divide-[#F1EEF9] dark:divide-[#20253F] max-h-64 overflow-y-auto">
              {goals.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#737394] dark:text-[#8E94B2]">
                  Add a daily goal above to track today’s study targets.
                </p>
              ) : (
                goals.map((g) => (
                  <div
                    key={g.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => toggleLearningGoal(g.id)}
                      className="flex items-start gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                    >
                      {g.completed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="h-4 w-4 text-[#8B8BA8] shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            g.completed
                              ? 'line-through text-[#8B8BA8]'
                              : 'text-[#17162B] dark:text-white'
                          }`}
                        >
                          {g.title}
                        </p>
                        <p className="text-xs text-[#6B6B8A] dark:text-[#9096B5] tabular-nums">
                          {g.subject} · {g.targetMinutes} min
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteLearningGoal(g.id)}
                      aria-label="Delete goal"
                      className="text-[#8B8BA8] hover:text-rose-600 p-1 cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Row: Recent Conversations + Recommended Topics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-display font-bold text-[#17162B] dark:text-white">
              Recent conversations
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('tutor')}
              className="text-xs font-semibold text-[#5B4DF0] dark:text-[#A396FF] hover:underline cursor-pointer"
            >
              Open AI Tutor
            </button>
          </div>

          <div className="mt-4 divide-y divide-[#F1EEF9] dark:divide-[#20253F]">
            {sessions.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-[#5B5B78] dark:text-[#A3A8C3]">
                  No study conversations yet.
                </p>
                <button
                  type="button"
                  onClick={() => onLaunchTutor({ mode: 'tutor' })}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#EFF4FF] dark:bg-[#222B4A] px-4 py-2 text-xs font-semibold text-[#2563EB] dark:text-[#93C5FD] cursor-pointer"
                >
                  Start first conversation
                </button>
              </div>
            ) : (
              sessions.slice(0, 5).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onLaunchTutor({ sessionId: s.id })}
                  className="w-full py-3 first:pt-1 last:pb-1 text-left flex items-center justify-between gap-4 hover:bg-[#FAF9FE] dark:hover:bg-[#191E36] rounded-lg px-2 -mx-2 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#17162B] dark:text-white truncate">
                      {s.title}
                    </p>
                    <p className="text-xs text-[#6B6B8A] dark:text-[#9096B5] truncate">
                      {s.subject} · {s.language} · {s.messageCount} messages
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#8B8BA8] shrink-0" />
                </button>
              ))
            )}
          </div>
        </section>

        <section className="lg:col-span-6 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6">
          <h2 className="text-lg font-display font-bold text-[#17162B] dark:text-white">
            Recommended topics to explore next
          </h2>
          <p className="mt-1 text-xs text-[#5B5B78] dark:text-[#A3A8C3]">
            Curated starting points across your lowest-progress subjects.
          </p>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recommendedSubjects.map((subj) => {
              const topic = subj.keyTopics[0];
              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() =>
                    onLaunchTutor({
                      subject: subj,
                      mode: 'beginner',
                      prompt: `Teach me ${topic} in ${subj.name} from the basics with a real-life example and key formulas.`,
                    })
                  }
                  className="text-left rounded-xl border border-[#E4E1F5] dark:border-[#252A47] hover:border-[#6D5DFC] bg-[#FAF9FE] dark:bg-[#181D34] p-4 transition-colors cursor-pointer"
                >
                  <p className="text-xs font-medium text-[#5B4DF0] dark:text-[#A396FF]">
                    {subj.shortName}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#17162B] dark:text-white">
                    {topic}
                  </p>
                  <p className="mt-2 text-xs text-[#6B6B8A] dark:text-[#9096B5]">
                    Explain like a beginner →
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
