// Playable Content for Dyslexia Levels 6 to 10

export const LEVEL_6_DATA = {
  exercises: [
    {
      id: 'l6_e1',
      title: 'Identify Words in the Sky',
      instruction: 'Watch the parachutes float across the sky and tap the matching word!',
      questions: [
        {
          prompt: 'Catch the parachute for: RAINBOW 🌈',
          speech: 'Catch the rainbow parachute!',
          target: 'rainbow',
          parachutes: ['rainbow', 'thunder', 'feather', 'window'],
          hint: 'r-a-i-n-b-o-w.',
        },
        {
          prompt: 'Catch the parachute for: BREEZE 🌬️',
          speech: 'Catch the breeze parachute!',
          target: 'breeze',
          parachutes: ['freeze', 'breeze', 'cheese', 'sneeze'],
          hint: 'Starts with br-.',
        },
        {
          prompt: 'Catch the parachute for: FLIGHT ✈️',
          speech: 'Catch the flight parachute!',
          target: 'flight',
          parachutes: ['bright', 'flight', 'fright', 'knight'],
          hint: 'Starts with fl-.',
        },
      ],
    },
    {
      id: 'l6_e2',
      title: 'Select Correct Spelling',
      instruction: 'Three parachutes look similar, but only ONE has the correct spelling!',
      questions: [
        {
          prompt: 'Catch the correctly spelled word for "FRIEND" 🤝',
          speech: 'Catch the correctly spelled word friend',
          target: 'friend',
          parachutes: ['frend', 'freind', 'friend', 'frind'],
          hint: 'I before E: f-r-i-e-n-d.',
        },
        {
          prompt: 'Catch the correctly spelled word for "PEOPLE" 👨‍👩‍👧',
          speech: 'Catch the correctly spelled word people',
          target: 'people',
          parachutes: ['peeple', 'peopel', 'people', 'peple'],
          hint: 'p-e-o-p-l-e.',
        },
        {
          prompt: 'Catch the correctly spelled word for "SCHOOL" 🏫',
          speech: 'Catch the correctly spelled word school',
          target: 'school',
          parachutes: ['skool', 'scool', 'school', 'shcool'],
          hint: 'Starts with s-c-h and has double o.',
        },
      ],
    },
    {
      id: 'l6_e3',
      title: 'Listen & Catch Flying Words',
      instruction: 'Listen to the Sky Pilot call out a word and tap that parachute!',
      questions: [
        {
          prompt: 'Listen carefully and catch the spoken parachute! (glider)',
          speech: 'glider',
          target: 'glider',
          parachutes: ['slider', 'glider', 'spider', 'rider'],
          hint: 'Starts with gl-.',
        },
        {
          prompt: 'Listen carefully and catch the spoken parachute! (planet)',
          speech: 'planet',
          target: 'planet',
          parachutes: ['plant', 'plate', 'planet', 'plane'],
          hint: 'p-l-a-n-e-t.',
        },
        {
          prompt: 'Listen carefully and catch the spoken parachute! (balloon)',
          speech: 'balloon',
          target: 'balloon',
          parachutes: ['baboon', 'balloon', 'lagoon', 'cartoon'],
          hint: 'b-a-l-l-o-o-n.',
        },
      ],
    },
    {
      id: 'l6_e4',
      title: 'Find Missing Letters',
      instruction: 'Look at the sky banner word and catch the parachute carrying its missing letters!',
      questions: [
        {
          prompt: 'Complete the sky word: CL _ _ D (fluffy in the sky)',
          speech: 'What letters complete the word cloud?',
          target: 'OU',
          parachutes: ['OU', 'OA', 'AI', 'EE'],
          hint: 'c-l-o-u-d.',
        },
        {
          prompt: 'Complete the sky word: _ _ ORN (falls from an oak tree)',
          speech: 'What letters start the word acorn?',
          target: 'AC',
          parachutes: ['EC', 'AC', 'OC', 'IC'],
          hint: 'a-c-o-r-n.',
        },
        {
          prompt: 'Complete the sky word: BR _ _ HT (sunny and shining)',
          speech: 'What letters complete the word bright?',
          target: 'IG',
          parachutes: ['AG', 'EG', 'IG', 'OG'],
          hint: 'b-r-i-g-h-t.',
        },
      ],
    },
    {
      id: 'l6_e5',
      title: 'Parachute Word Challenge',
      instruction: 'Final Sky Squadron! Catch all 3 sky banners safely!',
      questions: [
        {
          prompt: 'Catch the word that means "high above the ground":',
          speech: 'soaring',
          target: 'soaring',
          parachutes: ['snoring', 'soaring', 'scoring', 'pouring'],
          hint: 's-o-a-r-i-n-g.',
        },
        {
          prompt: 'Catch the correctly spelled word for "THROUGH":',
          speech: 'through',
          target: 'through',
          parachutes: ['thru', 'threw', 'through', 'throuh'],
          hint: 't-h-r-o-u-g-h.',
        },
        {
          prompt: 'Complete: W _ ND _ R (to feel amazed)',
          speech: 'wonder',
          target: 'O, E',
          parachutes: ['O, E', 'A, E', 'U, A', 'I, O'],
          hint: 'w-o-n-d-e-r.',
        },
      ],
    },
  ],
};

