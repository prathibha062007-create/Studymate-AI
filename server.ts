import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import mammoth from 'mammoth';
import { GoogleGenAI } from '@google/genai';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Initialize Firebase Admin ONLY for stateless ID token verification (no IAM required).
let firebaseProjectId = '';
try {
  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    if (raw.projectId && raw.projectId !== 'remixed-project-id') {
      firebaseProjectId = raw.projectId;
    }
  }
} catch {
  // Ignore config read error; token verification falls back gracefully
}

if (firebaseProjectId) {
  try {
    if (!getApps().length) {
      initializeApp({ projectId: firebaseProjectId });
    } else {
      getApp();
    }
  } catch {
    // Already initialized
  }
}

// Initialize Gemini API client securely on the server side only
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const GEMINI_MODEL = 'gemini-4-hydrogen';

app.use(express.json({ limit: '4mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

interface AuthenticatedRequest extends Request {
  verifiedUid?: string;
}

// Verifies Firebase ID token when Authorization header is provided
async function optionalVerifyToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    next();
    return;
  }
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Invalid authorization header format.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Missing authentication token.' });
    return;
  }
  try {
    if (firebaseProjectId && getApps().length > 0) {
      const decoded = await getAuth().verifyIdToken(token);
      req.verifiedUid = decoded.uid;
    }
    next();
  } catch {
    res.status(401).json({ error: 'Session expired or invalid authentication token. Please sign in again.' });
  }
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403') || lower.includes('not configured')) {
    return {
      status: 400,
      message: 'Gemini API key is missing or invalid. Please check your key in Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'StudyMate AI reached its temporary request rate limit. Please wait a few seconds and try again.',
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 502,
      message: 'The AI model endpoint could not be reached. Please try again in a moment.',
    };
  }
  return {
    status: 500,
    message: rawMessage || 'An unexpected AI service error occurred. Please try again.',
  };
}

function buildLanguageInstruction(language: string): string {
  if (language === 'Telugu') {
    return [
      'Respond in natural, clear Telugu (తెలుగు script) that school and college students easily understand.',
      'Keep standard scientific terms, programming keywords, and mathematical symbols/formulas in English or standard notation inside parentheses so students recognize exam terminology.',
    ].join(' ');
  }
  if (language === 'Hindi') {
    return [
      'Respond in natural, clear Hindi (देवनागरी / हिंदी script) that school and college students easily understand.',
      'Keep standard scientific terms, programming keywords, and mathematical symbols/formulas in English or standard notation inside parentheses so students recognize exam terminology.',
    ].join(' ');
  }
  return 'Respond in clear, simple, student-friendly English.';
}

async function detectSubjectFromQuestion(
  ai: GoogleGenAI,
  question: string
): Promise<{ detectedSubject: string; detectedCategory: string }> {
  try {
    const res = await ai.interactions.create({
      model: GEMINI_MODEL,
      input: `Identify the academic subject, exam, or professional skill for this student question:\n"${question.slice(0, 800)}"`,
      system_instruction:
        'Classify the question into a concise subject name (e.g., "Mathematics", "VLSI Design", "NEET Biology", "UPSC Polity", "Law", "Pharmacy", "Interview Preparation", "Python Programming", etc.) and a broad category ("School Education", "Engineering & Technology", "Degree & Higher Education", "Competitive Examinations", or "Professional Skills").',
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            detectedSubject: { type: 'string' },
            detectedCategory: { type: 'string' },
          },
          required: ['detectedSubject', 'detectedCategory'],
        },
      },
    });
    const parsed = JSON.parse(res.output_text || '{}');
    return {
      detectedSubject: String(parsed.detectedSubject || 'General Studies').slice(0, 80),
      detectedCategory: String(parsed.detectedCategory || 'Universal Academics').slice(0, 60),
    };
  } catch {
    return { detectedSubject: 'General Studies', detectedCategory: 'Universal Academics' };
  }
}

