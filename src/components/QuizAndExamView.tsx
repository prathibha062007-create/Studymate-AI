import React, { useState } from 'react';
import { CheckCircle2, Loader2, RotateCcw, XCircle } from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import { useStudyMate } from '../context/StudyMateContext';
import { generateQuizQuestions } from '../lib/api';
import { UniversalSubjectPicker } from './UniversalSubjectPicker';
import type { QuizQuestion, SubjectDefinition } from '../types/studymate';

export const QuizAndExamView: React.FC = () => {
  const { language, documents, quizzes, saveQuizResult } = useStudyMate();
  const [subjectObj, setSubjectObj] = useState<SubjectDefinition>(SUBJECTS[0]);
  const subject = subjectObj.name;
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<
    'Beginner' | 'Intermediate' | 'Exam-Level'
  >('Intermediate');
  const [questionCount, setQuestionCount] = useState(5);
  const [selectedDocId, setSelectedDocId] = useState('');

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitted(false);
    setAnswers({});
    setLoading(true);
    try {
      const docMatch = documents.find((d) => d.id === selectedDocId);
      const res = await generateQuizQuestions({
        subject,
        topic: topic.trim() || docMatch?.fileName || '',
        difficulty,
        questionCount,
        language,
        documentContext: docMatch?.extractedText,
      });
      if (!res.questions.length) {
        throw new Error('Could not generate questions. Try a clearer topic.');
      }
      setQuestions(res.questions);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Quiz generation failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (submitted || questions.length === 0) return;
    let score = 0;
    const finalized = questions.map((q) => {
      const chosen = answers[q.id];
      if (chosen === q.correctIndex) score += 1;
      return { ...q, selectedIndex: chosen ?? -1 };
    });
    const percentage = Math.round((score / questions.length) * 100);
    setQuestions(finalized);
    setSubmitted(true);

    await saveQuizResult({
      subject,
      topic: topic.trim() || subject,
      difficulty,
      language,
      totalQuestions: questions.length,
      score,
      percentage,
      status: 'completed',
      questions: finalized,
    });
  };

  const correctCount = questions.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;

  return (
    <div className="space-y-6 animate-fade-slide-up">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Quiz Builder */}
        <section className="lg:col-span-4 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6">
          <h1 className="text-xl font-display font-bold text-[#17162B] dark:text-white">
            Quiz &amp; Mock Test Generator
          </h1>
          <p className="mt-1 text-xs text-[#5B5B78] dark:text-[#A3A8C3]">
            Generate MCQs by any subject, exam, difficulty, or uploaded document in {language}.
          </p>

          <form onSubmit={handleGenerateQuiz} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
                Subject or Exam
              </label>
              <UniversalSubjectPicker
                value={subjectObj}
                onChange={setSubjectObj}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
                Topic
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. K-Maps / Sorting Algorithms / Optics"
                className="w-full rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3.5 py-2.5 text-sm"
              />
            </div>

            {documents.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
                  Or Base on Uploaded Document
                </label>
                <select
                  value={selectedDocId}
                  onChange={(e) => setSelectedDocId(e.target.value)}
                  className="w-full rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3.5 py-2.5 text-sm"
                >
                  <option value="">None (Use topic above)</option>
                  {documents.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.fileName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
                  Difficulty
                </label>
                <select
                  value={difficulty}
                  onChange={(e) =>
                    setDifficulty(e.target.value as typeof difficulty)
                  }
                  className="w-full rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3 py-2.5 text-sm"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Exam-Level">Exam-Level</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
                  Questions
                </label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3 py-2.5 text-sm tabular-nums"
                >
                  <option value={5}>5 MCQs</option>
                  <option value={8}>8 MCQs</option>
                  <option value={10}>10 MCQs</option>
                </select>
              </div>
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
              {loading ? 'Creating Quiz...' : 'Generate Quiz'}
            </button>
          </form>

          {/* Past Quiz History */}
          {quizzes.length > 0 && (
            <div className="mt-6 pt-5 border-t border-[#F0EDF9] dark:border-[#20253F]">
              <h3 className="text-xs font-semibold text-[#5B5B78] dark:text-[#A3A8C3]">
                Recent Quiz Scores
              </h3>
              <div className="mt-2.5 space-y-2 max-h-48 overflow-y-auto">
                {quizzes.slice(0, 6).map((q) => (
                  <div
                    key={q.id}
                    className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-[#F5F3FC] dark:border-[#1E233B] last:border-0"
                  >
                    <span className="truncate font-medium text-[#17162B] dark:text-white">
                      {q.topic} · {q.difficulty}
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-[#5B4DF0] dark:text-[#A396FF] shrink-0">
                      {q.score}/{q.totalQuestions} ({q.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Active Quiz Stage */}
        <section className="lg:col-span-8 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-sm text-[#6B6B8A]">
              <Loader2 className="h-6 w-6 animate-spin text-[#5B4DF0] mb-3" />
              Drafting conceptual and exam-ready questions...
            </div>
          ) : questions.length === 0 ? (
            <div className="py-20 text-center text-sm text-[#737394] dark:text-[#8E94B2]">
              Configure your quiz settings on the left and click Generate Quiz to begin.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#F0EDF9] dark:border-[#20253F]">
                <div>
                  <h2 className="text-lg font-display font-bold text-[#17162B] dark:text-white">
                    {topic || subject} · {difficulty}
                  </h2>
                  <p className="text-xs text-[#6B6B8A] dark:text-[#9096B5] tabular-nums">
                    {Object.keys(answers).length} of {questions.length} answered
                  </p>
                </div>

                {submitted && (
                  <div className="flex items-center gap-3">
                    <span className="text-base font-display font-bold text-[#5B4DF0] dark:text-[#A396FF] tabular-nums">
                      Score: {correctCount} / {questions.length} (
                      {Math.round((correctCount / questions.length) * 100)}%)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setAnswers({});
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#DFDBF4] dark:border-[#2B3154] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Retry
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                {questions.map((q, qIdx) => {
                  const chosen = answers[q.id];
                  return (
                    <div
                      key={q.id}
                      className="pb-5 border-b border-[#F1EEF9] dark:border-[#20253F] last:border-0"
                    >
                      <p className="text-sm md:text-base font-semibold text-[#17162B] dark:text-white">
                        {qIdx + 1}. {q.question}
                      </p>

                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isCorrect = q.correctIndex === optIdx;

                          let styleClass =
                            'border-[#E4E1F5] dark:border-[#252A47] bg-[#FAF9FE] dark:bg-[#181D34] hover:border-[#6D5DFC]';
                          if (!submitted && isSelected) {
                            styleClass =
                              'border-[#5B4DF0] bg-[#EFEBFB] dark:bg-[#23204A] text-[#17162B] dark:text-white';
                          } else if (submitted && isCorrect) {
                            styleClass =
                              'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                          } else if (submitted && isSelected && !isCorrect) {
                            styleClass =
                              'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={submitted}
                              onClick={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: optIdx,
                                }))
                              }
                              className={`text-left rounded-xl border p-3 text-sm transition-colors flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${styleClass}`}
                            >
                              <span>{opt}</span>
                              {submitted && isCorrect && (
                                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                              )}
                              {submitted && isSelected && !isCorrect && (
                                <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {submitted && (
                        <p className="mt-3 rounded-xl bg-[#F4F2FC] dark:bg-[#1A1F38] px-3.5 py-2.5 text-xs text-[#3E3E5C] dark:text-[#C5CAE3] leading-relaxed">
                          <span className="font-semibold">Explanation:</span>{' '}
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {!submitted && (
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    disabled={Object.keys(answers).length < questions.length}
                    onClick={handleSubmitQuiz}
                    className="rounded-xl bg-[#5B4DF0] hover:bg-[#4A3CE0] disabled:opacity-50 px-6 py-3 text-sm font-semibold text-white cursor-pointer"
                  >
                    Submit Quiz &amp; View Explanations
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