export const LEVEL_7_DATA = {
  exercises: [
    {
      id: 'l7_e1',
      title: 'Arrange 3-Word Sentences',
      mode: 'arrange',
      instruction: 'Tap the word tiles in order to build a clear 3-word sentence!',
      questions: [
        {
          prompt: 'Put these 3 words in order:',
          speech: 'The cat sleeps.',
          correctOrder: ['The', 'cat', 'sleeps.'],
          jumbled: ['sleeps.', 'The', 'cat'],
          hint: 'Start with the capital word "The".',
        },
        {
          prompt: 'Put these 3 words in order:',
          speech: 'Birds can fly.',
          correctOrder: ['Birds', 'can', 'fly.'],
          jumbled: ['fly.', 'can', 'Birds'],
          hint: 'Who? "Birds" comes first.',
        },
        {
          prompt: 'Put these 3 words in order:',
          speech: 'Sun shines bright.',
          correctOrder: ['Sun', 'shines', 'bright.'],
          jumbled: ['bright.', 'Sun', 'shines'],
          hint: 'Start with "Sun".',
        },
      ],
    },
    {
      id: 'l7_e2',
      title: 'Arrange 4 to 5 Words',
      mode: 'arrange',
      instruction: 'Tap the tiles to arrange a 4 to 5 word adventure sentence!',
      questions: [
        {
          prompt: 'Build the 4-word sentence:',
          speech: 'A big dog runs.',
          correctOrder: ['A', 'big', 'dog', 'runs.'],
          jumbled: ['dog', 'runs.', 'A', 'big'],
          hint: 'Start with "A", then describe the dog!',
        },
        {
          prompt: 'Build the 5-word sentence:',
          speech: 'Mia reads a funny book.',
          correctOrder: ['Mia', 'reads', 'a', 'funny', 'book.'],
          jumbled: ['book.', 'a', 'Mia', 'funny', 'reads'],
          hint: 'Start with "Mia", then what she does: "reads".',
        },
        {
          prompt: 'Build the 5-word sentence:',
          speech: 'We walk down the trail.',
          correctOrder: ['We', 'walk', 'down', 'the', 'trail.'],
          jumbled: ['trail.', 'down', 'We', 'the', 'walk'],
          hint: 'Start with "We", end with "trail."',
        },
      ],
    },
    {
      id: 'l7_e3',
      title: 'Complete Missing Words',
      mode: 'fill-blank',
      instruction: 'Tap the best word tile to complete the sentence!',
      questions: [
        {
          prompt: 'Complete the sentence:',
          speech: 'The little frog likes to blank in the pond.',
          before: 'The little frog likes to',
          after: 'in the pond.',
          answer: 'swim',
          options: ['swim', 'bake', 'read', 'sing'],
          hint: 'What do frogs do in water?',
        },
        {
          prompt: 'Complete the sentence:',
          speech: 'She opened her umbrella because it started to blank.',
          before: 'She opened her umbrella because it started to',
          after: '.',
          answer: 'rain',
          options: ['glow', 'rain', 'sleep', 'jump'],
          hint: 'You use an umbrella in wet weather!',
        },
        {
          prompt: 'Complete the sentence:',
          speech: 'At night the stars blank brightly in the sky.',
          before: 'At night the stars',
          after: 'brightly in the sky.',
          answer: 'shine',
          options: ['bake', 'bark', 'shine', 'swim'],
          hint: 'Stars give off light!',
        },
      ],
    },
    {
      id: 'l7_e4',
      title: 'Match Sentences with Meanings',
      mode: 'meaning-match',
      instruction: 'Read the meaning clue and choose the sentence that matches it best!',
      questions: [
        {
          prompt: 'Meaning: A child is excited to learn a new story.',
          speech: 'Which sentence means a child is excited to learn a new story?',
          answer: 'Leo happily opens his new adventure book.',
          options: [
            'Leo happily opens his new adventure book.',
            'Leo puts his muddy boots outside.',
            'Leo takes a nap under the oak tree.',
          ],
          hint: 'Look for the sentence about an adventure book!',
        },
        {
          prompt: 'Meaning: Two friends share something kind with each other.',
          speech: 'Which sentence means two friends share something kind?',
          answer: 'Maya and Sam split the sweet mango together.',
          options: [
            'Maya runs quickly around the track.',
            'Maya and Sam split the sweet mango together.',
            'Sam draws a tall rocket ship.',
          ],
          hint: 'Look for "split" and "together"!',
        },
        {
          prompt: 'Meaning: Someone feels proud after practicing hard.',
          speech: 'Which sentence means someone feels proud after practicing?',
          answer: 'Aria smiled brightly when she spelled every word right.',
          options: [
            'Aria lost her red pencil under the desk.',
            'Aria waited for the school bus in the morning.',
            'Aria smiled brightly when she spelled every word right.',
          ],
          hint: 'Look for smiling after spelling words right!',
        },
      ],
    },
    {
      id: 'l7_e5',
      title: 'Build Sentences from Audio',
      mode: 'arrange',
      instruction: 'Listen carefully to the spoken sentence, then arrange the words in order!',
      questions: [
        {
          prompt: 'Listen to the audio and arrange the tiles: (The kind owl guides us.)',
          speech: 'The kind owl guides us.',
          correctOrder: ['The', 'kind', 'owl', 'guides', 'us.'],
          jumbled: ['guides', 'owl', 'us.', 'The', 'kind'],
          hint: 'Hear the order: The / kind / owl / guides / us.',
        },
        {
          prompt: 'Listen to the audio and arrange the tiles: (Green leaves dance in wind.)',
          speech: 'Green leaves dance in wind.',
          correctOrder: ['Green', 'leaves', 'dance', 'in', 'wind.'],
          jumbled: ['in', 'wind.', 'Green', 'dance', 'leaves'],
          hint: 'Starts with "Green leaves...".',
        },
        {
          prompt: 'Listen to the audio and arrange the tiles: (Reading opens bright new worlds.)',
          speech: 'Reading opens bright new worlds.',
          correctOrder: ['Reading', 'opens', 'bright', 'new', 'worlds.'],
          jumbled: ['worlds.', 'opens', 'new', 'Reading', 'bright'],
          hint: 'Starts with "Reading opens...".',
        },
      ],
    },
  ],
};

