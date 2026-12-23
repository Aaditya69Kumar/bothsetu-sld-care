// Complete Playable Content for All 10 Dysgraphia Levels (50 Exercises)

export const LEVEL_1_CONTENT = {
  exercises: [
    {
      title: 'Straight Line Tracing',
      mode: 'trace',
      instruction: 'Trace along the dotted straight lines from the green start dot!',
      questions: [
        { prompt: 'Trace the horizontal bridge line', pathKey: 'straight_horiz', speech: 'Trace the straight line from left to right!' },
        { prompt: 'Trace the tall tower vertical line', pathKey: 'straight_vert', speech: 'Trace straight down from top to bottom!' },
        { prompt: 'Trace both parallel garden rails', pathKey: 'straight_double', speech: 'Trace both straight lines!' },
      ],
    },
    {
      title: 'Curved Line Tracing',
      mode: 'trace',
      instruction: 'Follow the directional arrows to trace waves, zigzags, and curves!',
      questions: [
        { prompt: 'Trace the smooth ocean wave', pathKey: 'wave_smooth', speech: 'Trace the wavy line smoothly!' },
        { prompt: 'Trace the zigzag mountain peaks', pathKey: 'zigzag_mountain', speech: 'Trace up and down along the zigzag!' },
        { prompt: 'Trace the rainbow arch curve', pathKey: 'arch_curve', speech: 'Trace over the big rainbow arch!' },
      ],
    },
    {
      title: 'Circle Drawing',
      mode: 'trace',
      instruction: 'Trace round and round along the dotted circles!',
      questions: [
        { prompt: 'Trace the big sun circle', pathKey: 'circle_big', speech: 'Trace around the big circle!' },
        { prompt: 'Trace the cozy pebble circle', pathKey: 'circle_small', speech: 'Trace the smaller circle neatly!' },
      ],
    },
    {
      title: 'Connect the Dots',
      mode: 'connect-dots',
      instruction: 'Draw from Dot 1 → 2 → 3... in order to reveal the hidden shape!',
      questions: [
        { prompt: 'Connect Dots 1 to 4 to draw a Sailboat Sail', puzzleKey: 'triangle', speech: 'Connect dots 1, 2, 3, and back to 1!' },
        { prompt: 'Connect Dots 1 to 6 to build a Little Cottage', puzzleKey: 'house', speech: 'Connect the numbered dots to draw a house!' },
        { prompt: 'Connect Dots 1 to 5 to draw a Kite Diamond', puzzleKey: 'diamond', speech: 'Connect dots 1 to 5 to make a diamond!' },
      ],
    },
    {
      title: 'Pencil Control Challenge',
      mode: 'corridor',
      instruction: 'Keep your pencil smoothly INSIDE the glowing lane without crossing the walls!',
      questions: [
        { prompt: 'Guide the pencil across the Stepping Bridge Lane', pathKey: 'corridor_bridge', speech: 'Stay inside the lane all the way to the star!' },
        { prompt: 'Guide the pencil down the Winding River Lane', pathKey: 'corridor_river', speech: 'Stay carefully inside the winding river path!' },
      ],
    },
  ],
};

