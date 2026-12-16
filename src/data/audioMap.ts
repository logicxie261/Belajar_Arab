import { AudioClipSpec, AudioSource } from '../utils/audioEngine';

export interface ExampleAudioSpec {
  isPartial: boolean;
  clip?: AudioClipSpec;
}

export function ayahAudioUrl(surah: number, ayah: number): string {
  const s = String(surah).padStart(3, '0');
  const a = String(ayah).padStart(3, '0');
  return `https://verses.quran.com/Alafasy/mp3/${s}${a}.mp3`;
}

export function ayahSegment(
  surah: number,
  ayah: number,
  startMs: number,
  endMs: number
): AudioClipSpec {
  return {
    url: ayahAudioUrl(surah, ayah),
    startMs,
    endMs,
  };
}

export function wordAudioUrl(surah: number, ayah: number, wordIndex: number): string {
  const s = String(surah).padStart(3, '0');
  const a = String(ayah).padStart(3, '0');
  const w = String(wordIndex).padStart(3, '0');
  return `https://audio.qurancdn.com/wbw/${s}_${a}_${w}.mp3`;
}

const LESSON_WORD_AUDIO: Record<string, AudioSource> = {
  't1-al-tanwin': wordAudioUrl(2, 2, 2),
  't1-dhamir-ka': wordAudioUrl(1, 5, 1),
  't1-dhamir-na': wordAudioUrl(1, 6, 1),
  't1-dhamir-hum': wordAudioUrl(1, 7, 4),
  't2-fi': wordAudioUrl(2, 10, 1),
  't2-min': wordAudioUrl(113, 2, 1),
  't2-ila': wordAudioUrl(75, 12, 1),
  't2-ala': wordAudioUrl(2, 5, 2),
  't2-bi': wordAudioUrl(1, 1, 1),
  't2-li': wordAudioUrl(1, 2, 2),
  't2-inna': wordAudioUrl(103, 2, 1),
  't3-rabb': wordAudioUrl(1, 2, 3),
  't3-huda': wordAudioUrl(2, 2, 8),
  't3-nur': wordAudioUrl(24, 35, 3),
  't3-yaum': wordAudioUrl(1, 4, 2),
  't3-qalb': wordAudioUrl(2, 10, 2),
  't4-na-verb': wordAudioUrl(1, 5, 2),
  't5-basmalah': ayahAudioUrl(1, 1),
  't5-hamd': ayahAudioUrl(1, 2),
  't5-ihdina': ayahAudioUrl(1, 6),
  't5-ikhlas': ayahAudioUrl(112, 1),
  't5-asr': ayahAudioUrl(103, 2),
};

const LESSON_EXAMPLE_AUDIO: Record<string, ExampleAudioSpec> = {
  't1-al-tanwin': {
    isPartial: true,
    clip: ayahSegment(2, 2, 150, 4980),
  },
  't1-dhamir-hu': {
    isPartial: true,
    clip: ayahSegment(2, 37, 10070, 15350),
  },
  't1-dhamir-ka': {
    isPartial: false,
    clip: { url: ayahAudioUrl(1, 5) },
  },
  't1-dhamir-kum': {
    isPartial: true,
    clip: ayahSegment(2, 21, 200, 5500),
  },
  't1-dhamir-na': {
    isPartial: false,
    clip: { url: ayahAudioUrl(1, 6) },
  },
  't1-dhamir-hum': {
    isPartial: true,
    clip: ayahSegment(1, 7, 30, 3590),
  },
  't2-fi': {
    isPartial: true,
    clip: ayahSegment(2, 10, 30, 3350),
  },
  't2-min': {
    isPartial: false,
    clip: { url: ayahAudioUrl(113, 2) },
  },
  't2-ila': {
    isPartial: false,
    clip: { url: ayahAudioUrl(75, 12) },
  },
  't2-ala': {
    isPartial: true,
    clip: ayahSegment(2, 5, 70, 5490),
  },
  't2-bi': {
    isPartial: false,
    clip: { url: ayahAudioUrl(1, 1) },
  },
  't2-li': {
    isPartial: false,
    clip: { url: ayahAudioUrl(1, 2) },
  },
  't2-inna': {
    isPartial: false,
    clip: { url: ayahAudioUrl(103, 2) },
  },
  't3-rabb': {
    isPartial: true,
    clip: ayahSegment(1, 2, 1810, 5140),
  },
  't3-rahmah': {
    isPartial: true,
    clip: ayahSegment(7, 156, 22250, 27760),
  },
  't3-ilm': {
    isPartial: true,
    clip: ayahSegment(20, 114, 13640, 17270),
  },
  't3-huda': {
    isPartial: true,
    clip: ayahSegment(2, 2, 4990, 8610),
  },
  't3-nur': {
    isPartial: true,
    clip: ayahSegment(24, 35, 200, 5090),
  },
  't3-yaum': {
    isPartial: false,
    clip: { url: ayahAudioUrl(1, 4) },
  },
  't3-qalb': {
    isPartial: true,
    clip: ayahSegment(13, 28, 10900, 17950),
  },
  't3-haqq': {
    isPartial: true,
    clip: ayahSegment(103, 3, 5340, 10080),
  },
  't4-madhi': {
    isPartial: false,
    clip: { url: ayahAudioUrl(96, 2) },
  },
  't4-mudhari': {
    isPartial: true,
    clip: ayahSegment(2, 216, 19970, 25630),
  },
  't4-fail': {
    isPartial: true,
    clip: ayahSegment(2, 158, 19640, 24520),
  },
  't4-maful': {
    isPartial: true,
    clip: ayahSegment(1, 7, 3600, 6320),
  },
  't4-amr': {
    isPartial: false,
    clip: { url: ayahAudioUrl(96, 1) },
  },
  't4-na-verb': {
    isPartial: false,
    clip: { url: ayahAudioUrl(1, 5) },
  },
  't5-basmalah': {
    isPartial: false,
    clip: { url: ayahAudioUrl(1, 1) },
  },
  't5-hamd': {
    isPartial: false,
    clip: { url: ayahAudioUrl(1, 2) },
  },
  't5-ihdina': {
    isPartial: false,
    clip: { url: ayahAudioUrl(1, 6) },
  },
  't5-ikhlas': {
    isPartial: false,
    clip: { url: ayahAudioUrl(112, 1) },
  },
  't5-asr': {
    isPartial: false,
    clip: { url: ayahAudioUrl(103, 2) },
  },
};

