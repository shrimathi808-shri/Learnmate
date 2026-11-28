export const SUBJECTS = [
  {
    id: 'cs',
    name: 'Computer Science',
    shortName: 'CS',
    accent: '#648CFF',
    description: 'Algorithms, data structures, and computational thinking.',
  },
  {
    id: 'math',
    name: 'Mathematics',
    shortName: 'Math',
    accent: '#9B87FF',
    description: 'Calculus, linear algebra, and probabilistic reasoning.',
  },
  {
    id: 'physics',
    name: 'Physics',
    shortName: 'Physics',
    accent: '#38BDF8',
    description: 'Mechanics, energy transfer, and electrical systems.',
  },
  {
    id: 'biology',
    name: 'Biology',
    shortName: 'Biology',
    accent: '#34D399',
    description: 'Cellular processes, genetics, and living systems.',
  },
  {
    id: 'data-ai',
    name: 'Data & AI',
    shortName: 'Data & AI',
    accent: '#A78BFA',
    description: 'Machine learning foundations, optimization, and databases.',
  },
];

export const TOPICS = [
  {
    id: 'recursion',
    subjectId: 'cs',
    subject: 'Computer Science',
    title: 'Recursion & Call Stacks',
    estimatedMinutes: 12,
    level: 'Beginner Friendly',
    summary: 'Solve big problems by breaking them into smaller, self-similar subproblems.',
    keywords: ['recursion', 'base case', 'call stack', 'factorial', 'tree', 'programming'],
  },
  {
    id: 'binary-search',
    subjectId: 'cs',
    subject: 'Computer Science',
    title: 'Binary Search',
    estimatedMinutes: 10,
    level: 'Beginner Friendly',
    summary: 'Find an item in sorted data by repeatedly cutting the search space in half.',
    keywords: ['binary search', 'sorted array', 'logarithmic', 'divide and conquer', 'algorithms'],
  },
  {
    id: 'big-o',
    subjectId: 'cs',
    subject: 'Computer Science',
    title: 'Big-O Time Complexity',
    estimatedMinutes: 14,
    level: 'Core Foundation',
    summary: 'Measure how algorithm runtime grows as input size scales toward millions.',
    keywords: ['big o', 'complexity', 'runtime', 'o(n)', 'o(log n)', 'performance'],
  },
  {
    id: 'derivatives',
    subjectId: 'math',
    subject: 'Mathematics',
    title: 'Derivatives & Rates of Change',
    estimatedMinutes: 15,
    level: 'Core Foundation',
    summary: 'Understand instantaneous speed, slopes of curves, and tangent lines.',
    keywords: ['calculus', 'derivative', 'slope', 'rate of change', 'tangent', 'limit'],
  },
  {
    id: 'linear-algebra',
    subjectId: 'math',
    subject: 'Mathematics',
    title: 'Vectors & Matrices',
    estimatedMinutes: 15,
    level: 'Core Foundation',
    summary: 'Represent directions, spatial transformations, and multi-dimensional data.',
    keywords: ['vector', 'matrix', 'dot product', 'linear algebra', 'transformation'],
  },
  {
    id: 'probability',
    subjectId: 'math',
    subject: 'Mathematics',
    title: 'Conditional Probability & Bayes',
    estimatedMinutes: 12,
    level: 'Beginner Friendly',
    summary: 'Update your confidence in a hypothesis whenever new evidence arrives.',
    keywords: ['bayes', 'probability', 'conditional', 'evidence', 'statistics'],
  },
  {
    id: 'newtons-laws',
    subjectId: 'physics',
    subject: 'Physics',
    title: "Newton's Laws of Motion",
    estimatedMinutes: 12,
    level: 'Beginner Friendly',
    summary: 'Connect forces, mass, inertia, and acceleration in everyday physical motion.',
    keywords: ['newton', 'inertia', 'force', 'mass', 'acceleration', 'momentum'],
  },
  {
    id: 'thermodynamics',
    subjectId: 'physics',
    subject: 'Physics',
    title: 'Laws of Thermodynamics',
    estimatedMinutes: 14,
    level: 'Core Foundation',
    summary: 'Explore energy conservation, heat flow, and entropy across the universe.',
    keywords: ['heat', 'entropy', 'energy', 'thermodynamics', 'conservation'],
  },
  {
    id: 'electromagnetism',
    subjectId: 'physics',
    subject: 'Physics',
    title: "Electric Circuits & Ohm's Law",
    estimatedMinutes: 11,
    level: 'Beginner Friendly',
    summary: 'Understand voltage, current, and resistance with clear water-pipe analogies.',
    keywords: ['voltage', 'current', 'resistance', 'ohm', 'circuit', 'electricity'],
  },
  {
    id: 'photosynthesis',
    subjectId: 'biology',
    subject: 'Biology',
    title: 'Photosynthesis & Energy',
    estimatedMinutes: 10,
    level: 'Beginner Friendly',
    summary: 'How plants capture sunlight to turn water and CO2 into glucose and oxygen.',
    keywords: ['chloroplast', 'chlorophyll', 'sunlight', 'glucose', 'plant', 'calvin cycle'],
  },
  {
    id: 'dna-replication',
    subjectId: 'biology',
    subject: 'Biology',
    title: 'DNA & Genetic Coding',
    estimatedMinutes: 13,
    level: 'Beginner Friendly',
    summary: 'How base pairs store instructions and copy themselves accurately.',
    keywords: ['dna', 'rna', 'double helix', 'base pairs', 'genetics', 'adenine'],
  },
  {
    id: 'cellular-respiration',
    subjectId: 'biology',
    subject: 'Biology',
    title: 'Cellular Respiration & ATP',
    estimatedMinutes: 14,
    level: 'Core Foundation',
    summary: 'How cells convert food molecules into usable ATP energy currency.',
    keywords: ['atp', 'mitochondria', 'glycolysis', 'oxygen', 'respiration'],
  },
  {
    id: 'neural-networks',
    subjectId: 'data-ai',
    subject: 'Data & AI',
    title: 'Neural Networks Basics',
    estimatedMinutes: 15,
    level: 'Beginner Friendly',
    summary: 'Learn how artificial neurons weigh signals and learn patterns from examples.',
    keywords: ['neural network', 'weights', 'activation', 'deep learning', 'ai', 'perceptron'],
  },
  {
    id: 'gradient-descent',
    subjectId: 'data-ai',
    subject: 'Data & AI',
    title: 'Gradient Descent Optimization',
    estimatedMinutes: 14,
    level: 'Core Foundation',
    summary: 'Walk downhill along an error landscape to train accurate AI models.',
    keywords: ['gradient descent', 'learning rate', 'loss function', 'training', 'optimization'],
  },
  {
    id: 'sql-joins',
    subjectId: 'data-ai',
    subject: 'Data & AI',
    title: 'Relational Databases & SQL',
    estimatedMinutes: 12,
    level: 'Beginner Friendly',
    summary: 'Combine related tables cleanly using primary keys and SQL JOINs.',
    keywords: ['sql', 'database', 'inner join', 'left join', 'primary key', 'tables'],
  },
];

