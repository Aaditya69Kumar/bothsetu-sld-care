export type ScreeningArea = 'dyslexia' | 'dysgraphia' | 'dyscalculia';

export type AnswerValue = 0 | 1 | 2; // A: Never = 0, B: Sometimes = 1, C: Often = 2

export interface ScreeningQuestionItem {
  id: string;
  number: number;
  area: ScreeningArea;
  text: string;
}

export interface ScreeningAnswerOption {
  code: 'A' | 'B' | 'C';
  label: string;
  value: AnswerValue;
}

export interface AreaMetadata {
  area: ScreeningArea;
  title: string;
  shortTitle: string;
  subtitle: string;
  cardLabel: string;
}

export type SignLevel = 'Few signs' | 'Some signs' | 'Many signs';

export interface ResultLevelInfo {
  level: SignLevel;
  nextStep: string;
  shortNextStep: string;
  barColor: string;
  badgeBg: string;
  badgeText: string;
}

export const SCREENING_KIT_INTRO = {
  title: 'Learning Difficulty Screening Kit',
  noCorrectAnswerNote:
    'There is no correct answer. Tick what the adult sees: A = Never (0), B = Sometimes (1), C = Often (2). C is the strongest sign of difficulty.',
  viewerNotice:
    'Show results to the parent or teacher, not to the child.',
  reportNotice:
    'This is a screening result, not a diagnosis. Signs can also come from vision, hearing, attention, language or teaching gaps.',
  shortNotice:
    'Only a qualified specialist can tell whether your child has a difficulty.',
  visionHearingStep:
    'Schedule a vision and hearing check to rule out eyesight or hearing factors.',
};

export const ANSWER_OPTIONS: ScreeningAnswerOption[] = [
  { code: 'A', label: 'Never', value: 0 },
  { code: 'B', label: 'Sometimes', value: 1 },
  { code: 'C', label: 'Often', value: 2 },
];

export const AREA_METADATA: Record<ScreeningArea, AreaMetadata> = {
  dyslexia: {
    area: 'dyslexia',
    title: 'Dyslexia (reading and spelling)',
    shortTitle: 'Reading',
    subtitle: 'Reading, spelling and word recognition.',
    cardLabel: 'Reading (dyslexia)',
  },
  dysgraphia: {
    area: 'dysgraphia',
    title: 'Dysgraphia (handwriting and written work)',
    shortTitle: 'Writing',
    subtitle: 'Handwriting, letter formation and written expression.',
    cardLabel: 'Writing (dysgraphia)',
  },
  dyscalculia: {
    area: 'dyscalculia',
    title: 'Dyscalculia (numbers and maths)',
    shortTitle: 'Maths',
    subtitle: 'Number sense and mathematical skills.',
    cardLabel: 'Maths (dyscalculia)',
  },
};