export const DEFAULT_SPELLING_LIST = [
  {
    id: 'sp_1',
    word: 'bright',
    meaning: 'Giving out or reflecting much light; shining.',
    example: 'The morning sun looks bright and warm.',
    missingPrompt: 'b r _ _ h t',
    missingAnswer: 'ig',
  },
  {
    id: 'sp_2',
    word: 'garden',
    meaning: 'A piece of ground for growing flowers, fruit, or vegetables.',
    example: 'Butterflies fluttered over the purple flowers in the garden.',
    missingPrompt: 'g a r _ _ n',
    missingAnswer: 'de',
  },
  {
    id: 'sp_3',
    word: 'listen',
    meaning: 'To pay attention with your ears to hear a sound.',
    example: 'We listen closely to the gentle ocean waves.',
    missingPrompt: 'l i _ _ e n',
    missingAnswer: 'st',
  },
  {
    id: 'sp_4',
    word: 'together',
    meaning: 'With each other; side by side as a team.',
    example: 'Friends build tall sandcastles together.',
    missingPrompt: 't o g _ t h _ r',
    missingAnswer: 'ee',
  },
  {
    id: 'sp_5',
    word: 'journey',
    meaning: 'Traveling from one place to another on an adventure.',
    example: 'Every new book begins a wonderful journey.',
    missingPrompt: 'j o _ r n _ y',
    missingAnswer: 'ue',
  },
  {
    id: 'sp_6',
    word: 'special',
    meaning: 'Better, greater, or different from what is usual.',
    example: 'Every learner has a special talent to share.',
    missingPrompt: 's p _ c i _ l',
    missingAnswer: 'ea',
  },
];

