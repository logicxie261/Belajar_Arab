import { CheckCircle2, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getVerseAudioUrl, getVerseWordAudioUrl } from '../data/audioMap';
import { VERSE_BREAKDOWNS } from '../data/quranicCurriculum';
import { UserProgress } from '../types';
import { playFeedbackTone } from '../utils/audioEngine';
import { AudioButton } from './AudioButton';

interface VerseDissectorViewProps {
  progress: UserProgress;
  onCompleteVerse: (verseId: string) => void;
  onAudioFeedback: (message: string | null) => void;
}

function shuffleWithSeed(items: string[], seedOffset: number): string[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (i * 7 + seedOffset) % (i + 1);
    const temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
  }
  // Ensure shuffled order differs from original if length > 1
  if (arr.length > 1 && arr.every((val, idx) => val === items[idx])) {
    const first = arr.shift();
    if (first) arr.push(first);
  }
  return arr;
}

export function VerseDissectorView({
  progress,
  onCompleteVerse,
  onAudioFeedback,
}: VerseDissectorViewProps) {
  const [selectedVerseId, setSelectedVerseId] = useState(VERSE_BREAKDOWNS[0].id);
  const [selectedWordIndex, setSelectedWordIndex] = useState(0);

  const activeVerse =
    VERSE_BREAKDOWNS.find((v) => v.id === selectedVerseId) ?? VERSE_BREAKDOWNS[0];
  const activeWord = activeVerse.words[selectedWordIndex] ?? activeVerse.words[0];

  // Translation builder challenge state
  const [availableChunks, setAvailableChunks] = useState<string[]>(() =>
    shuffleWithSeed(activeVerse.translationChunks, 1)
  );
  const [pickedChunks, setPickedChunks] = useState<string[]>([]);
  const [challengeStatus, setChallengeStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  useEffect(() => {
    setSelectedWordIndex(0);
    setAvailableChunks(shuffleWithSeed(activeVerse.translationChunks, activeVerse.verseNumber + 2));
    setPickedChunks([]);
    setChallengeStatus('idle');
  }, [activeVerse]);

  const handlePickChunk = (chunk: string, index: number) => {
    if (challengeStatus === 'correct') return;
    playFeedbackTone('tap', progress.audioMuted);
    const nextAvailable = availableChunks.filter((_, i) => i !== index);
    const nextPicked = [...pickedChunks, chunk];
    setAvailableChunks(nextAvailable);
    setPickedChunks(nextPicked);
    setChallengeStatus('idle');

    if (nextAvailable.length === 0) {
      const isMatch = nextPicked.every((c, idx) => c === activeVerse.translationChunks[idx]);
      if (isMatch) {
        setChallengeStatus('correct');
        playFeedbackTone('success', progress.audioMuted);
        onCompleteVerse(activeVerse.id);
      } else {
        setChallengeStatus('wrong');
        playFeedbackTone('retry', progress.audioMuted);
      }
    }
  };

  const handleRemovePicked = (chunk: string, index: number) => {
    if (challengeStatus === 'correct') return;
    setPickedChunks((prev) => prev.filter((_, i) => i !== index));
    setAvailableChunks((prev) => [...prev, chunk]);
    setChallengeStatus('idle');
  };

  const handleResetChallenge = () => {
    setAvailableChunks(shuffleWithSeed(activeVerse.translationChunks, activeVerse.verseNumber + 3));
    setPickedChunks([]);
    setChallengeStatus('idle');
  };

  const isVerseCompleted = progress.completedVerseIds.includes(activeVerse.id);

  return (
    <div className="space-y-8 pb-16 pt-4">
      <div className="max-w-3xl space-y-2">
        <h1 className="font-display text-3xl font-bold text-[#1A2420] text-balance">
          Bedah Ayat Kata per Kata
        </h1>
        <p className="text-sm sm:text-base text-[#4B5952] leading-relaxed">
          Klik setiap kata Arab di bawah ini dari kanan ke kiri untuk melihat pecahan awalan, kata
          inti, akar huruf, dan perannya dalam ayat. Lalu uji pemahaman Anda dengan menyusun
          terjemahannya.
        </p>
      </div>

      {/* Verse Selector Bar */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih ayat untuk dibedah">
        {VERSE_BREAKDOWNS.map((verse) => {
          const active = verse.id === activeVerse.id;
          const done = progress.completedVerseIds.includes(verse.id);
          return (
            <button
              key={verse.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedVerseId(verse.id)}
              className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#065F46] ${
                active
                  ? 'bg-[#065F46] text-white border-[#065F46]'
                  : 'bg-white text-[#1A2420] border-[#E2D9C5] hover:bg-[#F3EDE0]'
              }`}
            >
              <span className="tabular-nums">
                {verse.surahName} : {verse.verseNumber}
              </span>
              {done && (
                <CheckCircle2
                  className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : 'text-[#065F46]'}`}
                  aria-label="Selesai"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Two-Zone Verse Dissector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 cols: Interactive Arabic Verse + Translation Challenge */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-[#E2D9C5] bg-white p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-medium text-[#4B5952]">
                <span className="font-semibold text-[#065F46]">
                  QS. {activeVerse.surahName} · Ayat {activeVerse.verseNumber}
                </span>
                <span aria-hidden="true"> · </span>
                <span className="font-arabic text-base text-[#1A2420]">{activeVerse.surahArabic}</span>
              </div>

              <AudioButton
                arabicText={activeVerse.fullArabic}
                audioUrl={getVerseAudioUrl(activeVerse.id)}
                speed={progress.speechSpeed}
                muted={progress.audioMuted}
                label="Dengar Ayat Utuh"
                onAudioFeedback={onAudioFeedback}
              />
            </div>

            {/* Interactive RTL Word Tiles */}
            <div className="py-4 border-y border-[#F0E9D8] space-y-3">
              <p className="text-xs font-semibold text-[#4B5952]">
                Klik salah satu kata (dibaca dari kanan ke kiri):
              </p>
              <div className="flex flex-wrap gap-3 justify-start" dir="rtl">
                {activeVerse.words.map((word, idx) => {
                  const selected = idx === selectedWordIndex;
                  return (
                    <button
                      key={word.id}
                      type="button"
                      onClick={() => {
                        setSelectedWordIndex(idx);
                        playFeedbackTone('tap', progress.audioMuted);
                      }}
                      className={`px-4 py-3 rounded-xl border transition-colors text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#065F46] ${
                        selected
                          ? 'bg-[#065F46] text-white border-[#065F46]'
                          : 'bg-[#FAF7F0] text-[#1A2420] border-[#E2D9C5] hover:bg-[#ECFDF5] hover:border-[#059669]'
                      }`}
                    >
                      <span className="block font-arabic text-3xl sm:text-4xl leading-[1.6]">
                        {word.arabic}
                      </span>
                      <span
                        className={`block text-xs mt-1 font-sans ${
                          selected ? 'text-[#ECFDF5]' : 'text-[#4B5952]'
                        }`}
                        dir="ltr"
                      >
                        {word.literalMeaning}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-sm text-[#4B5952] leading-relaxed">{activeVerse.contextTip}</p>
          </div>

          {/* Interactive Susun Arti Ayat Challenge */}
          <div className="rounded-2xl border border-[#E2D9C5] bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#1A2420]">
                  Tantangan Susun Arti Ayat
                </h2>
                <p className="text-xs text-[#4B5952] mt-0.5">
                  Klik potongan frasa di bawah sesuai urutan arti ayat yang tepat.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetChallenge}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-[#E2D9C5] text-xs font-semibold text-[#4B5952] hover:text-[#1A2420] hover:bg-[#FAF7F0] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ulangi</span>
              </button>
            </div>

            {/* Answer Tray */}
            <div
              className={`min-h-[64px] rounded-xl border p-3 flex flex-wrap items-center gap-2 ${
                challengeStatus === 'correct'
                  ? 'bg-[#ECFDF5] border-[#059669]'
                  : challengeStatus === 'wrong'
                    ? 'bg-[#FEF2F2] border-[#DC2626]'
                    : 'bg-[#FAF7F0] border-[#E2D9C5]'
              }`}
            >
              {pickedChunks.length === 0 ? (
                <span className="text-xs text-[#4B5952]">
                  Klik frasa di bawah untuk menyusun terjemahan lengkap...
                </span>
              ) : (
                pickedChunks.map((chunk, idx) => (
                  <button
                    key={`${chunk}-${idx}`}
                    type="button"
                    onClick={() => handleRemovePicked(chunk, idx)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-white border border-[#D4CBB6] text-sm font-medium text-[#1A2420] hover:bg-[#F3EDE0] cursor-pointer"
                  >
                    {chunk}
                  </button>
                ))
              )}
            </div>

            {/* Available Chunks */}
            {availableChunks.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {availableChunks.map((chunk, idx) => (
                  <button
                    key={`${chunk}-${idx}`}
                    type="button"
                    onClick={() => handlePickChunk(chunk, idx)}
                    className="min-h-[40px] px-4 py-2 rounded-lg bg-[#F3EDE0] border border-[#DDD3BE] text-sm font-semibold text-[#1A2420] hover:bg-[#E7DEC9] cursor-pointer"
                  >
                    {chunk}
                  </button>
                ))}
              </div>
            )}

            {challengeStatus === 'correct' && (
              <div className="flex items-center gap-2 text-sm font-semibold text-[#065F46]">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Tepat sekali: &ldquo;{activeVerse.fullTranslation}&rdquo;</span>
              </div>
            )}

            {challengeStatus === 'wrong' && (
              <p className="text-sm font-medium text-[#991B1B]">
                Urutannya belum tepat. Klik potongan kalimat di atas untuk melepasnya, atau tekan Ulangi.
              </p>
            )}

            {isVerseCompleted && challengeStatus === 'idle' && (
              <p className="text-xs font-semibold text-[#065F46]">
                Ayat ini sudah pernah Anda selesaikan. Terjemah lengkap: &ldquo;{activeVerse.fullTranslation}&rdquo;
              </p>
            )}
          </div>
        </div>

        {/* Right 5 cols: Deep Word Analysis Deck */}
        <div className="lg:col-span-5 rounded-2xl border border-[#E2D9C5] bg-white p-6 space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-[#F0E9D8] pb-5">
            <div>
              <p className="text-xs font-semibold text-[#065F46]">{activeWord.wordClass}</p>
              <p className="font-arabic text-4xl text-[#1A2420] mt-2" dir="rtl">
                {activeWord.arabic}
              </p>
              <p className="text-sm font-medium text-[#4B5952] mt-1">{activeWord.transliteration}</p>
            </div>
            <AudioButton
              arabicText={activeWord.arabic}
              audioUrl={getVerseWordAudioUrl(activeWord.id)}
              speed={progress.speechSpeed}
              muted={progress.audioMuted}
              label="Dengar Kata"
              compact
              onAudioFeedback={onAudioFeedback}
            />
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-[#4B5952]">Arti dalam Ayat</p>
              <p className="font-display text-xl font-bold text-[#1A2420] mt-1">
                {activeWord.contextualMeaning}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 py-3 border-y border-[#F0E9D8]">
              <div>
                <p className="text-xs text-[#4B5952]">Arti Literal</p>
                <p className="text-sm font-semibold text-[#1A2420] mt-0.5">{activeWord.literalMeaning}</p>
              </div>
              <div>
                <p className="text-xs text-[#4B5952]">Akar / Unsur</p>
                <p className="text-sm font-semibold text-[#B45309] mt-0.5" dir="auto">
                  {activeWord.rootLetters}
                </p>
              </div>
            </div>

            {/* Morphology Segments */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#4B5952]">Bedah Unsur Kata</p>
              <div className="space-y-2">
                {activeWord.segments.map((seg, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#FAF7F0] border border-[#E2D9C5]"
                  >
                    <div className="text-left">
                      <span className="text-xs font-semibold text-[#065F46] capitalize">
                        {seg.role}
                      </span>
                      <p className="text-sm font-medium text-[#1A2420]">{seg.label}</p>
                    </div>
                    <span className="font-arabic text-2xl text-[#1A2420]" dir="rtl">
                      {seg.arabic}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <p className="text-xs font-semibold text-[#4B5952] mb-1">Catatan Pemahaman</p>
              <p className="text-sm text-[#4B5952] leading-relaxed">{activeWord.note}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