export const SCREENING_QUESTIONS: Record<ScreeningArea, ScreeningQuestionItem[]> = {
  dyslexia: [
    { id: 'dys_1', number: 1, area: 'dyslexia', text: 'Reads much more slowly than classmates.' },
    { id: 'dys_2', number: 2, area: 'dyslexia', text: 'Guesses words from the first letter or the picture.' },
    { id: 'dys_3', number: 3, area: 'dyslexia', text: 'Struggles to sound out new or made-up words.' },
    { id: 'dys_4', number: 4, area: 'dyslexia', text: 'Confuses similar-looking letters or words (b/d, was/saw).' },
    { id: 'dys_5', number: 5, area: 'dyslexia', text: 'Skips or repeats words or lines while reading.' },
    { id: 'dys_6', number: 6, area: 'dyslexia', text: 'Spells the same word differently on the same page.' },
    { id: 'dys_7', number: 7, area: 'dyslexia', text: 'Forgets spellings soon after learning them.' },
    { id: 'dys_8', number: 8, area: 'dyslexia', text: 'Has trouble hearing or making rhymes.' },
    { id: 'dys_9', number: 9, area: 'dyslexia', text: 'Has trouble breaking a word into separate sounds.' },
    { id: 'dys_10', number: 10, area: 'dyslexia', text: 'Mixes up the order of sounds in long words when speaking.' },
    { id: 'dys_11', number: 11, area: 'dyslexia', text: 'Takes long to recall the names of familiar things, letters or colours.' },
    { id: 'dys_12', number: 12, area: 'dyslexia', text: 'Understands a story heard aloud far better than one read alone.' },
    { id: 'dys_13', number: 13, area: 'dyslexia', text: 'Avoids or gets upset about reading aloud.' },
    { id: 'dys_14', number: 14, area: 'dyslexia', text: 'Finds it hard to remember sequences such as days or months.' },
    { id: 'dys_15', number: 15, area: 'dyslexia', text: 'Loses the meaning of a passage because reading takes so much effort.' },
  ],
  dysgraphia: [
    { id: 'dyg_1', number: 1, area: 'dysgraphia', text: 'Holds the pencil in an awkward or very tight grip.' },
    { id: 'dyg_2', number: 2, area: 'dysgraphia', text: 'Complains of hand pain or tiredness after little writing.' },
    { id: 'dyg_3', number: 3, area: 'dysgraphia', text: 'Writes much more slowly than classmates.' },
    { id: 'dyg_4', number: 4, area: 'dysgraphia', text: 'Writes letters of uneven size.' },
    { id: 'dyg_5', number: 5, area: 'dysgraphia', text: 'Leaves uneven or no spaces between words.' },
    { id: 'dyg_6', number: 6, area: 'dysgraphia', text: 'Cannot keep writing on the line or within margins.' },
    { id: 'dyg_7', number: 7, area: 'dysgraphia', text: 'Forms the same letter in different ways.' },
    { id: 'dyg_8', number: 8, area: 'dysgraphia', text: 'Mixes capital and small letters in the middle of words.' },
    { id: 'dyg_9', number: 9, area: 'dysgraphia', text: 'Writing is hard to read, even to the child.' },
    { id: 'dyg_10', number: 10, area: 'dysgraphia', text: 'Makes many errors when copying from the board or a book.' },
    { id: 'dyg_11', number: 11, area: 'dysgraphia', text: 'Explains ideas well aloud but writes very little.' },
    { id: 'dyg_12', number: 12, area: 'dysgraphia', text: 'Leaves out letters or words while writing.' },
    { id: 'dyg_13', number: 13, area: 'dysgraphia', text: 'Has trouble organising sentences and punctuation on paper.' },
    { id: 'dyg_14', number: 14, area: 'dysgraphia', text: 'Has difficulty with buttons, laces, scissors or drawing shapes.' },
    { id: 'dyg_15', number: 15, area: 'dysgraphia', text: 'Avoids writing tasks or gets upset about them.' },
  ],
  dyscalculia: [
    { id: 'dyc_1', number: 1, area: 'dyscalculia', text: 'Cannot quickly tell which of two numbers is bigger.' },
    { id: 'dyc_2', number: 2, area: 'dyscalculia', text: 'Counts small groups one by one instead of seeing how many.' },
    { id: 'dyc_3', number: 3, area: 'dyscalculia', text: 'Still uses fingers for simple sums when classmates do not.' },
    { id: 'dyc_4', number: 4, area: 'dyscalculia', text: 'Forgets basic addition and times facts despite practice.' },
    { id: 'dyc_5', number: 5, area: 'dyscalculia', text: 'Has trouble counting backwards or skip counting.' },
    { id: 'dyc_6', number: 6, area: 'dyscalculia', text: 'Confuses the signs +, −, × and ÷.' },
    { id: 'dyc_7', number: 7, area: 'dyscalculia', text: 'Does not grasp place value (for example, 52 versus 25).' },
    { id: 'dyc_8', number: 8, area: 'dyscalculia', text: 'Reverses or misorders digits when reading or writing numbers.' },
    { id: 'dyc_9', number: 9, area: 'dyscalculia', text: 'Loses track of the steps in a calculation.' },
    { id: 'dyc_10', number: 10, area: 'dyscalculia', text: 'Cannot judge whether an answer is roughly sensible.' },
    { id: 'dyc_11', number: 11, area: 'dyscalculia', text: 'Struggles to turn a word problem into a sum.' },
    { id: 'dyc_12', number: 12, area: 'dyscalculia', text: 'Has trouble reading an analogue clock or judging time.' },
    { id: 'dyc_13', number: 13, area: 'dyscalculia', text: 'Has trouble handling money and change.' },
    { id: 'dyc_14', number: 14, area: 'dyscalculia', text: 'Cannot place numbers roughly correctly on a number line.' },
    { id: 'dyc_15', number: 15, area: 'dyscalculia', text: 'Shows strong worry or avoidance around maths.' },
  ],
};

export function getQuestionsForTestType(testType: string): ScreeningQuestionItem[] {
  const normalized = testType.toLowerCase();
  if (normalized.includes('dyslexia')) {
    return SCREENING_QUESTIONS.dyslexia;
  }
  if (normalized.includes('dysgraphia')) {
    return SCREENING_QUESTIONS.dysgraphia;
  }
  if (normalized.includes('dyscalculia')) {
    return SCREENING_QUESTIONS.dyscalculia;
  }
  return [
    ...SCREENING_QUESTIONS.dyslexia,
    ...SCREENING_QUESTIONS.dysgraphia,
    ...SCREENING_QUESTIONS.dyscalculia,
  ];
}

export function getAreasForTestType(testType: string): ScreeningArea[] {
  const normalized = testType.toLowerCase();
  if (normalized.includes('dyslexia')) return ['dyslexia'];
  if (normalized.includes('dysgraphia')) return ['dysgraphia'];
  if (normalized.includes('dyscalculia')) return ['dyscalculia'];
  return ['dyslexia', 'dysgraphia', 'dyscalculia'];
}

export function getResultLevel(score: number): ResultLevelInfo {
  if (score >= 18) {
    return {
      level: 'Many signs',
      nextStep: 'Book an assessment with a clinical or educational psychologist',
      shortNextStep: 'Book a specialist assessment',
      barColor: 'bg-[#DC2626]',
      badgeBg: 'bg-[#FEF2F2]',
      badgeText: 'text-[#B91C1C]',
    };
  }
  if (score >= 10) {
    return {
      level: 'Some signs',
      nextStep: 'Talk to the teacher, give extra support, repeat in 3 months',
      shortNextStep: 'Talk to the teacher, repeat in 3 months',
      barColor: 'bg-[#F59E0B]',
      badgeBg: 'bg-[#FFFBEB]',
      badgeText: 'text-[#B45309]',
    };
  }
  return {
    level: 'Few signs',
    nextStep: 'Keep an eye on progress',
    shortNextStep: 'Keep an eye on progress',
    barColor: 'bg-[#16A34A]',
    badgeBg: 'bg-[#F0FDF4]',
    badgeText: 'text-[#15803D]',
  };
}

export function formatSummaryLine(area: ScreeningArea, score: number): string {
  const meta = AREA_METADATA[area];
  const info = getResultLevel(score);
  const levelLower = info.level.toLowerCase();
  if (score >= 18) {
    return `${meta.shortTitle}: ${levelLower} (${score}/30). We recommend an assessment by a qualified specialist.`;
  }
  return `${meta.shortTitle}: ${levelLower} (${score}/30). ${info.nextStep}.`;
}
