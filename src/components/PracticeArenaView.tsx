import { ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getLessonAudioUrl } from '../data/audioMap';
import { LEARNING_STAGES } from '../data/quranicCurriculum';
import { UserProgress } from '../types';
import { playFeedbackTone } from '../utils/audioEngine';
import { AudioButton } from './AudioButton';

interface PracticeArenaViewProps {
  progress: UserProgress;
  onRecordQuizResult: (correctCount: number, totalCount: number) => void;
  onAudioFeedback: (message: string | null) => void;
}

type PracticeMode = 'quiz' | 'match';

interface FlashQuestion {
  id: string;
  arabic: string;
  transliteration: string;
  correctMeaning: string;
  options: string[];
  reference: string;
}

interface MatchPair {
  id: string;
  arabic: string;
  meaning: string;
}

function buildFlashQuestions(seed: number): FlashQuestion[] {
  const allLessons = LEARNING_STAGES.flatMap((s) => s.lessons);
  const rotated = [...allLessons.slice(seed % allLessons.length), ...allLessons.slice(0, seed % allLessons.length)];
  const chosen = rotated.slice(0, 6);

  return chosen.map((lesson, idx) => {
    const distractors = allLessons
      .filter((other) => other.id !== lesson.id)
      .slice(idx * 2, idx * 2 + 3)
      .map((d) => d.meaning);

    const rawOptions = [lesson.meaning, ...distractors];
    // Deterministic shuffle per question
    const shift = (idx + seed) % rawOptions.length;
    const options = [...rawOptions.slice(shift), ...rawOptions.slice(0, shift)];

    return {
      id: lesson.id,
      arabic: lesson.arabic.split('/')[0].trim(),
      transliteration: lesson.transliteration.split('/')[0].trim(),
      correctMeaning: lesson.meaning,
      options,
      reference: lesson.quranExample.reference,
    };
  });
}

function buildMatchPairs(seed: number): { left: MatchPair[]; right: MatchPair[] } {
  const pool: MatchPair[] = [
    { id: 'm1', arabic: 'رَبُّنَا', meaning: 'Tuhan kami' },
    { id: 'm2', arabic: 'عَلَيْهِمْ', meaning: 'Atas mereka' },
    { id: 'm3', arabic: 'فِي', meaning: 'Di dalam' },
    { id: 'm4', arabic: 'مِنْ', meaning: 'Dari' },
    { id: 'm5', arabic: 'إِنَّ', meaning: 'Sesungguhnya' },
    { id: 'm6', arabic: 'هُدًى', meaning: 'Petunjuk' },
    { id: 'm7', arabic: 'نُور', meaning: 'Cahaya' },
    { id: 'm8', arabic: 'يَوْم', meaning: 'Hari' },
    { id: 'm9', arabic: 'قُلُوب', meaning: 'Hati (jamak)' },
    { id: 'm10', arabic: 'حَقّ', meaning: 'Kebenaran' },
    { id: 'm11', arabic: 'عَلِيمٌ', meaning: 'Maha Mengetahui' },
    { id: 'm12', arabic: 'رَحْمَةٌ', meaning: 'Kasih sayang' },
  ];
  const start = (seed * 3) % pool.length;
  const rotated = [...pool.slice(start), ...pool.slice(0, start)].slice(0, 5);
  const rightShuffled = [...rotated].sort((a, b) => a.meaning.localeCompare(b.meaning));
  return { left: rotated, right: rightShuffled };
}

