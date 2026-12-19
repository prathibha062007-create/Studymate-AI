import React, { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  FileText,
  History,
  Plus,
  RefreshCw,
  Send,
  Square,
  Trash2,
} from 'lucide-react';
import { ALL_SUBJECTS, AUTO_DETECT_SUBJECT, createCustomSubject } from '../data/subjects';
import { useStudyMate } from '../context/StudyMateContext';
import { streamTutorChat } from '../lib/api';
import { MarkdownRenderer } from './MarkdownRenderer';
import { UniversalSubjectPicker } from './UniversalSubjectPicker';
import type {
  ChatMessage,
  ExplanationDepth,
  SubjectDefinition,
  TutorMode,
} from '../types/studymate';

interface TutorWorkspaceProps {
  selectedSubject: SubjectDefinition;
  onSelectSubject: (subj: SubjectDefinition) => void;
  initialPrompt?: string;
  initialMode?: TutorMode;
  initialSessionId?: string;
  onClearLaunchIntent?: () => void;
}

const MODES: Array<{ id: TutorMode; label: string; hint: string }> = [
  { id: 'tutor', label: 'AI Tutor', hint: 'Concepts, formulas, diagrams & applications' },
  { id: 'beginner', label: 'Explain Like Beginner', hint: 'Zero jargon, simple analogies' },
  { id: 'doubt', label: 'Doubt Solver', hint: 'Numbered solution & formula steps' },
  { id: 'exam', label: 'Exam Prep', hint: 'High-yield questions & shortcuts' },
  { id: 'code', label: 'Code Help', hint: 'Logic, syntax & debugging' },
  { id: 'doc', label: 'Document Q&A', hint: 'Answer from uploaded PDF/DOCX' },
];

const DEPTH_LEVELS: ExplanationDepth[] = ['Beginner', 'Intermediate', 'Advanced'];

