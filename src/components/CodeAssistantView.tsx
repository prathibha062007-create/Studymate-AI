import React, { useState } from 'react';
import { BookmarkPlus, Check, Copy, Loader2, Play } from 'lucide-react';
import { useStudyMate } from '../context/StudyMateContext';
import { runCodeAssistant } from '../lib/api';
import { MarkdownRenderer } from './MarkdownRenderer';

export const CodeAssistantView: React.FC = () => {
  const { language, saveNoteItem } = useStudyMate();
  const [action, setAction] = useState<'generate' | 'explain' | 'debug'>('generate');
  const [progLang, setProgLang] = useState('Python');
  const [prompt, setPrompt] = useState('');
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setLoading(true);
    try {
      const res = await runCodeAssistant({
        action,
        programmingLanguage: progLang,
        prompt: prompt.trim(),
        code: code.trim(),
        language,
      });
      setOutput(res.text);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Code assistant request failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!output) return;
    await saveNoteItem({
      title: `${progLang} ${action}: ${(prompt || 'Code Helper').slice(0, 48)}`,
      subject: 'Programming (C, C++, Java, Python)',
      kind: 'note',
      content: output,
      language,
      isBookmarked: true,
    });
    setSaved(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-slide-up">
      <section className="lg:col-span-5 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6">
        <h1 className="text-xl font-display font-bold text-[#17162B] dark:text-white">
          AI Code Assistant
        </h1>
        <p className="mt-1 text-xs text-[#5B5B78] dark:text-[#A3A8C3]">
          Write, understand, or fix C, C++, Java, Python, and Verilog programs in {language}.
        </p>

        <div className="mt-4 flex items-center gap-1.5 bg-[#F4F2FC] dark:bg-[#1A1F36] p-1 rounded-xl">
          {[
            { id: 'generate', label: 'Generate' },
            { id: 'explain', label: 'Explain' },
            { id: 'debug', label: 'Debug' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAction(tab.id as typeof action)}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                action === tab.id
                  ? 'bg-white dark:bg-[#262C4A] text-[#17162B] dark:text-white shadow-sm'
                  : 'text-[#5B5B78] dark:text-[#A3A8C3]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleRun} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
              Programming Language
            </label>
            <select
              value={progLang}
              onChange={(e) => setProgLang(e.target.value)}
              className="w-full rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3.5 py-2.5 text-sm"
            >
              <option value="C">C</option>
              <option value="C++">C++</option>
              <option value="Java">Java</option>
              <option value="Python">Python</option>
              <option value="JavaScript">JavaScript / TypeScript</option>
              <option value="Verilog">Verilog HDL</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
              {action === 'generate'
                ? 'Describe the program or algorithm'
                : 'Question or Error Message (Optional)'}
            </label>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={
                action === 'generate'
                  ? 'e.g. Recursive binary search with sample input'
                  : 'e.g. Why is my loop skipping the last array element?'
              }
              className="w-full rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3.5 py-2.5 text-sm"
            />
          </div>

          {action !== 'generate' && (
            <div>
              <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
                Paste Your Code
              </label>
              <textarea
                rows={8}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={`Paste your ${progLang} source code here...`}
                className="w-full rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#141627] text-[#E6EBFF] font-mono text-xs px-3.5 py-3 focus:outline-none focus:border-[#5B4DF0]"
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
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#5B4DF0] hover:bg-[#4A3CE0] disabled:opacity-60 px-4 py-3 text-sm font-semibold text-white cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {loading
              ? 'Analyzing Code...'
              : `${action.charAt(0).toUpperCase() + action.slice(1)} ${progLang}`}
          </button>
        </form>
      </section>

      <section className="lg:col-span-7 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6 flex flex-col min-h-[500px]">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#F0EDF9] dark:border-[#20253F]">
          <h2 className="text-base font-display font-bold text-[#17162B] dark:text-white">
            Code Solution &amp; Walkthrough
          </h2>
          {output && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(output);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E0DCF5] dark:border-[#2B3154] px-3 py-1.5 text-xs font-medium cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saved}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E0DCF5] dark:border-[#2B3154] px-3 py-1.5 text-xs font-medium cursor-pointer disabled:opacity-60"
              >
                <BookmarkPlus className="h-3.5 w-3.5 text-[#5B4DF0]" />
                {saved ? 'Saved' : 'Save'}
              </button>
            </div>
          )}
        </div>

        <div className="mt-4 flex-1 overflow-y-auto">
          {loading ? (
            <div className="py-16 flex flex-col items-center text-sm text-[#6B6B8A]">
              <Loader2 className="h-6 w-6 animate-spin text-[#5B4DF0] mb-3" />
              Preparing code, complexity notes, and edge cases...
            </div>
          ) : output ? (
            <MarkdownRenderer content={output} />
          ) : (
            <div className="py-16 text-center text-sm text-[#737394] dark:text-[#8E94B2]">
              Pick Generate, Explain, or Debug on the left to start.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
