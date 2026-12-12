export const birthday = {
  name: 'Rani Sarkar', date: '12 December', colors: ['#ff5c7a','#ffc857','#5b8def','#6bcf9b'], photos: [],
  jokes: ['You are not getting older. You are becoming a limited edition.','Age is just a number. In your case, a very well-seasoned number.','Calories do not count when there is birthday cake.'],
  spiritAnimal: {
    revealMode: 'random', // 'rigged' always gives riggedAnimal; nameOverrides maps names to animal ids.
    riggedAnimal: 'pigeon',
    nameOverrides: {},
    maxPickAgain: Infinity,
    secretChance: 0.05,
    birthdayAnimal: 'pigeon',
    stats: [
      { value: 'INFINITY', label: 'Cakes eaten' },
      { value: '100%', label: 'Excellent vibes' },
      { value: 'ZERO', label: 'Chill maintained' },
    ],
    bio: 'Part-time adult, full-time snack enthusiast. Known to make an entrance, steal the last slice, and somehow get even more iconic every year. [EDIT ME]',
    animals: [
      { id: 'sloth', name: 'Sloth', emoji: '🦥', line: 'Sleeps 14 hours, still tired', meter: 'Nap potential' },
      { id: 'raccoon', name: 'Raccoon', emoji: '🦝', line: 'Steals snacks at 2 AM', meter: 'Snack crimes' },
      { id: 'peacock', name: 'Peacock', emoji: '🦚', line: 'Makes an entrance everywhere', meter: 'Main character' },
      { id: 'pigeon', name: 'Pigeon', emoji: '🐦', line: 'Appears only when food is served', meter: 'Food radar' },
      { id: 'cat', name: 'Cat', emoji: '🐱', line: 'Reads the message, replies after 3 days', meter: 'Reply latency' },
    ],
    secretAnimal: { id: 'dragon', name: 'Dragon', emoji: '🐉', line: 'Appears, burns everything, leaves', meter: 'Chaos' },
  },
  showWishWall: false,
  photoRoast: {
    enableRoastWall: false,
    siteName: 'Birthday Bash',
    siteUrl: 'birthday-bash.example',
    maxImageBytes: 10 * 1024 * 1024,
    maxDimension: 1080,
    stickers: [
      { id: 'party-hat', label: 'Party hat', group: 'Head', art: '🎉', anchor: 'hat' },
      { id: 'crown', label: 'Birthday crown', group: 'Head', art: '♛', anchor: 'hat' },
      { id: 'devil-horns', label: 'Devil horns', group: 'Head', art: '😈', anchor: 'hat' },
      { id: 'halo', label: 'Halo', group: 'Head', art: '😇', anchor: 'hat' },
      { id: 'sunglasses', label: 'Sunglasses', group: 'Face', art: '🕶️', anchor: 'eyes' },
      { id: 'nerd-glasses', label: 'Nerd glasses', group: 'Face', art: '🤓', anchor: 'eyes' },
      { id: 'mustache', label: 'Handlebar mustache', group: 'Face', art: '🥸', anchor: 'mouth' },
      { id: 'fake-beard', label: 'Fake beard', group: 'Face', art: '🧔', anchor: 'chin' },
      { id: 'clown-nose', label: 'Clown nose', group: 'Face', art: '🔴', anchor: 'nose' },
      { id: 'bandage', label: 'Bandage', group: 'Face', art: '🩹', anchor: 'forehead' },
      { id: 'boss-badge', label: 'BIRTHDAY BOSS', group: 'Extras', art: '🏅', anchor: 'extra' },
      { id: 'sparkles', label: 'Sparkles', group: 'Extras', art: '✨', anchor: 'extra' },
      { id: 'confetti', label: 'Confetti burst', group: 'Extras', art: '🎊', anchor: 'extra' },
      { id: 'cake', label: 'Cake slice', group: 'Extras', art: '🍰', anchor: 'extra' },
      { id: 'balloon', label: 'Balloon', group: 'Extras', art: '🎈', anchor: 'extra' },
    ],
    filters: ['Normal', 'Retro Wanted Poster', 'Cringe 2008', 'Black and White Mugshot', 'Neon Party'],
    templates: ['WANTED poster', 'Employee of the Month', 'Mugshot', 'Magazine cover', 'RIP Sleep Schedule'],
    captions: {
      mild: [
        'WANTED: [NAME], last seen near the cake', 'Cake committee says: suspiciously enthusiastic', 'Official snack quality inspector', 'Birthday legend, currently on break', 'Professional party starter', 'Approach with snacks and compliments', 'One person. Several questionable playlists.', 'Here for the cake, stayed for the people', 'Certified birthday enthusiast', 'The confetti was probably their idea', 'Caught planning another snack break', 'A very important guest, allegedly', 'Cake first. Questions later.', 'The party has entered its main character era', 'Collecting memories and extra frosting',
      ],
      medium: [
        'WANTED: for stealing the last slice', 'Last seen near the cake. Approach with snacks.', 'Employee of the Month: Chaos Department', 'Certified Menace to Diets', 'Reward: one slice of cake. Dead or alive.', 'Suspiciously good at avoiding cleanup', 'Known to say “one more song” at 2 AM', 'Wanted for excessive birthday energy', 'May have hidden the good snacks', 'A repeat offender in the group chat', 'Too powerful near the dessert table', 'The playlist has filed a formal complaint', 'Cake disappearance remains unsolved', 'Reports say: made a dramatic entrance', 'Wanted for leaving “ five minutes” ago',
      ],
      spicy: [
        '[NAME] has 47 tabs open and calls it a plan', 'Wanted: last seen dodging the group photo', 'The schedule is a suggestion. Cake is law.', 'On the run from one tiny responsibility', 'Their “quick story” has a part two', 'The group chat has requested a summary', 'Promised to help. Delegated to vibes.', 'A menace to punctuality, a friend to cake', 'One more snack and they’ll call it dinner', 'Their calendar has trust issues', 'May cause spontaneous karaoke', 'Accused of turning errands into side quests', 'Wanted for “just checking one thing” online', 'Runs on cake, chaos, and unread emails', 'The party budget fears their snack choices',
      ],
    },
  },
  quiz: [{question:'What is the birthday star powered by?',answers:['Cake','Compliments','A suspicious amount of coffee'],correct:0}],
  // Replace these placeholder paths and text with three of your own photos and memories.
  puzzlePhotos: [
    { src: '/puzzle-1.jpg', title: 'The Tiny Legend', caption: '[EDIT ME] The early years, featuring maximum cheek.', year: '200X', unlockMessage: 'Small human, enormous plans. [EDIT ME]' },
    { src: '/puzzle-2.jpg', title: 'The Campus Chronicles', caption: '[EDIT ME] Questionable fashion, excellent stories.', year: '201X', unlockMessage: 'Somehow, attendance was optional. [EDIT ME]' },
    { src: '/puzzle-3.jpg', title: 'The Current Edition', caption: '[EDIT ME] Still iconic, now with better snacks.', year: '202X', unlockMessage: 'Software update: birthday mode enabled. [EDIT ME]' },
  ],
  puzzleTimerSeconds: 300, puzzlePeekLimit: 3,
  puzzleLevels: [
    { name: 'Childhood', chapter: 'Chapter 1: The Cute Years', size: 3, title: 'Little legend', roast: 'Small shoes, enormous main-character energy.' },
    { name: 'College Days', chapter: 'Chapter 2: The Questionable Decisions', size: 4, title: 'Academic era', roast: 'Somehow graduated with that sleep schedule.' },
    { name: 'Present Day', chapter: 'Chapter 3: Current Version', size: 5, title: 'Current version', roast: 'Same chaos, now with calendar reminders.' },
  ],
  puzzleJokes: { slow: 'Even [NAME] assembled faster in 2012. [EDIT ME]', emptySlot: 'The empty spot has a secret. [EDIT ME]' },
};