const QUIZ_PROMPT_AUDIO: Record<string, AudioSource> = {
  't1-q2': wordAudioUrl(1, 7, 4),
  't1-q3': wordAudioUrl(2, 2, 2),
  't2-q1': wordAudioUrl(1, 2, 2),
  't2-q2': wordAudioUrl(103, 2, 1),
  't4-q2': wordAudioUrl(1, 5, 2),
  't5-q1': wordAudioUrl(1, 6, 1),
  't5-q2': ayahSegment(103, 2, 3840, 4900),
  't5-q3': ayahAudioUrl(112, 1),
};

const DERIVATION_WORD_AUDIO: Record<string, string> = {
  'der-ilm-madhi': wordAudioUrl(73, 20, 23),
  'der-ilm-mudhari': wordAudioUrl(2, 216, 25),
  'der-ilm-fail': wordAudioUrl(2, 29, 20),
  'der-ilm-maful': wordAudioUrl(15, 38, 4),
  'der-ilm-mashdar': wordAudioUrl(27, 40, 4),
  'der-rahm-madhi': wordAudioUrl(11, 119, 3),
  'der-rahm-fail': wordAudioUrl(1, 3, 2),
  'der-hamd-mashdar': wordAudioUrl(1, 2, 1),
  'der-hamd-maful': wordAudioUrl(17, 79, 12),
  'der-ktb-madhi': wordAudioUrl(6, 12, 11),
  'der-ktb-fail': wordAudioUrl(2, 282, 14),
  'der-ktb-maful': wordAudioUrl(7, 157, 8),
  'der-ktb-mashdar': wordAudioUrl(2, 2, 2),
  'der-skr-madhi': wordAudioUrl(27, 40, 31),
  'der-skr-mudhari': wordAudioUrl(27, 40, 33),
  'der-skr-fail': wordAudioUrl(76, 3, 5),
  'der-skr-maful': wordAudioUrl(17, 19, 12),
  'der-skr-mashdar': wordAudioUrl(34, 13, 16),
  'der-dkr-maful': wordAudioUrl(76, 1, 11),
};