export const TutorWorkspace: React.FC<TutorWorkspaceProps> = ({
  selectedSubject,
  onSelectSubject,
  initialPrompt,
  initialMode,
  initialSessionId,
  onClearLaunchIntent,
}) => {
  const {
    language,
    educationLevel,
    sessions,
    documents,
    loadSessionMessages,
    saveSessionAndMessagePair,
    toggleSessionBookmark,
    deleteSession,
    saveNoteItem,
  } = useStudyMate();

  const [mode, setMode] = useState<TutorMode>(initialMode || 'tutor');
  const [depth, setDepth] = useState<ExplanationDepth>('Intermediate');
  const [activeSessionId, setActiveSessionId] = useState<string | undefined>(
    initialSessionId
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [streamingText, setStreamingText] = useState('');
  const [detectedInfo, setDetectedInfo] = useState<{
    subject: string;
    category: string;
  } | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedDocId, setSelectedDocId] = useState<string>(
    documents[0]?.id || ''
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const handledPromptRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (documents.length > 0 && !selectedDocId) {
      setSelectedDocId(documents[0].id);
    }
  }, [documents, selectedDocId]);

  useEffect(() => {
    if (initialMode) {
      setMode(initialMode);
    }
  }, [initialMode]);

  useEffect(() => {
    if (initialSessionId) {
      setActiveSessionId(initialSessionId);
      loadSessionMessages(initialSessionId).then(setMessages);
    }
  }, [initialSessionId, loadSessionMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText]);

  const sendPrompt = async (promptText: string, overrideMode?: TutorMode) => {
    const clean = promptText.trim();
    if (!clean || isStreaming) return;

    const activeMode = overrideMode || mode;
    const effectiveDepth: ExplanationDepth =
      activeMode === 'beginner' ? 'Beginner' : depth;
    const activeDoc = documents.find((d) => d.id === selectedDocId);

    if (activeMode === 'doc' && !activeDoc) {
      setErrorMsg(
        'Please upload a PDF or DOCX document in the Study Documents tab first to ask document-specific questions.'
      );
      return;
    }

    setErrorMsg(null);
    setInput('');
    setIsStreaming(true);
    setStreamingText('');
    setDetectedInfo(null);

    const optimisticUserMsg: ChatMessage = {
      id: `temp_u_${Date.now()}`,
      ownerId: 'local',
      sessionId: activeSessionId || 'pending',
      role: 'user',
      content: clean,
      language,
      mode: activeMode,
      isSaved: false,
      createdAt: Date.now(),
    };

    const nextHistory = [...messages, optimisticUserMsg];
    setMessages(nextHistory);

    const controller = new AbortController();
    abortRef.current = controller;

    let resolvedSubjectName = selectedSubject.name;

    try {
      const fullReply = await streamTutorChat({
        messages: nextHistory.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        subject: selectedSubject.name,
        mode: activeMode,
        depth: effectiveDepth,
        language,
        educationLevel,
        documentContext:
          activeMode === 'doc' && activeDoc ? activeDoc.extractedText : '',
        onMeta: (meta) => {
          resolvedSubjectName = meta.detectedSubject;
          setDetectedInfo({
            subject: meta.detectedSubject,
            category: meta.detectedCategory,
          });
        },
        onDelta: (partial) => setStreamingText(partial),
        signal: controller.signal,
      });

      const finalText =
        fullReply.trim() ||
        'I could not generate a response. Please try again.';
      const optimisticAiMsg: ChatMessage = {
        id: `temp_a_${Date.now()}`,
        ownerId: 'local',
        sessionId: activeSessionId || 'pending',
        role: 'assistant',
        content: finalText,
        language,
        mode: activeMode,
        detectedSubject: resolvedSubjectName,
        isSaved: false,
        createdAt: Date.now(),
      };

      setMessages((prev) => [...prev, optimisticAiMsg]);
      setStreamingText('');

      const persistedSubject =
        selectedSubject.id === 'auto-detect'
          ? resolvedSubjectName || 'General Studies'
          : selectedSubject.name;

      const persistedId = await saveSessionAndMessagePair({
        sessionId: activeSessionId,
        subject: persistedSubject,
        mode: activeMode,
        language,
        userMessage: clean,
        assistantMessage: finalText,
      });
      setActiveSessionId(persistedId);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Unable to reach StudyMate AI right now.'
        );
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  useEffect(() => {
    if (
      initialPrompt &&
      initialPrompt !== handledPromptRef.current &&
      !isStreaming
    ) {
      handledPromptRef.current = initialPrompt;
      void sendPrompt(initialPrompt, initialMode);
      onClearLaunchIntent?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  const handleStopStreaming = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
  };

  const handleRegenerate = async () => {
    if (isStreaming || messages.length === 0) return;
    const lastUserIdx = [...messages]
      .reverse()
      .findIndex((m) => m.role === 'user');
    if (lastUserIdx === -1) return;
    const actualIdx = messages.length - 1 - lastUserIdx;
    const lastUserPrompt = messages[actualIdx].content;
    setMessages(messages.slice(0, actualIdx));
    await sendPrompt(lastUserPrompt);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleSaveAnswer = async (msg: ChatMessage) => {
    const subjName =
      msg.detectedSubject ||
      (selectedSubject.id === 'auto-detect'
        ? 'General Studies'
        : selectedSubject.name);
    await saveNoteItem({
      title: `${subjName}: ${msg.content
        .slice(0, 56)
        .replace(/[#*`$\n]/g, ' ')
        .trim()}`,
      subject: subjName,
      kind: 'saved_answer',
      content: msg.content,
      language: msg.language,
      isBookmarked: true,
    });
    setSavedIds((prev) => ({ ...prev, [msg.id]: true }));
  };

  const startNewChat = () => {
    setActiveSessionId(undefined);
    setMessages([]);
    setStreamingText('');
    setDetectedInfo(null);
    setErrorMsg(null);
    setShowHistoryDrawer(false);
  };

  const handleOpenSession = async (sessionId: string) => {
    const sess = sessions.find((s) => s.id === sessionId);
    if (sess) {
      const matchedSubj =
        ALL_SUBJECTS.find((s) => s.name === sess.subject) ||
        createCustomSubject(sess.subject);
      onSelectSubject(matchedSubj);
      setMode(sess.mode);
    }
    setActiveSessionId(sessionId);
    const loaded = await loadSessionMessages(sessionId);
    setMessages(loaded);
    setShowHistoryDrawer(false);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-5 h-[calc(100vh-8.5rem)] min-h-[580px]">
      {/* Chat History Column */}
      <aside
        className={`${
          showHistoryDrawer ? 'block' : 'hidden'
        } lg:block lg:w-68 shrink-0 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-4 flex flex-col overflow-hidden`}
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F1EEF9] dark:border-[#20253F]">
          <span className="text-sm font-display font-bold text-[#17162B] dark:text-white">
            Chat History
          </span>
          <button
            type="button"
            onClick={startNewChat}
            className="inline-flex items-center gap-1 rounded-lg bg-[#5B4DF0] hover:bg-[#4A3CE0] px-2.5 py-1.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            New Chat
          </button>
        </div>

        <div className="mt-3 flex-1 overflow-y-auto space-y-1.5 pr-1">
          {sessions.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#737394] dark:text-[#8E94B2]">
              Ask any question from any subject—your history is saved here.
            </p>
          ) : (
            sessions.map((s) => (
              <div
                key={s.id}
                className={`group rounded-xl p-2.5 transition-colors flex items-start justify-between gap-2 ${
                  activeSessionId === s.id
                    ? 'bg-[#F0EDFD] dark:bg-[#222048]'
                    : 'hover:bg-[#FAF9FE] dark:hover:bg-[#191E36]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleOpenSession(s.id)}
                  className="text-left min-w-0 flex-1 cursor-pointer"
                >
                  <p className="text-xs font-semibold text-[#17162B] dark:text-white truncate">
                    {s.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6B6B8A] dark:text-[#9096B5] truncate">
                    {s.subject} · {s.language}
                  </p>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleSessionBookmark(s.id)}
                    aria-label="Bookmark conversation"
                    className={`p-1 rounded cursor-pointer ${
                      s.isBookmarked
                        ? 'text-[#5B4DF0] dark:text-[#A396FF]'
                        : 'text-[#9A9AB5] hover:text-[#5B4DF0]'
                    }`}
                  >
                    <Bookmark
                      className="h-3.5 w-3.5"
                      fill={s.isBookmarked ? 'currentColor' : 'none'}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (activeSessionId === s.id) startNewChat();
                      void deleteSession(s.id);
                    }}
                    aria-label="Delete conversation"
                    className="p-1 text-[#9A9AB5] hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Main Chat Panel */}
      <div className="flex-1 min-w-0 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] flex flex-col overflow-hidden">
        {/* Universal Subject, Depth & Mode Toolbar */}
        <div className="border-b border-[#F0EDF9] dark:border-[#20253F] px-4 py-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setShowHistoryDrawer((v) => !v)}
                className="lg:hidden inline-flex items-center gap-1.5 rounded-lg border border-[#E0DCF5] dark:border-[#2A3052] px-2.5 py-1.5 text-xs font-medium cursor-pointer"
              >
                <History className="h-3.5 w-3.5" />
                History
              </button>

              <div className="w-60 max-w-full">
                <UniversalSubjectPicker
                  value={selectedSubject}
                  onChange={onSelectSubject}
                  allowAutoDetect
                  compact
                />
              </div>

              {detectedInfo && (
                <span className="text-xs font-medium text-[#5B4DF0] dark:text-[#A396FF]">
                  Detected: {detectedInfo.subject} · {detectedInfo.category}
                </span>
              )}
            </div>

            {/* Depth Level Selector: Beginner / Intermediate / Advanced */}
            <div className="flex items-center gap-2">
              <div
                className="inline-flex items-center rounded-lg bg-[#F4F2FC] dark:bg-[#1A1F36] p-0.5"
                role="group"
                aria-label="Explanation depth"
              >
                {DEPTH_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDepth(lvl)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      depth === lvl
                        ? 'bg-white dark:bg-[#282E4F] text-[#5B4DF0] dark:text-white shadow-xs'
                        : 'text-[#5B5B78] dark:text-[#A3A8C3]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {mode === 'doc' && (
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#5B4DF0] shrink-0" />
              <select
                value={selectedDocId}
                onChange={(e) => setSelectedDocId(e.target.value)}
                className="max-w-xs rounded-lg border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-2.5 py-1 text-xs text-[#17162B] dark:text-white"
              >
                {documents.length === 0 ? (
                  <option value="">No documents uploaded yet</option>
                ) : (
                  documents.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.fileName}
                    </option>
                  ))
                )}
              </select>
            </div>
          )}

          {/* Mode Selector Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                title={m.hint}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === m.id
                    ? 'bg-[#5B4DF0] text-white'
                    : 'bg-[#F4F2FC] dark:bg-[#1A1F36] text-[#4D4D6B] dark:text-[#B4B9D4] hover:bg-[#EAE5FA] dark:hover:bg-[#232946]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Messages Viewport */}
        <div className="flex-1 overflow-y-auto px-4 md:px-6 py-5 space-y-5">
          {messages.length === 0 && !isStreaming ? (
            <div className="max-w-2xl mx-auto py-8 text-center">
              <p className="text-xs font-medium text-[#5B4DF0] dark:text-[#A396FF]">
                {selectedSubject.categoryLabel} · {depth} Depth · {language}
              </p>
              <h2 className="mt-1.5 text-xl font-display font-bold text-[#17162B] dark:text-white">
                {selectedSubject.name}
              </h2>
              <p className="mt-2 text-sm text-[#5B5B78] dark:text-[#A3A8C3]">
                {selectedSubject.description}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-2.5 text-left">
                {(selectedSubject.suggestedQuestions.length > 0
                  ? selectedSubject.suggestedQuestions
                  : AUTO_DETECT_SUBJECT.suggestedQuestions
                ).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendPrompt(q)}
                    className="rounded-xl border border-[#E4E1F5] dark:border-[#252A47] bg-[#FAF9FE] dark:bg-[#181D34] hover:border-[#5B4DF0] p-3.5 text-sm text-[#1E1D36] dark:text-[#E5E8F7] transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, idx) => {
                const isLastAssistant =
                  msg.role === 'assistant' && idx === messages.length - 1;
                return (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[88%] md:max-w-[78%] rounded-2xl px-4 py-3.5 ${
                        msg.role === 'user'
                          ? 'bg-[#5B4DF0] text-white'
                          : 'border border-[#E6E2F6] dark:border-[#252A47] bg-[#FAF9FE] dark:bg-[#181D34] text-[#17162B] dark:text-[#EEF0FA]'
                      }`}
                    >
                      {msg.role === 'user' ? (
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">
                          {msg.content}
                        </p>
                      ) : (
                        <>
                          {msg.detectedSubject && (
                            <p className="mb-2 text-[11px] font-medium text-[#5B4DF0] dark:text-[#A396FF]">
                              Subject: {msg.detectedSubject}
                            </p>
                          )}
                          <MarkdownRenderer content={msg.content} />
                          <div className="mt-3 pt-2.5 border-t border-[#EAE6F8] dark:border-[#252B49] flex flex-wrap items-center gap-3 text-xs text-[#6B6B8A] dark:text-[#989EC0]">
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.id, msg.content)}
                              className="inline-flex items-center gap-1 hover:text-[#17162B] dark:hover:text-white cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              <span>
                                {copiedId === msg.id ? 'Copied' : 'Copy'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleSaveAnswer(msg)}
                              disabled={Boolean(savedIds[msg.id])}
                              className="inline-flex items-center gap-1 hover:text-[#5B4DF0] dark:hover:text-[#A396FF] cursor-pointer disabled:opacity-60"
                            >
                              <Bookmark
                                className="h-3.5 w-3.5"
                                fill={savedIds[msg.id] ? 'currentColor' : 'none'}
                              />
                              <span>
                                {savedIds[msg.id] ? 'Saved to Notes' : 'Save Answer'}
                              </span>
                            </button>

                            {isLastAssistant && !isStreaming && (
                              <button
                                type="button"
                                onClick={handleRegenerate}
                                className="inline-flex items-center gap-1 hover:text-[#5B4DF0] dark:hover:text-[#A396FF] cursor-pointer"
                              >
                                <RefreshCw className="h-3.5 w-3.5" />
                                <span>Regenerate</span>
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}

              {isStreaming && (
                <div className="flex justify-start">
                  <div className="max-w-[88%] md:max-w-[78%] rounded-2xl border border-[#E6E2F6] dark:border-[#252A47] bg-[#FAF9FE] dark:bg-[#181D34] px-4 py-3.5">
                    {streamingText ? (
                      <MarkdownRenderer content={streamingText} />
                    ) : (
                      <div className="flex items-center gap-1.5 py-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#5B4DF0] animate-typing-dot-1" />
                        <span className="h-2 w-2 rounded-full bg-[#5B4DF0] animate-typing-dot-2" />
                        <span className="h-2 w-2 rounded-full bg-[#5B4DF0] animate-typing-dot-3" />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={bottomRef} />
        </div>

        {errorMsg && (
          <div className="mx-4 mb-2 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendPrompt(input);
          }}
          className="border-t border-[#F0EDF9] dark:border-[#20253F] p-3 md:p-4 flex items-end gap-2.5"
        >
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendPrompt(input);
              }
            }}
            placeholder={
              selectedSubject.id === 'auto-detect'
                ? `Ask anything from any subject, degree, or exam in ${language}...`
                : `Ask anything about ${selectedSubject.name} (${depth}) in ${language}...`
            }
            className="flex-1 resize-none rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3.5 py-2.5 text-sm text-[#17162B] dark:text-white placeholder:text-[#8E8EA8] focus:outline-none focus:border-[#5B4DF0]"
          />

          {isStreaming ? (
            <button
              type="button"
              onClick={handleStopStreaming}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-3 text-sm font-semibold text-white transition-colors shrink-0 cursor-pointer"
            >
              <Square className="h-4 w-4" />
              Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#5B4DF0] hover:bg-[#4A3CE0] disabled:opacity-50 px-4 py-3 text-sm font-semibold text-white transition-colors shrink-0 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              Ask
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