export const LEVEL_2_CONTENT = {
  exercises: [
    {
      title: 'Trace a Circle',
      instruction: 'Watch the slow guide if you like, then trace and draw a smooth Circle!',
      questions: [
        { shape: 'circle', label: 'Circle', emoji: '⭕', guided: true, prompt: 'Trace the dotted Circle', speech: 'Trace the circle carefully!' },
        { shape: 'circle', label: 'Circle', emoji: '🌕', guided: false, prompt: 'Freehand Mode: Draw a Circle on your own!', speech: 'Now draw a round circle all by yourself!' },
      ],
    },
    {
      title: 'Draw a Square',
      instruction: 'Draw 4 equal sides and neat corners to make a Square!',
      questions: [
        { shape: 'square', label: 'Square', emoji: '🟪', guided: true, prompt: 'Trace the dotted Square', speech: 'Trace all four equal sides of the square!' },
        { shape: 'square', label: 'Square', emoji: '🟦', guided: false, prompt: 'Freehand Mode: Draw a Square independently!', speech: 'Draw a square with four equal sides!' },
      ],
    },
    {
      title: 'Draw a Triangle',
      instruction: 'Connect 3 straight sides into a pointed Triangle!',
      questions: [
        { shape: 'triangle', label: 'Triangle', emoji: '🔺', guided: true, prompt: 'Trace the dotted Triangle', speech: 'Trace the three sides of the triangle!' },
        { shape: 'triangle', label: 'Triangle', emoji: '⛰️', guided: false, prompt: 'Freehand Mode: Draw a Triangle on your own!', speech: 'Draw a triangle with three corners!' },
      ],
    },
    {
      title: 'Draw a Rectangle',
      instruction: 'Draw 2 long sides and 2 short sides to make a Rectangle!',
      questions: [
        { shape: 'rectangle', label: 'Rectangle', emoji: '▬', guided: true, prompt: 'Trace the dotted Rectangle', speech: 'Trace the rectangle with two long sides!' },
        { shape: 'rectangle', label: 'Rectangle', emoji: '🚪', guided: false, prompt: 'Freehand Mode: Draw a Rectangle independently!', speech: 'Draw a rectangle door on your own!' },
      ],
    },
    {
      title: 'Shape Matching Challenge',
      instruction: 'Draw the shape that matches the clue!',
      questions: [
        { shape: 'diamond', label: 'Diamond', emoji: '💎', guided: true, prompt: 'Draw a sparkly Kite Diamond!', speech: 'Trace the diamond shape!' },
        { shape: 'star', label: 'Star', emoji: '⭐', guided: true, prompt: 'Draw a Shining Island Star!', speech: 'Trace the five-pointed star!' },
      ],
    },
  ],
};

export const LEVEL_3_CONTENT = {
  exercises: [
    {
      title: 'Trace Letters A–E',
      instruction: 'Start at the green dot (1) and follow the arrows to trace A, B, C, D, E!',
      letters: ['A', 'B', 'C', 'D', 'E'],
    },
    {
      title: 'Trace Letters F–J',
      instruction: 'Trace uppercase letters F, G, H, I, J cleanly!',
      letters: ['F', 'G', 'H', 'I', 'J'],
    },
    {
      title: 'Trace Letters K–O',
      instruction: 'Follow the stroke guides for K, L, M, N, O!',
      letters: ['K', 'L', 'M', 'N', 'O'],
    },
    {
      title: 'Trace Letters P–T',
      instruction: 'Trace uppercase letters P, Q, R, S, T!',
      letters: ['P', 'Q', 'R', 'S', 'T'],
    },
    {
      title: 'Trace Letters U–Z',
      instruction: 'Finish the alphabet garden with U, V, W, X, Y, Z!',
      letters: ['U', 'V', 'W', 'X', 'Y', 'Z'],
    },
  ],
};

export const LEVEL_4_CONTENT = {
  exercises: [
    {
      title: 'Trace 2-Letter Words',
      instruction: 'Trace each 2-letter word carefully, leaving clean space between letters!',
      words: [
        { word: 'AT', emoji: '📍', hint: 'A-T' },
        { word: 'GO', emoji: '🚀', hint: 'G-O' },
        { word: 'UP', emoji: '⬆️', hint: 'U-P' },
      ],
    },
    {
      title: 'Trace 3-Letter Words',
      instruction: 'Trace each 3-letter forest word letter by letter!',
      words: [
        { word: 'CAT', emoji: '🐱', hint: 'C-A-T' },
        { word: 'DOG', emoji: '🐶', hint: 'D-O-G' },
        { word: 'SUN', emoji: '☀️', hint: 'S-U-N' },
      ],
    },
    {
      title: 'Trace 4-Letter Words',
      instruction: 'Keep steady pencil strokes across all 4 letters!',
      words: [
        { word: 'FISH', emoji: '🐠', hint: 'F-I-S-H' },
        { word: 'BALL', emoji: '⚽', hint: 'B-A-L-L' },
        { word: 'TREE', emoji: '🌳', hint: 'T-R-E-E' },
      ],
    },
    {
      title: 'Picture-Based Word Tracing',
      instruction: 'Look at the picture and trace its name!',
      words: [
        { word: 'BOOK', emoji: '📖', hint: 'B-O-O-K' },
        { word: 'STAR', emoji: '⭐', hint: 'S-T-A-R' },
      ],
    },
    {
      title: 'Spaced Short Words',
      instruction: 'Final Forest Trail! Trace the longer word with even spacing between every letter!',
      words: [
        { word: 'APPLE', emoji: '🍎', hint: 'A-P-P-L-E' },
        { word: 'SMILE', emoji: '😊', hint: 'S-M-I-L-E' },
      ],
    },
  ],
};

