export type SupportedLanguage = 'English' | 'Telugu' | 'Hindi';

export type EducationLevel =
  | 'School'
  | 'College'
  | 'Engineering'
  | 'Degree & Higher Ed'
  | 'Competitive Exams'
  | 'Professional Skills';

export type ExplanationDepth = 'Beginner' | 'Intermediate' | 'Advanced';

export type TutorMode =
  | 'tutor'
  | 'beginner'
  | 'doubt'
  | 'exam'
  | 'code'
  | 'doc';

export type SubjectCategoryId =
  | 'school'
  | 'engineering'
  | 'degree'
  | 'competitive'
  | 'professional';

export interface SubjectDefinition {
  id: string;
  name: string;
  shortName: string;
  categoryId: SubjectCategoryId;
  categoryLabel: string;
  description: string;
  accentColor: string;
  keyTopics: string[];
  suggestedQuestions: string[];
}

export interface SubjectCategoryGroup {
  id: SubjectCategoryId;
  label: string;
  educationLevel: EducationLevel;
  summary: string;
  accentColor: string;
  subjects: SubjectDefinition[];
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  preferredLanguage: SupportedLanguage;
  educationLevel: EducationLevel;
  dailyGoalMinutes: number;
  totalStudyMinutes: number;
  totalSessions: number;
  completedQuizzes: number;
  streakDays: number;
  subjectProgress: Record<string, number>;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudySession {
  id: string;
  ownerId: string;
  title: string;
  subject: string;
  mode: TutorMode;
  language: SupportedLanguage;
  messageCount: number;
  lastMessagePreview: string;
  isBookmarked: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface ChatMessage {
  id: string;
  ownerId: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  language: SupportedLanguage;
  mode: TutorMode;
  detectedSubject?: string;
  isSaved: boolean;
  createdAt: number;
}

export interface SavedNote {
  id: string;
  ownerId: string;
  title: string;
  subject: string;
  kind: 'note' | 'summary' | 'saved_answer' | 'bookmark';
  content: string;
  language: SupportedLanguage;
  isBookmarked: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  selectedIndex?: number;
}

export interface QuizRecord {
  id: string;
  ownerId: string;
  subject: string;
  topic: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Exam-Level';
  language: SupportedLanguage;
  totalQuestions: number;
  score: number;
  percentage: number;
  status: 'completed';
  questions: QuizQuestion[];
  createdAt: number;
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  hint: string;
  mastered?: boolean;
}

export interface FlashcardDeck {
  id: string;
  ownerId: string;
  subject: string;
  topic: string;
  language: SupportedLanguage;
  cards: FlashcardItem[];
  masteredCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface StudyPlanSlot {
  dayLabel: string;
  timeBlock: string;
  subject: string;
  focusTopic: string;
  activityType: string;
  durationMinutes: number;
}

export interface StudyPlan {
  id: string;
  ownerId: string;
  title: string;
  examDate: string;
  dailyHours: number;
  subjects: string[];
  scheduleMarkdown: string;
  slots: StudyPlanSlot[];
  createdAt: number;
  updatedAt: number;
}

export interface StudyDocument {
  id: string;
  ownerId: string;
  fileName: string;
  fileType: 'pdf' | 'docx' | 'txt';
  subject: string;
  charCount: number;
  extractedText: string;
  summary: string;
  createdAt: number;
}

export interface LearningGoal {
  id: string;
  ownerId: string;
  title: string;
  subject: string;
  targetMinutes: number;
  completed: boolean;
  dateKey: string;
  createdAt: number;
  updatedAt: number;
}
