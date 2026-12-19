import React, { useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CalendarClock,
  Code2,
  FileText,
  GraduationCap,
  HelpCircle,
  Home,
  LayoutDashboard,
  Layers,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StudyMateProvider, useStudyMate } from './context/StudyMateContext';
import { StudyMateLogo } from './components/Logo';
import { WelcomeScreen } from './components/WelcomeScreen';
import { DashboardView } from './components/DashboardView';
import { TutorWorkspace } from './components/TutorWorkspace';
import { NotesAndSummarizerView } from './components/NotesAndSummarizerView';
import { QuizAndExamView } from './components/QuizAndExamView';
import { FlashcardsView } from './components/FlashcardsView';
import { StudyPlannerView } from './components/StudyPlannerView';
import { CodeAssistantView } from './components/CodeAssistantView';
import { DocumentsView } from './components/DocumentsView';
import { BookmarksAndLibraryView } from './components/BookmarksAndLibraryView';
import {
  AUTO_DETECT_SUBJECT,
  SUBJECT_CATEGORIES,
} from './data/subjects';
import type {
  EducationLevel,
  StudyDocument,
  SubjectCategoryId,
  SubjectDefinition,
  SupportedLanguage,
  TutorMode,
} from './types/studymate';

type ActiveTab =
  | 'dashboard'
  | 'tutor'
  | 'notes'
  | 'quiz'
  | 'flashcards'
  | 'planner'
  | 'code'
  | 'documents'
  | 'library';

const NAV_ITEMS: Array<{ id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tutor', label: 'AI Tutor & Doubt Solver', icon: MessageSquare },
  { id: 'notes', label: 'AI Notes & Summarizer', icon: BookOpen },
  { id: 'quiz', label: 'Quiz & Exam Prep', icon: HelpCircle },
  { id: 'flashcards', label: 'Flashcards', icon: Layers },
  { id: 'planner', label: 'Study Planner', icon: CalendarClock },
  { id: 'code', label: 'Code Assistant', icon: Code2 },
  { id: 'documents', label: 'Study Documents', icon: FileText },
  { id: 'library', label: 'Saved & Bookmarks', icon: Bookmark },
];