export const LEVEL_5_CONTENT = {
  exercises: [
    {
      title: 'Learn Correct Stroke Order',
      mode: 'stroke-order',
      instruction: 'Watch the animated stroke order, then trace Stroke 1, Stroke 2 in exact sequence!',
      questions: [
        { letter: 'b', tip: 'b: Start HIGH at the top, go straight down first, then bounce right for the belly!', speech: 'Letter b: stick down first, then round belly to the right!' },
        { letter: 'd', tip: 'd: Start with the round C-curve on the left FIRST, then go all the way up and down!', speech: 'Letter d: round curve first, then tall stick on the right!' },
        { letter: 'm', tip: 'm: Short stick down, then hop over one mountain, then hop over the second mountain!', speech: 'Letter m: down, then two smooth arches!' },
      ],
    },
    {
      title: 'Identify Starting Points',
      mode: 'pick-start',
      instruction: 'Tap the CORRECT starting dot (A, B, or C) where good writers begin this letter!',
      questions: [
        {
          letter: 'p',
          tip: 'Lowercase p starts at the top of its straight tail and goes straight down first!',
          speech: 'Where do you start writing lowercase p?',
          options: [
            { id: 'A', label: 'Top of left stick', x: 141, y: 85 },
            { id: 'B', label: 'Bottom of stick', x: 141, y: 192 },
            { id: 'C', label: 'Right side of loop', x: 225, y: 125 },
          ],
          correctId: 'A',
        },
        {
          letter: 'q',
          tip: 'Lowercase q starts with the round curve on the top-right (just like a "c"), NOT at the bottom!',
          speech: 'Where do you start writing lowercase q?',
          options: [
            { id: 'A', label: 'Bottom of tail', x: 216, y: 192 },
            { id: 'B', label: 'Top-right curve (like c)', x: 216, y: 102 },
            { id: 'C', label: 'Left middle', x: 135, y: 128 },
          ],
          correctId: 'B',
        },
        {
          letter: 'n',
          tip: 'Lowercase n starts at the top-left corner and goes down first!',
          speech: 'Where do you start writing lowercase n?',
          options: [
            { id: 'A', label: 'Bottom-right leg', x: 216, y: 180 },
            { id: 'B', label: 'Top-left corner', x: 141, y: 93 },
            { id: 'C', label: 'Bottom-left leg', x: 141, y: 180 },
          ],
          correctId: 'B',
        },
      ],
    },
    {
      title: 'Follow Directional Arrows',
      mode: 'trace-arrows',
      instruction: 'Follow the castle arrows carefully without flipping the letter direction!',
      questions: [
        { letter: 'b', tip: 'Stick on the LEFT, belly faces RIGHT.', speech: 'Trace b following the arrows!' },
        { letter: 'd', tip: 'Curve on the LEFT, tall stick on the RIGHT.', speech: 'Trace d following the arrows!' },
        { letter: 'p', tip: 'Stick goes down on the LEFT, loop faces RIGHT.', speech: 'Trace p following the arrows!' },
      ],
    },
    {
      title: 'Complete Partial Letters',
      mode: 'partial',
      instruction: 'Stroke 1 is already drawn! Draw the missing Stroke 2 to finish the letter!',
      questions: [
        { letter: 'b', fixedStrokesCount: 1, tip: 'The straight stick is drawn — now add the round belly on the right!', speech: 'Complete lowercase b by adding its round belly!' },
        { letter: 'd', fixedStrokesCount: 1, tip: 'The round curve is drawn — now add the tall straight line on the right!', speech: 'Complete lowercase d by adding its tall stick!' },
        { letter: 'R', fixedStrokesCount: 2, tip: 'The stick and top loop are drawn — add the slanted kicking leg!', speech: 'Complete uppercase R by adding its leg!' },
      ],
    },
    {
      title: 'Letter Formation Challenge',
      mode: 'trace-arrows',
      instruction: 'Castle Guard Test! Trace these commonly mixed letters with clean strokes!',
      questions: [
        { letter: 'q', tip: 'Round curve left, tail hangs straight down on the right.', speech: 'Trace lowercase q!' },
        { letter: 'n', tip: 'Down, then up and over one smooth arch!', speech: 'Trace lowercase n!' },
        { letter: 'A', tip: 'Peak to left, peak to right, bridge across the middle!', speech: 'Trace uppercase A!' },
      ],
    },
  ],
};