const DERIVATION_EXAMPLE_AUDIO: Record<string, ExampleAudioSpec> = {
  'der-ilm-madhi': {
    isPartial: true,
    clip: ayahSegment(73, 20, 23320, 26660),
  },
  'der-ilm-mudhari': {
    isPartial: true,
    clip: ayahSegment(2, 216, 19970, 25630),
  },
  'der-ilm-fail': {
    isPartial: true,
    clip: ayahSegment(2, 29, 17530, 21350),
  },
  'der-ilm-maful': {
    isPartial: false,
    clip: { url: ayahAudioUrl(15, 38) },
  },
  'der-ilm-mashdar': {
    isPartial: true,
    clip: ayahSegment(20, 114, 14340, 17270),
  },
  'der-rahm-madhi': {
    isPartial: true,
    clip: ayahSegment(11, 119, 50, 3010),
  },
  'der-rahm-mudhari': {
    isPartial: true,
    clip: ayahSegment(29, 21, 4720, 10040),
  },
  'der-rahm-fail': {
    isPartial: false,
    clip: { url: ayahAudioUrl(1, 3) },
  },
  'der-rahm-maful': {
    isPartial: false,
  },
  'der-rahm-mashdar': {
    isPartial: false,
    clip: { url: ayahAudioUrl(21, 107) },
  },
  'der-hamd-madhi': {
    isPartial: false,
  },
  'der-hamd-mudhari': {
    isPartial: true,
    clip: ayahSegment(3, 188, 7550, 11080),
  },
  'der-hamd-fail': {
    isPartial: true,
    clip: ayahSegment(9, 112, 30, 6510),
  },
  'der-hamd-maful': {
    isPartial: true,
    clip: ayahSegment(17, 79, 5240, 12990),
  },
  'der-hamd-mashdar': {
    isPartial: false,
    clip: { url: ayahAudioUrl(1, 2) },
  },
  'der-ktb-madhi': {
    isPartial: true,
    clip: ayahSegment(6, 12, 8200, 11630),
  },
  'der-ktb-mudhari': {
    isPartial: true,
    clip: ayahSegment(36, 12, 3670, 8200),
  },
  'der-ktb-fail': {
    isPartial: true,
    clip: ayahSegment(2, 282, 17060, 21980),
  },
  'der-ktb-maful': {
    isPartial: true,
    clip: ayahSegment(7, 157, 8160, 19740),
  },
  'der-ktb-mashdar': {
    isPartial: true,
    clip: ayahSegment(2, 2, 150, 4980),
  },
  'der-skr-madhi': {
    isPartial: true,
    clip: ayahSegment(27, 40, 34330, 40250),
  },
  'der-skr-mudhari': {
    isPartial: true,
    clip: ayahSegment(2, 152, 4270, 10040),
  },
  'der-skr-fail': {
    isPartial: true,
    clip: ayahSegment(76, 3, 3490, 9610),
  },
  'der-skr-maful': {
    isPartial: true,
    clip: ayahSegment(17, 19, 7930, 14790),
  },
  'der-skr-mashdar': {
    isPartial: true,
    clip: ayahSegment(34, 13, 13720, 18540),
  },
  'der-dkr-madhi': {
    isPartial: false,
    clip: { url: ayahAudioUrl(87, 15) },
  },
  'der-dkr-mudhari': {
    isPartial: true,
    clip: ayahSegment(2, 152, 100, 4260),
  },
  'der-dkr-fail': {
    isPartial: true,
    clip: ayahSegment(33, 35, 40160, 43920),
  },
  'der-dkr-maful': {
    isPartial: true,
    clip: ayahSegment(76, 1, 5800, 9880),
  },
  'der-dkr-mashdar': {
    isPartial: true,
    clip: ayahSegment(13, 28, 10900, 17950),
  },
};

const VERSE_AUDIO: Record<string, string> = {
  'fatihah-1': ayahAudioUrl(1, 1),
  'fatihah-2': ayahAudioUrl(1, 2),
  'fatihah-5': ayahAudioUrl(1, 5),
  'fatihah-6': ayahAudioUrl(1, 6),
  'ikhlas-1': ayahAudioUrl(112, 1),
  'asr-2': ayahAudioUrl(103, 2),
};

const VERSE_WORD_AUDIO: Record<string, string> = {
  'f1-w1': wordAudioUrl(1, 1, 1),
  'f1-w2': wordAudioUrl(1, 1, 2),
  'f1-w3': wordAudioUrl(1, 1, 3),
  'f1-w4': wordAudioUrl(1, 1, 4),
  'f2-w1': wordAudioUrl(1, 2, 1),
  'f2-w2': wordAudioUrl(1, 2, 2),
  'f2-w3': wordAudioUrl(1, 2, 3),
  'f2-w4': wordAudioUrl(1, 2, 4),
  'f5-w1': wordAudioUrl(1, 5, 1),
  'f5-w2': wordAudioUrl(1, 5, 2),
  'f5-w3': wordAudioUrl(1, 5, 3),
  'f5-w4': wordAudioUrl(1, 5, 4),
  'f6-w1': wordAudioUrl(1, 6, 1),
  'f6-w2': wordAudioUrl(1, 6, 2),
  'f6-w3': wordAudioUrl(1, 6, 3),
  'ik1-w1': wordAudioUrl(112, 1, 1),
  'ik1-w2': wordAudioUrl(112, 1, 2),
  'ik1-w3': wordAudioUrl(112, 1, 3),
  'ik1-w4': wordAudioUrl(112, 1, 4),
  'as2-w1': wordAudioUrl(103, 2, 1),
  'as2-w2': wordAudioUrl(103, 2, 2),
  'as2-w3': wordAudioUrl(103, 2, 3),
  'as2-w4': wordAudioUrl(103, 2, 4),
};

export function getLessonAudioUrl(lessonId: string): AudioSource | undefined {
  return LESSON_WORD_AUDIO[lessonId];
}

export function getLessonExampleAudio(lessonId: string): ExampleAudioSpec | undefined {
  return LESSON_EXAMPLE_AUDIO[lessonId];
}

export function getQuizPromptAudioUrl(questionId: string): AudioSource | undefined {
  return QUIZ_PROMPT_AUDIO[questionId];
}

export function getDerivationAudioUrl(derivationId: string): string | undefined {
  return DERIVATION_WORD_AUDIO[derivationId];
}

export function getDerivationExampleAudio(derivationId: string): ExampleAudioSpec | undefined {
  return DERIVATION_EXAMPLE_AUDIO[derivationId];
}

export function getVerseAudioUrl(verseId: string): string | undefined {
  return VERSE_AUDIO[verseId];
}

export function getVerseWordAudioUrl(wordId: string): string | undefined {
  return VERSE_WORD_AUDIO[wordId];
}
