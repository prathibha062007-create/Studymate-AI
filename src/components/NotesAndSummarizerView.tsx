import React, { useState } from 'react';
import { BookmarkPlus, Check, Copy, Download, Loader2 } from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import { useStudyMate } from '../context/StudyMateContext';
import { generateStudyNotes } from '../lib/api';
import { MarkdownRenderer } from './MarkdownRenderer';
import { UniversalSubjectPicker } from './UniversalSubjectPicker';
import type { SubjectDefinition } from '../types/studymate';

export const NotesAndSummarizerView: React.FC = () => {
  const { language, educationLevel, saveNoteItem } = useStudyMate();
  const [mode, setMode] = useState<'note' | 'summary' | 'exam_revision'>('note');
  const [subjectObj, setSubjectObj] = useState<SubjectDefinition>(SUBJECTS[0]);
  const subject = subjectObj.name;
  const [topic, setTopic] = useState('');
  const [sourceText, setSourceText] = useState('');
  const [generatedTitle, setGeneratedTitle] = useState('');
  const [generatedContent, setGeneratedContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setLoading(true);
    try {
      const res = await generateStudyNotes({
        subject,
        topic: topic.trim(),
        sourceText: sourceText.trim(),
        kind: mode,
        language,
        educationLevel,
      });
      setGeneratedTitle(res.title);
      setGeneratedContent(res.content);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to generate notes.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!generatedContent) return;
    await saveNoteItem({
      title: generatedTitle || `${subject} Notes`,
      subject,
      kind: mode === 'summary' ? 'summary' : 'note',
      content: generatedContent,
      language,
      isBookmarked: true,
    });
    setSaved(true);
  };

  const handleDownload = () => {
    if (!generatedContent) return;
    const blob = new Blob(
      [`# ${generatedTitle || subject}\n\n${generatedContent}`],
      { type: 'text/markdown;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(generatedTitle || subject)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-slide-up">
      <section className="lg:col-span-5 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6">
        <h1 className="text-xl font-display font-bold text-[#17162B] dark:text-white">
          AI Notes &amp; Summarizer
        </h1>
        <p className="mt-1 text-xs text-[#5B5B78] dark:text-[#A3A8C3]">
          Create structured study notes, exam revision sheets, or condense long paragraphs in {language}.
        </p>

        <div className="mt-4 flex items-center gap-1.5 bg-[#F4F2FC] dark:bg-[#1A1F36] p-1 rounded-xl">
          {[
            { id: 'note', label: 'AI Notes' },
            { id: 'summary', label: 'Summarizer' },
            { id: 'exam_revision', label: 'Exam Sheet' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id as typeof mode)}
              className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === tab.id
                  ? 'bg-white dark:bg-[#262C4A] text-[#17162B] dark:text-white shadow-sm'
                  : 'text-[#5B5B78] dark:text-[#A3A8C3]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleGenerate} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
              Subject or Custom Topic Stream
            </label>
            <UniversalSubjectPicker
              value={subjectObj}
              onChange={setSubjectObj}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
              {mode === 'summary' ? 'Title (Optional)' : 'Topic or Chapter'}
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={
                mode === 'summary'
                  ? 'e.g. Chapter 4 Thermodynamics Summary'
                  : 'e.g. Laplace Transforms / Kirchhoff Voltage Law'
              }
              className="w-full rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3.5 py-2.5 text-sm text-[#17162B] dark:text-white"
            />
          </div>

          {mode === 'summary' && (
            <div>
              <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
                Paste Study Material to Summarize
              </label>
              <textarea
                rows={7}
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                placeholder="Paste textbook paragraphs, lecture transcripts, or long notes here..."
                className="w-full rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3.5 py-2.5 text-sm text-[#17162B] dark:text-white"
              />
            </div>
          )}

          {error && (
            <p className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#5B4DF0] hover:bg-[#4A3CE0] disabled:opacity-60 px-4 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading
              ? 'Generating with Gemini AI...'
              : mode === 'summary'
              ? 'Summarize Material'
              : mode === 'exam_revision'
              ? 'Generate Exam Revision Sheet'
              : 'Generate Organized Notes'}
          </button>
        </form>
      </section>

      <section className="lg:col-span-7 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6 flex flex-col min-h-[500px]">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F0EDF9] dark:border-[#20253F]">
          <h2 className="text-base font-display font-bold text-[#17162B] dark:text-white truncate">
            {generatedTitle || 'Generated Study Notes Preview'}
          </h2>
          {generatedContent && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(generatedContent);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E0DCF5] dark:border-[#2B3154] px-3 py-1.5 text-xs font-medium cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saved}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E0DCF5] dark:border-[#2B3154] px-3 py-1.5 text-xs font-medium cursor-pointer disabled:opacity-60"
              >
                <BookmarkPlus className="h-3.5 w-3.5 text-[#5B4DF0]" />
                {saved ? 'Saved' : 'Save'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#EFF4FF] dark:bg-[#222B4A] px-3 py-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#93C5FD] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download .md
              </button>
            </div>
          )}
        </div>

        <div className="mt-4 flex-1 overflow-y-auto">
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-sm text-[#6B6B8A] dark:text-[#9096B5]">
              <Loader2 className="h-6 w-6 animate-spin text-[#5B4DF0] mb-3" />
              Organizing headings, formulas, and key points...
            </div>
          ) : generatedContent ? (
            <MarkdownRenderer content={generatedContent} />
          ) : (
            <div className="py-16 text-center text-sm text-[#737394] dark:text-[#8E94B2]">
              Choose a subject and enter a topic on the left to generate structured study notes you can save and download.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
