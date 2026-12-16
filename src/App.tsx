import { useEffect, useState } from 'react';
import { AudioToolbar } from './components/AudioToolbar';
import { LearningPathView } from './components/LearningPathView';
import { PracticeArenaView } from './components/PracticeArenaView';
import { RootExplorerView } from './components/RootExplorerView';
import { VerseDissectorView } from './components/VerseDissectorView';
import { LEARNING_STAGES } from './data/quranicCurriculum';
import { AppView, SpeechSpeed, UserProgress } from './types';
import { stopAllAudio } from './utils/audioEngine';
import { clearProgress, loadProgress, saveProgress } from './utils/progressStore';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('path');
  const [activeStageId, setActiveStageId] = useState<string | null>(null);
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const handleSelectNav = (view: AppView) => {
    stopAllAudio();
    setAudioNotice(null);
    setActiveView(view);
    if (view !== 'path') {
      setActiveStageId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrimaryContinue = () => {
    const nextStage =
      LEARNING_STAGES.find((s) => !progress.completedStageIds.includes(s.id)) ?? LEARNING_STAGES[0];
    setActiveView('path');
    setActiveStageId(nextStage.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleMasteredWord = (wordId: string) => {
    setProgress((prev) => {
      const exists = prev.masteredWordIds.includes(wordId);
      const nextWords = exists
        ? prev.masteredWordIds.filter((id) => id !== wordId)
        : [...prev.masteredWordIds, wordId];
      return { ...prev, masteredWordIds: nextWords };
    });
  };

  const handleCompleteStage = (stageId: string, correctDelta: number, answeredDelta: number) => {
    setProgress((prev) => {
      const nextStages = prev.completedStageIds.includes(stageId)
        ? prev.completedStageIds
        : [...prev.completedStageIds, stageId];
      return {
        ...prev,
        completedStageIds: nextStages,
        quizStats: {
          answered: prev.quizStats.answered + answeredDelta,
          correct: prev.quizStats.correct + correctDelta,
          sessionsCompleted: prev.quizStats.sessionsCompleted + 1,
        },
      };
    });
  };

  const handleCompleteVerse = (verseId: string) => {
    setProgress((prev) => {
      if (prev.completedVerseIds.includes(verseId)) return prev;
      return {
        ...prev,
        completedVerseIds: [...prev.completedVerseIds, verseId],
      };
    });
  };

  const handleRecordQuizResult = (correctCount: number, totalCount: number) => {
    setProgress((prev) => ({
      ...prev,
      quizStats: {
        answered: prev.quizStats.answered + totalCount,
        correct: prev.quizStats.correct + correctCount,
        sessionsCompleted: prev.quizStats.sessionsCompleted + 1,
      },
    }));
  };

  const handleChangeSpeed = (speechSpeed: SpeechSpeed) => {
    setProgress((prev) => ({ ...prev, speechSpeed }));
  };

  const handleToggleMute = () => {
    stopAllAudio();
    setAudioNotice(null);
    setProgress((prev) => ({ ...prev, audioMuted: !prev.audioMuted }));
  };

  const handleConfirmReset = () => {
    const fresh = clearProgress();
    setProgress(fresh);
    setActiveStageId(null);
    setShowResetModal(false);
  };

  const navItems: { id: AppView; label: string }[] = [
    { id: 'path', label: 'Jalur Belajar' },
    { id: 'roots', label: 'Kamus Akar' },
    { id: 'verses', label: 'Bedah Ayat' },
    { id: 'practice', label: 'Latihan' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#1A2420]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#FAF7F0]/95 backdrop-blur-xs border-b border-[#E2D9C5]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveView('path');
              setActiveStageId(null);
            }}
            className="font-display text-xl font-bold tracking-tight text-[#1A2420] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#065F46]"
          >
            Miftah Qur&apos;ani
          </button>

          {/* Zone 2: 4 Clean Single-Line Text Links */}
          <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-7 text-sm font-medium">
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 focus-visible:outline-2 focus-visible:outline-[#065F46] ${
                    active
                      ? 'text-[#065F46] border-[#065F46] font-semibold'
                      : 'text-[#4B5952] border-transparent hover:text-[#1A2420]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handlePrimaryContinue}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-[#065F46] text-white text-xs sm:text-sm font-semibold hover:bg-[#047857] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
            >
              Lanjutkan Belajar
            </button>
          </div>
        </div>

        {/* Compact Mobile Nav Bar inside single sticky ceiling <= 15% */}
        <nav
          aria-label="Navigasi mobile"
          className="md:hidden border-t border-[#E2D9C5] px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto"
        >
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                className={`px-2.5 py-1 text-xs whitespace-nowrap shrink-0 rounded-md cursor-pointer ${
                  active
                    ? 'bg-[#ECFDF5] text-[#065F46] font-semibold'
                    : 'text-[#4B5952] font-medium'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Workspace Audio & Progress Controls Toolbar */}
      <AudioToolbar
        speechSpeed={progress.speechSpeed}
        audioMuted={progress.audioMuted}
        audioNotice={audioNotice}
        onChangeSpeed={handleChangeSpeed}
        onToggleMute={handleToggleMute}
        onRequestReset={() => setShowResetModal(true)}
      />

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeView === 'path' && (
          <LearningPathView
            progress={progress}
            activeStageId={activeStageId}
            onSelectStage={(id) => {
              setActiveStageId(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onToggleMasteredWord={handleToggleMasteredWord}
            onCompleteStage={handleCompleteStage}
            onOpenVerseDissector={() => handleSelectNav('verses')}
            onAudioFeedback={setAudioNotice}
          />
        )}

        {activeView === 'roots' && (
          <RootExplorerView
            progress={progress}
            onToggleMasteredWord={handleToggleMasteredWord}
            onAudioFeedback={setAudioNotice}
          />
        )}

        {activeView === 'verses' && (
          <VerseDissectorView
            progress={progress}
            onCompleteVerse={handleCompleteVerse}
            onAudioFeedback={setAudioNotice}
          />
        )}

        {activeView === 'practice' && (
          <PracticeArenaView
            progress={progress}
            onRecordQuizResult={handleRecordQuizResult}
            onAudioFeedback={setAudioNotice}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E2D9C5] bg-[#F3EDE0]/50 mt-auto">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#4B5952]">
          <p>Miftah Qur&apos;ani · Ruang Belajar Bahasa Arab Al-Qur&apos;an untuk Pemula</p>
          <p>Progres belajar tersimpan otomatis di perangkat Anda.</p>
        </div>
      </footer>

      {/* Reset Progress Confirmation Modal */}
      {showResetModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="max-w-md w-full rounded-2xl border border-[#E2D9C5] bg-white p-6 space-y-4">
            <h2 id="reset-dialog-title" className="font-display text-xl font-bold text-[#1A2420]">
              Atur Ulang Progres Belajar?
            </h2>
            <p className="text-sm text-[#4B5952] leading-relaxed">
              Seluruh catatan tahap selesai, materi yang ditandai dipahami, dan statistik latihan
              di browser ini akan kembali ke nol.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="min-h-[40px] px-4 py-2 rounded-lg border border-[#E2D9C5] text-sm font-semibold text-[#1A2420] hover:bg-[#FAF7F0] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#B91C1C] text-white text-sm font-semibold hover:bg-[#991B1B] cursor-pointer"
              >
                Ya, Atur Ulang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
