import { SpeechSpeed } from '../types';

export interface SpeechResult {
  supported: boolean;
  hasArabicVoice: boolean;
  message?: string;
}

let audioCtx: AudioContext | null = null;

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

  // Gentle retry tone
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

export function checkArabicSpeechSupport(): SpeechResult {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return {
      supported: false,
      hasArabicVoice: false,
      message: 'Browser ini belum mendukung pemutar suara otomatis. Gunakan panduan baca transliterasi di bawah teks Arab.',
    };
  }
  const voices = window.speechSynthesis.getVoices();
  const hasArabicVoice = voices.some((v) => v.lang.toLowerCase().startsWith('ar'));
  return {
    supported: true,
    hasArabicVoice,
  };
}

export function speakArabicText(
  arabicText: string,
  speed: SpeechSpeed,
  muted: boolean,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (msg: string) => void;
  }
): void {
  if (muted) {
    callbacks?.onError?.('Audio sedang dibisukan. Aktifkan suara pada kontrol audio di atas.');
    return;
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    callbacks?.onError?.('Browser Anda belum mendukung fitur suara. Pelajari pelafalan lewat transliterasi yang tersedia.');
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(arabicText);
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.toLowerCase() === 'ar-sa') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ar'));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
      utterance.lang = preferredVoice.lang;
    } else {
      utterance.lang = 'ar-SA';
    }

    utterance.rate = speed === 'slow' ? 0.58 : 0.86;
    utterance.pitch = 1.0;

    let finished = false;
    const finish = () => {
      if (!finished) {
        finished = true;
        callbacks?.onEnd?.();
      }
    };

    utterance.onstart = () => {
      callbacks?.onStart?.();
    };
    utterance.onend = finish;
    utterance.onerror = () => {
      finish();
      callbacks?.onError?.(
        'Suara bahasa Arab sistem tidak terdeteksi di perangkat ini. Anda tetap dapat berlatih menggunakan transliterasi fonetik.'
      );
    };

    callbacks?.onStart?.();
    window.speechSynthesis.speak(utterance);

    // Safety timeout in case speechSynthesis hangs without firing onend
    setTimeout(finish, 6000);
  } catch {
    callbacks?.onEnd?.();
    callbacks?.onError?.('Tidak dapat memutar audio pelafalan saat ini.');
  }
}
