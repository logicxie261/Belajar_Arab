import { SpeechSpeed } from '../types';

export interface AudioClipSpec {
  url: string;
  startMs?: number;
  endMs?: number;
}

export type AudioSource = string | AudioClipSpec | Array<string | AudioClipSpec>;

export interface SpeechCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (msg: string) => void;
}

let audioCtx: AudioContext | null = null;
let activeHtmlAudio: HTMLAudioElement | null = null;
let activeClipTimerId: ReturnType<typeof setInterval> | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeEndNotifier: (() => void) | null = null;
let speechTimeoutId: ReturnType<typeof setTimeout> | null = null;
let speechDelayId: ReturnType<typeof setTimeout> | null = null;
let activePlaybackToken = 0;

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
  activePlaybackToken += 1;

  if (activeClipTimerId) {
    clearInterval(activeClipTimerId);
    activeClipTimerId = null;
  }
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
      activeHtmlAudio.onloadedmetadata = null;
      activeHtmlAudio.onseeked = null;
      activeHtmlAudio.ontimeupdate = null;
      activeHtmlAudio.onended = null;
      activeHtmlAudio.onerror = null;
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
  token: number,
  callbacks?: SpeechCallbacks
): Promise<void> {
  if (token !== activePlaybackToken) return;

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    callbacks?.onEnd?.();
    callbacks?.onError?.(
      'Browser Anda belum mendukung suara otomatis untuk frasa lepas. Putar contoh ayat atau bedah kata yang memakai rekaman murottal asli.'
    );
    return;
  }

  const voices = await getVoicesWithWait();
  if (token !== activePlaybackToken) return;

  const arabicVoice = findArabicVoice(voices);
  if (!arabicVoice) {
    callbacks?.onEnd?.();
    callbacks?.onError?.(
      'Paket suara Arab belum terpasang di Chrome/Windows untuk kata lepas ini. Putar "Dengar Ayat/Potongan" (rekaman murottal asli) atau buka di Microsoft Edge.'
    );
    return;
  }

  try {
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();

    speechDelayId = setTimeout(() => {
      speechDelayId = null;
      if (token !== activePlaybackToken) return;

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
        callbacks?.onError?.('Tidak dapat memutar suara kata Arab dari sistem saat ini.');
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

function playSingleAudioClip(
  clip: AudioClipSpec,
  rate: number,
  token: number,
  nextPreloadUrl?: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (token !== activePlaybackToken) {
      resolve();
      return;
    }

    if (nextPreloadUrl && typeof Audio !== 'undefined') {
      const preloader = new Audio();
      preloader.preload = 'auto';
      preloader.src = nextPreloadUrl;
    }

    const audio = new Audio();
    audio.preload = 'auto';
    audio.playbackRate = rate;
    activeHtmlAudio = audio;

    const hasStart = typeof clip.startMs === 'number' && clip.startMs > 0;
    const startSec = hasStart ? (clip.startMs as number) / 1000 : 0;
    const endSec = typeof clip.endMs === 'number' && clip.endMs > 0 ? clip.endMs / 1000 : null;

    let settled = false;
    let seekFallbackTimer: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      if (seekFallbackTimer) {
        clearTimeout(seekFallbackTimer);
        seekFallbackTimer = null;
      }
      if (activeClipTimerId) {
        clearInterval(activeClipTimerId);
        activeClipTimerId = null;
      }
      audio.onloadedmetadata = null;
      audio.onseeked = null;
      audio.ontimeupdate = null;
      audio.onended = null;
      audio.onerror = null;
      if (activeHtmlAudio === audio) {
        activeHtmlAudio = null;
      }
    };

    const finishClip = () => {
      if (settled) return;
      settled = true;
      try {
        audio.pause();
      } catch {
        // Ignore pause errors
      }
      cleanup();
      resolve();
    };

    const checkEndBoundary = () => {
      if (settled || token !== activePlaybackToken) return;
      if (endSec !== null && audio.currentTime >= endSec) {
        finishClip();
      }
    };

    const startPlayback = () => {
      if (settled) return;
      if (token !== activePlaybackToken) {
        finishClip();
        return;
      }

      audio.playbackRate = rate;
      audio.ontimeupdate = checkEndBoundary;

      audio
        .play()
        .then(() => {
          if (settled || token !== activePlaybackToken) {
            finishClip();
            return;
          }
          audio.playbackRate = rate;
          if (endSec !== null) {
            if (activeClipTimerId) {
              clearInterval(activeClipTimerId);
            }
            activeClipTimerId = setInterval(checkEndBoundary, 25);
          }
        })
        .catch((err) => {
          if (settled) return;
          settled = true;
          cleanup();
          reject(err);
        });
    };

    audio.onended = finishClip;

    audio.onerror = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('Audio clip failed to load'));
    };

    const handleMetadataReady = () => {
      if (settled) return;
      if (token !== activePlaybackToken) {
        finishClip();
        return;
      }

      if (!hasStart) {
        startPlayback();
        return;
      }

      let playbackStarted = false;
      const launchAfterSeek = () => {
        if (playbackStarted || settled) return;
        playbackStarted = true;
        if (seekFallbackTimer) {
          clearTimeout(seekFallbackTimer);
          seekFallbackTimer = null;
        }
        audio.onseeked = null;
        startPlayback();
      };

      audio.onseeked = launchAfterSeek;
      audio.currentTime = startSec;

      if (!audio.seeking && Math.abs(audio.currentTime - startSec) < 0.05) {
        launchAfterSeek();
      } else {
        seekFallbackTimer = setTimeout(launchAfterSeek, 450);
      }
    };

    if (hasStart) {
      audio.onloadedmetadata = handleMetadataReady;
      audio.src = clip.url;
      if (audio.readyState >= 1) {
        handleMetadataReady();
      }
    } else {
      audio.src = clip.url;
      startPlayback();
    }
  });
}

