import { CheckCircle2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { getDerivationAudioUrl, getDerivationExampleAudio } from '../data/audioMap';
import { ROOT_FAMILIES } from '../data/quranicCurriculum';
import { UserProgress } from '../types';
import { playFeedbackTone } from '../utils/audioEngine';
import { AudioButton } from './AudioButton';

interface RootExplorerViewProps {
  progress: UserProgress;
  onToggleMasteredWord: (wordId: string) => void;
  onAudioFeedback: (message: string | null) => void;
}

export function RootExplorerView({
  progress,
  onToggleMasteredWord,
  onAudioFeedback,
}: RootExplorerViewProps) {
  const [selectedRootId, setSelectedRootId] = useState(ROOT_FAMILIES[0].id);
  const [selectedDerivationIndex, setSelectedDerivationIndex] = useState(0);

  const activeRoot = ROOT_FAMILIES.find((r) => r.id === selectedRootId) ?? ROOT_FAMILIES[0];
  const activeDerivation = activeRoot.derivations[selectedDerivationIndex] ?? activeRoot.derivations[0];
  const isMastered = progress.masteredWordIds.includes(activeDerivation.id);

  const handleSelectRoot = (rootId: string) => {
    setSelectedRootId(rootId);
    setSelectedDerivationIndex(0);
    playFeedbackTone('tap', progress.audioMuted);
  };

  return (
    <div className="space-y-8 pb-16 pt-4">
      <div className="max-w-3xl space-y-2">
        <h1 className="font-display text-3xl font-bold text-[#1A2420] text-balance">
          Simulator Kamus Akar Kata (3 Huruf)
        </h1>
        <p className="text-sm sm:text-base text-[#4B5952] leading-relaxed">
          Pilih satu akar huruf di bawah ini, lalu ubah pola katanya untuk melihat bagaimana satu
          akar kata berkembang menjadi kata kerja, pelaku, objek, hingga kata benda di Al-Qur&apos;an.
        </p>
      </div>

      {/* Root Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3" role="tablist" aria-label="Pilih akar kata Arab">
        {ROOT_FAMILIES.map((root) => {
          const active = root.id === activeRoot.id;
          return (
            <button
              key={root.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectRoot(root.id)}
              className={`rounded-xl border p-4 text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#065F46] ${
                active
                  ? 'bg-[#065F46] text-white border-[#065F46]'
                  : 'bg-white text-[#1A2420] border-[#E2D9C5] hover:bg-[#F3EDE0]'
              }`}
            >
              <p className="font-arabic text-2xl leading-snug" dir="rtl">
                {root.rootLetters}
              </p>
              <p className={`text-xs font-semibold mt-1 ${active ? 'text-[#ECFDF5]' : 'text-[#065F46]'}`}>
                {root.rootTranslit}
              </p>
              <p className={`text-xs mt-0.5 truncate ${active ? 'text-white/90' : 'text-[#4B5952]'}`}>
                {root.coreMeaning.split(',')[0]}
              </p>
            </button>
          );
        })}
      </div>

      {/* Two-Zone Interactive Morphology Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 cols: Pattern Transformation Stage */}
        <div className="lg:col-span-7 rounded-2xl border border-[#E2D9C5] bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5952]">
            <span>
              Akar: <strong className="text-[#1A2420]">{activeRoot.rootLetters}</strong> ({activeRoot.coreMeaning})
            </span>
            <span className="tabular-nums font-semibold text-[#B45309]">{activeRoot.quranFrequency}</span>
          </div>

          {/* Interactive Pattern Selector */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#4B5952]">Pilih Pola Bentukan Kata (Wazan)</p>
            <div className="flex flex-wrap gap-2">
              {activeRoot.derivations.map((der, idx) => {
                const isSelected = idx === selectedDerivationIndex;
                return (
                  <button
                    key={der.id}
                    type="button"
                    onClick={() => {
                      setSelectedDerivationIndex(idx);
                      playFeedbackTone('tap', progress.audioMuted);
                    }}
                    className={`min-h-[40px] px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#065F46] ${
                      isSelected
                        ? 'bg-[#065F46] text-white border-[#065F46]'
                        : 'bg-[#FAF7F0] text-[#1A2420] border-[#E2D9C5] hover:bg-[#F3EDE0]'
                    }`}
                  >
                    {der.patternName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Transformed Word Showcase */}
          <div className="py-6 border-y border-[#F0E9D8] text-center space-y-3">
            <p className="text-xs font-semibold text-[#B45309]">
              {activeDerivation.grammaticalRole} · Pola {activeDerivation.patternFormula}
            </p>
            <p className="font-arabic text-5xl sm:text-6xl text-[#1A2420] leading-[1.7]" dir="rtl">
              {activeDerivation.arabic}
            </p>
            <p className="text-base font-medium text-[#4B5952]">{activeDerivation.transliteration}</p>
            <p className="font-display text-2xl font-bold text-[#065F46]">{activeDerivation.meaning}</p>

            <div className="pt-2 flex justify-center">
              <AudioButton
                arabicText={activeDerivation.arabic}
                audioUrl={getDerivationAudioUrl(activeDerivation.id)}
                speed={progress.speechSpeed}
                muted={progress.audioMuted}
                onAudioFeedback={onAudioFeedback}
              />
            </div>
          </div>

          {/* Example in Verse */}
          {(() => {
            const exampleAudio = getDerivationExampleAudio(activeDerivation.id);
            const isPartial = exampleAudio?.isPartial ?? false;
            const hasAudio = Boolean(exampleAudio?.clip);
            return (
              <div className="rounded-xl bg-[#FAF7F0] p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#4B5952]">
                    {hasAudio ? (isPartial ? 'Potongan ayat' : 'Ayat utuh') : 'Contoh frasa'} ·{' '}
                    {activeDerivation.exampleRef}
                  </span>
                  <AudioButton
                    arabicText={activeDerivation.exampleArabic}
                    audioUrl={exampleAudio?.clip}
                    speed={progress.speechSpeed}
                    muted={progress.audioMuted}
                    label={hasAudio ? (isPartial ? 'Dengar Potongan' : 'Dengar Ayat') : 'Dengar Contoh'}
                    compact
                    onAudioFeedback={onAudioFeedback}
                  />
                </div>
                <p className="font-arabic text-2xl sm:text-3xl text-[#1A2420] leading-[2] text-right" dir="rtl">
                  {activeDerivation.exampleArabic}
                </p>
                <p className="text-sm text-[#1A2420]">&ldquo;{activeDerivation.exampleTranslation}&rdquo;</p>
              </div>
            );
          })()}
        </div>

        {/* Right 5 cols: Root Insight & Full Family Overview */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-[#E2D9C5] bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#B45309]">
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#1A2420]">Wawasan Akar Kata</h2>
            </div>
            <p className="text-sm text-[#4B5952] leading-relaxed">{activeRoot.insight}</p>

            <button
              type="button"
              onClick={() => {
                onToggleMasteredWord(activeDerivation.id);
                if (!isMastered) {
                  playFeedbackTone('success', progress.audioMuted);
                }
              }}
              className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                isMastered
                  ? 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
                  : 'bg-[#065F46] text-white hover:bg-[#047857]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isMastered ? 'Sudah Ditandai Dipahami' : 'Tandai Bentukan Ini Dipahami'}</span>
            </button>
          </div>

          <div className="rounded-2xl border border-[#E2D9C5] bg-white p-6 space-y-3">
            <h3 className="font-display text-base font-bold text-[#1A2420]">
              Semua Turunan Akar {activeRoot.rootLetters}
            </h3>
            <div className="divide-y divide-[#F0E9D8]">
              {activeRoot.derivations.map((der, idx) => {
                const selected = idx === selectedDerivationIndex;
                return (
                  <button
                    key={der.id}
                    type="button"
                    onClick={() => setSelectedDerivationIndex(idx)}
                    className={`w-full py-3 px-2 flex items-center justify-between gap-4 text-left transition-colors rounded-lg cursor-pointer ${
                      selected ? 'bg-[#ECFDF5]/70' : 'hover:bg-[#FAF7F0]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#065F46]">{der.patternName}</p>
                      <p className="text-sm text-[#1A2420] truncate">{der.meaning}</p>
                    </div>
                    <p className="font-arabic text-2xl text-[#1A2420] shrink-0" dir="rtl">
                      {der.arabic}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
