import { SpeechSpeed } from '../types';

export interface SpeechCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (msg: string) => void;
}

let audioCtx: AudioContext | null = null;
let activeHtmlAudio: HTMLAudioElement | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeEndNotifier: (() => void) | null = null;
let speechTimeoutId: ReturnType<typeof setTimeout> | null = null;
let speechDelayId: ReturnType<typeof setTimeout> | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playFeedbackTone(kind: 'success' | 'retry' | 'tap', muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (kind === 'tap') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
    return;
  }

  if (kind === 'success') {
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = now + idx * 0.07;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.06, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.24);
    });
    return;
  }

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(310, now);
  osc.frequency.linearRampToValueAtTime(250, now + 0.16);
  gain.gain.setValueAtTime(0.05, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.19);
}

export function stopAllAudio(): void {
  if (speechDelayId) {
    clearTimeout(speechDelayId);
    speechDelayId = null;
  }
  if (speechTimeoutId) {
    clearTimeout(speechTimeoutId);
    speechTimeoutId = null;
  }
  if (activeHtmlAudio) {
    try {
      activeHtmlAudio.pause();
      activeHtmlAudio.src = '';
    } catch {
      // Ignore cleanup errors
    }
    activeHtmlAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }
  }
  activeUtterance = null;
  if (activeEndNotifier) {
    const notify = activeEndNotifier;
    activeEndNotifier = null;
    notify();
  }
}

function getVoicesWithWait(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return Promise.resolve([]);
  }

  const immediate = window.speechSynthesis.getVoices();
  if (immediate.length > 0) {
    return Promise.resolve(immediate);
  }

  return new Promise((resolve) => {
    let resolved = false;
    const done = () => {
      if (resolved) return;
      resolved = true;
      window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
      resolve(window.speechSynthesis.getVoices());
    };
    const handleVoicesChanged = () => done();
    window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
    setTimeout(done, 350);
  });
}

function findArabicVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  return (
    voices.find((v) => v.lang.toLowerCase() === 'ar-sa') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('ar')) ||
    voices.find((v) => v.name.toLowerCase().includes('arabic'))
  );
}

async function speakWithBrowserVoice(
  arabicText: string,
  speed: SpeechSpeed,
  callbacks?: SpeechCallbacks
): Promise<void> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    callbacks?.onEnd?.();
    callbacks?.onError?.(
      'Browser Anda belum mendukung suara otomatis untuk kata lepas. Gunakan tombol "Dengar Ayat" yang memakai rekaman murottal asli.'
    );
    return;
  }

  const voices = await getVoicesWithWait();
  const arabicVoice = findArabicVoice(voices);

  if (!arabicVoice) {
    callbacks?.onEnd?.();
    callbacks?.onError?.(
      'Paket suara Arab belum terpasang di browser Chrome/Windows ini untuk kata lepas. Putar "Dengar Ayat" (rekaman asli) atau buka di Microsoft Edge untuk suara kata otomatis.'
    );
    return;
  }

  try {
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();

    speechDelayId = setTimeout(() => {
      speechDelayId = null;
      const utterance = new SpeechSynthesisUtterance(arabicText);
      utterance.voice = arabicVoice;
      utterance.lang = arabicVoice.lang;
      utterance.rate = speed === 'slow' ? 0.62 : 0.88;
      utterance.pitch = 1.0;

      activeUtterance = utterance;

      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        if (speechTimeoutId) {
          clearTimeout(speechTimeoutId);
          speechTimeoutId = null;
        }
        activeUtterance = null;
        if (activeEndNotifier === finish) {
          activeEndNotifier = null;
        }
        callbacks?.onEnd?.();
      };

      activeEndNotifier = finish;

      utterance.onstart = () => {
        callbacks?.onStart?.();
      };
      utterance.onend = finish;
      utterance.onerror = () => {
        finish();
        callbacks?.onError?.(
          'Tidak dapat memutar suara kata Arab dari sistem. Coba putar ulang atau gunakan rekaman "Dengar Ayat".'
        );
      };

      callbacks?.onStart?.();
      window.speechSynthesis.speak(utterance);

      speechTimeoutId = setTimeout(finish, 6500);
    }, 60);
  } catch {
    callbacks?.onEnd?.();
    callbacks?.onError?.('Tidak dapat memutar audio pelafalan saat ini.');
  }
}

export async function speakArabicText(
  arabicText: string,
  speed: SpeechSpeed,
  muted: boolean,
  callbacks?: SpeechCallbacks,
  audioUrl?: string
): Promise<void> {
  if (muted) {
    callbacks?.onError?.('Audio sedang dibisukan. Aktifkan suara pada tombol Audio Aktif di atas.');
    return;
  }

  stopAllAudio();

  if (audioUrl && typeof Audio !== 'undefined') {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      activeHtmlAudio = null;
      if (activeEndNotifier === finish) {
        activeEndNotifier = null;
      }
      callbacks?.onEnd?.();
    };

    try {
      const audio = new Audio(audioUrl);
      audio.preload = 'auto';
      audio.playbackRate = speed === 'slow' ? 0.72 : 1.0;
      activeHtmlAudio = audio;
      activeEndNotifier = finish;

      audio.onended = finish;
      audio.onerror = () => {
        if (finished) return;
        finished = true;
        activeHtmlAudio = null;
        if (activeEndNotifier === finish) {
          activeEndNotifier = null;
        }
        // Fallback to browser Arabic voice if MP3 fails (e.g., offline)
        void speakWithBrowserVoice(arabicText, speed, callbacks);
      };

      callbacks?.onStart?.();
      await audio.play();
      // Re-apply playbackRate after play() for browsers that reset it on metadata load
      audio.playbackRate = speed === 'slow' ? 0.72 : 1.0;
      return;
    } catch {
      if (!finished) {
        finished = true;
        activeHtmlAudio = null;
        if (activeEndNotifier === finish) {
          activeEndNotifier = null;
        }
        await speakWithBrowserVoice(arabicText, speed, callbacks);
      }
      return;
    }
  }

  await speakWithBrowserVoice(arabicText, speed, callbacks);
}