export const LEVEL_6_CONTENT = {
  exercises: [
    {
      title: 'Independent Uppercase Letters',
      instruction: 'Write the uppercase letter on your own inside the ruled notebook lines!',
      questions: [
        { target: 'A', clue: 'Tall peak touching the top line, crossbar on the dashed midline.' },
        { target: 'B', clue: 'Straight spine down to the baseline, two neat bumps on the right.' },
        { target: 'M', clue: 'Two tall mountain peaks touching the top line!' },
      ],
    },
    {
      title: 'Independent Lowercase Letters',
      instruction: 'Notice how lowercase letters sit on the baseline and midline!',
      questions: [
        { target: 'b', clue: 'Tall ascender stick from top line to baseline, belly sits under midline.' },
        { target: 'd', clue: 'Round curve under the midline, tall stick reaching top line.' },
        { target: 'g', clue: 'Round body between midline and baseline, tail dips below the baseline!' },
      ],
    },
    {
      title: 'Copy Simple Words',
      instruction: 'Look at the model word and write it neatly in your notebook!',
      questions: [
        { target: 'sun', clue: 'Keep all three letters small between the dashed midline and baseline.' },
        { target: 'cat', clue: 'Notice how the letter t rises taller than c and a!' },
      ],
    },
    {
      title: 'Write on Ruled Lines',
      instruction: 'Practice sitting every letter right on the pink baseline!',
      questions: [
        { target: 'play', clue: 'The p and y tails dip gracefully below the baseline.' },
        { target: 'book', clue: 'b and k reach tall to the top sky line!' },
      ],
    },
    {
      title: 'Handwriting Practice Sheet',
      instruction: 'Final Town Notebook Sheet: Write your neatest copy & save your work!',
      questions: [
        { target: 'star', clue: 'Even letter spacing and steady size.' },
        { target: 'I can write!', clue: 'Leave a finger-space between each word!' },
      ],
    },
  ],
};

export const LEVEL_7_CONTENT = {
  exercises: [
    {
      title: 'Missing First Letters',
      instruction: 'Write the missing FIRST letter on the sketch pad AND type/confirm the letter!',
      questions: [
        { before: '', after: 'AT', answer: 'C', fullWord: 'CAT', emoji: '🐱', clue: 'Furry pet that says meow' },
        { before: '', after: 'UN', answer: 'S', fullWord: 'SUN', emoji: '☀️', clue: 'Shines bright in the daytime sky' },
        { before: '', after: 'ALL', answer: 'B', fullWord: 'BALL', emoji: '⚽', clue: 'Round toy you bounce or kick' },
      ],
    },
    {
      title: 'Missing Middle Letters',
      instruction: 'Write the missing MIDDLE vowel letter!',
      questions: [
        { before: 'D', after: 'G', answer: 'O', fullWord: 'DOG', emoji: '🐶', clue: 'Friendly puppy' },
        { before: 'F', after: 'SH', answer: 'I', fullWord: 'FISH', emoji: '🐠', clue: 'Swims in water' },
        { before: 'B', after: 'LL', answer: 'A', fullWord: 'BALL', emoji: '🏀', clue: 'Bounces high' },
      ],
    },
    {
      title: 'Missing Ending Letters',
      instruction: 'Write the missing LAST letter to finish the word!',
      questions: [
        { before: 'TRE', after: '', answer: 'E', fullWord: 'TREE', emoji: '🌳', clue: 'Tall green plant with leaves' },
        { before: 'BOO', after: '', answer: 'K', fullWord: 'BOOK', emoji: '📖', clue: 'Has pages to read' },
        { before: 'CA', after: '', answer: 'T', fullWord: 'CAT', emoji: '🐱', clue: 'Purrs softly' },
      ],
    },
    {
      title: 'Complete Picture Words',
      instruction: 'Look closely at the picture and write the missing letter!',
      questions: [
        { before: 'APP', after: 'E', answer: 'L', fullWord: 'APPLE', emoji: '🍎', clue: 'Crunchy red fruit' },
        { before: 'HO', after: 'SE', answer: 'U', fullWord: 'HOUSE', emoji: '🏠', clue: 'A cozy place to live' },
        { before: 'ST', after: 'R', answer: 'A', fullWord: 'STAR', emoji: '⭐', clue: 'Twinkles at night' },
      ],
    },
    {
      title: 'Independent Missing Letters',
      instruction: 'Workshop Master Round! Fill the missing letter with no extra letter hints!',
      questions: [
        { before: 'SM', after: 'LE', answer: 'I', fullWord: 'SMILE', emoji: '😊', clue: 'Happy grin on your face' },
        { before: 'CL', after: 'UD', answer: 'O', fullWord: 'CLOUD', emoji: '☁️', clue: 'Fluffy white shape in the sky' },
        { before: 'TR', after: 'IN', answer: 'A', fullWord: 'TRAIN', emoji: '🚂', clue: 'Rides on railroad tracks' },
      ],
    },
  ],
};

