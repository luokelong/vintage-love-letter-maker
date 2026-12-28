import type { EmblemId } from '../types/print';

export interface LetterPreset {
  id: 'everyday-love' | 'anniversary' | 'valentines' | 'blank-lined';
  label: string;
  date: string;
  greeting: string;
  body: string;
  closing: string;
  signature: string;
  emblem: EmblemId;
  showLines: boolean;
}

export const LETTER_PRESETS: LetterPreset[] = [
  {
    id: 'everyday-love',
    label: 'Everyday Love',
    date: '',
    greeting: 'Dear Olivia:',
    body: `Since you came into my life, everything feels more beautiful. I love thinking about you, our conversations, the laughter we share, and those little moments that, without us even realizing it, become special. Being by your side makes me feel calm and happy, as if everything is alright just because you're near.

I want to keep walking this path with you, learning together and enjoying each day as it comes. Thank you for being you, for your smile, and for making me feel supported. I love you in a sincere and gentle way, the kind of love that grows slowly but with a full heart.`,
    closing: 'I love you',
    signature: 'Benjamin',
    emblem: 'heart',
    showLines: false,
  },
  {
    id: 'anniversary',
    label: 'Anniversary',
    date: 'October 14, 2026',
    greeting: 'My Dearest Clara,',
    body: `Another year has passed, and somehow I find even more reasons to adore you than the day we first met. From quiet Sunday mornings to the adventures we never saw coming, every chapter has been richer because we wrote it side by side.

Thank you for your patience, your warmth, and the home you have built inside my heart. Here is to every memory behind us and all the seasons still waiting for us ahead.`,
    closing: 'Forever yours,',
    signature: 'Julian',
    emblem: 'wax-seal',
    showLines: false,
  },
  {
    id: 'valentines',
    label: "Valentine's Day",
    date: 'February 14, 2026',
    greeting: 'To My Valentine,',
    body: `If I could choose again, I would still choose you in every lifetime. You bring softness to loud days, laughter to ordinary evenings, and a steady kind of joy I never knew I was searching for.

Today is just one small excuse to put on paper what my heart says every single morning: you are my favorite person, my safest place, and the best thing that ever happened to me.`,
    closing: 'With all my love,',
    signature: 'Sam',
    emblem: 'rose',
    showLines: false,
  },
  {
    id: 'blank-lined',
    label: 'Blank Lined',
    date: '',
    greeting: 'Dearest,',
    body: '',
    closing: 'With love,',
    signature: '',
    emblem: 'heart',
    showLines: true,
  },
];

export const DEFAULT_PRESET = LETTER_PRESETS[0];