export const STORYBOOK_DATA = {
  title: "The Little Owl's Lantern",
  author: 'Bodh Setu Original Story',
  chapters: [
    {
      id: 1,
      title: 'Chapter 1: The Quiet Forest',
      illustration: 'forest',
      text: 'Pip was a small lavender owl who lived in a tall oak tree. Every evening, Pip loved to watch fireflies glow like tiny stars. One windy night, the fireflies hid behind soft moss, and the forest path turned dark.',
    },
    {
      id: 2,
      title: 'Chapter 2: The Golden Lantern',
      illustration: 'lantern',
      text: 'Pip felt nervous at first, yet Pip was brave. The little owl lifted a warm golden lantern and hopped onto the mossy trail. Each gentle beam of light helped a lost baby hedgehog find its cozy burrow home.',
    },
    {
      id: 3,
      title: 'Chapter 3: Sharing the Light',
      illustration: 'friends',
      text: 'Soon, the hedgehog smiled and thanked Pip with a sweet berry. Together they learned that even one small lantern can bring hope and courage to the whole woodland.',
    },
  ],
  importantWords: [
    {
      prompt: 'Tap the word in Chapter 1 that tells what color Pip the owl was:',
      chapterIdx: 0,
      targetWord: 'lavender',
      hint: 'It is a soft pastel purple color!',
    },
    {
      prompt: 'Tap the word in Chapter 2 that tells how Pip acted even when nervous:',
      chapterIdx: 1,
      targetWord: 'brave',
      hint: 'Means having courage!',
    },
    {
      prompt: 'Tap the word in Chapter 3 that tells what Pip and the hedgehog learned light brings:',
      chapterIdx: 2,
      targetWord: 'courage',
      hint: 'Starts with c and comes right after "hope and".',
    },
  ],
  vocabPairs: [
    {
      word: 'lantern',
      meaning: 'A light inside a case with a handle you can carry',
      options: [
        'A light inside a case with a handle you can carry',
        'A deep river flowing through mountains',
        'A loud drum played at festivals',
      ],
    },
    {
      word: 'burrow',
      meaning: 'A cozy tunnel or hole dug by a small animal for its home',
      options: [
        'A tall cloud floating in summer',
        'A cozy tunnel or hole dug by a small animal for its home',
        'A shiny silver coin',
      ],
    },
    {
      word: 'courage',
      meaning: 'Being brave even when something feels a bit scary',
      options: [
        'Being brave even when something feels a bit scary',
        'Sleeping past sunrise',
        'Forgetting where you placed your hat',
      ],
    },
  ],
  storyEvents: [
    { id: 'ev1', order: 1, text: 'Wind blows and fireflies hide, making the forest dark.' },
    { id: 'ev2', order: 2, text: 'Brave Pip carries a golden lantern along the mossy trail.' },
    { id: 'ev3', order: 3, text: 'Pip helps a baby hedgehog find its cozy burrow home.' },
    { id: 'ev4', order: 4, text: 'They share a sweet berry and celebrate bringing hope.' },
  ],
  comprehensionQuestions: [
    {
      question: 'Why did the forest path turn dark in Chapter 1?',
      answer: 'The fireflies hid behind soft moss on a windy night.',
      options: [
        'A giant dragon ate the moon.',
        'The fireflies hid behind soft moss on a windy night.',
        'It started snowing heavily.',
      ],
      hint: 'Check the end of Chapter 1!',
    },
    {
      question: 'Who did Pip help using the golden lantern?',
      answer: 'A lost baby hedgehog',
      options: [
        'A lost baby hedgehog',
        'A sleepy sea turtle',
        'A purple mountain goat',
      ],
      hint: 'Look at the last sentence of Chapter 2.',
    },
    {
      question: 'What is the main lesson of the story?',
      answer: 'Even a small light of kindness and courage helps everyone.',
      options: [
        'Never go outside at night.',
        'Owls prefer swimming in oceans.',
        'Even a small light of kindness and courage helps everyone.',
      ],
      hint: 'Read the final sentence of Chapter 3.',
    },
  ],
};

