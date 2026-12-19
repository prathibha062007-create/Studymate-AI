import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Code2,
  FileText,
  HelpCircle,
  Layers,
  Moon,
  Search,
  Sparkles,
  Sun,
} from 'lucide-react';
import { StudyMateLogo } from './Logo';
import {
  AUTO_DETECT_SUBJECT,
  createCustomSubject,
  GENERAL_SUGGESTED_QUESTIONS,
  SUBJECT_CATEGORIES,
} from '../data/subjects';
import { useStudyMate } from '../context/StudyMateContext';
import type { SubjectCategoryId, SubjectDefinition } from '../types/studymate';

interface WelcomeScreenProps {
  onStartLearning: (options?: {
    subject?: SubjectDefinition;
    initialPrompt?: string;
    tab?: string;
  }) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onStartLearning,
}) => {
  const { theme, toggleTheme, user, signInWithGoogle } = useStudyMate();
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [stemImgFailed, setStemImgFailed] = useState(false);
  const [activeCategory, setActiveCategory] =
    useState<SubjectCategoryId>('school');
  const [customSubjectInput, setCustomSubjectInput] = useState('');

  const currentGroup =
    SUBJECT_CATEGORIES.find((c) => c.id === activeCategory) ||
    SUBJECT_CATEGORIES[0];

  const handleLaunchCustomSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = customSubjectInput.trim();
    if (!clean) {
      onStartLearning({ subject: AUTO_DETECT_SUBJECT, tab: 'tutor' });
      return;
    }
    onStartLearning({
      subject: createCustomSubject(clean),
      tab: 'tutor',
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F6FC] dark:bg-[#0D101D] text-[#17162B] dark:text-[#EEF0FA] transition-colors">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#E6E2F6] dark:border-[#20253D] bg-white/90 dark:bg-[#111526]/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1360px] flex items-center justify-between gap-8 px-6 py-4">
          <a href="#top" className="whitespace-nowrap shrink-0">
            <StudyMateLogo size="md" />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525270] dark:text-[#A5AAC5]">
            <a
              href="#subjects"
              className="hover:text-[#17162B] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              All Subjects
            </a>
            <a
              href="#features"
              className="hover:text-[#17162B] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Smart Tools
            </a>
            <a
              href="#languages"
              className="hover:text-[#17162B] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Languages
            </a>
            <a
              href="#quick-start"
              className="hover:text-[#17162B] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Quick Questions
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onStartLearning()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#5B4DF0] hover:bg-[#4A3CE0] px-5 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start Learning
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-[1360px] px-6 py-10 md:py-16">
        {/* Hero Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch animate-fade-slide-up">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-sm font-medium text-[#5B4DF0] dark:text-[#A396FF]">
                Universal AI Learning Assistant · School, Engineering, Degree, Exams &amp; Skills
              </p>

              <h1
                className="mt-4 font-display font-bold tracking-tight text-[#17162B] dark:text-white leading-[1.1]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.6rem)',
                  textWrap: 'balance',
                }}
              >
                Master any subject or exam, step by step.
              </h1>

              <p className="mt-5 max-w-[62ch] text-base md:text-lg leading-relaxed text-[#4D4D6B] dark:text-[#B4B9D4]">
                Ask questions from any academic stream, degree course, competitive exam, or career skill. StudyMate AI automatically detects your subject and teaches at Beginner, Intermediate, or Advanced depth in English, Telugu, or Hindi.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onStartLearning()}
                  className="inline-flex items-center gap-2.5 rounded-xl bg-[#5B4DF0] hover:bg-[#4A3CE0] px-6 py-3.5 text-base font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Start Learning
                  <ArrowRight className="h-4 w-4" />
                </button>

                {!user ? (
                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#D9D5F3] dark:border-[#2C3152] bg-white dark:bg-[#171B30] hover:bg-[#F2EFFC] dark:hover:bg-[#1F2440] px-5 py-3.5 text-sm font-semibold text-[#17162B] dark:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Sign in with Google to Sync Progress
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onStartLearning({ tab: 'dashboard' })}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#D9D5F3] dark:border-[#2C3152] bg-white dark:bg-[#171B30] hover:bg-[#F2EFFC] dark:hover:bg-[#1F2440] px-5 py-3.5 text-sm font-semibold text-[#17162B] dark:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open Dashboard ({user.displayName?.split(' ')[0] || 'Student'})
                  </button>
                )}

                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle light or dark mode"
                  className="inline-flex items-center justify-center rounded-xl border border-[#D9D5F3] dark:border-[#2C3152] bg-white dark:bg-[#171B30] hover:bg-[#F2EFFC] dark:hover:bg-[#1F2440] h-12 w-12 text-[#3E3E5C] dark:text-[#C5CAE3] transition-colors shrink-0 cursor-pointer"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-5 w-5" />
                  ) : (
                    <Moon className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#E6E2F6] dark:border-[#222742] flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#5B5B78] dark:text-[#A3A8C3]">
              <span>Smart Subject Detection</span>
              <span aria-hidden="true">·</span>
              <span>English, తెలుగు &amp; हिंदी</span>
              <span aria-hidden="true">·</span>
              <span>60+ Subjects + Any Custom Topic</span>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="relative w-full rounded-2xl border border-[#E2DDF5] dark:border-[#252A47] bg-white dark:bg-[#14182B] overflow-hidden flex flex-col justify-between">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_studymate_workspace_1797603250352.jpg"
                  alt="StudyMate AI sunlit study desk with open notebook and light prism"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-72 lg:h-full object-cover min-h-[340px]"
                />
              ) : (
                <div className="w-full min-h-[340px] lg:h-full bg-gradient-to-br from-[#EDE9FE] via-[#FFFFFF] to-[#DBEAFE] dark:from-[#1D1B38] dark:via-[#14182B] dark:to-[#132240] flex flex-col items-center justify-center p-10 text-center">
                  <StudyMateLogo size="lg" />
                  <p className="mt-4 text-sm text-[#525270] dark:text-[#A5AAC5]">
                    Structured concepts, worked solutions, and interactive revision
                  </p>
                </div>
              )}

              <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-white/95 dark:bg-[#111526]/95 backdrop-blur-md border border-[#E5E1F6] dark:border-[#2A3052] p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src="/src/assets/images/studymate_logo_emblem_1797603250036.jpg"
                    alt="StudyMate AI emblem"
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 rounded-lg object-cover border border-[#E4E1F5] dark:border-[#2B3154] shrink-0 animate-gentle-float"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#17162B] dark:text-white truncate">
                      Universal AI Tutor &amp; Auto-Detect
                    </p>
                    <p className="text-xs text-[#5B5B78] dark:text-[#A3A8C3] truncate">
                      Formulas, diagrams, real-world examples &amp; instant quizzes
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onStartLearning({
                      subject: AUTO_DETECT_SUBJECT,
                      tab: 'tutor',
                    })
                  }
                  className="rounded-lg bg-[#EFF4FF] dark:bg-[#222B4A] hover:bg-[#DCE7FF] dark:hover:bg-[#2C3760] px-3.5 py-2 text-xs font-semibold text-[#2563EB] dark:text-[#93C5FD] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Ask Any Doubt
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Suggested Questions Strip */}
        <section
          id="quick-start"
          className="mt-14 pt-10 border-t border-[#E6E2F6] dark:border-[#222742]"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-xl md:text-2xl font-display font-bold text-[#17162B] dark:text-white">
                Try a question from any stream
              </h2>
              <p className="mt-1 text-sm text-[#5B5B78] dark:text-[#A3A8C3]">
                StudyMate AI automatically detects the subject and jumps straight into a guided explanation.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {GENERAL_SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() =>
                  onStartLearning({
                    subject: AUTO_DETECT_SUBJECT,
                    tab: 'tutor',
                    initialPrompt: q,
                  })
                }
                className="group text-left rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] hover:border-[#8B7EF8] dark:hover:border-[#6D5DFC] p-5 transition-colors flex items-start justify-between gap-4 cursor-pointer"
              >
                <span className="text-sm md:text-base font-medium text-[#1E1D36] dark:text-[#E5E8F7] leading-snug">
                  {q}
                </span>
                <ArrowRight className="h-4 w-4 text-[#5B4DF0] dark:text-[#9D8FFF] shrink-0 mt-1 transition-transform group-hover:translate-x-0.5" />
              </button>
            ))}
          </div>
        </section>

        {/* Universal All-Subjects Explorer (All 5 Categories + Custom Subject) */}
        <section id="subjects" className="mt-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div>
              <h2 className="text-2xl md:text-3xl font-display font-bold text-[#17162B] dark:text-white">
                All-subjects universal learning system
              </h2>
              <p className="mt-1.5 text-sm md:text-base text-[#5B5B78] dark:text-[#A3A8C3]">
                Click any subject below to launch its Gemini AI Tutor, or type any custom subject you want to study.
              </p>
            </div>

            <form
              onSubmit={handleLaunchCustomSubject}
              className="flex items-center gap-2 w-full lg:w-auto"
            >
              <div className="relative flex-1 lg:w-80">
                <Search className="h-4 w-4 text-[#8E8EA8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={customSubjectInput}
                  onChange={(e) => setCustomSubjectInput(e.target.value)}
                  placeholder="Enter any subject (e.g. VLSI, UPSC, Law)..."
                  className="w-full rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-white dark:bg-[#14182B] pl-10 pr-3.5 py-2.5 text-sm text-[#17162B] dark:text-white focus:outline-none focus:border-[#5B4DF0]"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#5B4DF0] hover:bg-[#4A3CE0] px-4 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Tutor
              </button>
            </form>
          </div>

          {/* 5 Category Tabs */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1">
            {SUBJECT_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs md:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-[#5B4DF0] text-white'
                    : 'bg-white dark:bg-[#14182B] border border-[#E4E1F5] dark:border-[#242946] text-[#4D4D6B] dark:text-[#B4B9D4] hover:border-[#6D5DFC]'
                }`}
              >
                {cat.label} ({cat.subjects.length})
              </button>
            ))}
          </div>

          <p className="mt-4 text-sm text-[#5B5B78] dark:text-[#A3A8C3]">
            {currentGroup.summary}
          </p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {currentGroup.subjects.map((subj) => (
              <button
                key={subj.id}
                type="button"
                onClick={() => onStartLearning({ subject: subj, tab: 'tutor' })}
                className="text-left rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] hover:border-[#6D5DFC] dark:hover:border-[#8B7EF8] p-4 transition-colors flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: subj.accentColor }}
                    />
                    <span className="text-[11px] font-medium text-[#6B6B8A] dark:text-[#9096B5]">
                      {subj.categoryLabel}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-sm md:text-base font-display font-bold text-[#17162B] dark:text-white group-hover:text-[#5B4DF0] dark:group-hover:text-[#A396FF] transition-colors">
                    {subj.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#5B5B78] dark:text-[#A3A8C3] leading-relaxed line-clamp-2">
                    {subj.description}
                  </p>
                </div>

                <div className="mt-4 pt-2.5 border-t border-[#F0EDF9] dark:border-[#212640] flex items-center justify-between text-xs font-semibold text-[#5B4DF0] dark:text-[#A396FF]">
                  <span>Start {subj.shortName}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Smart Learning Features Showcase */}
        <section id="features" className="mt-16 pt-12 border-t border-[#E6E2F6] dark:border-[#222742]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] overflow-hidden">
                {!stemImgFailed ? (
                  <img
                    src="/src/assets/images/stem_learning_motif_1797603249431.jpg"
                    alt="Scientific geometry, orbital curves, and circuit traces"
                    referrerPolicy="no-referrer"
                    onError={() => setStemImgFailed(true)}
                    className="w-full h-72 object-cover"
                  />
                ) : (
                  <div className="h-72 bg-gradient-to-br from-[#F3EFFE] to-[#EBF3FF] dark:from-[#1B1D36] dark:to-[#16223D]" />
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              <h2 className="text-2xl md:text-3xl font-display font-bold text-[#17162B] dark:text-white">
                Complete toolkit for deeper understanding and exam readiness
              </h2>
              <p className="mt-2 text-sm md:text-base text-[#5B5B78] dark:text-[#A3A8C3]">
                Every learning mode connects directly to Gemini AI and saves your progress for revision.
              </p>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    icon: Sparkles,
                    title: 'Smart Auto-Detect & Beginner Mode',
                    desc: 'Automatically detects your subject and explains from basics.',
                    tab: 'tutor',
                  },
                  {
                    icon: BookOpen,
                    title: 'AI Notes & Summarizer',
                    desc: 'Organized headings, formulas, definitions, and downloadable notes.',
                    tab: 'notes',
                  },
                  {
                    icon: HelpCircle,
                    title: 'Quiz & Mock Exam Prep',
                    desc: 'Timed practice quizzes with scores and step-by-step explanations.',
                    tab: 'quiz',
                  },
                  {
                    icon: CalendarClock,
                    title: 'AI Study Planner',
                    desc: 'Custom timetable built around your exam date and daily hours.',
                    tab: 'planner',
                  },
                  {
                    icon: Code2,
                    title: 'Code Assistant',
                    desc: 'Generate, explain, and debug C, C++, Java, Python, and Verilog.',
                    tab: 'code',
                  },
                  {
                    icon: FileText,
                    title: 'PDF & DOCX Document Q&A',
                    desc: 'Upload lecture notes or textbooks and ask targeted questions.',
                    tab: 'documents',
                  },
                  {
                    icon: Layers,
                    title: 'Flashcard Decks',
                    desc: 'Flip-card active recall with mastery tracking.',
                    tab: 'flashcards',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => onStartLearning({ tab: item.tab })}
                      className="text-left rounded-xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] hover:border-[#6D5DFC] p-4 transition-colors flex items-start gap-3.5 cursor-pointer"
                    >
                      <div className="rounded-lg bg-[#F1EEFD] dark:bg-[#232046] p-2 text-[#5B4DF0] dark:text-[#A396FF] shrink-0">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-[#17162B] dark:text-white">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#5B5B78] dark:text-[#A3A8C3] leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Multilingual Section */}
        <section
          id="languages"
          className="mt-16 rounded-2xl border border-[#E2DDF5] dark:border-[#242946] bg-gradient-to-r from-[#F3EFFE] via-white to-[#EDF4FF] dark:from-[#171530] dark:via-[#14182B] dark:to-[#13203B] p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
        >
          <div className="max-w-2xl">
            <h2 className="text-xl md:text-2xl font-display font-bold text-[#17162B] dark:text-white">
              Learn comfortably in English, Telugu (తెలుగు), or Hindi (हिंदी)
            </h2>
            <p className="mt-2 text-sm md:text-base text-[#525270] dark:text-[#B4B9D4]">
              Switch languages anytime in the workspace. StudyMate AI keeps technical keywords and formulas recognizable while explaining concepts clearly in your chosen language.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onStartLearning()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5B4DF0] hover:bg-[#4A3CE0] px-6 py-3.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Launch Workspace
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>
      </main>

      <footer className="border-t border-[#E6E2F6] dark:border-[#20253D] py-8 mt-10">
        <div className="mx-auto max-w-[1360px] px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B6B8A] dark:text-[#8E94B2]">
          <span>StudyMate AI · Universal Personal Learning Platform</span>
          <span>School · Engineering · Higher Education · Competitive Exams · Professional Skills</span>
        </div>
      </footer>
    </div>
  );
};