function buildTutorSystemInstruction(params: {
  subject: string;
  mode: string;
  depth: string;
  language: string;
  educationLevel: string;
  documentContext?: string;
}): string {
  const { subject, mode, depth, language, educationLevel, documentContext } = params;

  const depthRules: Record<string, string> = {
    Beginner:
      'Explanation Depth — BEGINNER: Start from the absolute fundamentals. Avoid heavy jargon (or define every new term immediately), use everyday analogies, short clear steps, and a simple worked example.',
    Intermediate:
      'Explanation Depth — INTERMEDIATE: Balance intuitive clarity with formal rigor. Include key definitions, step-by-step formulas or mechanisms, a clean worked example, and practical real-world applications.',
    Advanced:
      'Explanation Depth — ADVANCED: Provide deep university/competitive-exam mastery. Include formal derivations, edge cases, analytical nuances, comparative trade-offs, and practical engineering or domain applications.',
  };

  const modeRules: Record<string, string> = {
    tutor:
      'Act as an encouraging universal academic & skills mentor. Provide: (1) Clear Concept Intuition, (2) Step-by-Step Explanation & Formulas (LaTeX $...$ or $$...$$), (3) Clean ASCII Diagram/Flowchart/Table whenever visual structure helps understanding, and (4) Concrete Examples & Practical Applications.',
    beginner:
      'Explain Like a Beginner: Assume zero prior knowledge. Start from absolute basics using everyday analogies, short sentences, zero intimidating jargon, and a simple worked example.',
    doubt:
      'Doubt Solver Mode: Break the student’s problem into numbered steps (Given, Formula/Concept Used, Step-by-Step Solution, Final Answer, and Common Pitfall to Avoid). Verify calculations carefully.',
    exam:
      'Exam Preparation Mode: Focus on high-yield exam mastery (GATE, JEE, NEET, UPSC, EAPCET, SSC, Banking, CAT, GRE, IELTS, TOEFL, or University/Board exams). Provide crisp definitions, shortcuts/tricks, likely exam questions, and a quick revision checklist.',
    code:
      'Code Assistant Mode: Provide clean, well-commented code in the requested language (C, C++, Java, Python, Verilog, SQL, etc.), explain how it works line by line, analyze time and space complexity, and point out edge cases or bugs.',
    doc:
      'Document Q&A Mode: Answer the student’s question strictly and accurately based on the uploaded study material provided below. Quote or reference specific sections from the material, and clearly mention if something is not covered in the document.',
  };

  const parts = [
    `You are StudyMate AI, a universal personal AI learning assistant capable of teaching ANY academic subject, university degree discipline, competitive exam, or professional skill—never refuse a legitimate educational topic just because it is specialized.`,
    `Current Student Context: Education Level = ${educationLevel || 'College'}, Subject / Track = ${subject || 'General Studies'}.`,
    buildLanguageInstruction(language),
    depthRules[depth] || depthRules.Intermediate,
    modeRules[mode] || modeRules.tutor,
    'Formatting & Clarity Rules: Use clean Markdown headings, bullet lists, LaTeX math ($...$ inline and $$...$$ block), fenced code blocks, and clean ASCII/text diagrams where helpful. For medical, nursing, pharmacy, or legal study topics, provide thorough educational information cleanly.',
  ];

  if (documentContext && documentContext.trim()) {
    parts.push(
      `\n--- UPLOADED STUDY MATERIAL CONTEXT ---\n${documentContext.slice(0, 28000)}\n--- END STUDY MATERIAL ---`
    );
  }

  return parts.join('\n\n');
}

async function withRetry<T>(fn: () => Promise<T>, attempts = 2): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      if (msg.includes('api_key') || msg.includes('400') || msg.includes('403')) {
        throw err;
      }
      if (i < attempts - 1) {
        await new Promise((r) => setTimeout(r, 600 * (i + 1)));
      }
    }
  }
  throw lastError;
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'StudyMate AI' });
});