export const LEVEL_8_CONTENT = {
  exercises: [
    {
      title: 'Listen & Write Words',
      mode: 'audio-write',
      instruction: 'Hear the mountain echo, practice writing it on the pad, and submit the spelling!',
      questions: [
        { word: 'frog', emoji: '🐸', hint: 'f-r-o-g (4 letters)' },
        { word: 'lamp', emoji: '💡', hint: 'l-a-m-p (4 letters)' },
        { word: 'ship', emoji: '🚢', hint: 'Starts with sh- (4 letters)' },
      ],
    },
    {
      title: 'Picture & Write Name',
      mode: 'picture-write',
      instruction: 'Look at the picture, write it neatly on the pad, and type its spelling!',
      questions: [
        { word: 'cake', emoji: '🎂', hint: 'Sweet birthday treat (c-a-k-e)' },
        { word: 'kite', emoji: '🪁', hint: 'Flies in the wind (k-i-t-e)' },
        { word: 'moon', emoji: '🌙', hint: 'Shines at night (m-o-o-n)' },
      ],
    },
    {
      title: 'Fix Misspelled Words',
      mode: 'fix-spelling',
      instruction: 'Spot the spelling mistake and write the CORRECT spelling!',
      questions: [
        { wrongWord: 'frend', word: 'friend', emoji: '🤝', hint: 'Needs an "i" before "e": f-r-i-e-n-d' },
        { wrongWord: 'skool', word: 'school', emoji: '🏫', hint: 'Starts with s-c-h and has double o' },
        { wrongWord: 'happee', word: 'happy', emoji: '😄', hint: 'Ends with a y, not ee' },
      ],
    },
    {
      title: 'Audio Dictation Writing',
      mode: 'audio-write',
      instruction: 'Listen carefully to the spoken word and write its exact spelling!',
      questions: [
        { word: 'green', emoji: '🌿', hint: 'Color of grass (double e)' },
        { word: 'water', emoji: '💧', hint: 'w-a-t-e-r' },
        { word: 'smile', emoji: '😊', hint: 'Silent e at the end' },
      ],
    },
    {
      title: 'Mountain Spelling Challenge',
      mode: 'audio-write',
      instruction: 'Summit Spelling Test! Hear the word and spell it cleanly!',
      questions: [
        { word: 'bright', emoji: '🌟', hint: 'Uses -ight at the end' },
        { word: 'planet', emoji: '🪐', hint: 'p-l-a-n-e-t' },
        { word: 'pencil', emoji: '✏️', hint: 'p-e-n-c-i-l' },
      ],
    },
  ],
};

