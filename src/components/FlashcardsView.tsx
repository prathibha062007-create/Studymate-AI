import React, { useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCw,
} from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import { useStudyMate } from '../context/StudyMateContext';
import { generateFlashcardDeck } from '../lib/api';
import { UniversalSubjectPicker } from './UniversalSubjectPicker';
import type { FlashcardDeck, SubjectDefinition } from '../types/studymate';

export const FlashcardsView: React.FC = () => {
  const {
    language,
    documents,
    flashcards: savedDecks,
    saveFlashcardDeck,
    updateFlashcardDeckProgress,
  } = useStudyMate();

  const [subjectObj, setSubjectObj] = useState<SubjectDefinition>(SUBJECTS[0]);
  const subject = subjectObj.name;
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState(8);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [activeDeck, setActiveDeck] = useState<FlashcardDeck | null>(
    savedDecks[0] || null
  );
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const docMatch = documents.find((d) => d.id === selectedDocId);
      const res = await generateFlashcardDeck({
        subject,
        topic: topic.trim() || docMatch?.fileName || '',
        count,
        language,
        documentContext: docMatch?.extractedText,
      });
      if (!res.cards.length) {
        throw new Error('Could not generate flashcards.');
      }
      const created = await saveFlashcardDeck({
        subject,
        topic: topic.trim() || docMatch?.fileName || subject,
        language,
        cards: res.cards,
        masteredCount: 0,
      });
      setActiveDeck(created);
      setCardIndex(0);
      setFlipped(false);
      setShowHint(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Flashcard generation failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  const currentCard = activeDeck?.cards[cardIndex];

  const handleToggleMastered = async () => {
    if (!activeDeck || !currentCard) return;
    const updatedCards = activeDeck.cards.map((c, idx) =>
      idx === cardIndex ? { ...c, mastered: !c.mastered } : c
    );
    const masteredCount = updatedCards.filter((c) => c.mastered).length;
    const updatedDeck = { ...activeDeck, cards: updatedCards, masteredCount };
    setActiveDeck(updatedDeck);
    await updateFlashcardDeckProgress(
      activeDeck.id,
      updatedCards,
      masteredCount
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-slide-up">
      <section className="lg:col-span-4 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6">
        <h1 className="text-xl font-display font-bold text-[#17162B] dark:text-white">
          AI Flashcards
        </h1>
        <p className="mt-1 text-xs text-[#5B5B78] dark:text-[#A3A8C3]">
          Active recall decks generated from any topic, exam, or uploaded document in {language}.
        </p>

        <form onSubmit={handleGenerate} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
              Subject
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
              placeholder="e.g. Trigonometric Identities / Flip-Flops"
              className="w-full rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3.5 py-2.5 text-sm"
            />
          </div>

          {documents.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
                Or From Uploaded Document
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

          <div>
            <label className="block text-xs font-semibold text-[#3E3E5C] dark:text-[#C5CAE3] mb-1.5">
              Number of Cards
            </label>
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full rounded-xl border border-[#DFDBF4] dark:border-[#2A3052] bg-[#FAF9FE] dark:bg-[#181D34] px-3.5 py-2.5 text-sm tabular-nums"
            >
              <option value={6}>6 Cards</option>
              <option value={8}>8 Cards</option>
              <option value={12}>12 Cards</option>
            </select>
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
            {loading ? 'Generating Cards...' : 'Create Flashcard Deck'}
          </button>
        </form>

        {savedDecks.length > 0 && (
          <div className="mt-6 pt-5 border-t border-[#F0EDF9] dark:border-[#20253F]">
            <h3 className="text-xs font-semibold text-[#5B5B78] dark:text-[#A3A8C3]">
              Saved Decks
            </h3>
            <div className="mt-2.5 space-y-1.5 max-h-48 overflow-y-auto">
              {savedDecks.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setActiveDeck(d);
                    setCardIndex(0);
                    setFlipped(false);
                    setShowHint(false);
                  }}
                  className={`w-full text-left rounded-xl p-2.5 text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                    activeDeck?.id === d.id
                      ? 'bg-[#F0EDFD] dark:bg-[#222048] font-semibold'
                      : 'hover:bg-[#FAF9FE] dark:hover:bg-[#191E36]'
                  }`}
                >
                  <span className="truncate">{d.topic}</span>
                  <span className="font-mono tabular-nums text-[#5B4DF0] dark:text-[#A396FF] shrink-0">
                    {d.masteredCount}/{d.cards.length}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="lg:col-span-8 rounded-2xl border border-[#E4E1F5] dark:border-[#242946] bg-white dark:bg-[#14182B] p-6 flex flex-col justify-between min-h-[460px]">
        {loading ? (
          <div className="my-auto flex flex-col items-center text-sm text-[#6B6B8A]">
            <Loader2 className="h-6 w-6 animate-spin text-[#5B4DF0] mb-3" />
            Building active-recall flashcards...
          </div>
        ) : !activeDeck || !currentCard ? (
          <div className="my-auto text-center text-sm text-[#737394] dark:text-[#8E94B2]">
            Generate a new deck on the left to start practicing flashcards.
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-display font-bold text-[#17162B] dark:text-white">
                  {activeDeck.topic}
                </h2>
                <p className="text-xs text-[#6B6B8A] dark:text-[#9096B5] tabular-nums">
                  {activeDeck.subject} · Card {cardIndex + 1} of{' '}
                  {activeDeck.cards.length} · Mastered {activeDeck.masteredCount}
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleMastered}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                  currentCard.mastered
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                    : 'border-[#DFDBF4] dark:border-[#2B3154] text-[#3E3E5C] dark:text-[#C5CAE3]'
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                {currentCard.mastered ? 'Mastered' : 'Mark as Mastered'}
              </button>
            </div>

            {/* Interactive Flip Card */}
            <div
              onClick={() => setFlipped((f) => !f)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              className="my-6 flex-1 min-h-[240px] rounded-2xl border border-[#DFDBF4] dark:border-[#2B3154] bg-gradient-to-br from-[#F9F8FE] via-white to-[#EFF5FF] dark:from-[#1A1D36] dark:via-[#15192E] dark:to-[#13203B] p-8 flex flex-col items-center justify-center text-center cursor-pointer select-none transition-transform hover:scale-[1.005]"
            >
              <span className="text-xs font-medium text-[#5B4DF0] dark:text-[#A396FF]">
                {flipped ? 'Answer / Explanation' : 'Question / Concept'}
              </span>
              <p className="mt-4 max-w-xl text-lg md:text-xl font-display font-semibold text-[#17162B] dark:text-white leading-relaxed">
                {flipped ? currentCard.back : currentCard.front}
              </p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs text-[#6B6B8A] dark:text-[#9096B5]">
                <RotateCw className="h-3.5 w-3.5" />
                Click card to flip
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="text-xs font-semibold text-[#5B4DF0] dark:text-[#A396FF] hover:underline cursor-pointer"
              >
                {showHint ? `Hint: ${currentCard.hint}` : 'Show Hint'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={cardIndex === 0}
                  onClick={() => {
                    setCardIndex((i) => Math.max(0, i - 1));
                    setFlipped(false);
                    setShowHint(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#DFDBF4] dark:border-[#2B3154] px-3.5 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={cardIndex >= activeDeck.cards.length - 1}
                  onClick={() => {
                    setCardIndex((i) =>
                      Math.min(activeDeck.cards.length - 1, i + 1)
                    );
                    setFlipped(false);
                    setShowHint(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#5B4DF0] hover:bg-[#4A3CE0] disabled:opacity-40 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
};