// 1. AI Chat & Doubt Solver (Streaming SSE or JSON with Smart Subject Detection)
app.post('/api/ai/chat', optionalVerifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      messages,
      subject = 'Auto-Detect (Any Subject)',
      mode = 'tutor',
      depth = 'Intermediate',
      language = 'English',
      educationLevel = 'College',
      documentContext = '',
      stream = true,
    } = req.body ?? {};

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Please enter a question or message.' });
      return;
    }

    const sanitizedMessages = messages
      .slice(-12)
      .filter((m) => m && typeof m.content === 'string' && m.content.trim().length > 0)
      .map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content.trim().slice(0, 8000),
      }));

    if (sanitizedMessages.length === 0) {
      res.status(400).json({ error: 'Message cannot be empty.' });
      return;
    }

    const latestMessage = sanitizedMessages[sanitizedMessages.length - 1];
    const priorHistory = sanitizedMessages.slice(0, -1);

    const promptInput =
      priorHistory.length > 0
        ? `Previous conversation context:\n${priorHistory
            .map((m) => `${m.role === 'user' ? 'Student' : 'StudyMate AI'}: ${m.content}`)
            .join('\n\n')}\n\nCurrent Student Question:\n${latestMessage.content}`
        : latestMessage.content;

    const ai = getGeminiClient();

    let resolvedSubject = String(subject).trim();
    let detectedMeta: { detectedSubject: string; detectedCategory: string } | null = null;
    if (
      !resolvedSubject ||
      resolvedSubject === 'Auto-Detect (Any Subject)' ||
      resolvedSubject === 'Auto-Detect'
    ) {
      detectedMeta = await detectSubjectFromQuestion(ai, latestMessage.content);
      resolvedSubject = detectedMeta.detectedSubject;
    }

    const systemInstruction = buildTutorSystemInstruction({
      subject: resolvedSubject,
      mode: String(mode),
      depth: String(depth),
      language: String(language),
      educationLevel: String(educationLevel),
      documentContext: typeof documentContext === 'string' ? documentContext : '',
    });

    if (stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      if (detectedMeta) {
        res.write(
          `data: ${JSON.stringify({
            type: 'meta',
            detectedSubject: detectedMeta.detectedSubject,
            detectedCategory: detectedMeta.detectedCategory,
          })}\n\n`
        );
      }

      const responseStream = await ai.interactions.create({
        model: GEMINI_MODEL,
        input: promptInput,
        system_instruction: systemInstruction,
        stream: true,
        store: false,
      });

      for await (const event of responseStream) {
        if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
          res.write(`data: ${JSON.stringify({ type: 'delta', text: event.delta.text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
      res.end();
      return;
    }

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        input: promptInput,
        system_instruction: systemInstruction,
        store: false,
      })
    );

    res.json({
      text: interaction.output_text ?? '',
      detectedSubject: detectedMeta?.detectedSubject || resolvedSubject,
      detectedCategory: detectedMeta?.detectedCategory || '',
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    if (res.headersSent) {
      res.write(`data: ${JSON.stringify({ type: 'error', error: formatted.message })}\n\n`);
      res.end();
    } else {
      res.status(formatted.status).json({ error: formatted.message });
    }
  }
});

// 2. AI Notes Generator & Summarizer & Exam Revision Notes
app.post('/api/ai/notes', optionalVerifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      subject = 'Mathematics',
      topic = '',
      sourceText = '',
      kind = 'note',
      language = 'English',
      educationLevel = 'College',
    } = req.body ?? {};

    if (!String(topic).trim() && !String(sourceText).trim()) {
      res.status(400).json({ error: 'Please provide a topic or study material to process.' });
      return;
    }

    const ai = getGeminiClient();
    const langInstruction = buildLanguageInstruction(String(language));

    let prompt = '';
    if (kind === 'summary') {
      prompt = `Summarize the following ${subject} study material for a ${educationLevel} student into concise, crystal-clear revision notes. Include:
1. Main Takeaways (bullet points)
2. Core Concepts & Definitions
3. Key Formulas or Rules (if applicable, using LaTeX)
4. 2 Quick Self-Check Questions

Study Material:
${String(sourceText).slice(0, 28000)}`;
    } else if (kind === 'exam_revision') {
      prompt = `Create an Exam Preparation Revision Sheet for "${topic}" in ${subject} (${educationLevel} level). Include:
1. High-Yield Summary & Core Definitions
2. Important Formulas / Theorems / Circuits / Syntax
3. 5 Most Likely Exam Questions (with brief model answer hints)
4. Common Mistakes Students Make in Exams`;
    } else {
      prompt = `Generate comprehensive, well-organized study notes on "${topic}" in ${subject} (${educationLevel} level). Structure with:
1. Overview & Intuition (with a real-life example)
2. Clear Section Headings
3. Key Definitions & Important Points
4. Essential Formulas / Laws / Code Patterns (using LaTeX $...$ / $$...$$ or code blocks)
5. Quick Summary Table or Cheat Sheet`;
    }

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        input: prompt,
        system_instruction: `You are StudyMate AI, an academic notes architect. ${langInstruction} Output well-formatted Markdown ready for students to save and download.`,
        store: false,
      })
    );

    res.json({
      content: interaction.output_text ?? '',
      title: String(topic).trim() || `${subject} Study Summary`,
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 3. Quiz Generator (Structured JSON)
app.post('/api/ai/quiz', optionalVerifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      subject = 'Physics',
      topic = '',
      difficulty = 'Intermediate',
      questionCount = 5,
      language = 'English',
      documentContext = '',
    } = req.body ?? {};

    const cleanTopic = String(topic).trim();
    if (!cleanTopic && !String(documentContext).trim()) {
      res.status(400).json({ error: 'Please enter a topic or select an uploaded document for the quiz.' });
      return;
    }

    const count = Math.min(Math.max(Number(questionCount) || 5, 3), 12);
    const ai = getGeminiClient();
    const langInstruction = buildLanguageInstruction(String(language));

    const contextSection = documentContext
      ? `\nBase the quiz strictly on this study material:\n${String(documentContext).slice(0, 20000)}`
      : '';

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        input: `Create exactly ${count} high-quality multiple-choice questions on "${cleanTopic || subject}" in ${subject} at "${difficulty}" difficulty level.${contextSection}`,
        system_instruction: `You are StudyMate AI Quiz Master. ${langInstruction} Every question must have exactly 4 distinct options, a valid correctIndex (0 to 3), and a clear, educational explanation of why the answer is correct.`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              questions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    question: { type: 'string' },
                    options: {
                      type: 'array',
                      items: { type: 'string' },
                    },
                    correctIndex: { type: 'integer' },
                    explanation: { type: 'string' },
                  },
                  required: ['id', 'question', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
            required: ['questions'],
          },
        },
      })
    );

    const parsed = JSON.parse(interaction.output_text || '{"questions":[]}');
    const questions = Array.isArray(parsed.questions)
      ? parsed.questions.slice(0, count).map((q: Record<string, unknown>, idx: number) => ({
          id: typeof q.id === 'string' && q.id ? q.id : `q_${idx + 1}`,
          question: String(q.question || ''),
          options: Array.isArray(q.options) ? q.options.slice(0, 4).map(String) : [],
          correctIndex: Math.min(Math.max(Number(q.correctIndex) || 0, 0), 3),
          explanation: String(q.explanation || ''),
        }))
      : [];

    res.json({ questions });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 4. Flashcards Generator (Structured JSON)
app.post('/api/ai/flashcards', optionalVerifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      subject = 'Computer Science',
      topic = '',
      count = 8,
      language = 'English',
      documentContext = '',
    } = req.body ?? {};

    const cleanTopic = String(topic).trim();
    if (!cleanTopic && !String(documentContext).trim()) {
      res.status(400).json({ error: 'Please specify a topic or study material for flashcards.' });
      return;
    }

    const cardCount = Math.min(Math.max(Number(count) || 8, 4), 16);
    const ai = getGeminiClient();
    const langInstruction = buildLanguageInstruction(String(language));

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        input: `Generate ${cardCount} crisp, high-retention study flashcards for "${cleanTopic || subject}" in ${subject}.${
          documentContext ? `\n\nUse this material:\n${String(documentContext).slice(0, 20000)}` : ''
        }`,
        system_instruction: `You are StudyMate AI Flashcard Designer. ${langInstruction} Keep front prompts focused (concept, formula name, or quick question), back answers concise and accurate, and hints helpful.`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              cards: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    front: { type: 'string' },
                    back: { type: 'string' },
                    hint: { type: 'string' },
                  },
                  required: ['id', 'front', 'back', 'hint'],
                },
              },
            },
            required: ['cards'],
          },
        },
      })
    );

    const parsed = JSON.parse(interaction.output_text || '{"cards":[]}');
    const cards = Array.isArray(parsed.cards)
      ? parsed.cards.map((c: Record<string, unknown>, idx: number) => ({
          id: typeof c.id === 'string' && c.id ? c.id : `fc_${idx + 1}`,
          front: String(c.front || ''),
          back: String(c.back || ''),
          hint: String(c.hint || ''),
          mastered: false,
        }))
      : [];

    res.json({ cards });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 5. Personalized AI Study Planner (Structured JSON + Markdown)
app.post('/api/ai/study-plan', optionalVerifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      subjects = [],
      dailyHours = 3,
      examDate = '',
      weakTopics = '',
      language = 'English',
      educationLevel = 'College',
    } = req.body ?? {};

    if (!Array.isArray(subjects) || subjects.length === 0) {
      res.status(400).json({ error: 'Select at least one subject to build your study timetable.' });
      return;
    }

    const hours = Math.min(Math.max(Number(dailyHours) || 3, 1), 14);
    const ai = getGeminiClient();
    const langInstruction = buildLanguageInstruction(String(language));

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        input: `Build a realistic, high-impact 7-day rotating study timetable for a ${educationLevel} student.
Subjects: ${subjects.join(', ')}
Available Study Time: ${hours} hours/day
Target Exam Date: ${examDate || 'Upcoming semester/competitive exam'}
Focus / Weak Topics: ${weakTopics || 'Balanced coverage across concepts, problem solving, and revision'}`,
        system_instruction: `You are StudyMate AI Academic Coach. ${langInstruction} Produce a practical weekly timetable with specific time blocks, spaced repetition, practice quizzes, and short breaks so the student stays consistent without burnout.`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              scheduleMarkdown: { type: 'string' },
              slots: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    dayLabel: { type: 'string' },
                    timeBlock: { type: 'string' },
                    subject: { type: 'string' },
                    focusTopic: { type: 'string' },
                    activityType: { type: 'string' },
                    durationMinutes: { type: 'integer' },
                  },
                  required: ['dayLabel', 'timeBlock', 'subject', 'focusTopic', 'activityType', 'durationMinutes'],
                },
              },
            },
            required: ['title', 'scheduleMarkdown', 'slots'],
          },
        },
      })
    );

    const parsed = JSON.parse(interaction.output_text || '{}');
    res.json({
      title: String(parsed.title || 'Personalized Study Timetable'),
      scheduleMarkdown: String(parsed.scheduleMarkdown || ''),
      slots: Array.isArray(parsed.slots) ? parsed.slots.slice(0, 42) : [],
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 6. Code Assistant (Generate, Explain, Debug)
app.post('/api/ai/code-assist', optionalVerifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      action = 'explain',
      programmingLanguage = 'Python',
      prompt = '',
      code = '',
      language = 'English',
    } = req.body ?? {};

    if (!String(prompt).trim() && !String(code).trim()) {
      res.status(400).json({ error: 'Please enter a coding problem or paste code to analyze.' });
      return;
    }

    const ai = getGeminiClient();
    const langInstruction = buildLanguageInstruction(String(language));

    const userRequest = `Task: ${String(action).toUpperCase()} in ${programmingLanguage}
Student Prompt: ${String(prompt).trim() || 'Analyze the provided code thoroughly.'}
${String(code).trim() ? `\nCode:\n\`\`\`${programmingLanguage.toLowerCase()}\n${String(code).slice(0, 12000)}\n\`\`\`` : ''}`;

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        input: userRequest,
        system_instruction: `You are StudyMate AI Code Mentor specializing in C, C++, Java, Python, and Digital/CS algorithms. ${langInstruction} Provide clean runnable code, step-by-step walkthrough, bug fixes (if debugging), sample I/O, and Time/Space complexity.`,
        store: false,
      })
    );

    res.json({ text: interaction.output_text ?? '' });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 7. Upload & Parse PDF, DOCX, TXT Study Materials
app.post(
  '/api/documents/parse',
  optionalVerifyToken,
  upload.single('file'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'Please select a PDF, DOCX, or TXT file to upload.' });
        return;
      }

      const subject = String(req.body?.subject || 'General Academics');
      const language = String(req.body?.language || 'English');
      const ext = path.extname(file.originalname).toLowerCase();

      let extractedText = '';
      let summary = '';
      let fileType: 'pdf' | 'docx' | 'txt' = 'txt';

      const ai = getGeminiClient();
      const langInstruction = buildLanguageInstruction(language);

      if (ext === '.docx') {
        fileType = 'docx';
        const result = await mammoth.extractRawText({ buffer: file.buffer });
        extractedText = (result.value || '').trim();
        if (!extractedText) {
          res.status(400).json({ error: 'Could not extract readable text from this DOCX file.' });
          return;
        }
        const summaryRes = await withRetry(() =>
          ai.interactions.create({
            model: GEMINI_MODEL,
            input: `Summarize the key topics, definitions, and concepts from this ${subject} document in 5-8 concise bullet points:\n\n${extractedText.slice(0, 22000)}`,
            system_instruction: `You are StudyMate AI. ${langInstruction}`,
            store: false,
          })
        );
        summary = summaryRes.output_text ?? '';
      } else if (ext === '.pdf') {
        fileType = 'pdf';
        const base64Pdf = file.buffer.toString('base64');
        const pdfInteraction = await withRetry(() =>
          ai.interactions.create({
            model: GEMINI_MODEL,
            input: [
              {
                type: 'document',
                mime_type: 'application/pdf',
                data: base64Pdf,
              },
              {
                type: 'text',
                text: `Extract the complete readable study text (preserving headings, formulas, and key points) and write a concise student summary for ${subject}.`,
              },
            ],
            system_instruction: `You are StudyMate AI Document Analyzer. ${langInstruction} Return JSON with extractedText (thorough plain/markdown text of the PDF) and summary (concise bullet overview).`,
            store: false,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  extractedText: { type: 'string' },
                  summary: { type: 'string' },
                },
                required: ['extractedText', 'summary'],
              },
            },
          })
        );
        const parsed = JSON.parse(pdfInteraction.output_text || '{}');
        extractedText = String(parsed.extractedText || '').trim();
        summary = String(parsed.summary || '').trim();
      } else if (ext === '.txt' || ext === '.md') {
        fileType = 'txt';
        extractedText = file.buffer.toString('utf8').trim();
        const summaryRes = await withRetry(() =>
          ai.interactions.create({
            model: GEMINI_MODEL,
            input: `Summarize the key topics and concepts from this ${subject} note:\n\n${extractedText.slice(0, 22000)}`,
            system_instruction: `You are StudyMate AI. ${langInstruction}`,
            store: false,
          })
        );
        summary = summaryRes.output_text ?? '';
      } else {
        res.status(400).json({ error: 'Unsupported file type. Please upload a PDF, DOCX, TXT, or MD file.' });
        return;
      }

      const cappedText = extractedText.slice(0, 48000);
      res.json({
        fileName: file.originalname.slice(0, 180),
        fileType,
        charCount: cappedText.length,
        extractedText: cappedText,
        summary: summary.slice(0, 9500),
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  }
);

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StudyMate AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