export const LEVEL_9_CONTENT = {
  exercises: [
    {
      title: 'Arrange Jumbled Words',
      mode: 'arrange',
      instruction: 'Tap the word tiles in order, then write/check the sentence!',
      questions: [
        { words: ['The', 'cat', 'runs.'], jumbled: ['runs.', 'The', 'cat'], hint: 'Start with capital "The".' },
        { words: ['I', 'like', 'my', 'dog.'], jumbled: ['dog.', 'like', 'I', 'my'], hint: 'Start with "I".' },
      ],
    },
    {
      title: 'Complete Missing Words',
      mode: 'fill-word',
      instruction: 'Pick or write the missing word to complete a meaningful sentence!',
      questions: [
        { before: 'The yellow sun is', after: '.', answer: 'bright', options: ['bright', 'cold', 'purple'], hint: 'The sun shines...' },
        { before: 'Birds fly high in the', after: '.', answer: 'sky', options: ['shoe', 'sky', 'soup'], hint: 'Where do birds fly?' },
      ],
    },
    {
      title: 'Copy Short Sentences',
      mode: 'copy-ruled',
      instruction: 'Copy the model sentence onto the ruled writing notebook & verify spacing!',
      questions: [
        { sentence: 'A red fox jumps.', hint: 'Leave a space between every word and end with a period.' },
        { sentence: 'We read good books.', hint: 'Start with capital W and end with a period.' },
      ],
    },
    {
      title: 'Listen & Write Sentence',
      mode: 'dictation',
      instruction: 'Listen to the royal scribe speak a sentence, then write it out neatly!',
      questions: [
        { sentence: 'The sun shines.', hint: '3 words: The / sun / shines.' },
        { sentence: 'Cats love naps.', hint: '3 words: Cats / love / naps.' },
      ],
    },
    {
      title: 'Create Picture Sentence',
      mode: 'picture-sentence',
      instruction: 'Look at the picture prompt, write a short sentence (or use starter tiles) on the ruled line!',
      questions: [
        {
          emoji: '🐶⚽',
          prompt: 'Write a sentence about the happy puppy playing with a ball!',
          starterWords: ['The', 'happy', 'dog', 'plays', 'ball.'],
          sample: 'The happy dog plays ball.',
          hint: 'Include at least 3 words and end with a period (.)!',
        },
        {
          emoji: '👧📖',
          prompt: 'Write a sentence about a girl reading a storybook!',
          starterWords: ['A', 'girl', 'reads', 'a', 'book.'],
          sample: 'A girl reads a book.',
          hint: 'Start with a capital letter and end with a period (.)!',
        },
      ],
    },
  ],
};

export const LEVEL_10_CONTENT = {
  exercises: [
    {
      title: 'Pencil Control Challenge',
      mode: 'corridor',
      instruction: 'Warm-up Challenge: Guide your pencil smoothly along the Golden Star Lane!',
      questions: [
        { prompt: 'Trace smoothly inside the Royal Bridge Lane', pathKey: 'corridor_bridge' },
        { prompt: 'Trace smoothly along the Diamond Star Path', pathKey: 'diamond' },
      ],
    },
    {
      title: 'Trace & Write Letters',
      mode: 'trace-and-write',
      instruction: 'Trace the letter cleanly AND practice writing it independently!',
      questions: [
        { letter: 'b', tip: 'Straight stick down first, belly faces right.' },
        { letter: 'd', tip: 'Round curve left first, tall stick on right.' },
        { letter: 'Q', tip: 'Round circle with a neat diagonal tail.' },
      ],
    },
    {
      title: 'Copy a Ruled Paragraph',
      mode: 'copy-paragraph',
      instruction: 'Write this short 2-sentence paragraph neatly using your ruled notebook lines!',
      questions: [
        {
          paragraph: 'I write with care. Every neat word helps me grow.',
          hint: 'Check capitals at the start of both sentences, spaces between words, and periods at the end.',
        },
      ],
    },
    {
      title: 'Passage Dictation Words',
      mode: 'passage-dictation',
      instruction: 'Listen to the short passage and write the 2 highlighted target words!',
      questions: [
        {
          passage: 'Luna carried a bright lantern across the quiet garden.',
          targetWord: 'bright',
          prompt: 'Listen and write the word that describes the lantern:',
          hint: 'b-r-i-g-h-t',
        },
        {
          passage: 'Luna carried a bright lantern across the quiet garden.',
          targetWord: 'garden',
          prompt: 'Listen and write the place Luna walked across:',
          hint: 'g-a-r-d-e-n',
        },
      ],
    },
    {
      title: 'Final Writing Assessment',
      mode: 'final-assessment',
      instruction: 'Final Quest: Spell the trophy word & write a proud closing sentence!',
      questions: [
        {
          prompt: 'Write the correctly spelled word for "VICTORY" (heard in audio) and a proud sentence!',
          targetWord: 'victory',
          sampleSentence: 'I am proud of my writing.',
          hint: 'Spell "victory" cleanly and write a complete sentence starting with a capital letter!',
        },
      ],
    },
  ],
};
