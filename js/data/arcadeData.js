// Educational game bank mapped by subject & topic for Topic Match, Word Scramble, and True/False Duel.

export const matchPairsBank = [
    { subject: 'Mathematics', topic: 'Fractions', term: 'Numerator', match: 'Top number in a fraction showing parts taken' },
    { subject: 'Mathematics', topic: 'Pythagorean Theorem', term: 'Hypotenuse', match: 'Longest side opposite the right angle' },
    { subject: 'Mathematics', topic: 'Trigonometry', term: 'Sine (sin)', match: 'Opposite side divided by hypotenuse' },
    { subject: 'Mathematics', topic: 'Algebra', term: 'Variable', match: 'A symbol representing an unknown value' },
    { subject: 'Science', topic: 'Photosynthesis', term: 'Chlorophyll', match: 'Green pigment that absorbs sunlight in plants' },
    { subject: 'Science', topic: 'The Solar System', term: 'Orbit', match: 'Curved path of a planet around a star' },
    { subject: 'Science', topic: 'The Water Cycle', term: 'Evaporation', match: 'Liquid water turning into water vapor' },
    { subject: 'Science', topic: 'Atoms and Molecules', term: 'Proton', match: 'Positively charged particle in the nucleus' },
    { subject: 'Technology', topic: 'Algorithms', term: 'Algorithm', match: 'Step-by-step instructions to solve a problem' },
    { subject: 'Technology', topic: 'HTML & CSS', term: 'HTML', match: 'Markup language used to structure web pages' },
    { subject: 'Technology', topic: 'Python', term: 'Boolean', match: 'Data type with only True or False values' },
    { subject: 'Engineering', topic: 'Simple Machines', term: 'Fulcrum', match: 'Fixed pivot point that supports a lever' },
    { subject: 'Engineering', topic: 'Bridges', term: 'Tension', match: 'Pulling force acting along a cable or beam' },
    { subject: 'English', topic: 'Nouns', term: 'Proper Noun', match: 'Specific name of a person, place, or thing' },
    { subject: 'English', topic: 'Figurative Language', term: 'Metaphor', match: 'Direct comparison without using like or as' }
];

export const scrambleWordsBank = [
    { subject: 'Science', topic: 'Photosynthesis', word: 'PHOTOSYNTHESIS', hint: 'Process plants use to convert sunlight into food' },
    { subject: 'Science', topic: 'Gravity', word: 'GRAVITATION', hint: 'Force that attracts objects with mass toward each other' },
    { subject: 'Mathematics', topic: 'Geometry', word: 'HYPOTENUSE', hint: 'Longest side of a right-angled triangle' },
    { subject: 'Mathematics', topic: 'Fractions', word: 'DENOMINATOR', hint: 'Bottom number in a fraction' },
    { subject: 'Technology', topic: 'Programming', word: 'ALGORITHM', hint: 'Ordered set of steps to solve a computing task' },
    { subject: 'Technology', topic: 'Security', word: 'ENCRYPTION', hint: 'Scrambling data so only authorized users can read it' },
    { subject: 'Engineering', topic: 'Machines', word: 'LEVERAGE', hint: 'Mechanical advantage gained by using a lever' },
    { subject: 'Science', topic: 'Water Cycle', word: 'CONDENSATION', hint: 'Water vapor cooling down into liquid droplets' },
    { subject: 'English', topic: 'Grammar', word: 'ADJECTIVE', hint: 'Word that describes or modifies a noun' },
    { subject: 'Mathematics', topic: 'Algebra', word: 'POLYNOMIAL', hint: 'Expression with variables, coefficients, and exponents' }
];

export const trueFalseBank = [
    { subject: 'Science', topic: 'Solar System', statement: 'Venus is the hottest planet in our solar system.', answer: true },
    { subject: 'Science', topic: 'Cells', statement: 'Mitochondria are known as the powerhouse of the cell.', answer: true },
    { subject: 'Science', topic: 'Matter', statement: 'Sound travels faster in a vacuum than in air.', answer: false },
    { subject: 'Mathematics', topic: 'Geometry', statement: 'The sum of interior angles in any triangle is 180 degrees.', answer: true },
    { subject: 'Mathematics', topic: 'Numbers', statement: '1 is considered a prime number.', answer: false },
    { subject: 'Technology', topic: 'Internet', statement: 'HTTPS encrypts communication between your browser and a website.', answer: true },
    { subject: 'Technology', topic: 'Computing', statement: 'RAM stands for Read Access Memory.', answer: false },
    { subject: 'Engineering', topic: 'Simple Machines', statement: 'A pulley changes the direction of force needed to lift a load.', answer: true },
    { subject: 'English', topic: 'Writing', statement: 'A simile compares two things using "like" or "as".', answer: true },
    { subject: 'Mathematics', topic: 'Algebra', statement: 'Zero divided by any non-zero number equals 1.', answer: false }
];