const StudyMateAppShell: React.FC = () => {
  const {
    user,
    authError,
    signInWithGoogle,
    logout,
    theme,
    toggleTheme,
    language,
    setLanguage,
    educationLevel,
    setEducationLevel,
  } = useStudyMate();

  const [showWelcome, setShowWelcome] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedSubject, setSelectedSubject] = useState<SubjectDefinition>(
    AUTO_DETECT_SUBJECT
  );
  const [sidebarCategory, setSidebarCategory] =
    useState<SubjectCategoryId>('school');
  const [launchPrompt, setLaunchPrompt] = useState<string | undefined>(
    undefined
  );
  const [launchMode, setLaunchMode] = useState<TutorMode | undefined>(undefined);
  const [launchSessionId, setLaunchSessionId] = useState<string | undefined>(
    undefined
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleStartFromWelcome = (options?: {
    subject?: SubjectDefinition;
    initialPrompt?: string;
    tab?: string;
  }) => {
    if (options?.subject) setSelectedSubject(options.subject);
    if (options?.initialPrompt) {
      setLaunchPrompt(options.initialPrompt);
      setLaunchMode('tutor');
      setActiveTab('tutor');
    } else if (options?.tab) {
      setActiveTab(options.tab as ActiveTab);
    } else {
      setActiveTab('dashboard');
    }
    setShowWelcome(false);
  };

  const handleLaunchTutor = (options: {
    subject?: SubjectDefinition;
    prompt?: string;
    mode?: TutorMode;
    sessionId?: string;
  }) => {
    if (options.subject) setSelectedSubject(options.subject);
    setLaunchPrompt(options.prompt);
    setLaunchMode(options.mode);
    setLaunchSessionId(options.sessionId);
    setActiveTab('tutor');
    setMobileMenuOpen(false);
  };

  const handleAskAboutDocument = (
    doc: StudyDocument,
    subj?: SubjectDefinition
  ) => {
    if (subj) setSelectedSubject(subj);
    setLaunchMode('doc');
    setLaunchPrompt(
      `Based on the uploaded document "${doc.fileName}", give me an easy-to-understand breakdown of its main concepts and list 3 key exam questions from it.`
    );
    setActiveTab('tutor');
  };

  if (showWelcome) {
    return <WelcomeScreen onStartLearning={handleStartFromWelcome} />;
  }

  return (
    <div className="min-h-screen bg-[#F7F6FC] dark:bg-[#0D101D] text-[#17162B] dark:text-[#EEF0FA] flex">
      {/* Desktop & Mobile Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-68 border-r border-[#E6E2F6] dark:border-[#20253D] bg-white dark:bg-[#111526] flex flex-col transition-transform lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-4 border-b border-[#F0EDF9] dark:border-[#1E233A] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowWelcome(true)}
            className="cursor-pointer"
            title="Back to Welcome Page"
          >
            <StudyMateLogo size="sm" />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#6B6B8A]"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#EFEBFB] dark:bg-[#232048] text-[#4C3EE0] dark:text-[#B4A9FF] font-semibold'
                    : 'text-[#4D4D6B] dark:text-[#A5AAC5] hover:bg-[#FAF9FE] dark:hover:bg-[#191E36]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          {/* Universal Subject Quick Switcher */}
          <div className="pt-5 mt-4 border-t border-[#F0EDF9] dark:border-[#1E233A]">
            <div className="px-3.5 flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-[#6B6B8A] dark:text-[#8E94B2]">
                Universal Subjects
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                handleLaunchTutor({
                  subject: AUTO_DETECT_SUBJECT,
                  mode: 'tutor',
                })
              }
              className={`w-full mb-2 flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'tutor' && selectedSubject.id === 'auto-detect'
                  ? 'bg-[#EFEBFB] dark:bg-[#232048] text-[#4C3EE0] dark:text-[#B4A9FF]'
                  : 'bg-[#FAF9FE] dark:bg-[#171C32] text-[#4D4D6B] dark:text-[#B4B9D4] hover:bg-[#EFEBFB] dark:hover:bg-[#1E2340]'
              }`}
            >
              <span className="h-2 w-2 rounded-xs bg-[#5B4DF0] shrink-0" />
              <span className="truncate">Auto-Detect (Any Subject)</span>
            </button>

            <div className="px-2 mb-2 flex flex-wrap gap-1">
              {SUBJECT_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSidebarCategory(cat.id)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors cursor-pointer ${
                    sidebarCategory === cat.id
                      ? 'bg-[#5B4DF0] text-white'
                      : 'text-[#6B6B8A] dark:text-[#8E94B2] hover:bg-[#F3F0FC] dark:hover:bg-[#1A1F36]'
                  }`}
                >
                  {cat.id === 'competitive'
                    ? 'Exams'
                    : cat.id === 'engineering'
                    ? 'Engg'
                    : cat.id === 'professional'
                    ? 'Skills'
                    : cat.id === 'degree'
                    ? 'Degree'
                    : 'School'}
                </button>
              ))}
            </div>

            <div className="space-y-0.5 max-h-52 overflow-y-auto pr-1">
              {(
                SUBJECT_CATEGORIES.find((c) => c.id === sidebarCategory)
                  ?.subjects || []
              ).map((subj) => {
                const isSelected =
                  activeTab === 'tutor' && selectedSubject.id === subj.id;
                return (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() =>
                      handleLaunchTutor({ subject: subj, mode: 'tutor' })
                    }
                    className={`w-full flex items-center gap-2.5 rounded-lg px-3.5 py-1.5 text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#EFF4FF] dark:bg-[#1B2645] text-[#2563EB] dark:text-[#93C5FD] font-semibold'
                        : 'text-[#525270] dark:text-[#A3A8C3] hover:bg-[#FAF9FE] dark:hover:bg-[#181D34]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-xs shrink-0"
                      style={{ backgroundColor: subj.accentColor }}
                    />
                    <span className="truncate">{subj.shortName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        <div className="p-3.5 border-t border-[#F0EDF9] dark:border-[#1E233A] space-y-2">
          <button
            type="button"
            onClick={() => setShowWelcome(true)}
            className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#5B5B78] dark:text-[#A3A8C3] hover:bg-[#FAF9FE] dark:hover:bg-[#191E36] cursor-pointer"
          >
            <Home className="h-3.5 w-3.5" />
            Home / Welcome Screen
          </button>
        </div>
      </aside>

      {/* Overlay for mobile drawer */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Workspace Header */}
        <header className="sticky top-0 z-20 border-b border-[#E6E2F6] dark:border-[#20253D] bg-white/90 dark:bg-[#111526]/90 backdrop-blur-md px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-lg border border-[#E0DCF5] dark:border-[#2A3052] p-2 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-sm font-display font-bold text-[#17162B] dark:text-white truncate">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Language Selector */}
            <div
              className="inline-flex items-center rounded-xl bg-[#F4F2FC] dark:bg-[#1A1F36] p-0.5"
              role="group"
              aria-label="Select explanation language"
            >
              {(['English', 'Telugu', 'Hindi'] as SupportedLanguage[]).map(
                (lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      language === lang
                        ? 'bg-white dark:bg-[#282E4F] text-[#5B4DF0] dark:text-white shadow-xs'
                        : 'text-[#5B5B78] dark:text-[#A3A8C3]'
                    }`}
                  >
                    {lang === 'Telugu'
                      ? 'తెలుగు'
                      : lang === 'Hindi'
                      ? 'हिंदी'
                      : 'English'}
                  </button>
                )
              )}
            </div>

            {/* Education Level */}
            <div className="hidden sm:flex items-center gap-1.5 rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-2.5 py-1">
              <GraduationCap className="h-3.5 w-3.5 text-[#5B4DF0] dark:text-[#A396FF]" />
              <select
                value={educationLevel}
                onChange={(e) =>
                  setEducationLevel(e.target.value as EducationLevel)
                }
                aria-label="Education level"
                className="bg-transparent text-xs font-medium text-[#17162B] dark:text-white focus:outline-none"
              >
                <option value="School">School</option>
                <option value="College">College</option>
                <option value="Engineering">Engineering</option>
                <option value="Degree & Higher Ed">Degree &amp; Higher Ed</option>
                <option value="Competitive Exams">Competitive Exams</option>
                <option value="Professional Skills">Professional Skills</option>
              </select>
            </div>

            {/* Light / Dark Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-white dark:bg-[#181D34] p-2 text-[#4D4D6B] dark:text-[#C5CAE3] hover:bg-[#F3F0FC] dark:hover:bg-[#222845] cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* Google Auth Button */}
            {user ? (
              <div className="flex items-center gap-2 pl-1">
                {user.photoURL && (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Student'}
                    referrerPolicy="no-referrer"
                    className="h-8 w-8 rounded-full border border-[#DFDBF4] dark:border-[#2A3052] object-cover"
                  />
                )}
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] px-3 py-1.5 text-xs font-semibold hover:bg-[#FAF9FE] dark:hover:bg-[#191E36] cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#5B4DF0] hover:bg-[#4A3CE0] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign in
              </button>
            )}
          </div>
        </header>

        {authError && (
          <div className="mx-6 mt-4 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
            {authError}
          </div>
        )}

        <main className="flex-1 p-4 md:p-6 max-w-[1440px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              onNavigateTab={(t) => setActiveTab(t as ActiveTab)}
              onLaunchTutor={handleLaunchTutor}
            />
          )}

          {activeTab === 'tutor' && (
            <TutorWorkspace
              selectedSubject={selectedSubject}
              onSelectSubject={setSelectedSubject}
              initialPrompt={launchPrompt}
              initialMode={launchMode}
              initialSessionId={launchSessionId}
              onClearLaunchIntent={() => {
                setLaunchPrompt(undefined);
                setLaunchMode(undefined);
                setLaunchSessionId(undefined);
              }}
            />
          )}

          {activeTab === 'notes' && <NotesAndSummarizerView />}

          {activeTab === 'quiz' && <QuizAndExamView />}

          {activeTab === 'flashcards' && <FlashcardsView />}

          {activeTab === 'planner' && <StudyPlannerView />}

          {activeTab === 'code' && <CodeAssistantView />}

          {activeTab === 'documents' && (
            <DocumentsView onAskAboutDocument={handleAskAboutDocument} />
          )}

          {activeTab === 'library' && <BookmarksAndLibraryView />}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <StudyMateProvider>
        <StudyMateAppShell />
      </StudyMateProvider>
    </ErrorBoundary>
  );
}
