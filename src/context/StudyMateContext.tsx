import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { SUBJECTS } from '../data/subjects';
import type {
  ChatMessage,
  EducationLevel,
  FlashcardDeck,
  LearningGoal,
  QuizRecord,
  SavedNote,
  StudyDocument,
  StudyPlan,
  StudySession,
  SupportedLanguage,
  UserProfile,
} from '../types/studymate';

type ThemeMode = 'light' | 'dark';

interface StudyMateContextValue {
  authReady: boolean;
  user: User | null;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  theme: ThemeMode;
  toggleTheme: () => void;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  educationLevel: EducationLevel;
  setEducationLevel: (lvl: EducationLevel) => void;
  profile: UserProfile;
  sessions: StudySession[];
  notes: SavedNote[];
  quizzes: QuizRecord[];
  flashcards: FlashcardDeck[];
  studyPlans: StudyPlan[];
  documents: StudyDocument[];
  goals: LearningGoal[];
  loadSessionMessages: (sessionId: string) => Promise<ChatMessage[]>;
  saveSessionAndMessagePair: (params: {
    sessionId?: string;
    subject: string;
    mode: StudySession['mode'];
    language: SupportedLanguage;
    userMessage: string;
    assistantMessage: string;
    title?: string;
  }) => Promise<string>;
  toggleSessionBookmark: (sessionId: string) => Promise<void>;
  deleteSession: (sessionId: string) => Promise<void>;
  saveNoteItem: (
    note: Omit<SavedNote, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<SavedNote>;
  toggleNoteBookmark: (noteId: string) => Promise<void>;
  deleteNote: (noteId: string) => Promise<void>;
  saveQuizResult: (
    quiz: Omit<QuizRecord, 'id' | 'ownerId' | 'createdAt'>
  ) => Promise<QuizRecord>;
  saveFlashcardDeck: (
    deck: Omit<FlashcardDeck, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<FlashcardDeck>;
  updateFlashcardDeckProgress: (
    deckId: string,
    cards: FlashcardDeck['cards'],
    masteredCount: number
  ) => Promise<void>;
  saveStudyPlan: (
    plan: Omit<StudyPlan, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<StudyPlan>;
  saveStudyDocument: (
    docItem: Omit<StudyDocument, 'id' | 'ownerId' | 'createdAt'>
  ) => Promise<StudyDocument>;
  deleteStudyDocument: (docId: string) => Promise<void>;
  addLearningGoal: (
    goal: Pick<LearningGoal, 'title' | 'subject' | 'targetMinutes'>
  ) => Promise<void>;
  toggleLearningGoal: (goalId: string) => Promise<void>;
  deleteLearningGoal: (goalId: string) => Promise<void>;
  updateDailyGoalTarget: (minutes: number) => Promise<void>;
  recordStudyProgress: (params: {
    subject: string;
    minutes: number;
    progressDelta?: number;
  }) => Promise<void>;
}

const DEFAULT_PROGRESS: Record<string, number> = Object.fromEntries(
  SUBJECTS.map((s) => [s.name, 0])
);

function makeGuestProfile(): UserProfile {
  return {
    uid: 'guest',
    displayName: 'Student Learner',
    email: '',
    photoURL: '',
    preferredLanguage: 'English',
    educationLevel: 'College',
    dailyGoalMinutes: 60,
    totalStudyMinutes: 0,
    totalSessions: 0,
    completedQuizzes: 0,
    streakDays: 1,
    subjectProgress: { ...DEFAULT_PROGRESS },
  };
}

function generateCleanId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function toMillis(value: unknown): number {
  if (typeof value === 'number') return value;
  if (value && typeof value === 'object' && 'toMillis' in value) {
    return (value as Timestamp).toMillis();
  }
  return Date.now();
}

const LOCAL_KEY = 'studymate_local_state_v1';

const StudyMateContext = createContext<StudyMateContextValue | null>(null);

export const StudyMateProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('studymate_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  });

  const [language, setLanguageState] = useState<SupportedLanguage>('English');
  const [educationLevel, setEducationLevelState] =
    useState<EducationLevel>('College');

  const [profile, setProfile] = useState<UserProfile>(makeGuestProfile);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [sessionMessagesMap, setSessionMessagesMap] = useState<
    Record<string, ChatMessage[]>
  >({});
  const [notes, setNotes] = useState<SavedNote[]>([]);
  const [quizzes, setQuizzes] = useState<QuizRecord[]>([]);
  const [flashcards, setFlashcards] = useState<FlashcardDeck[]>([]);
  const [studyPlans, setStudyPlans] = useState<StudyPlan[]>([]);
  const [documents, setDocuments] = useState<StudyDocument[]>([]);
  const [goals, setGoals] = useState<LearningGoal[]>([]);

  // Apply Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('studymate_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // Load local guest state initially
  const loadLocalState = useCallback(() => {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.profile) setProfile(parsed.profile);
      if (parsed.language) setLanguageState(parsed.language);
      if (parsed.educationLevel) setEducationLevelState(parsed.educationLevel);
      if (Array.isArray(parsed.sessions)) setSessions(parsed.sessions);
      if (parsed.sessionMessagesMap)
        setSessionMessagesMap(parsed.sessionMessagesMap);
      if (Array.isArray(parsed.notes)) setNotes(parsed.notes);
      if (Array.isArray(parsed.quizzes)) setQuizzes(parsed.quizzes);
      if (Array.isArray(parsed.flashcards)) setFlashcards(parsed.flashcards);
      if (Array.isArray(parsed.studyPlans)) setStudyPlans(parsed.studyPlans);
      if (Array.isArray(parsed.documents)) setDocuments(parsed.documents);
      if (Array.isArray(parsed.goals)) setGoals(parsed.goals);
    } catch {
      // Ignore corrupt local state
    }
  }, []);

  // Persist local guest state when unauthenticated
  useEffect(() => {
    if (!authReady || user) return;
    try {
      localStorage.setItem(
        LOCAL_KEY,
        JSON.stringify({
          profile,
          language,
          educationLevel,
          sessions: sessions.slice(0, 30),
          sessionMessagesMap,
          notes: notes.slice(0, 40),
          quizzes: quizzes.slice(0, 30),
          flashcards: flashcards.slice(0, 20),
          studyPlans: studyPlans.slice(0, 10),
          documents: documents.slice(0, 10),
          goals: goals.slice(0, 30),
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    authReady,
    user,
    profile,
    language,
    educationLevel,
    sessions,
    sessionMessagesMap,
    notes,
    quizzes,
    flashcards,
    studyPlans,
    documents,
    goals,
  ]);

  // Hydrate Firestore data when signed in
  const hydrateUserFromFirestore = useCallback(async (firebaseUser: User) => {
    const uid = firebaseUser.uid;
    const userDocRef = doc(db, 'users', uid);

    try {
      const snap = await getDoc(userDocRef);
      if (!snap.exists()) {
        const freshProfile: UserProfile = {
          uid,
          displayName: firebaseUser.displayName || 'Student Learner',
          email: firebaseUser.email || '',
          photoURL: firebaseUser.photoURL || '',
          preferredLanguage: 'English',
          educationLevel: 'College',
          dailyGoalMinutes: 60,
          totalStudyMinutes: 0,
          totalSessions: 0,
          completedQuizzes: 0,
          streakDays: 1,
          subjectProgress: { ...DEFAULT_PROGRESS },
        };
        await setDoc(userDocRef, {
          ...freshProfile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setProfile(freshProfile);
        setLanguageState('English');
        setEducationLevelState('College');
      } else {
        const data = snap.data();
        const loadedProfile: UserProfile = {
          uid,
          displayName: String(data.displayName || firebaseUser.displayName || 'Student'),
          email: String(data.email || firebaseUser.email || ''),
          photoURL: String(data.photoURL || firebaseUser.photoURL || ''),
          preferredLanguage:
            data.preferredLanguage === 'Telugu' || data.preferredLanguage === 'Hindi'
              ? data.preferredLanguage
              : 'English',
          educationLevel:
            data.educationLevel === 'School' ||
            data.educationLevel === 'Engineering' ||
            data.educationLevel === 'Degree & Higher Ed' ||
            data.educationLevel === 'Competitive Exams' ||
            data.educationLevel === 'Professional Skills'
              ? data.educationLevel
              : 'College',
          dailyGoalMinutes: Number(data.dailyGoalMinutes) || 60,
          totalStudyMinutes: Number(data.totalStudyMinutes) || 0,
          totalSessions: Number(data.totalSessions) || 0,
          completedQuizzes: Number(data.completedQuizzes) || 0,
          streakDays: Number(data.streakDays) || 1,
          subjectProgress: {
            ...DEFAULT_PROGRESS,
            ...(data.subjectProgress && typeof data.subjectProgress === 'object'
              ? data.subjectProgress
              : {}),
          },
        };
        setProfile(loadedProfile);
        setLanguageState(loadedProfile.preferredLanguage);
        setEducationLevelState(loadedProfile.educationLevel);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    }

    // Fetch subcollections cleanly with bounded queries
    const fetchScoped = async <T,>(
      subName: string,
      orderField: string
    ): Promise<T[]> => {
      const colPath = `users/${uid}/${subName}`;
      try {
        const q = query(
          collection(db, colPath),
          where('ownerId', '==', uid),
          orderBy(orderField, 'desc'),
          limit(40)
        );
        const snap = await getDocs(q);
        return snap.docs.map((d) => {
          const raw = d.data();
          return {
            ...raw,
            id: d.id,
            createdAt: toMillis(raw.createdAt),
            updatedAt: toMillis(raw.updatedAt ?? raw.createdAt),
          } as T;
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, colPath);
      }
    };

    const [
      loadedSessions,
      loadedNotes,
      loadedQuizzes,
      loadedDecks,
      loadedPlans,
      loadedDocs,
      loadedGoals,
    ] = await Promise.all([
      fetchScoped<StudySession>('sessions', 'updatedAt'),
      fetchScoped<SavedNote>('notes', 'updatedAt'),
      fetchScoped<QuizRecord>('quizzes', 'createdAt'),
      fetchScoped<FlashcardDeck>('flashcards', 'updatedAt'),
      fetchScoped<StudyPlan>('studyPlans', 'updatedAt'),
      fetchScoped<StudyDocument>('documents', 'createdAt'),
      fetchScoped<LearningGoal>('goals', 'createdAt'),
    ]);

    setSessions(loadedSessions);
    setNotes(loadedNotes);
    setQuizzes(loadedQuizzes);
    setFlashcards(loadedDecks);
    setStudyPlans(loadedPlans);
    setDocuments(loadedDocs);
    setGoals(loadedGoals);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          await hydrateUserFromFirestore(firebaseUser);
        } catch (err) {
          console.error(err);
        }
      } else {
        loadLocalState();
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [hydrateUserFromFirestore, loadLocalState]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      setAuthError(msg);
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setSessions([]);
    setSessionMessagesMap({});
    setNotes([]);
    setQuizzes([]);
    setFlashcards([]);
    setStudyPlans([]);
    setDocuments([]);
    setGoals([]);
    setProfile(makeGuestProfile());
  }, []);

  const persistProfilePatch = useCallback(
    async (patch: Partial<UserProfile>) => {
      setProfile((prev) => ({ ...prev, ...patch }));
      if (!user) return;
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, path), {
          ...patch,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  const setLanguage = useCallback(
    (lang: SupportedLanguage) => {
      setLanguageState(lang);
      void persistProfilePatch({ preferredLanguage: lang });
    },
    [persistProfilePatch]
  );

  const setEducationLevel = useCallback(
    (lvl: EducationLevel) => {
      setEducationLevelState(lvl);
      void persistProfilePatch({ educationLevel: lvl });
    },
    [persistProfilePatch]
  );

  const updateDailyGoalTarget = useCallback(
    async (minutes: number) => {
      const clamped = Math.min(Math.max(Math.round(minutes), 10), 480);
      await persistProfilePatch({ dailyGoalMinutes: clamped });
    },
    [persistProfilePatch]
  );

  const recordStudyProgress = useCallback(
    async (params: {
      subject: string;
      minutes: number;
      progressDelta?: number;
    }) => {
      const delta = params.progressDelta ?? 4;
      setProfile((prev) => {
        const currentSubj = prev.subjectProgress[params.subject] ?? 0;
        const nextSubjectProgress = {
          ...prev.subjectProgress,
          [params.subject]: Math.min(100, currentSubj + delta),
        };
        const nextProfile: UserProfile = {
          ...prev,
          totalStudyMinutes: prev.totalStudyMinutes + params.minutes,
          subjectProgress: nextSubjectProgress,
        };
        if (user) {
          const path = `users/${user.uid}`;
          updateDoc(doc(db, path), {
            totalStudyMinutes: nextProfile.totalStudyMinutes,
            subjectProgress: nextSubjectProgress,
            updatedAt: serverTimestamp(),
          }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, path));
        }
        return nextProfile;
      });
    },
    [user]
  );

  const loadSessionMessages = useCallback(
    async (sessionId: string): Promise<ChatMessage[]> => {
      if (!user) {
        return sessionMessagesMap[sessionId] || [];
      }
      const colPath = `users/${user.uid}/sessions/${sessionId}/messages`;
      try {
        const q = query(
          collection(db, colPath),
          where('ownerId', '==', user.uid),
          orderBy('createdAt', 'asc'),
          limit(60)
        );
        const snap = await getDocs(q);
        const msgs = snap.docs.map((d) => {
          const raw = d.data();
          return {
            ...raw,
            id: d.id,
            createdAt: toMillis(raw.createdAt),
          } as ChatMessage;
        });
        setSessionMessagesMap((prev) => ({ ...prev, [sessionId]: msgs }));
        return msgs;
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, colPath);
      }
    },
    [user, sessionMessagesMap]
  );

  const saveSessionAndMessagePair = useCallback(
    async (params: {
      sessionId?: string;
      subject: string;
      mode: StudySession['mode'];
      language: SupportedLanguage;
      userMessage: string;
      assistantMessage: string;
      title?: string;
    }): Promise<string> => {
      const uid = user?.uid || 'guest';
      const now = Date.now();
      const isNew = !params.sessionId;
      const sessionId = params.sessionId || generateCleanId('sess');
      const sessionTitle =
        params.title ||
        params.userMessage.slice(0, 72).replace(/\s+/g, ' ').trim();
      const preview = params.assistantMessage
        .slice(0, 180)
        .replace(/[#*`$]/g, '')
        .trim();

      const existing = sessions.find((s) => s.id === sessionId);
      const nextCount = (existing?.messageCount ?? 0) + 2;

      const userMsgObj: ChatMessage = {
        id: generateCleanId('msg_u'),
        ownerId: uid,
        sessionId,
        role: 'user',
        content: params.userMessage.slice(0, 29000),
        language: params.language,
        mode: params.mode,
        isSaved: false,
        createdAt: now,
      };

      const aiMsgObj: ChatMessage = {
        id: generateCleanId('msg_a'),
        ownerId: uid,
        sessionId,
        role: 'assistant',
        content: params.assistantMessage.slice(0, 29000),
        language: params.language,
        mode: params.mode,
        isSaved: false,
        createdAt: now + 1,
      };

      const nextSession: StudySession = existing
        ? {
            ...existing,
            messageCount: nextCount,
            lastMessagePreview: preview,
            language: params.language,
            mode: params.mode,
            updatedAt: now,
          }
        : {
            id: sessionId,
            ownerId: uid,
            title: sessionTitle || `${params.subject} Session`,
            subject: params.subject,
            mode: params.mode,
            language: params.language,
            messageCount: 2,
            lastMessagePreview: preview,
            isBookmarked: false,
            createdAt: now,
            updatedAt: now,
          };

      setSessions((prev) => [
        nextSession,
        ...prev.filter((s) => s.id !== sessionId),
      ]);
      setSessionMessagesMap((prev) => ({
        ...prev,
        [sessionId]: [...(prev[sessionId] || []), userMsgObj, aiMsgObj],
      }));

      if (isNew) {
        setProfile((prev) => ({
          ...prev,
          totalSessions: prev.totalSessions + 1,
          totalStudyMinutes: prev.totalStudyMinutes + 5,
          subjectProgress: {
            ...prev.subjectProgress,
            [params.subject]: Math.min(
              100,
              (prev.subjectProgress[params.subject] ?? 0) + 5
            ),
          },
        }));
      } else {
        void recordStudyProgress({
          subject: params.subject,
          minutes: 3,
          progressDelta: 2,
        });
      }

      if (user) {
        const sessPath = `users/${user.uid}/sessions/${sessionId}`;
        try {
          if (isNew) {
            await setDoc(doc(db, sessPath), {
              id: nextSession.id,
              ownerId: user.uid,
              title: nextSession.title,
              subject: nextSession.subject,
              mode: nextSession.mode,
              language: nextSession.language,
              messageCount: nextSession.messageCount,
              lastMessagePreview: nextSession.lastMessagePreview,
              isBookmarked: false,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            await updateDoc(doc(db, `users/${user.uid}`), {
              totalSessions: profile.totalSessions + 1,
              totalStudyMinutes: profile.totalStudyMinutes + 5,
              subjectProgress: {
                ...profile.subjectProgress,
                [params.subject]: Math.min(
                  100,
                  (profile.subjectProgress[params.subject] ?? 0) + 5
                ),
              },
              updatedAt: serverTimestamp(),
            });
          } else {
            await updateDoc(doc(db, sessPath), {
              messageCount: nextSession.messageCount,
              lastMessagePreview: nextSession.lastMessagePreview,
              language: nextSession.language,
              mode: nextSession.mode,
              updatedAt: serverTimestamp(),
            });
          }

          await setDoc(doc(db, `${sessPath}/messages/${userMsgObj.id}`), {
            ...userMsgObj,
            ownerId: user.uid,
            createdAt: serverTimestamp(),
          });
          await setDoc(doc(db, `${sessPath}/messages/${aiMsgObj.id}`), {
            ...aiMsgObj,
            ownerId: user.uid,
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, sessPath);
        }
      }

      return sessionId;
    },
    [user, sessions, profile, recordStudyProgress]
  );

  const toggleSessionBookmark = useCallback(
    async (sessionId: string) => {
      const target = sessions.find((s) => s.id === sessionId);
      if (!target) return;
      const nextVal = !target.isBookmarked;
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId ? { ...s, isBookmarked: nextVal } : s
        )
      );
      if (user) {
        const path = `users/${user.uid}/sessions/${sessionId}`;
        try {
          await updateDoc(doc(db, path), {
            isBookmarked: nextVal,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }
    },
    [sessions, user]
  );

  const deleteSession = useCallback(
    async (sessionId: string) => {
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      if (user) {
        const path = `users/${user.uid}/sessions/${sessionId}`;
        try {
          await deleteDoc(doc(db, path));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      }
    },
    [user]
  );

  const saveNoteItem = useCallback(
    async (
      noteInput: Omit<SavedNote, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
    ): Promise<SavedNote> => {
      const uid = user?.uid || 'guest';
      const id = generateCleanId('note');
      const now = Date.now();
      const newNote: SavedNote = {
        ...noteInput,
        id,
        ownerId: uid,
        title: noteInput.title.slice(0, 195),
        content: noteInput.content.slice(0, 39000),
        createdAt: now,
        updatedAt: now,
      };
      setNotes((prev) => [newNote, ...prev]);

      if (user) {
        const path = `users/${user.uid}/notes/${id}`;
        try {
          await setDoc(doc(db, path), {
            ...newNote,
            ownerId: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }
      void recordStudyProgress({
        subject: noteInput.subject,
        minutes: 4,
        progressDelta: 3,
      });
      return newNote;
    },
    [user, recordStudyProgress]
  );

  const toggleNoteBookmark = useCallback(
    async (noteId: string) => {
      const target = notes.find((n) => n.id === noteId);
      if (!target) return;
      const nextVal = !target.isBookmarked;
      setNotes((prev) =>
        prev.map((n) =>
          n.id === noteId ? { ...n, isBookmarked: nextVal } : n
        )
      );
      if (user) {
        const path = `users/${user.uid}/notes/${noteId}`;
        try {
          await updateDoc(doc(db, path), {
            isBookmarked: nextVal,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }
    },
    [notes, user]
  );

  const deleteNote = useCallback(
    async (noteId: string) => {
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
      if (user) {
        const path = `users/${user.uid}/notes/${noteId}`;
        try {
          await deleteDoc(doc(db, path));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      }
    },
    [user]
  );

  const saveQuizResult = useCallback(
    async (
      quizInput: Omit<QuizRecord, 'id' | 'ownerId' | 'createdAt'>
    ): Promise<QuizRecord> => {
      const uid = user?.uid || 'guest';
      const id = generateCleanId('quiz');
      const now = Date.now();
      const record: QuizRecord = {
        ...quizInput,
        id,
        ownerId: uid,
        createdAt: now,
      };
      setQuizzes((prev) => [record, ...prev]);

      const progressGain = Math.max(4, Math.round(quizInput.percentage / 12));
      setProfile((prev) => ({
        ...prev,
        completedQuizzes: prev.completedQuizzes + 1,
        totalStudyMinutes: prev.totalStudyMinutes + 8,
        subjectProgress: {
          ...prev.subjectProgress,
          [quizInput.subject]: Math.min(
            100,
            (prev.subjectProgress[quizInput.subject] ?? 0) + progressGain
          ),
        },
      }));

      if (user) {
        const path = `users/${user.uid}/quizzes/${id}`;
        try {
          await setDoc(doc(db, path), {
            ...record,
            ownerId: user.uid,
            createdAt: serverTimestamp(),
          });
          await updateDoc(doc(db, `users/${user.uid}`), {
            completedQuizzes: profile.completedQuizzes + 1,
            totalStudyMinutes: profile.totalStudyMinutes + 8,
            subjectProgress: {
              ...profile.subjectProgress,
              [quizInput.subject]: Math.min(
                100,
                (profile.subjectProgress[quizInput.subject] ?? 0) + progressGain
              ),
            },
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }
      return record;
    },
    [user, profile]
  );

  const saveFlashcardDeck = useCallback(
    async (
      deckInput: Omit<
        FlashcardDeck,
        'id' | 'ownerId' | 'createdAt' | 'updatedAt'
      >
    ): Promise<FlashcardDeck> => {
      const uid = user?.uid || 'guest';
      const id = generateCleanId('deck');
      const now = Date.now();
      const deck: FlashcardDeck = {
        ...deckInput,
        id,
        ownerId: uid,
        createdAt: now,
        updatedAt: now,
      };
      setFlashcards((prev) => [deck, ...prev]);

      if (user) {
        const path = `users/${user.uid}/flashcards/${id}`;
        try {
          await setDoc(doc(db, path), {
            ...deck,
            ownerId: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }
      void recordStudyProgress({
        subject: deckInput.subject,
        minutes: 4,
        progressDelta: 3,
      });
      return deck;
    },
    [user, recordStudyProgress]
  );

  const updateFlashcardDeckProgress = useCallback(
    async (
      deckId: string,
      cards: FlashcardDeck['cards'],
      masteredCount: number
    ) => {
      setFlashcards((prev) =>
        prev.map((d) =>
          d.id === deckId
            ? { ...d, cards, masteredCount, updatedAt: Date.now() }
            : d
        )
      );
      if (user) {
        const path = `users/${user.uid}/flashcards/${deckId}`;
        try {
          await updateDoc(doc(db, path), {
            cards,
            masteredCount,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }
    },
    [user]
  );

  const saveStudyPlan = useCallback(
    async (
      planInput: Omit<StudyPlan, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
    ): Promise<StudyPlan> => {
      const uid = user?.uid || 'guest';
      const id = generateCleanId('plan');
      const now = Date.now();
      const plan: StudyPlan = {
        ...planInput,
        id,
        ownerId: uid,
        createdAt: now,
        updatedAt: now,
      };
      setStudyPlans((prev) => [plan, ...prev]);
      if (user) {
        const path = `users/${user.uid}/studyPlans/${id}`;
        try {
          await setDoc(doc(db, path), {
            ...plan,
            ownerId: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }
      return plan;
    },
    [user]
  );

  const saveStudyDocument = useCallback(
    async (
      docInput: Omit<StudyDocument, 'id' | 'ownerId' | 'createdAt'>
    ): Promise<StudyDocument> => {
      const uid = user?.uid || 'guest';
      const id = generateCleanId('doc');
      const now = Date.now();
      const docItem: StudyDocument = {
        ...docInput,
        id,
        ownerId: uid,
        extractedText: docInput.extractedText.slice(0, 48000),
        summary: docInput.summary.slice(0, 9500),
        createdAt: now,
      };
      setDocuments((prev) => [docItem, ...prev]);
      if (user) {
        const path = `users/${user.uid}/documents/${id}`;
        try {
          await setDoc(doc(db, path), {
            ...docItem,
            ownerId: user.uid,
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }
      return docItem;
    },
    [user]
  );

  const deleteStudyDocument = useCallback(
    async (docId: string) => {
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
      if (user) {
        const path = `users/${user.uid}/documents/${docId}`;
        try {
          await deleteDoc(doc(db, path));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      }
    },
    [user]
  );

  const addLearningGoal = useCallback(
    async (goalInput: Pick<LearningGoal, 'title' | 'subject' | 'targetMinutes'>) => {
      const uid = user?.uid || 'guest';
      const id = generateCleanId('goal');
      const now = Date.now();
      const dateKey = new Date().toISOString().slice(0, 10);
      const goal: LearningGoal = {
        id,
        ownerId: uid,
        title: goalInput.title.slice(0, 195),
        subject: goalInput.subject,
        targetMinutes: goalInput.targetMinutes,
        completed: false,
        dateKey,
        createdAt: now,
        updatedAt: now,
      };
      setGoals((prev) => [goal, ...prev]);
      if (user) {
        const path = `users/${user.uid}/goals/${id}`;
        try {
          await setDoc(doc(db, path), {
            ...goal,
            ownerId: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }
    },
    [user]
  );

  const toggleLearningGoal = useCallback(
    async (goalId: string) => {
      const target = goals.find((g) => g.id === goalId);
      if (!target) return;
      const nextCompleted = !target.completed;
      setGoals((prev) =>
        prev.map((g) =>
          g.id === goalId
            ? { ...g, completed: nextCompleted, updatedAt: Date.now() }
            : g
        )
      );
      if (nextCompleted) {
        void recordStudyProgress({
          subject: target.subject,
          minutes: target.targetMinutes,
          progressDelta: 5,
        });
      }
      if (user) {
        const path = `users/${user.uid}/goals/${goalId}`;
        try {
          await updateDoc(doc(db, path), {
            completed: nextCompleted,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }
    },
    [goals, user, recordStudyProgress]
  );

  const deleteLearningGoal = useCallback(
    async (goalId: string) => {
      setGoals((prev) => prev.filter((g) => g.id !== goalId));
      if (user) {
        const path = `users/${user.uid}/goals/${goalId}`;
        try {
          await deleteDoc(doc(db, path));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      }
    },
    [user]
  );

  return (
    <StudyMateContext.Provider
      value={{
        authReady,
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
        profile,
        sessions,
        notes,
        quizzes,
        flashcards,
        studyPlans,
        documents,
        goals,
        loadSessionMessages,
        saveSessionAndMessagePair,
        toggleSessionBookmark,
        deleteSession,
        saveNoteItem,
        toggleNoteBookmark,
        deleteNote,
        saveQuizResult,
        saveFlashcardDeck,
        updateFlashcardDeckProgress,
        saveStudyPlan,
        saveStudyDocument,
        deleteStudyDocument,
        addLearningGoal,
        toggleLearningGoal,
        deleteLearningGoal,
        updateDailyGoalTarget,
        recordStudyProgress,
      }}
    >
      {children}
    </StudyMateContext.Provider>
  );
};

export function useStudyMate() {
  const ctx = useContext(StudyMateContext);
  if (!ctx) {
    throw new Error('useStudyMate must be used within StudyMateProvider');
  }
  return ctx;
}
