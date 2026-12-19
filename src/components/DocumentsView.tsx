import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  FileText,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import { ALL_SUBJECTS, createCustomSubject, SUBJECTS } from '../data/subjects';
import { useStudyMate } from '../context/StudyMateContext';
import { uploadAndParseStudyDocument } from '../lib/api';
import { MarkdownRenderer } from './MarkdownRenderer';
import { UniversalSubjectPicker } from './UniversalSubjectPicker';
import type { StudyDocument, SubjectDefinition } from '../types/studymate';

interface DocumentsViewProps {
  onAskAboutDocument: (doc: StudyDocument, subj?: SubjectDefinition) => void;
}

export const DocumentsView: React.FC<DocumentsViewProps> = ({
  onAskAboutDocument,
}) => {
  const { language, documents, saveStudyDocument, deleteStudyDocument } =
    useStudyMate();

  const [subjectObj, setSubjectObj] = useState<SubjectDefinition>(SUBJECTS[0]);
  const subject = subjectObj.name;
  const [selectedDoc, setSelectedDoc] = useState<StudyDocument | null>(
    documents[0] || null
  );
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const parsed = await uploadAndParseStudyDocument({
        file,
        subject,
        language,
      });
      const saved = await saveStudyDocument({
        fileName: parsed.fileName,
        fileType: parsed.fileType,
        subject,
        charCount: parsed.charCount,
        extractedText: parsed.extractedText,
        summary: parsed.summary,
      });
      setSelectedDoc(saved);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not process document.'
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-slide-up">
      <section className="lg:col-span-5 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6">
        <h1 className="text-xl font-display font-bold text-[#17162B] dark:text-white">
          Study Materials (PDF &amp; DOCX)
        </h1>
        <p className="mt-1 text-xs text-[#5B5B78] dark:text-[#A3A8C3]">
          Upload lecture slides, textbook chapters, or notes (.pdf, .docx, .txt) to summarize and ask targeted questions.
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
              Subject Category
            </label>
            <UniversalSubjectPicker
              value={subjectObj}
              onChange={setSubjectObj}
            />
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,.md"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="w-full rounded-2xl border-2 border-dashed border-[#CFC8F5] dark:border-[#323960] hover:border-[#5B4DF0] bg-[#FAF9FE] dark:bg-[#181D34] p-7 flex flex-col items-center justify-center text-center transition-colors cursor-pointer disabled:opacity-60"
          >
            {uploading ? (
              <>
                <Loader2 className="h-7 w-7 animate-spin text-[#5B4DF0] mb-2" />
                <span className="text-sm font-semibold text-[#17162B] dark:text-white">
                  Extracting text &amp; summarizing...
                </span>
              </>
            ) : (
              <>
                <Upload className="h-7 w-7 text-[#5B4DF0] dark:text-[#A396FF] mb-2" />
                <span className="text-sm font-semibold text-[#17162B] dark:text-white">
                  Click to upload PDF, DOCX, or TXT
                </span>
                <span className="mt-1 text-xs text-[#6B6B8A] dark:text-[#9096B5]">
                  Maximum file size 10 MB
                </span>
              </>
            )}
          </button>

          {error && (
            <p className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </p>
          )}
        </div>

        <div className="mt-6 pt-5 border-t border-[#F0EDF9] dark:border-[#20253F]">
          <h2 className="text-xs font-semibold text-[#5B5B78] dark:text-[#A3A8C3]">
            Uploaded Documents ({documents.length})
          </h2>

          <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
            {documents.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#737394] dark:text-[#8E94B2]">
                No documents uploaded yet.
              </p>
            ) : (
              documents.map((docItem) => (
                <div
                  key={docItem.id}
                  className={`rounded-xl p-3 flex items-center justify-between gap-2 transition-colors ${
                    selectedDoc?.id === docItem.id
                      ? 'bg-[#F0EDFD] dark:bg-[#222048]'
                      : 'hover:bg-[#FAF9FE] dark:hover:bg-[#191E36]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedDoc(docItem)}
                    className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <FileText className="h-4 w-4 text-[#5B4DF0] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#17162B] dark:text-white truncate">
                        {docItem.fileName}
                      </p>
                      <p className="text-[11px] text-[#6B6B8A] dark:text-[#9096B5] tabular-nums">
                        {docItem.fileType.toUpperCase()} · {docItem.subject} ·{' '}
                        {Math.round(docItem.charCount / 1000)}k chars
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedDoc?.id === docItem.id) setSelectedDoc(null);
                      void deleteStudyDocument(docItem.id);
                    }}
                    aria-label="Delete document"
                    className="p-1 text-[#9A9AB5] hover:text-rose-600 cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="lg:col-span-7 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6 flex flex-col min-h-[500px]">
        {!selectedDoc ? (
          <div className="my-auto text-center text-sm text-[#737394] dark:text-[#8E94B2]">
            Upload or select a study document to inspect its AI summary and ask questions.
          </div>
        ) : (
          <div className="space-y-5 flex-1 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F0EDF9] dark:border-[#20253F]">
              <div className="min-w-0">
                <h2 className="text-lg font-display font-bold text-[#17162B] dark:text-white truncate">
                  {selectedDoc.fileName}
                </h2>
                <p className="text-xs text-[#6B6B8A] dark:text-[#9096B5]">
                  {selectedDoc.subject} · {selectedDoc.fileType.toUpperCase()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const matched =
                    ALL_SUBJECTS.find(
                      (s) => s.name === selectedDoc.subject
                    ) || createCustomSubject(selectedDoc.subject);
                  onAskAboutDocument(selectedDoc, matched);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#5B4DF0] hover:bg-[#4A3CE0] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer shrink-0"
              >
                Ask Questions on This Document
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto flex-1">
              <div>
                <h3 className="text-sm font-display font-bold text-[#17162B] dark:text-white mb-2">
                  Key Takeaways &amp; Summary
                </h3>
                <MarkdownRenderer content={selectedDoc.summary} />
              </div>

              <div className="pt-4 border-t border-[#F0EDF9] dark:border-[#20253F]">
                <h3 className="text-sm font-display font-bold text-[#17162B] dark:text-white mb-2">
                  Extracted Text Excerpt
                </h3>
                <pre className="whitespace-pre-wrap rounded-xl bg-[#FAF9FE] dark:bg-[#181D34] border border-[#E6E2F6] dark:border-[#252A47] p-4 text-xs text-[#3E3E5C] dark:text-[#C5CAE3] max-h-64 overflow-y-auto font-sans leading-relaxed">
                  {selectedDoc.extractedText.slice(0, 4500)}
                  {selectedDoc.extractedText.length > 4500 ? '\n...' : ''}
                </pre>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
