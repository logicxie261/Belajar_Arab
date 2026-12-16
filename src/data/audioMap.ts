export function ayahAudioUrl(surah: number, ayah: number): string {
  const s = String(surah).padStart(3, '0');
  const a = String(ayah).padStart(3, '0');
  return `https://everyayah.com/data/Alafasy_128kbps/${s}${a}.mp3`;
}

export function wordAudioUrl(surah: number, ayah: number, wordIndex: number): string {
  const s = String(surah).padStart(3, '0');
  const a = String(ayah).padStart(3, '0');
  const w = String(wordIndex).padStart(3, '0');
  return `https://audio.qurancdn.com/wbw/${s}_${a}_${w}.mp3`;
}

const LESSON_WORD_AUDIO: Record<string, string> = {
  't1-al-tanwin': wordAudioUrl(2, 2, 2), // الْكِتَابُ
  't1-dhamir-ka': wordAudioUrl(1, 5, 1), // إِيَّاكَ
  't1-dhamir-na': wordAudioUrl(1, 6, 1), // اهْدِنَا
  't1-dhamir-hum': wordAudioUrl(1, 7, 4), // عَلَيْهِمْ
  't2-fi': wordAudioUrl(2, 10, 1), // فِي
  't2-min': wordAudioUrl(113, 2, 1), // مِنْ
  't2-ila': wordAudioUrl(75, 12, 1), // إِلَىٰ
  't2-ala': wordAudioUrl(2, 5, 2), // عَلَىٰ
  't2-bi': wordAudioUrl(1, 1, 1), // بِسْمِ
  't2-li': wordAudioUrl(1, 2, 2), // لِلَّهِ
  't2-inna': wordAudioUrl(103, 2, 1), // إِنَّ
  't3-rabb': wordAudioUrl(1, 2, 3), // رَبِّ
  't3-huda': wordAudioUrl(2, 2, 6), // هُدًى
  't3-nur': wordAudioUrl(24, 35, 2), // نُورُ
  't3-yaum': wordAudioUrl(1, 4, 2), // يَوْمِ
  't3-qalb': wordAudioUrl(2, 10, 2), // قُلُوبِهِمْ
  't4-na-verb': wordAudioUrl(1, 5, 2), // نَعْبُدُ
  't5-basmalah': ayahAudioUrl(1, 1),
  't5-hamd': ayahAudioUrl(1, 2),
  't5-ihdina': ayahAudioUrl(1, 6),
  't5-ikhlas': ayahAudioUrl(112, 1),
  't5-asr': ayahAudioUrl(103, 2),
};

const LESSON_EXAMPLE_AUDIO: Record<string, string> = {
  't1-al-tanwin': ayahAudioUrl(2, 2),
  't1-dhamir-hu': ayahAudioUrl(2, 37),
  't1-dhamir-ka': ayahAudioUrl(1, 5),
  't1-dhamir-kum': ayahAudioUrl(2, 21),
  't1-dhamir-na': ayahAudioUrl(1, 6),
  't1-dhamir-hum': ayahAudioUrl(1, 7),
  't2-fi': ayahAudioUrl(2, 10),
  't2-min': ayahAudioUrl(113, 2),
  't2-ila': ayahAudioUrl(75, 12),
  't2-ala': ayahAudioUrl(2, 5),
  't2-bi': ayahAudioUrl(1, 1),
  't2-li': ayahAudioUrl(1, 2),
  't2-inna': ayahAudioUrl(103, 2),
  't3-rabb': ayahAudioUrl(1, 2),
  't3-rahmah': ayahAudioUrl(7, 156),
  't3-ilm': ayahAudioUrl(20, 114),
  't3-huda': ayahAudioUrl(2, 2),
  't3-nur': ayahAudioUrl(24, 35),
  't3-yaum': ayahAudioUrl(1, 4),
  't3-qalb': ayahAudioUrl(13, 28),
  't3-haqq': ayahAudioUrl(103, 3),
  't4-madhi': ayahAudioUrl(96, 2),
  't4-mudhari': ayahAudioUrl(2, 216),
  't4-fail': ayahAudioUrl(2, 158),
  't4-maful': ayahAudioUrl(1, 7),
  't4-amr': ayahAudioUrl(96, 1),
  't4-na-verb': ayahAudioUrl(1, 5),
  't5-basmalah': ayahAudioUrl(1, 1),
  't5-hamd': ayahAudioUrl(1, 2),
  't5-ihdina': ayahAudioUrl(1, 6),
  't5-ikhlas': ayahAudioUrl(112, 1),
  't5-asr': ayahAudioUrl(103, 2),
};