export const LESSON_CONTENT = {
  recursion: {
    overview: 'Recursion happens when a function solves a problem by calling a smaller version of itself until it hits a simple stopping condition.',
    steps: [
      {
        title: '1. The Core Idea',
        explanation:
          'Imagine standing in front of a row of Russian nesting dolls. To find the tiniest doll inside, you open the outer doll, see a smaller doll inside, and repeat the exact same action until you reach the smallest solid doll that cannot be opened.',
        keyDefinition: {
          term: 'Recursion',
          meaning: 'A problem-solving technique where a function calls itself on a smaller or simpler input.',
        },
        keyPoints: [
          'Every recursive solution splits one big problem into a smaller piece plus the same problem on reduced input.',
          'You do not have to trace 100 levels in your head at once—trust that the smaller step works.',
        ],
        example:
          'To count down from 5: say "5", then solve the countdown from 4. To count down from 4: say "4", then solve from 3, and so on.',
        realWorldApplication:
          'Operating systems use recursion to walk nested folders inside folders when searching for files on your laptop.',
        simplerExplanations: [
          'Think of climbing down stairs: you take one step down, then you are standing on a slightly lower staircase—repeat the exact same "take one step" move until your feet touch the ground floor.',
          'In plain words: do one tiny piece of the job, then hand the rest of the smaller job back to the same recipe until nothing is left.',
        ],
        extraExamples: [
          'Flipping through a family tree: to list all ancestors of Mia, find Mia’s parents, then run the exact same rule on each parent.',
          'Calculating 4! (factorial): 4! = 4 × 3!, and 3! = 3 × 2!, reducing down to 1! = 1.',
        ],
      },
      {
        title: '2. Base Case vs. Recursive Case',
        explanation:
          'Without a clear stop sign, a recursive function would call itself forever until the program runs out of memory. That stop sign is called the Base Case.',
        keyDefinition: {
          term: 'Base Case',
          meaning: 'The simplest possible input where the function returns an answer directly without calling itself again.',
        },
        keyPoints: [
          'Base Case: stops the recursion (e.g., if n === 0 return 1).',
          'Recursive Case: moves the input closer to the base case (e.g., return n * factorial(n - 1)).',
          'Missing or unreachable base cases cause a Stack Overflow error.',
        ],
        example:
          'In factorial(n): if n <= 1, return 1 (base case). Otherwise, return n * factorial(n - 1) (recursive case).',
        realWorldApplication:
          'Web browsers use recursive base cases when rendering nested HTML comments or JSON trees so deeply nested structures stop cleanly at leaf nodes.',
        simplerExplanations: [
          'A recursive function has two rules: "Are we done yet?" (Base Case) and "Take one small step closer to done" (Recursive Case).',
          'Just like opening envelopes inside envelopes stops when an envelope holds a gift card instead of another envelope.',
        ],
        extraExamples: [
          'Reversing a string "CAT": Base case is a 1-letter string (returns itself). Recursive case puts the first letter "C" at the end of reverse("AT").',
        ],
      },
      {
        title: '3. How the Call Stack Works',
        explanation:
          'Each time a function calls itself, the computer pauses the current call and places a bookmark on a vertical stack called the Call Stack. Once the base case returns, bookmarks are resolved from top to bottom.',
        keyDefinition: {
          term: 'Call Stack',
          meaning: 'A Last-In, First-Out (LIFO) memory structure tracking active function calls and where to return next.',
        },
        keyPoints: [
          'Calling deeper pushes a new frame onto the stack.',
          'Returning from a call pops the top frame off the stack.',
          'Recursion trades memory (stack frames) for cleaner, shorter code.',
        ],
        example:
          'factorial(3) waits for factorial(2), which waits for factorial(1). factorial(1) returns 1 -> factorial(2) returns 2*1=2 -> factorial(3) returns 3*2=6.',
        realWorldApplication:
          'Compilers and parsers rely on the call stack to evaluate nested math expressions like (2 + (3 * (4 + 1))).',
        simplerExplanations: [
          'Picture stacking dinner plates: you place plate 3, then plate 2 on top, then plate 1 on top. You must pick up plate 1 before reaching plate 2.',
        ],
        extraExamples: [
          'Depth-First Search in maze games remembers intersections on the call stack so the character can backtrack when hitting a dead end.',
        ],
      },
    ],
  },
  'binary-search': {
    overview: 'Binary search finds a target inside a sorted list in lightning speed by eliminating half of the remaining items on every single guess.',
    steps: [
      {
        title: '1. Why Order Matters',
        explanation:
          'Checking items one by one from left to right (linear search) takes up to a million checks for a million items. When data is already sorted, you can jump straight to the middle and immediately discard half the list.',
        keyDefinition: {
          term: 'Binary Search',
          meaning: 'A divide-and-conquer search algorithm that halves a sorted search interval at each comparison.',
        },
        keyPoints: [
          'Prerequisite: the array or list MUST be sorted.',
          'Each comparison rules out 50% of remaining candidates.',
        ],
        example:
          'Looking up "Maya" in an alphabetical phonebook: open to "M" in the middle rather than flipping from page 1 ("A").',
        realWorldApplication:
          'Database indexes use binary-search-like trees to locate one user record among billions in milliseconds.',
        simplerExplanations: [
          'Think of the "Guess a number between 1 and 100" game: always guess 50 first. Whether they say "higher" or "lower", 50 wrong numbers vanish instantly!',
        ],
        extraExamples: [
          'Searching a 1,000-page dictionary takes at most 10 page splits with binary search instead of 1,000 page turns.',
        ],
      },
      {
        title: '2. Left, Right, and Mid Pointers',
        explanation:
          'Binary search tracks two boundary indexes: low (start) and high (end). It checks the middle element mid = Math.floor((low + high) / 2) and shrinks either low or high.',
        keyDefinition: {
          term: 'Search Window',
          meaning: 'The active index range [low, high] where the target could still exist.',
        },
        keyPoints: [
          'If arr[mid] === target, return mid immediately.',
          'If arr[mid] < target, set low = mid + 1 (search right half).',
          'If arr[mid] > target, set high = mid - 1 (search left half).',
        ],
        example:
          'Sorted array [3, 8, 12, 19, 25], target = 19. Mid is index 2 (12). Since 12 < 19, search shifts to [19, 25] and finds 19 on the next check.',
        realWorldApplication:
          'Git uses `git bisect` (binary search over commit history) to pinpoint the exact code commit that introduced a bug.',
        simplerExplanations: [
          'Imagine two bookmarks framing the pages that might hold your word. Each check moves one bookmark right past the middle page.',
        ],
        extraExamples: [
          'Finding the square root of a number or optimal threshold value in engineering simulations.',
        ],
      },
      {
        title: '3. Logarithmic Speed O(log n)',
        explanation:
          'Because the search window halves each step, doubling the data adds only ONE extra comparison! Even 4 billion sorted items require at most 32 checks.',
        keyDefinition: {
          term: 'O(log n)',
          meaning: 'Logarithmic growth: operations increase by 1 every time the dataset size doubles.',
        },
        keyPoints: [
          '1,024 items -> max ~10 steps.',
          '1,000,000 items -> max ~20 steps.',
          'Stop condition when not found: low > high.',
        ],
        example:
          'Searching 1,048,576 sorted IDs takes at most 20 steps instead of 1,048,576 steps.',
        realWorldApplication:
          'Autocomplete engines and IP routing tables use binary search on sorted prefixes to answer instantaneously.',
        simplerExplanations: [
          'Even if a library grows 1,000 times larger, binary search only needs 10 more guesses.',
        ],
        extraExamples: [
          'Video scrubbing timelines locate the nearest keyframe timestamp using binary search.',
        ],
      },
    ],
  },
  'big-o': {
    overview: 'Big-O notation describes how an algorithm’s time or memory requirement scales when the input grows dramatically.',
    steps: [
      {
        title: '1. Measuring Growth, Not Seconds',
        explanation:
          'Two laptops run code at different speeds, so measuring runtime in milliseconds depends on hardware. Big-O counts how the number of operations grows relative to input size n.',
        keyDefinition: {
          term: 'Big-O Notation',
          meaning: 'An upper-bound description of how algorithm operations scale as input size n approaches infinity.',
        },
        keyPoints: [
          'Drops constant multipliers: O(2n) simplifies to O(n).',
          'Focuses on the dominant term: O(n² + n) simplifies to O(n²).',
        ],
        example:
          'Reading the first item of an array is O(1) whether the array has 10 items or 10 million items.',
        realWorldApplication:
          'Backend engineers compare Big-O classes before shipping APIs to ensure traffic spikes will not crash servers.',
        simplerExplanations: [
          'Big-O asks: "If we give our code 10× more items, does it take the same time, 10× longer, or 100× longer?"',
        ],
        extraExamples: [
          'Sending a message to one friend takes constant time O(1), while personally greeting every guest at a party is O(n).',
        ],
      },
      {
        title: '2. Common Complexity Classes',
        explanation:
          'Learning five key shapes—O(1), O(log n), O(n), O(n log n), and O(n²)—helps you spot bottlenecks immediately.',
        keyDefinition: {
          term: 'Quadratic Time O(n²)',
          meaning: 'Operations grow with the square of input size, often caused by nested loops comparing every pair.',
        },
        keyPoints: [
          'O(1) Constant: array index lookup, hash map get.',
          'O(log n) Logarithmic: binary search.',
          'O(n) Linear: scanning an unsorted list once.',
          'O(n log n) Linearithmic: efficient sorting (Merge Sort).',
          'O(n²) Quadratic: nested loop over all pairs.',
        ],
        example:
          'For n = 10,000: O(n) does ~10,000 steps; O(n²) does 100,000,000 steps!',
        realWorldApplication:
          'Switching a social app’s mutual-friend matcher from O(n²) nested loops to an O(n) hash set lookup can reduce latency from seconds to microseconds.',
        simplerExplanations: [
          'One loop over items = O(n). A loop inside another loop over the same items = O(n²). Halving every step = O(log n).',
        ],
        extraExamples: [
          'Sorting a deck of cards efficiently takes O(n log n), whereas comparing every card with every other card takes O(n²).',
        ],
      },
    ],
  },
  derivatives: {
    overview: 'A derivative measures the exact instantaneous rate at which one quantity changes with respect to another.',
    steps: [
      {
        title: '1. Average vs. Instantaneous Rate',
        explanation:
          'If you drive 120 km in 2 hours, your average speed is 60 km/h. Yet your speedometer may read 95 km/h at one specific second. A derivative captures that exact speedometer reading.',
        keyDefinition: {
          term: 'Derivative',
          meaning: 'The instantaneous rate of change of a function, geometrically equal to the slope of the tangent line at a point.',
        },
        keyPoints: [
          'Average rate uses two separated points (secant slope).',
          'Instantaneous rate shrinks the interval Δx toward 0 (tangent slope).',
        ],
        example:
          'For f(x) = x², the slope at x = 3 is f′(3) = 2(3) = 6.',
        realWorldApplication:
          'Autonomous vehicles calculate derivatives of position (velocity) and velocity (acceleration) every millisecond for smooth braking.',
        simplerExplanations: [
          'Average speed is your whole trip summary; the derivative is what your car speedometer shows right this instant.',
        ],
        extraExamples: [
          'Measuring how fast a smartphone battery percentage drops per minute right now while gaming.',
        ],
      },
      {
        title: '2. Power Rule & Meaning of Sign',
        explanation:
          'For polynomials like xⁿ, the Power Rule brings the exponent down as a multiplier and reduces the exponent by 1: d/dx(xⁿ) = n·xⁿ⁻¹.',
        keyDefinition: {
          term: 'Critical Point',
          meaning: 'A point where the derivative equals zero (flat slope) or is undefined, often marking a peak or valley.',
        },
        keyPoints: [
          'Positive derivative (> 0): function is rising.',
          'Negative derivative (< 0): function is falling.',
          'Zero derivative (= 0): flat crest, trough, or plateau.',
        ],
        example:
          'Profit curve P(x) = -x² + 10x has P′(x) = -2x + 10. Setting P′(x) = 0 finds peak profit at x = 5.',
        realWorldApplication:
          'Machine learning optimizers compute derivatives (gradients) to minimize prediction errors.',
        simplerExplanations: [
          'Positive slope means walking uphill, negative means walking downhill, and zero slope means standing at the very top of a hill or bottom of a valley.',
        ],
        extraExamples: [
          'Finding the launch angle or timing that reaches maximum rocket altitude where upward velocity hits 0.',
        ],
      },
    ],
  },
  'linear-algebra': {
    overview: 'Vectors store multi-feature quantities with direction and magnitude, while matrices transform vectors smoothly across spaces.',
    steps: [
      {
        title: '1. Vectors as Lists & Arrows',
        explanation:
          'A vector can be viewed geometrically as an arrow with length and direction, or computationally as an ordered list of numbers describing features.',
        keyDefinition: {
          term: 'Vector',
          meaning: 'An ordered tuple of numbers representing magnitude and direction or a point in feature space.',
        },
        keyPoints: [
          'Adding two vectors adds corresponding components.',
          'Scaling a vector stretches or flips its length.',
        ],
        example:
          'A house represented as [1800 sq ft, 3 bedrooms, 2 bathrooms] is a 3D feature vector.',
        realWorldApplication:
          '3D video games store player positions, camera angles, and lighting directions as 3D vectors.',
        simplerExplanations: [
          'Think of a vector as GPS instructions ("3 blocks east, 4 blocks north") or a neat row of stats on a player card.',
        ],
        extraExamples: [
          'RGB color [100, 140, 255] is a 3-number vector representing Electric Blue.',
        ],
      },
      {
        title: '2. Dot Product & Matrix Transformations',
        explanation:
          'The dot product multiplies matching entries and sums them, measuring alignment. Matrices stack vectors to rotate, scale, or project data in a single operation.',
        keyDefinition: {
          term: 'Dot Product',
          meaning: 'Sum of element-wise products of two equal-length vectors; positive when aligned, zero when perpendicular.',
        },
        keyPoints: [
          '[1, 2] · [3, 4] = (1×3) + (2×4) = 11.',
          'Perpendicular vectors always have a dot product of 0.',
        ],
        example:
          'Recommendation systems compare your movie taste vector with a film’s genre vector using dot product similarity.',
        realWorldApplication:
          'GPUs perform millions of matrix multiplications per second to render 3D graphics and run AI models.',
        simplerExplanations: [
          'The dot product is a quick "similarity score" between two lists of numbers.',
        ],
        extraExamples: [
          'Rotating a photo 90 degrees multiplies every pixel coordinate by a 2×2 rotation matrix.',
        ],
      },
    ],
  },
  probability: {
    overview: 'Conditional probability and Bayes’ theorem let us revise our beliefs accurately when fresh evidence appears.',
    steps: [
      {
        title: '1. Shrinking the Sample Space',
        explanation:
          'Probability asks how likely an event is overall. Conditional probability P(A|B) asks: "Given that B already happened, how likely is A?"',
        keyDefinition: {
          term: 'Conditional Probability P(A|B)',
          meaning: 'The probability of event A occurring given that event B is known to have occurred.',
        },
        keyPoints: [
          'Formula: P(A|B) = P(A and B) / P(B).',
          'Conditioning narrows our universe down to only cases where B is true.',
        ],
        example:
          'The chance of rolling a 6 on a die is 1/6. Given the roll was an even number {2,4,6}, the chance of 6 jumps to 1/3.',
        realWorldApplication:
          'Weather apps update afternoon rain probability based on morning humidity and cloud cover.',
        simplerExplanations: [
          'Once you learn a clue (B), ignore all possibilities that clash with that clue and calculate odds inside what remains.',
        ],
        extraExamples: [
          'Drawing an Ace from 52 cards is 4/52, but knowing the drawn card is red makes it 2/26.',
        ],
      },
      {
        title: '2. Bayes’ Theorem in Action',
        explanation:
          'Bayes’ theorem flips conditional probabilities so we can infer hidden causes from observable symptoms or clues.',
        keyDefinition: {
          term: "Bayes' Theorem",
          meaning: 'P(A|B) = [P(B|A) · P(A)] / P(B), updating a prior belief P(A) with new likelihood P(B|A).',
        },
        keyPoints: [
          'Prior P(A): initial belief before seeing evidence.',
          'Likelihood P(B|A): how expected the clue is if A is true.',
          'Posterior P(A|B): updated probability after seeing the clue.',
        ],
        example:
          'Email spam filters start with how common spam is overall, then update odds when words like "URGENT WINNER" appear.',
        realWorldApplication:
          'Medical diagnostics combine test accuracy with disease prevalence to prevent false alarms.',
        simplerExplanations: [
          'Start with a reasonable baseline guess, then adjust it upward or downward depending on how strong the new clue is.',
        ],
        extraExamples: [
          'Sensor fusion in robotics updates a drone’s estimated position each time GPS or camera readings arrive.',
        ],
      },
    ],
  },
  'newtons-laws': {
    overview: 'Sir Isaac Newton’s three laws form the bedrock of classical mechanics, explaining why things stay still, speed up, or recoil.',
    steps: [
      {
        title: '1. Inertia (First Law)',
        explanation:
          'Objects are naturally stubborn about changing motion. Something at rest stays at rest, and something moving keeps moving in a straight line at constant speed unless an unbalanced force pushes or pulls it.',
        keyDefinition: {
          term: 'Inertia',
          meaning: 'The natural tendency of an object to resist changes in its state of motion.',
        },
        keyPoints: [
          'No net force does not mean no motion—it means zero change in velocity.',
          'More mass means greater inertia.',
        ],
        example:
          'When a bus brakes suddenly, passengers lurch forward because their bodies keep moving forward until seatbelts or handholds stop them.',
        realWorldApplication:
          'Car seatbelts and airbags are engineered specifically to counter passenger inertia safely during sudden stops.',
        simplerExplanations: [
          'Stuff keeps doing whatever it is already doing until something forces it to change.',
        ],
        extraExamples: [
          'A hockey puck glides almost effortlessly across slick ice because friction is tiny.',
        ],
      },
      {
        title: '2. F = ma & Action-Reaction (2nd & 3rd Laws)',
        explanation:
          'Newton’s Second Law links net force (F), mass (m), and acceleration (a) via F = ma. The Third Law reminds us forces always come in equal, opposite pairs.',
        keyDefinition: {
          term: 'F = ma',
          meaning: 'Acceleration is directly proportional to net force and inversely proportional to mass.',
        },
        keyPoints: [
          'Double the net force -> double the acceleration.',
          'Double the mass -> half the acceleration for the same push.',
          'Action & reaction forces act on DIFFERENT objects.',
        ],
        example:
          'Pushing an empty shopping cart accelerates it quickly; pushing a full cart with the same effort gives much smaller acceleration.',
        realWorldApplication:
          'Rockets launch upward by blasting hot exhaust gas downward—the gas pushes back up on the rocket with equal force.',
        simplerExplanations: [
          'Heavier objects need bigger pushes to speed up (2nd law), and whenever you push something, it pushes you right back equally (3rd law).',
        ],
        extraExamples: [
          'Swimmers push water backward so the water pushes them forward.',
        ],
      },
    ],
  },
  thermodynamics: {
    overview: 'Thermodynamics tracks how thermal energy moves, converts into work, and naturally spreads out over time.',
    steps: [
      {
        title: '1. Conservation & Entropy',
        explanation:
          'The First Law states that energy cannot be created or destroyed—only transformed. The Second Law explains direction: heat naturally flows from hot to cold, and disorder (entropy) tends to increase.',
        keyDefinition: {
          term: 'Entropy',
          meaning: 'A measure of energy dispersal or the number of microscopic arrangements in a system.',
        },
        keyPoints: [
          '1st Law: Total energy in an isolated system stays constant.',
          '2nd Law: No engine is 100% efficient; some energy always disperses as waste heat.',
        ],
        example:
          'A hot mug of tea cools down to room temperature; the room never spontaneously heats up the cold mug.',
        realWorldApplication:
          'CPU cooling fans and heat sinks transfer concentrated chip heat outward into cooler air.',
        simplerExplanations: [
          '1st Law: You cannot get energy from nothing. 2nd Law: Energy likes to spread out evenly, like perfume scent filling a room.',
        ],
        extraExamples: [
          'A smartphone battery converts chemical energy into screen light, radio waves, and warm heat.',
        ],
      },
    ],
  },
  electromagnetism: {
    overview: 'Electric circuits move charged electrons through closed loops governed by voltage, current, and resistance.',
    steps: [
      {
        title: "1. Voltage, Current, Resistance & Ohm's Law",
        explanation:
          'Imagine water flowing through a pipe: Voltage (V) is water pressure, Current (I) is flow rate, and Resistance (R) is how narrow the pipe is.',
        keyDefinition: {
          term: "Ohm's Law",
          meaning: 'V = I × R, stating that current through a conductor is proportional to voltage and inversely proportional to resistance.',
        },
        keyPoints: [
          'Voltage is measured in Volts (V).',
          'Current is measured in Amperes (A).',
          'Resistance is measured in Ohms (Ω).',
        ],
        example:
          'A 12V battery connected across a 4Ω resistor produces I = 12 / 4 = 3 Amperes of current.',
        realWorldApplication:
          'Phone chargers regulate voltage carefully so fragile battery cells do not receive damaging current surges.',
        simplerExplanations: [
          'Voltage pushes electrons, resistance slows them down, and current is how many electrons actually pass per second.',
        ],
        extraExamples: [
          'Adding a resistor before an LED dims and protects it from burning out.',
        ],
      },
    ],
  },
  photosynthesis: {
    overview: 'Photosynthesis converts solar energy into chemical energy stored in sugar molecules while releasing oxygen.',
    steps: [
      {
        title: '1. Solar-Powered Food Factory',
        explanation:
          'Inside leaf chloroplasts, green chlorophyll captures sunlight. Plants combine water from roots and carbon dioxide from air to build glucose sugar and release oxygen gas.',
        keyDefinition: {
          term: 'Photosynthesis Equation',
          meaning: '6CO₂ + 6H₂O + Light Energy → C₆H₁₂O₆ (Glucose) + 6O₂.',
        },
        keyPoints: [
          'Takes place inside chloroplasts using chlorophyll pigment.',
          'Light reactions split water and charge energy carriers (ATP/NADPH).',
          'Calvin Cycle uses that energy to build glucose from CO₂.',
        ],
        example:
          'Houseplants grow faster near sunny windows because higher light energy drives faster sugar synthesis.',
        realWorldApplication:
          'Photosynthesis underpins almost all food chains on Earth and maintains atmospheric oxygen levels.',
        simplerExplanations: [
          'Plants use sunlight as electricity, air (CO₂) and water as ingredients, sugar as food, and oxygen as a helpful byproduct.',
        ],
        extraExamples: [
          'Algae in oceans generate more than half of the oxygen in Earth’s atmosphere via photosynthesis.',
        ],
      },
    ],
  },
  'dna-replication': {
    overview: 'DNA stores biological blueprints using four chemical letters and duplicates faithfully before cells divide.',
    steps: [
      {
        title: '1. Double Helix & Base Pairing',
        explanation:
          'DNA looks like a twisted ladder. Its rungs are complementary pairs of nitrogen bases: Adenine (A) always pairs with Thymine (T), and Cytosine (C) always pairs with Guanine (G).',
        keyDefinition: {
          term: 'Complementary Base Pairing',
          meaning: 'Specific hydrogen bonding rule where A pairs with T and C pairs with G across opposite DNA strands.',
        },
        keyPoints: [
          'Knowing one strand lets a cell reconstruct the exact partner strand.',
          'Helicase unzips the double helix; DNA polymerase builds new strands.',
        ],
        example:
          'If one strand reads A-T-G-C-C, its complementary strand must read T-A-C-G-G.',
        realWorldApplication:
          'PCR testing and forensic DNA matching rely on complementary base pairing to amplify tiny DNA samples.',
        simplerExplanations: [
          'Think of DNA like a zipper where each tooth only clicks with one matching partner tooth: A with T, C with G.',
        ],
        extraExamples: [
          'Each new cell receives one original strand and one freshly built strand (semi-conservative replication).',
        ],
      },
    ],
  },
  'cellular-respiration': {
    overview: 'Cells break down glucose in controlled steps to mint ATP—the universal rechargeable battery of biology.',
    steps: [
      {
        title: '1. Turning Glucose into ATP',
        explanation:
          'Just as a phone runs on standard electrical batteries rather than raw gasoline, your muscles run on ATP rather than raw sugar. Mitochondria convert glucose + oxygen into ~30–32 ATP molecules.',
        keyDefinition: {
          term: 'ATP (Adenosine Triphosphate)',
          meaning: 'The high-energy molecule cells spend to power muscle contraction, nerve signaling, and synthesis.',
        },
        keyPoints: [
          'Glycolysis (cytoplasm): splits glucose into pyruvate (2 ATP).',
          'Krebs Cycle & Electron Transport Chain (mitochondria): generates most ATP using oxygen.',
        ],
        example:
          'During heavy sprinting, muscles briefly run short on oxygen and rely on fast anaerobic glycolysis.',
        realWorldApplication:
          'Endurance training increases mitochondrial density in muscle cells so athletes produce ATP more efficiently.',
        simplerExplanations: [
          'Think of glucose as a large \$100 bill and ATP as \$1 coins that vending machines inside your cells actually accept.',
        ],
        extraExamples: [
          'Heart muscle cells pack huge numbers of mitochondria because they pump nonstop for a lifetime.',
        ],
      },
    ],
  },
  'neural-networks': {
    overview: 'Neural networks learn complex patterns by connecting layers of simple mathematical neurons whose weights adjust through examples.',
    steps: [
      {
        title: '1. Artificial Neurons & Weights',
        explanation:
          'Each artificial neuron takes numeric inputs, multiplies each by an importance "weight", adds a bias, and passes the result through an activation function to decide how strongly to fire.',
        keyDefinition: {
          term: 'Weight',
          meaning: 'A learnable numeric parameter controlling how strongly one input influences a neuron’s output.',
        },
        keyPoints: [
          'Layers stack: Input Layer -> Hidden Layers -> Output Layer.',
          'Early layers detect simple edges/patterns; deeper layers recognize full concepts.',
        ],
        example:
          'To decide whether to bring an umbrella, you give high weight to "dark clouds" and low weight to "day of the week".',
        realWorldApplication:
          'Image recognition, voice transcription, and medical scan screening all rely on multi-layer neural networks.',
        simplerExplanations: [
          'An artificial neuron is like a group vote where trusted friends (higher weights) count more toward the final decision.',
        ],
        extraExamples: [
          'Handwriting classifiers read 28×28 pixel brightness numbers and output probabilities for digits 0 through 9.',
        ],
      },
    ],
  },
  'gradient-descent': {
    overview: 'Gradient descent trains machine learning models by taking steady downhill steps along an error curve.',
    steps: [
      {
        title: '1. Walking Down the Loss Valley',
        explanation:
          'Imagine standing blindfolded on a foggy mountain trying to reach the lowest valley. You feel the ground slope under your feet and step downward. In AI, the mountain height is the Loss (error), and slope is the Gradient.',
        keyDefinition: {
          term: 'Learning Rate',
          meaning: 'A hyperparameter setting how large a step gradient descent takes during each parameter update.',
        },
        keyPoints: [
          'Too small learning rate -> training crawls slowly.',
          'Too large learning rate -> steps overshoot the valley and bounce wildly.',
          'Update rule: weight = weight - learning_rate × gradient.',
        ],
        example:
          'If slope is +4 and learning rate is 0.1, subtract 0.4 from the weight to move left toward lower error.',
        realWorldApplication:
          'Virtually every modern deep learning model—from recommendation engines to large language models—is trained using variants of gradient descent.',
        simplerExplanations: [
          'Check which way makes the error smaller, take a medium-sized step that way, and repeat thousands of times.',
        ],
        extraExamples: [
          'Adam optimizer adjusts step sizes smoothly so training converges faster across bumpy terrain.',
        ],
      },
    ],
  },
  'sql-joins': {
    overview: 'SQL JOINs combine information stored across separate relational tables using matching key columns.',
    steps: [
      {
        title: '1. Splitting & Reconnecting Data',
        explanation:
          'Instead of repeating a student’s email on 50 quiz rows, databases keep Students in one table and QuizResults in another, linked by `student_id`. JOINs reunite them cleanly when querying.',
        keyDefinition: {
          term: 'INNER JOIN vs. LEFT JOIN',
          meaning: 'INNER JOIN returns only rows matching in both tables; LEFT JOIN keeps every row from the left table even without a match.',
        },
        keyPoints: [
          'Primary Key uniquely identifies each row (e.g., students.id).',
          'Foreign Key points to another table’s primary key (e.g., results.student_id).',
        ],
        example:
          'SELECT s.name, r.score FROM students s LEFT JOIN results r ON s.id = r.student_id;',
        realWorldApplication:
          'E-commerce platforms join Customers, Orders, and Products tables to show order history dashboards.',
        simplerExplanations: [
          'Think of two spreadsheets sharing an ID column: INNER JOIN shows people appearing on both sheets; LEFT JOIN keeps everyone on sheet 1 and fills blanks if missing on sheet 2.',
        ],
        extraExamples: [
          'Finding inactive learners by running a LEFT JOIN and filtering WHERE results.id IS NULL.',
        ],
      },
    ],
  },
};

export const MOTIVATIONAL_QUOTES = [
  'Consistency beats intensity. Fifteen focused minutes of active recall today strengthens your understanding more than hours of passive reading.',
  'Every expert started right where you are—curious, asking simple questions, and building clarity step by step.',
  'Mistakes during practice are high-value feedback. Each incorrect answer pinpoints the exact link to reinforce next.',
  'Great learners do not memorize answers—they understand why the pieces fit together.',
];
