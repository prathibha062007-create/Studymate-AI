import { auth } from './firebase';
import type {
  EducationLevel,
  ExplanationDepth,
  FlashcardItem,
  QuizQuestion,
  StudyPlanSlot,
  SupportedLanguage,
  TutorMode,
} from '../types/studymate';

async function getAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const user = auth.currentUser;
  if (user) {
    try {
      const token = await user.getIdToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    } catch {
      // Proceed without token if unavailable
    }
  }
  return headers;
}

async function parseErrorResponse(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (data && typeof data.error === 'string') {
      return data.error;
    }
  } catch {
    // Ignore JSON parse failure
  }
  return `Request failed with status ${res.status}. Please try again.`;
}

export async function streamTutorChat(params: {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  subject: string;
  mode: TutorMode;
  depth?: ExplanationDepth;
  language: SupportedLanguage;
  educationLevel: EducationLevel;
  documentContext?: string;
  onMeta?: (meta: { detectedSubject: string; detectedCategory: string }) => void;
  onDelta: (chunk: string) => void;
  signal?: AbortSignal;
}): Promise<string> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/ai/chat', {
    method: 'POST',
    headers,
    signal: params.signal,
    body: JSON.stringify({
      messages: params.messages,
      subject: params.subject,
      mode: params.mode,
      depth: params.depth || 'Intermediate',
      language: params.language,
      educationLevel: params.educationLevel,
      documentContext: params.documentContext || '',
      stream: true,
    }),
  });

  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }

  if (!res.body) {
    throw new Error('Streaming response body unavailable.');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split('\n\n');
    buffer = lines.pop() ?? '';

    for (const block of lines) {
      const line = block.trim();
      if (!line.startsWith('data:')) continue;
      const payloadStr = line.slice(5).trim();
      if (!payloadStr) continue;
      try {
        const evt = JSON.parse(payloadStr) as {
          type: string;
          text?: string;
          error?: string;
          detectedSubject?: string;
          detectedCategory?: string;
        };
        if (evt.type === 'meta' && evt.detectedSubject) {
          params.onMeta?.({
            detectedSubject: evt.detectedSubject,
            detectedCategory: evt.detectedCategory || '',
          });
        } else if (evt.type === 'delta' && evt.text) {
          fullText += evt.text;
          params.onDelta(fullText);
        } else if (evt.type === 'error') {
          throw new Error(evt.error || 'AI generation failed.');
        }
      } catch (e) {
        if (e instanceof Error && e.message !== 'Unexpected end of JSON input') {
          throw e;
        }
      }
    }
  }

  return fullText;
}

export async function generateStudyNotes(params: {
  subject: string;
  topic: string;
  sourceText?: string;
  kind: 'note' | 'summary' | 'exam_revision';
  language: SupportedLanguage;
  educationLevel: EducationLevel;
}): Promise<{ title: string; content: string }> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/ai/notes', {
    method: 'POST',
    headers,
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }
  return res.json();
}

export async function generateQuizQuestions(params: {
  subject: string;
  topic: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Exam-Level';
  questionCount: number;
  language: SupportedLanguage;
  documentContext?: string;
}): Promise<{ questions: QuizQuestion[] }> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/ai/quiz', {
    method: 'POST',
    headers,
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }
  return res.json();
}

export async function generateFlashcardDeck(params: {
  subject: string;
  topic: string;
  count: number;
  language: SupportedLanguage;
  documentContext?: string;
}): Promise<{ cards: FlashcardItem[] }> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/ai/flashcards', {
    method: 'POST',
    headers,
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }
  return res.json();
}

export async function generateStudyTimetable(params: {
  subjects: string[];
  dailyHours: number;
  examDate: string;
  weakTopics: string;
  language: SupportedLanguage;
  educationLevel: EducationLevel;
}): Promise<{ title: string; scheduleMarkdown: string; slots: StudyPlanSlot[] }> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/ai/study-plan', {
    method: 'POST',
    headers,
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }
  return res.json();
}

export async function runCodeAssistant(params: {
  action: 'generate' | 'explain' | 'debug';
  programmingLanguage: string;
  prompt: string;
  code: string;
  language: SupportedLanguage;
}): Promise<{ text: string }> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/ai/code-assist', {
    method: 'POST',
    headers,
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }
  return res.json();
}

export async function uploadAndParseStudyDocument(params: {
  file: File;
  subject: string;
  language: SupportedLanguage;
}): Promise<{
  fileName: string;
  fileType: 'pdf' | 'docx' | 'txt';
  charCount: number;
  extractedText: string;
  summary: string;
}> {
  const formData = new FormData();
  formData.append('file', params.file);
  formData.append('subject', params.subject);
  formData.append('language', params.language);

  const headers: Record<string, string> = {};
  const user = auth.currentUser;
  if (user) {
    try {
      const token = await user.getIdToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    } catch {
      // Ignore token error
    }
  }

  const res = await fetch('/api/documents/parse', {
    method: 'POST',
    headers,
    body: formData,
  });
  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }
  return res.json();
}
