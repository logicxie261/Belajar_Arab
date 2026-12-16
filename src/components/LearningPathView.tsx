import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Circle } from 'lucide-react';
import { useState } from 'react';
import { getLessonAudioUrl, getLessonExampleAudio, getQuizPromptAudioUrl } from '../data/audioMap';
import { LEARNING_STAGES } from '../data/quranicCurriculum';
import { LearningStage, SpeechSpeed, UserProgress } from '../types';
import { playFeedbackTone } from '../utils/audioEngine';
import heroManuscriptImg from '../assets/images/hero_quranic_manuscript_1797407389267.jpg';
import { AudioButton } from './AudioButton';

interface LearningPathViewProps {
  progress: UserProgress;
  activeStageId: string | null;
  onSelectStage: (stageId: string | null) => void;
  onToggleMasteredWord: (wordId: string) => void;
  onCompleteStage: (stageId: string, correctDelta: number, answeredDelta: number) => void;
  onOpenVerseDissector: () => void;
  onAudioFeedback: (message: string | null) => void;
}

const HERO_IMAGE_SRC = heroManuscriptImg;

export function LearningPathView({
  progress,
  activeStageId,
  onSelectStage,
  onToggleMasteredWord,
  onCompleteStage,
  onOpenVerseDissector,
  onAudioFeedback,
}: LearningPathViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const activeStage = LEARNING_STAGES.find((s) => s.id === activeStageId) ?? null;

  const totalLessons = LEARNING_STAGES.reduce((sum, s) => sum + s.lessons.length, 0);
  const completedStagesCount = progress.completedStageIds.length;
  const accuracy =
    progress.quizStats.answered > 0
      ? Math.round((progress.quizStats.correct / progress.quizStats.answered) * 100)
      : null;

  const nextRecommendedStage =
    LEARNING_STAGES.find((s) => !progress.completedStageIds.includes(s.id)) ?? LEARNING_STAGES[0];

  if (activeStage) {
    return (
      <StageStudyWorkspace
        stage={activeStage}
        progress={progress}
        onBack={() => onSelectStage(null)}
        onToggleMasteredWord={onToggleMasteredWord}
        onCompleteStage={onCompleteStage}
        onGoNextStage={() => {
          const next = LEARNING_STAGES.find((s) => s.order === activeStage.order + 1);
          if (next) {
            onSelectStage(next.id);
          } else {
            onOpenVerseDissector();
          }
        }}
        onAudioFeedback={onAudioFeedback}
      />
    );
  }

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch pt-4">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
          <p className="text-sm font-medium text-[#065F46]">
            Kurikulum Bertahap untuk Pemula · Sudah Bisa Membaca Huruf Arab
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.15] tracking-tight text-[#1A2420] text-balance">
            Pahami Makna Ayat Al-Qur&apos;an Langkah demi Langkah
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-[#4B5952] max-w-[62ch]">
            Anda sudah bisa membaca tulisan Arab—kini saatnya menyingkap artinya. Mulai dari
            awalan dan kata ganti yang muncul ribuan kali, jelajahi pola akar 3 huruf, lalu
            bedah ayat-ayat surat pendek secara interaktif.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onSelectStage(nextRecommendedStage.id)}
              className="inline-flex items-center gap-2 min-h-[44px] px-6 py-3 rounded-xl bg-[#065F46] text-white text-sm font-semibold hover:bg-[#047857] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
            >
              <span>
                {completedStagesCount === 0
                  ? `Mulai Tahap ${nextRecommendedStage.order}`
                  : `Lanjut Tahap ${nextRecommendedStage.order}`}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenVerseDissector}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-3 rounded-xl border border-[#D4CBB6] bg-white text-[#1A2420] text-sm font-semibold hover:bg-[#F3EDE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
            >
              <BookOpen className="w-4 h-4 text-[#065F46] shrink-0" aria-hidden="true" />
              <span>Coba Bedah Ayat</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          {!heroImgFailed ? (
            <div className="h-64 sm:h-80 lg:h-full w-full overflow-hidden rounded-2xl border border-[#E2D9C5] bg-[#F3EDE0]">
              <img
                src={HERO_IMAGE_SRC}
                alt="Manuskrip klasik bernuansa hijau zamrud dan krem kertas di atas meja belajar yang tenang"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="h-64 sm:h-80 lg:h-full w-full rounded-2xl border border-[#E2D9C5] bg-gradient-to-br from-[#ECFDF5] via-[#FAF7F0] to-[#F3EDE0] p-8 flex flex-col items-center justify-center text-center">
              <p className="font-arabic text-4xl text-[#065F46] mb-3" dir="rtl">
                اقْرَأْ وَرَبُّكَ الْأَكْرَمُ
              </p>
              <p className="text-sm font-semibold text-[#1A2420]">Miftah Qur&apos;ani</p>
              <p className="text-xs text-[#4B5952] mt-1">Kunci Memahami Bahasa Al-Qur&apos;an</p>
            </div>
          )}
        </div>
      </section>

      {/* 4-Column Progress Strip below Hero Split */}
      <section aria-label="Ringkasan progres belajar" className="border-y border-[#E2D9C5] bg-white/80 rounded-2xl border px-6 py-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs font-medium text-[#4B5952]">Tahap Selesai</p>
            <p className="mt-1 text-2xl font-display font-bold text-[#1A2420] tabular-nums">
              {completedStagesCount} / {LEARNING_STAGES.length}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#4B5952]">Materi Dipahami</p>
            <p className="mt-1 text-2xl font-display font-bold text-[#1A2420] tabular-nums">
              {progress.masteredWordIds.length} / {totalLessons}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#4B5952]">Ayat Dibedah</p>
            <p className="mt-1 text-2xl font-display font-bold text-[#1A2420] tabular-nums">
              {progress.completedVerseIds.length} / 6
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#4B5952]">Akurasi Latihan</p>
            <p className="mt-1 text-2xl font-display font-bold text-[#1A2420] tabular-nums">
              {accuracy !== null ? `${accuracy}%` : 'Belum ada sesi'}
            </p>
          </div>
        </div>
      </section>

      {/* 5-Stage Curriculum List */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A2420] text-balance">
              Jalur Belajar 5 Tahap
            </h2>
            <p className="text-sm sm:text-base text-[#4B5952] mt-1">
              Setiap tahap dirancang singkat (8–12 menit) dengan audio pelafalan dan kuis mini di akhir.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {LEARNING_STAGES.map((stage) => {
            const isCompleted = progress.completedStageIds.includes(stage.id);
            const masteredInStage = stage.lessons.filter((l) =>
              progress.masteredWordIds.includes(l.id)
            ).length;
            const isNext = nextRecommendedStage.id === stage.id && !isCompleted;

            return (
              <article
                key={stage.id}
                className={`rounded-2xl border p-6 transition-colors duration-150 ${
                  isNext
                    ? 'bg-white border-[#059669]'
                    : 'bg-white border-[#E2D9C5] hover:border-[#CBBFA6]'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#4B5952]">
                      <span className="text-[#065F46] font-semibold">Tahap 0{stage.order}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{stage.lessons.length} Materi</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">~{stage.estimatedMinutes} menit</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        {isCompleted ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#065F46]" aria-hidden="true" />
                            <span className="text-[#065F46] font-semibold">Selesai</span>
                          </>
                        ) : (
                          <>
                            <Circle className="w-3.5 h-3.5 text-[#4B5952]" aria-hidden="true" />
                            <span className="tabular-nums">
                              {masteredInStage}/{stage.lessons.length} dipahami
                            </span>
                          </>
                        )}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-bold text-[#1A2420]">{stage.title}</h3>
                    <p className="text-sm text-[#4B5952] leading-relaxed">{stage.focusSummary}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectStage(stage.id)}
                      className={`inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46] ${
                        isNext
                          ? 'bg-[#065F46] text-white hover:bg-[#047857]'
                          : 'bg-[#F3EDE0] text-[#1A2420] hover:bg-[#E8DEC8]'
                      }`}
                    >
                      <span>{isCompleted ? 'Ulangi Tahap' : 'Buka Materi'}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

interface StageStudyWorkspaceProps {
  stage: LearningStage;
  progress: UserProgress;
  onBack: () => void;
  onToggleMasteredWord: (wordId: string) => void;
  onCompleteStage: (stageId: string, correctDelta: number, answeredDelta: number) => void;
  onGoNextStage: () => void;
  onAudioFeedback: (message: string | null) => void;
}

function StageStudyWorkspace({
  stage,
  progress,
  onBack,
  onToggleMasteredWord,
  onCompleteStage,
  onGoNextStage,
  onAudioFeedback,
}: StageStudyWorkspaceProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [mode, setMode] = useState<'study' | 'quiz'>('study');

  // Checkpoint quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const currentLesson = stage.lessons[selectedIndex];
  const isMastered = progress.masteredWordIds.includes(currentLesson.id);
  const isStageCompleted = progress.completedStageIds.includes(stage.id);
  const speed: SpeechSpeed = progress.speechSpeed;

  const handleOpenQuiz = () => {
    setMode('quiz');
    setQuizIndex(0);
    setSelectedOption(null);
    setQuizCorrectCount(0);
    setQuizFinished(false);
  };

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    const q = stage.checkpointQuiz[quizIndex];
    const isCorrect = idx === q.correctIndex;
    if (isCorrect) {
      setQuizCorrectCount((c) => c + 1);
      playFeedbackTone('success', progress.audioMuted);
    } else {
      playFeedbackTone('retry', progress.audioMuted);
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 < stage.checkpointQuiz.length) {
      setQuizIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setQuizFinished(true);
      onCompleteStage(stage.id, quizCorrectCount, stage.checkpointQuiz.length);
    }
  };

  return (
    <div className="space-y-8 pb-16 pt-2">
      {/* Stage Sub-header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2D9C5] pb-5">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#065F46] hover:text-[#047857] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#065F46]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Kembali ke Daftar Tahap</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A2420] pt-1">
            0{stage.order}. {stage.title}
          </h1>
          <p className="text-sm text-[#4B5952]">{stage.subtitle}</p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-[#F3EDE0] border border-[#E2D9C5] self-start">
          <button
            type="button"
            onClick={() => setMode('study')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'study' ? 'bg-white text-[#1A2420] shadow-xs' : 'text-[#4B5952] hover:text-[#1A2420]'
            }`}
          >
            Materi ({stage.lessons.length})
          </button>
          <button
            type="button"
            onClick={handleOpenQuiz}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'quiz' ? 'bg-white text-[#1A2420] shadow-xs' : 'text-[#4B5952] hover:text-[#1A2420]'
            }`}
          >
            Cek Pemahaman ({stage.checkpointQuiz.length})
          </button>
        </div>
      </div>

      {mode === 'study' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 cols: Interactive Lesson Stage */}
          <div className="lg:col-span-7 space-y-6">
            {/* Lesson Selector Strip */}
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih materi dalam tahap ini">
              {stage.lessons.map((lesson, idx) => {
                const active = idx === selectedIndex;
                const done = progress.masteredWordIds.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedIndex(idx)}
                    className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-lg border text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#065F46] ${
                      active
                        ? 'bg-[#065F46] text-white border-[#065F46] font-semibold'
                        : 'bg-white text-[#1A2420] border-[#E2D9C5] hover:bg-[#F3EDE0]'
                    }`}
                  >
                    <span className="tabular-nums text-xs opacity-80">{idx + 1}.</span>
                    <span className="font-arabic text-lg leading-none" dir="rtl">
                      {lesson.arabic.split('/')[0].trim()}
                    </span>
                    {done && (
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : 'text-[#065F46]'}`}
                        aria-label="Sudah dipahami"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Primary Arabic Study Canvas */}
            <div className="rounded-2xl border border-[#E2D9C5] bg-white p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#065F46]">{currentLesson.frequencyLabel}</span>
                <AudioButton
                  arabicText={currentLesson.arabic.split('/')[0].trim()}
                  audioUrl={getLessonAudioUrl(currentLesson.id)}
                  speed={speed}
                  muted={progress.audioMuted}
                  onAudioFeedback={onAudioFeedback}
                />
              </div>

              <div className="py-6 border-y border-[#F0E9D8] text-center space-y-3">
                <p className="font-arabic text-4xl sm:text-5xl text-[#1A2420] leading-[1.8]" dir="rtl">
                  {currentLesson.arabic}
                </p>
                <p className="text-base font-medium text-[#4B5952]">{currentLesson.transliteration}</p>
                <p className="font-display text-xl sm:text-2xl font-bold text-[#065F46]">
                  {currentLesson.meaning}
                </p>
              </div>

              {currentLesson.segments && currentLesson.segments.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#4B5952]">Pecahan Pembentuk Kata (Kanan ke Kiri)</p>
                  <div className="flex flex-wrap flex-row-reverse justify-end gap-3" dir="rtl">
                    {currentLesson.segments.map((seg, i) => (
                      <div
                        key={i}
                        className="px-4 py-2.5 rounded-xl bg-[#FAF7F0] border border-[#E2D9C5] text-center"
                        dir="ltr"
                      >
                        <p className="font-arabic text-2xl text-[#1A2420]" dir="rtl">
                          {seg.arabic}
                        </p>
                        <p className="text-xs font-semibold text-[#065F46] mt-1">{seg.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quranic Example */}
              {(() => {
                const exampleAudio = getLessonExampleAudio(currentLesson.id);
                const isPartial = exampleAudio?.isPartial ?? false;
                return (
                  <div className="rounded-xl bg-[#FAF7F0] p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#4B5952]">
                        {isPartial ? 'Potongan ayat' : 'Ayat utuh'} · {currentLesson.quranExample.reference}
                      </span>
                      <AudioButton
                        arabicText={currentLesson.quranExample.arabic}
                        audioUrl={exampleAudio?.clip}
                        speed={speed}
                        muted={progress.audioMuted}
                        label={isPartial ? 'Dengar Potongan' : 'Dengar Ayat'}
                        compact
                        onAudioFeedback={onAudioFeedback}
                      />
                    </div>
                    <p className="font-arabic text-2xl sm:text-3xl text-[#1A2420] leading-[2] text-right" dir="rtl">
                      {currentLesson.quranExample.arabic}
                    </p>
                    <p className="text-xs text-[#4B5952] italic">{currentLesson.quranExample.transliteration}</p>
                    <p className="text-sm font-medium text-[#1A2420]">
                      &ldquo;{currentLesson.quranExample.translation}&rdquo;
                    </p>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Right 5 cols: Concept Deck & Actions */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-[#E2D9C5] bg-white p-6 space-y-5">
              <h2 className="font-display text-xl font-bold text-[#1A2420]">Penjelasan Mudah</h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#4B5952]">{currentLesson.explanation}</p>

              <div className="pt-4 border-t border-[#E2D9C5] space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    onToggleMasteredWord(currentLesson.id);
                    if (!isMastered) {
                      playFeedbackTone('success', progress.audioMuted);
                    }
                  }}
                  className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#065F46] ${
                    isMastered
                      ? 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
                      : 'bg-[#065F46] text-white hover:bg-[#047857]'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isMastered ? 'Sudah Ditandai Dipahami' : 'Tandai Materi Ini Dipahami'}</span>
                </button>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    disabled={selectedIndex === 0}
                    onClick={() => setSelectedIndex((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-[#E2D9C5] text-xs font-semibold text-[#1A2420] disabled:opacity-40 hover:bg-[#F3EDE0] cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sebelumnya</span>
                  </button>

                  {selectedIndex < stage.lessons.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setSelectedIndex((i) => i + 1)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-[#F3EDE0] text-xs font-semibold text-[#1A2420] hover:bg-[#E8DEC8] cursor-pointer"
                    >
                      <span>Materi Berikutnya</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleOpenQuiz}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-[#065F46] text-xs font-semibold text-white hover:bg-[#047857] cursor-pointer"
                    >
                      <span>Lanjut Cek Pemahaman</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {isStageCompleted && (
              <div className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-5 space-y-2">
                <p className="text-sm font-semibold text-[#065F46]">Tahap ini sudah Anda selesaikan</p>
                <p className="text-xs text-[#1A2420] leading-relaxed">
                  Anda dapat mengulang materi kapan saja atau melanjutkan ke tahap berikutnya.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Stage Checkpoint Quiz */
        <div className="max-w-2xl mx-auto rounded-2xl border border-[#E2D9C5] bg-white p-6 sm:p-8 space-y-6">
          {!quizFinished ? (
            <>
              <div className="flex items-center justify-between text-xs font-semibold text-[#4B5952]">
                <span>Cek Pemahaman · Tahap {stage.order}</span>
                <span className="tabular-nums">
                  Pertanyaan {quizIndex + 1} dari {stage.checkpointQuiz.length}
                </span>
              </div>

              {(() => {
                const q = stage.checkpointQuiz[quizIndex];
                const answered = selectedOption !== null;
                const isCorrect = selectedOption === q.correctIndex;

                return (
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <h2 className="font-display text-xl font-bold text-[#1A2420]">{q.prompt}</h2>
                      {q.arabicPrompt && (
                        <div className="py-4 px-5 rounded-xl bg-[#FAF7F0] flex items-center justify-between gap-4">
                          <AudioButton
                            arabicText={q.arabicPrompt}
                            audioUrl={getQuizPromptAudioUrl(q.id)}
                            speed={speed}
                            muted={progress.audioMuted}
                            label="Dengar"
                            compact
                            onAudioFeedback={onAudioFeedback}
                          />
                          <p className="font-arabic text-3xl text-[#1A2420]" dir="rtl">
                            {q.arabicPrompt}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      {q.options.map((opt, idx) => {
                        const isPicked = selectedOption === idx;
                        const isRightOpt = idx === q.correctIndex;
                        let styleClass =
                          'bg-white border-[#E2D9C5] text-[#1A2420] hover:bg-[#FAF7F0] hover:border-[#065F46]';
                        if (answered) {
                          if (isRightOpt) {
                            styleClass = 'bg-[#ECFDF5] border-[#059669] text-[#065F46] font-semibold';
                          } else if (isPicked) {
                            styleClass = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                          } else {
                            styleClass = 'bg-white border-[#E2D9C5] text-[#4B5952] opacity-65';
                          }
                        }

                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={answered}
                            onClick={() => handleSelectOption(idx)}
                            className={`w-full text-left min-h-[48px] px-4 py-3 rounded-xl border text-sm transition-colors cursor-pointer disabled:cursor-default ${styleClass}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {answered && (
                      <div className="rounded-xl bg-[#FAF7F0] border border-[#E2D9C5] p-4 space-y-3">
                        <p
                          className={`text-sm font-semibold ${
                            isCorrect ? 'text-[#065F46]' : 'text-[#991B1B]'
                          }`}
                        >
                          {isCorrect ? 'Tepat sekali' : 'Belum tepat — perhatikan penjelasannya'}
                        </p>
                        <p className="text-sm text-[#4B5952] leading-relaxed">{q.explanation}</p>
                        <button
                          type="button"
                          onClick={handleNextQuestion}
                          className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#065F46] text-white text-sm font-semibold hover:bg-[#047857] cursor-pointer"
                        >
                          <span>
                            {quizIndex + 1 < stage.checkpointQuiz.length
                              ? 'Pertanyaan Berikutnya'
                              : 'Selesaikan Tahap Ini'}
                          </span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}
            </>
          ) : (
            <div className="text-center space-y-5 py-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#ECFDF5] text-[#065F46]">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-2xl font-bold text-[#1A2420]">
                  Tahap {stage.order} Selesai
                </h2>
                <p className="text-sm text-[#4B5952] tabular-nums">
                  Anda menjawab benar {quizCorrectCount} dari {stage.checkpointQuiz.length} pertanyaan.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onBack}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#E2D9C5] text-sm font-semibold text-[#1A2420] hover:bg-[#F3EDE0] cursor-pointer"
                >
                  Kembali ke Daftar Tahap
                </button>
                <button
                  type="button"
                  onClick={onGoNextStage}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#065F46] text-white text-sm font-semibold hover:bg-[#047857] cursor-pointer"
                >
                  <span>
                    {stage.order < LEARNING_STAGES.length
                      ? `Lanjut ke Tahap ${stage.order + 1}`
                      : 'Lanjut ke Bedah Ayat'}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