export function PracticeArenaView({
  progress,
  onRecordQuizResult,
  onAudioFeedback,
}: PracticeArenaViewProps) {
  const [mode, setMode] = useState<PracticeMode>('quiz');
  const [sessionSeed, setSessionSeed] = useState(1);

  // Flash Quiz state
  const questions = useMemo(() => buildFlashQuestions(sessionSeed), [sessionSeed]);
  const [qIndex, setQIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  // Matching Game state
  const matchData = useMemo(() => buildMatchPairs(sessionSeed), [sessionSeed]);
  const [selectedArabicId, setSelectedArabicId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongMatchHint, setWrongMatchHint] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  const currentQuestion = questions[qIndex];

  const handleRestartQuiz = () => {
    setSessionSeed((s) => s + 1);
    setQIndex(0);
    setPickedOption(null);
    setScore(0);
    setQuizDone(false);
  };

  const handleAnswerQuiz = (option: string) => {
    if (pickedOption !== null) return;
    setPickedOption(option);
    if (option === currentQuestion.correctMeaning) {
      setScore((s) => s + 1);
      playFeedbackTone('success', progress.audioMuted);
    } else {
      playFeedbackTone('retry', progress.audioMuted);
    }
  };

  const handleNextQuiz = () => {
    if (qIndex + 1 < questions.length) {
      setQIndex((i) => i + 1);
      setPickedOption(null);
    } else {
      setQuizDone(true);
      onRecordQuizResult(score, questions.length);
    }
  };

  const handlePickRightMatch = (pair: MatchPair) => {
    if (!selectedArabicId || matchedIds.includes(pair.id)) return;
    setAttempts((a) => a + 1);

    if (selectedArabicId === pair.id) {
      const nextMatched = [...matchedIds, pair.id];
      setMatchedIds(nextMatched);
      setSelectedArabicId(null);
      setWrongMatchHint(null);
      playFeedbackTone('success', progress.audioMuted);

      if (nextMatched.length === matchData.left.length) {
        onRecordQuizResult(matchData.left.length, matchData.left.length);
      }
    } else {
      playFeedbackTone('retry', progress.audioMuted);
      setWrongMatchHint(`"${pair.meaning}" belum cocok dengan kata yang dipilih. Coba pasang yang lain.`);
    }
  };

  const handleRestartMatch = () => {
    setSessionSeed((s) => s + 1);
    setSelectedArabicId(null);
    setMatchedIds([]);
    setWrongMatchHint(null);
    setAttempts(0);
  };

  return (
    <div className="space-y-8 pb-16 pt-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-3xl font-bold text-[#1A2420] text-balance">
            Arena Latihan Menyenangkan
          </h1>
          <p className="text-sm sm:text-base text-[#4B5952] leading-relaxed">
            Latih ingatan kosakata Al-Qur&apos;an Anda lewat tebak arti kilat atau permainan
            memasangkan kata Arab dengan artinya.
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-[#F3EDE0] border border-[#E2D9C5] self-start">
          <button
            type="button"
            onClick={() => setMode('quiz')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'quiz' ? 'bg-white text-[#1A2420] shadow-xs' : 'text-[#4B5952] hover:text-[#1A2420]'
            }`}
          >
            Tebak Arti Kilat
          </button>
          <button
            type="button"
            onClick={() => setMode('match')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'match' ? 'bg-white text-[#1A2420] shadow-xs' : 'text-[#4B5952] hover:text-[#1A2420]'
            }`}
          >
            Pasangkan Kata
          </button>
        </div>
      </div>

      {mode === 'quiz' ? (
        <div className="max-w-2xl mx-auto rounded-2xl border border-[#E2D9C5] bg-white p-6 sm:p-8 space-y-6">
          {!quizDone ? (
            <>
              <div className="flex items-center justify-between text-xs font-semibold text-[#4B5952]">
                <span className="tabular-nums">
                  Soal {qIndex + 1} dari {questions.length}
                </span>
                <span className="tabular-nums text-[#065F46]">Skor Benar: {score}</span>
              </div>

              <div className="py-5 px-6 rounded-2xl bg-[#FAF7F0] border border-[#E2D9C5] text-center space-y-3">
                <p className="text-xs font-medium text-[#4B5952]">
                  Apa arti dari kata Al-Qur&apos;an berikut? ({currentQuestion.reference})
                </p>
                <p className="font-arabic text-5xl text-[#1A2420] leading-[1.7]" dir="rtl">
                  {currentQuestion.arabic}
                </p>
                <p className="text-sm text-[#4B5952]">{currentQuestion.transliteration}</p>
                <div className="pt-1 flex justify-center">
                  <AudioButton
                    arabicText={currentQuestion.arabic}
                    audioUrl={getLessonAudioUrl(currentQuestion.id)}
                    speed={progress.speechSpeed}
                    muted={progress.audioMuted}
                    compact
                    onAudioFeedback={onAudioFeedback}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQuestion.options.map((opt, idx) => {
                  const answered = pickedOption !== null;
                  const isRight = opt === currentQuestion.correctMeaning;
                  const isPicked = opt === pickedOption;

                  let btnClass =
                    'bg-white border-[#E2D9C5] text-[#1A2420] hover:bg-[#FAF7F0] hover:border-[#065F46]';
                  if (answered) {
                    if (isRight) {
                      btnClass = 'bg-[#ECFDF5] border-[#059669] text-[#065F46] font-semibold';
                    } else if (isPicked) {
                      btnClass = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                    } else {
                      btnClass = 'bg-white border-[#E2D9C5] text-[#4B5952] opacity-60';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => handleAnswerQuiz(opt)}
                      className={`min-h-[56px] p-4 rounded-xl border text-left text-sm transition-colors cursor-pointer disabled:cursor-default ${btnClass}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {pickedOption !== null && (
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#F0E9D8]">
                  <p
                    className={`text-sm font-semibold ${
                      pickedOption === currentQuestion.correctMeaning
                        ? 'text-[#065F46]'
                        : 'text-[#991B1B]'
                    }`}
                  >
                    {pickedOption === currentQuestion.correctMeaning
                      ? 'Benar! Semakin hafal maknanya.'
                      : `Jawaban tepat: ${currentQuestion.correctMeaning}`}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextQuiz}
                    className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#065F46] text-white text-sm font-semibold hover:bg-[#047857] cursor-pointer"
                  >
                    <span>{qIndex + 1 < questions.length ? 'Soal Berikutnya' : 'Lihat Hasil'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-6 space-y-5">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#ECFDF5] text-[#065F46]">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold text-[#1A2420]">Sesi Latihan Selesai</h2>
                <p className="text-sm text-[#4B5952] tabular-nums">
                  Anda menjawab benar {score} dari {questions.length} kosakata.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRestartQuiz}
                className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#065F46] text-white text-sm font-semibold hover:bg-[#047857] cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Mainkan Paket Soal Baru</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Matching Pairs Game */
        <div className="max-w-3xl mx-auto rounded-2xl border border-[#E2D9C5] bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#4B5952]">
              <span className="font-semibold text-[#1A2420]">Cara Bermain:</span> Klik 1 kata Arab di
              kiri, lalu klik artinya yang sesuai di kanan.
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold tabular-nums">
              <span className="text-[#065F46]">
                Cocok: {matchedIds.length} / {matchData.left.length}
              </span>
              <span className="text-[#4B5952]">Percobaan: {attempts}</span>
            </div>
          </div>

          {wrongMatchHint && (
            <p className="text-xs font-medium text-[#991B1B]" role="status">
              {wrongMatchHint}
            </p>
          )}

          {matchedIds.length === matchData.left.length ? (
            <div className="text-center py-8 space-y-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#ECFDF5] text-[#065F46]">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-bold text-[#1A2420]">
                Semua Pasangan Kata Tepat!
              </h2>
              <p className="text-sm text-[#4B5952] tabular-nums">
                Terselesaikan dalam {attempts} kali pencocokan.
              </p>
              <button
                type="button"
                onClick={handleRestartMatch}
                className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#065F46] text-white text-sm font-semibold hover:bg-[#047857] cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Acak Pasangan Baru</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Arabic Column */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[#4B5952]">Kata Al-Qur&apos;an</p>
                {matchData.left.map((item) => {
                  const isMatched = matchedIds.includes(item.id);
                  const isSelected = selectedArabicId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={isMatched}
                      onClick={() => {
                        setSelectedArabicId(item.id);
                        setWrongMatchHint(null);
                        playFeedbackTone('tap', progress.audioMuted);
                      }}
                      className={`w-full min-h-[58px] px-5 py-3 rounded-xl border flex items-center justify-between transition-colors cursor-pointer disabled:cursor-default ${
                        isMatched
                          ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46] opacity-75'
                          : isSelected
                            ? 'bg-[#065F46] border-[#065F46] text-white'
                            : 'bg-[#FAF7F0] border-[#E2D9C5] text-[#1A2420] hover:border-[#065F46]'
                      }`}
                    >
                      <span className="text-xs font-semibold">
                        {isMatched ? 'Cocok' : isSelected ? 'Dipilih' : 'Pilih'}
                      </span>
                      <span className="font-arabic text-3xl leading-none" dir="rtl">
                        {item.arabic}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Indonesian Meaning Column */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[#4B5952]">Arti Bahasa Indonesia</p>
                {matchData.right.map((item) => {
                  const isMatched = matchedIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={isMatched || !selectedArabicId}
                      onClick={() => handlePickRightMatch(item)}
                      className={`w-full min-h-[58px] px-5 py-3 rounded-xl border text-left text-sm font-semibold transition-colors cursor-pointer disabled:cursor-default ${
                        isMatched
                          ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46] opacity-75'
                          : selectedArabicId
                            ? 'bg-white border-[#C9DFD4] text-[#1A2420] hover:bg-[#ECFDF5] hover:border-[#059669]'
                            : 'bg-white border-[#E2D9C5] text-[#4B5952]'
                      }`}
                    >
                      {item.meaning}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
