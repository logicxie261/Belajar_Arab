import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { SpeechSpeed } from '../types';

interface AudioToolbarProps {
  speechSpeed: SpeechSpeed;
  audioMuted: boolean;
  audioNotice: string | null;
  onChangeSpeed: (speed: SpeechSpeed) => void;
  onToggleMute: () => void;
  onRequestReset: () => void;
}

export function AudioToolbar({
  speechSpeed,
  audioMuted,
  audioNotice,
  onChangeSpeed,
  onToggleMute,
  onRequestReset,
}: AudioToolbarProps) {
  return (
    <div className="border-b border-[#E2D9C5] bg-[#F3EDE0]/70">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#4B5952]">
          <span className="font-semibold text-[#1A2420]">Kecepatan Audio Arab</span>
          <div className="inline-flex items-center p-0.5 rounded-lg bg-[#E9E1CF] border border-[#DDD3BE]">
            <button
              type="button"
              onClick={() => onChangeSpeed('normal')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#065F46] ${
                speechSpeed === 'normal'
                  ? 'bg-white text-[#1A2420] shadow-xs'
                  : 'text-[#4B5952] hover:text-[#1A2420]'
              }`}
            >
              Normal (0.85x)
            </button>
            <button
              type="button"
              onClick={() => onChangeSpeed('slow')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#065F46] ${
                speechSpeed === 'slow'
                  ? 'bg-white text-[#1A2420] shadow-xs'
                  : 'text-[#4B5952] hover:text-[#1A2420]'
              }`}
            >
              Lambat (0.6x)
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDD3BE] bg-white text-xs font-semibold text-[#1A2420] hover:bg-[#FAF7F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#065F46]"
          >
            {audioMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-[#B91C1C]" aria-hidden="true" />
                <span>Audio Bisu</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#065F46]" aria-hidden="true" />
                <span>Audio Aktif</span>
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-4">
          {audioNotice && (
            <span className="text-xs font-medium text-[#B45309]" role="status">
              {audioNotice}
            </span>
          )}
          <button
            type="button"
            onClick={onRequestReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5952] hover:text-[#1A2420] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#065F46]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Atur Ulang Progres</span>
          </button>
        </div>
      </div>
    </div>
  );
}