function normalizeAudioClips(audioSource?: AudioSource): AudioClipSpec[] {
  if (!audioSource) return [];
  const rawList = Array.isArray(audioSource) ? audioSource : [audioSource];
  return rawList
    .filter((item): item is string | AudioClipSpec => Boolean(item))
    .map((item) => (typeof item === 'string' ? { url: item } : item))
    .filter((clip) => Boolean(clip.url));
}

export async function speakArabicText(
  arabicText: string,
  speed: SpeechSpeed,
  muted: boolean,
  callbacks?: SpeechCallbacks,
  audioSource?: AudioSource
): Promise<void> {
  if (muted) {
    callbacks?.onError?.('Audio sedang dibisukan. Aktifkan suara pada tombol Audio Aktif di atas.');
    return;
  }

  stopAllAudio();
  const token = activePlaybackToken;

  const clips = normalizeAudioClips(audioSource);

  if (clips.length > 0 && typeof Audio !== 'undefined') {
    let finished = false;
    const finishAll = () => {
      if (finished) return;
      finished = true;
      if (activeEndNotifier === finishAll) {
        activeEndNotifier = null;
      }
      callbacks?.onEnd?.();
    };

    activeEndNotifier = finishAll;
    callbacks?.onStart?.();

    const rate = speed === 'slow' ? 0.78 : 1.0;

    try {
      for (let i = 0; i < clips.length; i++) {
        if (token !== activePlaybackToken) {
          finishAll();
          return;
        }
        const nextUrl = i + 1 < clips.length ? clips[i + 1].url : undefined;
        await playSingleAudioClip(clips[i], rate, token, nextUrl);
      }
      if (token === activePlaybackToken) {
        finishAll();
      }
      return;
    } catch {
      if (token !== activePlaybackToken) {
        finishAll();
        return;
      }
      if (activeEndNotifier === finishAll) {
        activeEndNotifier = null;
      }
      await speakWithBrowserVoice(arabicText, speed, token, callbacks);
      return;
    }
  }

  await speakWithBrowserVoice(arabicText, speed, token, callbacks);
}