export const LEVEL_10_DATA = {
  exercises: [
    {
      id: 'l10_e1',
      realm: 'Alphabet Gate',
      type: 'letter-grid',
      title: 'Letter Recognition Challenge',
      instruction: 'Unlock the Alphabet Seal! Spot the tricky target letters in the crystal grid!',
      questions: [
        {
          prompt: 'Find all lowercase b tiles (ignore d, p, q!)',
          speech: 'Find every lowercase b tile!',
          target: 'b',
          grid: ['b', 'd', 'p', 'b', 'q', 'b', 'd', 'p', 'q', 'b', 'd', 'q'],
          hint: 'b has its circle on the right side.',
        },
        {
          prompt: 'Listen and tap the spoken letter: Q',
          speech: 'Tap every letter Q, uppercase or lowercase!',
          target: 'q',
          caseInsensitive: true,
          grid: ['Q', 'o', 'p', 'q', 'g', 'Q', 'd', 'q', 'b', 'O', 'Q', 'a'],
          hint: 'Big Q has a tail; small q hangs down to the right.',
        },
      ],
    },
    {
      id: 'l10_e2',
      realm: 'Echo Lagoon',
      type: 'audio-word',
      title: 'Audio Word Recognition',
      instruction: 'Unlock the Echo Seal! Listen carefully to the portal guardian and pick the exact word!',
      questions: [
        {
          prompt: 'Listen and choose the matching word (sparkle):',
          speech: 'sparkle',
          target: 'sparkle',
          options: ['sparkle', 'sprinkle', 'startle', 'snorkel'],
          hint: 'Starts with s-p-a-r-k...',
        },
        {
          prompt: 'Listen and choose the matching word (treasure):',
          speech: 'treasure',
          target: 'treasure',
          options: ['measure', 'pleasure', 'treasure', 'feather'],
          hint: 'Starts with tr-!',
        },
        {
          prompt: 'Listen and choose the matching word (wonderful):',
          speech: 'wonderful',
          target: 'wonderful',
          options: ['powerful', 'wonderful', 'colorful', 'cheerful'],
          hint: 'Starts with w-o-n-d-e-r.',
        },
      ],
    },
    {
      id: 'l10_e3',
      realm: 'Rune Kitchen',
      type: 'spelling',
      title: 'Grand Spelling Challenge',
      instruction: 'Unlock the Spelling Seal! Tap the magic rune tiles in order to spell each word!',
      questions: [
        {
          word: 'MAGIC',
          clue: 'Sparkling power of the portal ✨',
          speech: 'Spell the word MAGIC',
          tiles: ['M', 'A', 'G', 'I', 'C', 'K', 'S'],
          hint: 'M-A-G-I-C.',
        },
        {
          word: 'BRIDGE',
          clue: 'Bodh Setu means a bridge of wisdom 🌉',
          speech: 'Spell the word BRIDGE',
          tiles: ['B', 'R', 'I', 'D', 'G', 'E', 'A'],
          hint: 'B-R-I-D-G-E (silent d before g!).',
        },
        {
          word: 'VICTORY',
          clue: 'Winning the grand quest 🏆',
          speech: 'Spell the word VICTORY',
          tiles: ['V', 'I', 'C', 'T', 'O', 'R', 'Y', 'E'],
          hint: 'V-I-C-T-O-R-Y.',
        },
      ],
    },
    {
      id: 'l10_e4',
      realm: 'Sky Bridge',
      type: 'sentence',
      title: 'Sentence Arrangement',
      instruction: 'Unlock the Sky Seal! Arrange the words to open the Adventure Portal!',
      questions: [
        {
          prompt: 'Arrange the portal password sentence:',
          speech: 'We are brave young readers.',
          correctOrder: ['We', 'are', 'brave', 'young', 'readers.'],
          jumbled: ['readers.', 'brave', 'We', 'young', 'are'],
          hint: 'Starts with "We are...".',
        },
        {
          prompt: 'Arrange the final key sentence:',
          speech: 'Every step makes us stronger.',
          correctOrder: ['Every', 'step', 'makes', 'us', 'stronger.'],
          jumbled: ['us', 'Every', 'stronger.', 'makes', 'step'],
          hint: 'Starts with "Every step...".',
        },
      ],
    },
    {
      id: 'l10_e5',
      realm: 'Treasure Portal',
      type: 'story-final',
      title: 'Final Story & Treasure Portal',
      instruction: 'Read the final scroll with word highlighting and answer the questions to open the Treasure Room!',
      storyText:
        'At the crest of Starlight Hill, Bodhi the Owl opened the crystal portal. Golden light spilled across all nine lands—from the Alphabet Garden to the Moonlit Library. Every letter learned, every word spoken, and every story read became a shining gem inside the Grand Treasure Chest.',
      questions: [
        {
          question: 'Where did Bodhi the Owl open the crystal portal?',
          answer: 'At the crest of Starlight Hill',
          options: [
            'At the crest of Starlight Hill',
            'Deep inside a dark cave',
            'Underneath a sandy dock',
          ],
          hint: 'Look at the very first sentence of the scroll!',
        },
        {
          question: 'What became shining gems inside the Grand Treasure Chest?',
          answer: 'Every letter learned, word spoken, and story read',
          options: [
            'Heavy grey boulders',
            'Every letter learned, word spoken, and story read',
            'Fallen autumn leaves',
          ],
          hint: 'Read the last sentence of the scroll.',
        },
      ],
    },
  ],
};
