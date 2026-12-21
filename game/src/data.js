// Static content for The Clockmaker's Last Hour: items, chambers,
// hotspots, the nine-lock chain, hints and journal lore.
// Puzzle chain (each lock feeds the next):
//  I.   rug -> brass key -> desk drawer -> screwdriver
//       three stopped clocks (7 · 2 · 9) -> safe keypad -> gear + oil
//       screwdriver -> fuse box -> fuse -> lamp power reveals the panel
//       gear + oil -> grandfather clock -> secret door to the library
//  II.  tapestry book order -> bookshelf -> lens
//       lens + letter -> hidden ink (bell order)
//       orrery dials (sun · moon · star) -> silver key
//       poker + fireplace -> lit candle -> melt wax seal -> crank
//  III. silver key, crank timing winch, bell sequence -> three locks
//       -> the midnight door opens.

export const ITEMS = {
  brassKey:   { icon: '🗝️', name: 'Brass key',      blurb: 'Small, warm, and freshly hidden under a rug.' },
  screwdriver:{ icon: '🪛', name: 'Screwdriver',    blurb: 'Flat-head. The handle is chewed by years of work.' },
  gear:       { icon: '⚙️', name: 'Iron gear',      blurb: 'Heavy, toothed, and exactly one clock short of a home.' },
  oil:        { icon: '🛢️', name: 'Oil can',        blurb: 'Clock oil. One drop per bearing, never two.' },
  fuse:       { icon: '🔌', name: 'Glass fuse',     blurb: 'A spare fuse, intact and humming faintly.' },
  lens:       { icon: '🔍', name: 'Reading lens',   blurb: 'Ground glass in a brass ring. Secrets hate it.' },
  letter:     { icon: '✉️', name: 'Sealed letter',  blurb: 'Addressed to "whoever is locked in". Rude, but fair.' },
  silverKey:  { icon: '🔑', name: 'Silver key',     blurb: 'Cold as moonlight. Fits a lock that matters.' },
  poker:      { icon: '🪝', name: 'Fire poker',     blurb: 'For embers, ash, and things hiding in both.' },
  candle:     { icon: '🕯️', name: 'Lit candle',    blurb: 'A steady flame. Wax seals fear it.' },
  crank:      { icon: '🕹️', name: 'Winch crank',    blurb: 'Square socket, worn smooth by a strong hand.' },
  mouse:      { icon: '🐭', name: 'Clockwork mouse',blurb: 'One of six. It ticks when you hold it.' },
};

// x/y are percentages of the stage frame; every chamber is one frame.
export const ROOMS = [
  {
    id: 'workshop', name: 'Chamber I · The Workshop',
    objective: 'Find a way out of the workshop. Start with what is under your feet.',
    hotspots: [
      { id: 'rug',        x: 30, y: 84, label: 'Worn rug' },
      { id: 'desk',       x: 13, y: 58, label: 'Work desk' },
      { id: 'clocks',     x: 50, y: 13, label: 'Three clocks' },
      { id: 'safe',       x: 84, y: 60, label: 'Iron safe · keypad' },
      { id: 'fusebox',    x: 66, y: 34, label: 'Fuse box' },
      { id: 'grandfather',x: 93, y: 40, label: 'Grandfather clock' },
      { id: 'door1',      x: 50, y: 66, label: 'Workshop door · 3 locks' },
      { id: 'mouse1',     x: 6,  y: 88, label: 'Something ticking' },
      { id: 'mouse2',     x: 74, y: 14, label: 'Something ticking' },
    ],
  },
  {
    id: 'library', name: 'Chamber II · The Library & Orrery',
    objective: 'The library keeps the silver key. Read the room before you touch it.',
    hotspots: [
      { id: 'tapestry', x: 18, y: 24, label: 'Tapestry' },
      { id: 'books',    x: 14, y: 58, label: 'Bookshelf' },
      { id: 'orrery',   x: 50, y: 56, label: 'Orrery · 3 dials' },
      { id: 'letterDesk',x: 82, y: 62, label: 'Reading desk' },
      { id: 'fireplace',x: 90, y: 34, label: 'Fireplace' },
      { id: 'waxbox',   x: 68, y: 80, label: 'Wax-sealed box' },
      { id: 'mouse3',   x: 36, y: 88, label: 'Something ticking' },
      { id: 'mouse4',   x: 96, y: 86, label: 'Something ticking' },
    ],
  },
  {
    id: 'vault', name: 'Chamber III · The Bell Vault',
    objective: 'Three locks guard the midnight door: a key, a winch, and a song.',
    hotspots: [
      { id: 'vaultDoor', x: 50, y: 74, label: 'Midnight door · 3 locks' },
      { id: 'winch',     x: 15, y: 56, label: 'Chain winch' },
      { id: 'bells',     x: 83, y: 24, label: 'Four bells' },
      { id: 'plaque',    x: 35, y: 10, label: 'Brass plaque' },
      { id: 'mouse5',    x: 8,  y: 20, label: 'Something ticking' },
      { id: 'mouse6',    x: 93, y: 84, label: 'Something ticking' },
    ],
  },
];

// The nine locks, in chain order. `done(state)` reads progress flags.
export const LOCKS = [
  'rugKey', 'drawer', 'safe', 'fuse', 'grandfather',
  'books', 'orrery', 'waxbox', 'vault',
];