const QUIZ_PROMPT_AUDIO: Record<string, string> = {
  't1-q2': wordAudioUrl(1, 7, 4), // عَلَيْهِمْ
  't1-q3': wordAudioUrl(2, 2, 2), // الْكِتَابُ
  't2-q1': wordAudioUrl(1, 2, 2), // لِلَّهِ
  't2-q2': wordAudioUrl(103, 2, 1), // إِنَّ
  't4-q2': wordAudioUrl(1, 5, 2), // نَعْبُدُ
  't5-q1': wordAudioUrl(1, 6, 1), // اهْدِنَا
  't5-q2': wordAudioUrl(103, 2, 3), // لَفِي
  't5-q3': ayahAudioUrl(112, 1), // قُلْ هُوَ اللَّهُ أَحَدٌ
};

const DERIVATION_WORD_AUDIO: Record<string, string> = {
  'der-ilm-mudhari': wordAudioUrl(2, 216, 10),
  'der-rahm-fail': wordAudioUrl(1, 3, 2), // الرَّحِيمِ
  'der-hamd-mashdar': wordAudioUrl(1, 2, 1), // الْحَمْدُ
  'der-ktb-mashdar': wordAudioUrl(2, 2, 2), // الْكِتَابُ
};

const DERIVATION_EXAMPLE_AUDIO: Record<string, string> = {
  'der-ilm-madhi': ayahAudioUrl(73, 20),
  'der-ilm-mudhari': ayahAudioUrl(2, 216),
  'der-ilm-fail': ayahAudioUrl(2, 29),
  'der-ilm-maful': ayahAudioUrl(15, 38),
  'der-ilm-mashdar': ayahAudioUrl(20, 114),
  'der-rahm-madhi': ayahAudioUrl(11, 119),
  'der-rahm-mudhari': ayahAudioUrl(6, 133),
  'der-rahm-fail': ayahAudioUrl(1, 3),
  'der-rahm-mashdar': ayahAudioUrl(21, 107),
  'der-hamd-mudhari': ayahAudioUrl(3, 188),
  'der-hamd-fail': ayahAudioUrl(9, 112),
  'der-hamd-maful': ayahAudioUrl(17, 79),
  'der-hamd-mashdar': ayahAudioUrl(1, 2),
  'der-ktb-madhi': ayahAudioUrl(6, 12),
  'der-ktb-mudhari': ayahAudioUrl(36, 12),
  'der-ktb-fail': ayahAudioUrl(2, 282),
  'der-ktb-maful': ayahAudioUrl(7, 157),
  'der-ktb-mashdar': ayahAudioUrl(2, 2),
  'der-skr-madhi': ayahAudioUrl(27, 40),
  'der-skr-mudhari': ayahAudioUrl(2, 152),
  'der-skr-fail': ayahAudioUrl(76, 3),
  'der-skr-maful': ayahAudioUrl(17, 19),
  'der-skr-mashdar': ayahAudioUrl(34, 13),
  'der-dkr-madhi': ayahAudioUrl(87, 15),
  'der-dkr-mudhari': ayahAudioUrl(2, 152),
  'der-dkr-fail': ayahAudioUrl(33, 35),
  'der-dkr-maful': ayahAudioUrl(76, 1),
  'der-dkr-mashdar': ayahAudioUrl(13, 28),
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

export function getLessonAudioUrl(lessonId: string): string | undefined {
  return LESSON_WORD_AUDIO[lessonId];
}

export function getLessonExampleAudioUrl(lessonId: string): string | undefined {
  return LESSON_EXAMPLE_AUDIO[lessonId];
}

export function getQuizPromptAudioUrl(questionId: string): string | undefined {
  return QUIZ_PROMPT_AUDIO[questionId];
}

export function getDerivationAudioUrl(derivationId: string): string | undefined {
  return DERIVATION_WORD_AUDIO[derivationId];
}

export function getDerivationExampleAudioUrl(derivationId: string): string | undefined {
  return DERIVATION_EXAMPLE_AUDIO[derivationId];
}

export function getVerseAudioUrl(verseId: string): string | undefined {
  return VERSE_AUDIO[verseId];
}

export function getVerseWordAudioUrl(wordId: string): string | undefined {
  return VERSE_WORD_AUDIO[wordId];
}
