import { Square, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { SpeechSpeed } from '../types';
import { AudioSource, speakArabicText, stopAllAudio } from '../utils/audioEngine';

interface AudioButtonProps {
  arabicText: string;
  audioUrl?: AudioSource;
  speed: SpeechSpeed;
  muted: boolean;
  label?: string;
  compact?: boolean;
  onAudioFeedback?: (message: string | null) => void;
}

export function AudioButton({
  arabicText,
  audioUrl,
  speed,
  muted,
  label = 'Dengar Pelafalan',
  compact = false,
  onAudioFeedback,
}: AudioButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopAllAudio();
      setIsPlaying(false);
      return;
    }

    onAudioFeedback?.(null);
    void speakArabicText(
      arabicText,
      speed,
      muted,
      {
        onStart: () => setIsPlaying(true),
        onEnd: () => setIsPlaying(false),
        onError: (msg) => {
          setIsPlaying(false);
          onAudioFeedback?.(msg);
        },
      },
      audioUrl
    );
  };

  return (
    <button
      type="button"
      onClick={handleTogglePlay}
      aria-label={`${isPlaying ? 'Hentikan' : label}: ${arabicText}`}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46] whitespace-nowrap shrink-0 cursor-pointer ${
        isPlaying
          ? 'bg-[#065F46] text-white border-[#065F46]'
          : 'bg-white text-[#065F46] border-[#C9DFD4] hover:bg-[#ECFDF5] hover:border-[#059669]'
      } ${compact ? 'min-h-[40px] px-3 py-1.5 text-xs font-semibold' : 'min-h-[44px] px-4 py-2 text-sm font-semibold'}`}
    >
      {isPlaying ? (
        <Square className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
      ) : (
        <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
      )}
      <span>{isPlaying ? 'Hentikan' : label}</span>
    </button>
  );
}