export const HINTS = [
  { when: s => !s.flags.rugKey, tiers: [
    'The clockmaker hides things where feet go, not where eyes go.',
    'Lift the worn rug in the middle of the workshop floor.',
    'Click the rug: a brass key is underneath. Take it to the desk drawer.'] },
  { when: s => !s.flags.drawer, tiers: [
    'A small key wants a small lock.',
    'Select the brass key in your inventory, then click the work desk.',
    'Brass key + desk drawer = a screwdriver and a note about the clocks.'] },
  { when: s => !s.flags.safe, tiers: [
    'Three clocks stopped at three different hours. That is not carelessness.',
    'Read the red hour hands left to right, then use the safe keypad.',
    'The clocks show 7, 2 and 9. Enter 7-2-9 on the safe keypad.'] },
  { when: s => !s.flags.fuse, tiers: [
    'The fuse box panel is screwed shut, and you own a screwdriver now.',
    'Select the screwdriver, click the fuse box, then click it again.',
    'Screwdriver opens the panel; take the glass fuse and seat it. The lamp reveals the grandfather clock\'s missing gear.'] },
  { when: s => !s.flags.grandfather, tiers: [
    'The grandfather clock is silent because a piece of it is in your pocket.',
    'It needs the iron gear from the safe — and the gear needs oil.',
    'Combine oil + gear (or use oil on the clock), then click the grandfather clock. It will chime the library door open.'] },
  { when: s => !s.flags.books, tiers: [
    'The tapestry is not decoration. It is instructions wearing a costume.',
    'Its four stripes are book colours, in order. Pull those books in that order.',
    'Pull crimson, gold, teal, then violet on the bookshelf. A reading lens drops out.'] },
  { when: s => !s.flags.letterRead, tiers: [
    'The letter on the reading desk says more than it shows.',
    'Take the letter, then combine it with the reading lens.',
    'Lens + letter reveals hidden ink: the bell order for the vault.'] },
  { when: s => !s.flags.orrery, tiers: [
    'The orrery has three dials and the tapestry has three symbols.',
    'Set the dials to the tapestry\'s sky, left to right.',
    'Turn the dials to sun ☀, moon ☾, star ★. The silver key rises from the orrery.'] },
  { when: s => !s.flags.waxbox, tiers: [
    'Wax melts. Fireplaces provide. Something in the ash provides the rest.',
    'Take the poker, stir the fireplace for a candle, light it there.',
    'Poker → fireplace gives a lit candle; candle + wax-sealed box gives the winch crank.'] },
  { when: s => !s.flags.lockKey, tiers: [
    'The first vault lock is the honest kind: it wants a key.',
    'Select the silver key and click the midnight door.',
    'Silver key in the midnight door opens lock one of three.'] },
  { when: s => !s.flags.lockWinch, tiers: [
    'The winch is missing its handle, and it only bites in the green.',
    'Fit the crank, then stop the needle in the green zone three times.',
    'Crank + chain winch, then click STOP as the needle crosses the green. Three good stops open lock two.'] },
  { when: s => !s.flags.lockBells, tiers: [
    'The last lock is a song the letter already taught you.',
    'Ring the bells in the hidden-ink order: low, high, middle, high.',
    'Click the bells: GREAT (low), SMALL (high), MIDDLE, SMALL. Then walk out.'] },
  { when: () => true, tiers: [
    'All three locks are open. The night is yours.',
    'Click the midnight door.',
    'Click the midnight door to escape before the bell.'] },
];

export const JOURNAL_SEED = [
  { title: 'The clockmaker\'s rule', body: '“Every clue in my house is hidden in plain sight. If you cannot see it, you are looking for a hiding place instead of looking at the room.”' },
  { title: 'Scratched on the desk', body: '“The mice are mine. Six of them. Find them if you like — they tick, they do not bite, and they are worth more than pride.”' },
];

export const DIFFICULTIES = {
  story:    { label: 'Story',    minutes: 0,  mult: 1,   blurb: 'No countdown. Hints are free. Learn the house.' },
  classic:  { label: 'Classic',  minutes: 15, mult: 1.5, blurb: 'Fifteen minutes to midnight. The intended hour.' },
  midnight: { label: 'Midnight', minutes: 8,  mult: 2.5, blurb: 'Eight minutes. For clockmakers and gamblers.' },
};

export const BOOK_ORDER = ['crimson', 'gold', 'teal', 'violet'];
export const BOOKS = [
  { id: 'teal',    label: 'Tides',     color: '#2e7f7a' },
  { id: 'crimson', label: 'Embers',    color: '#a63a2e' },
  { id: 'violet',  label: 'Violets',   color: '#6b4a9e' },
  { id: 'gold',    label: 'Harvests',  color: '#c99b2e' },
  { id: 'slate',   label: 'Ledgers',   color: '#4a5568' },
];
export const DIAL_FACES = ['☀', '☾', '★', '♜'];
export const DIAL_TARGET = [0, 1, 2]; // sun, moon, star
export const BELL_ORDER = ['great', 'small', 'middle', 'small'];
export const BELL_NOTES = { great: 196, middle: 294, small: 440, tiny: 587 };
