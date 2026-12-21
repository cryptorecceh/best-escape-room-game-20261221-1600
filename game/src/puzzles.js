// Every hotspot interaction and puzzle modal: keypad safe, book order,
// orrery dials, hidden ink, wax seal, timing winch and the bell song.
// `api` is the engine in main.js (state, inventory, scoring, modals).
import { BOOKS, BOOK_ORDER, DIAL_FACES, DIAL_TARGET, BELL_ORDER, BELL_NOTES } from './data.js';
import { sfx, bell } from './audio.js';

const MOUSE_SPOTS = {
  mouse1: 'Under the desk, a clockwork mouse ticks against the skirting board.',
  mouse2: 'On the fuse-box shelf, a clockwork mouse is pretending to be a spare part.',
  mouse3: 'Between the atlases, a clockwork mouse has built a nest of bookmarks.',
  mouse4: 'By the reading desk, a clockwork mouse is polishing its own tail.',
  mouse5: 'On a vault brick, a clockwork mouse watches you like a tiny gargoyle.',
  mouse6: 'Behind the candles, a clockwork mouse warms its brass whiskers.',
};

export function handleHotspot(api, id) {
  const s = api.state, f = s.flags, sel = s.selected;
  if (MOUSE_SPOTS[id]) return catchMouse(api, id);

  switch (id) {
    case 'rug':
      if (!f.rugKey) {
        f.rugKey = true; api.give('brassKey'); api.addScore(100, 'Brass key found');
        api.say('Under the rug', 'A <b>brass key</b>, still warm from the floorboards. The clockmaker hides things where feet go, not where eyes go.',
          [{ label: 'Take it to the desk', fn: () => api.focus('desk') }]);
      } else api.say('The worn rug', 'Dust, a pale rectangle, and the memory of a key. Nothing else is hiding here.');
      break;

    case 'desk':
      if (f.drawer) {
        api.say('Work desk', 'The drawer hangs open. Inside: a note in a careful hand — <b>“My clocks disagree on purpose. Read them left to right.”</b>');
      } else if (sel === 'brassKey') {
        f.drawer = true; api.consume('brassKey'); api.give('screwdriver'); api.addScore(150, 'Drawer unlocked');
        sfx.unlock();
        api.journal('The drawer note', '“My clocks disagree on purpose. Read the red hands left to right, and the safe will believe you.”');
        api.say('Drawer unlocked', 'Inside: a <b>screwdriver</b> and a note — <b>“My clocks disagree on purpose. Read the red hands left to right.”</b> Three clocks, three hours, one code.',
          [{ label: 'Study the clocks', fn: () => api.focus('clocks') }]);
      } else {
        sfx.clunk();
        api.say('Work desk', 'The drawer is locked with a small brass lock. Something small and brass would open it.' +
          (api.has('brassKey') ? ' <b>Select the brass key</b> in your inventory, then click the desk.' : ''));
      }
      break;

    case 'clocks':
      sfx.click();
      api.say('Three stopped clocks', 'Left to right, the red hour hands stopped at <b>seven</b>, <b>two</b> and <b>nine</b>. Not carelessness — a combination, hidden in plain sight on the wall. Something in this room has a keypad.');
      if (!f.clocksRead) { f.clocksRead = true; api.journal('Three stopped clocks', 'Red hour hands, left to right: 7 · 2 · 9. A keypad somewhere will want exactly that.'); }
      break;

    case 'safe':
      if (f.safe) api.say('Iron safe', 'Open and empty, except for a smell of machine oil and a job well done.');
      else openKeypad(api);
      break;

    case 'fusebox':
      if (f.fuse) api.say('Fuse box', 'The new fuse hums. The desk lamp burns steady, and the grandfather clock\'s empty gear socket is lit like a stage.');
      else if (!f.fusePanel) {
        if (sel === 'screwdriver') {
          f.fusePanel = true; sfx.gear(); api.addScore(100, 'Fuse panel opened');
          api.say('Fuse box', 'Four screws, one panel, and inside: a blown fuse — and a <b>spare glass fuse</b> clipped beside it. Click the fuse box again to seat the spare.',
            [{ label: 'Seat the spare fuse', fn: () => handleHotspot(api, 'fusebox') }]);
        } else {
          sfx.clunk();
          api.say('Fuse box', 'Screwed shut with four flat-head screws. The desk lamp is dead, and whatever the light would show you stays hidden.');
        }
      } else {
        f.fuse = true; api.give('fuse'); api.consume('fuse'); api.addScore(150, 'Power restored');
        sfx.chime();
        api.say('Light!', 'The spare fuse seats with a click. The desk lamp flares — and in its light, the grandfather clock shows an <b>empty gear socket</b>, exactly the size of something heavy in an iron safe.');
        api.objective('The grandfather clock is missing a gear. You may already own one.');
      }
      break;

    case 'grandfather':
      if (f.grandfather) api.say('Grandfather clock', 'Ticking proudly. It chimed the library door open and considers its work done.');
      else if (!f.gearIn) {
        if (sel === 'gear' || api.has('gear')) {
          if (!f.fuse) { api.say('Grandfather clock', 'Too dark inside the case to fit anything safely. Restore the light first — the fuse box is on the wall.'); break; }
          f.gearIn = true; api.consume('gear'); sfx.gear(); api.addScore(100, 'Gear fitted');
          api.say('Grandfather clock', 'The iron gear drops into its socket with a satisfying <i>thunk</i>. But the bearings are bone dry — it will not turn without <b>oil</b>.',
            [{ label: 'Oil the bearings', fn: () => handleHotspot(api, 'grandfather') }]);
        } else api.say('Grandfather clock', 'Silent, pendulum still. Behind the glass, an empty socket waits for a gear that is not there.');
      } else if (api.has('oil')) {
        f.grandfather = true; api.consume('oil'); api.addScore(250, 'Library door chimed open');
        sfx.chime(); bell(392, 0.5, 0.14); bell(523, 0.9, 0.14);
        api.unlockRoom(1);
        api.say('It chimes!', 'One drop of oil per bearing. The pendulum swings, the clock strikes an hour that does not exist — and the <b>workshop door swings open onto a library</b>. Chamber II is yours.',
          [{ label: 'Enter the library →', fn: () => api.gotoRoom(1) }]);
        api.objective('Chamber II: read the tapestry, then the shelf.');
      } else api.say('Grandfather clock', 'Gear fitted, bearings dry. It needs clock oil before it will turn.');
      break;

    case 'door1':
      if (f.grandfather) api.gotoRoom(1);
      else { sfx.clunk(); api.say('Workshop door', 'Three padlocks, no keyhole that fits anything you own. This door is a <i>promise</i>, not an exit — the real way on is earned, not unlocked. Watch the grandfather clock.'); }
      break;

    case 'tapestry':
      sfx.page();
      api.say('The tapestry', 'Four stripes — <b>crimson, gold, teal, violet</b> — above three sky symbols: <b>☀ sun, ☾ moon, ★ star</b>. Underneath, stitched small: <i>“Read the wall, then the shelf. Set the sky as it hangs.”</i>');
      if (!f.tapestryRead) { f.tapestryRead = true; api.journal('The tapestry', 'Stripes: crimson · gold · teal · violet (a book order). Symbols: ☀ ☾ ★ (a dial order).'); }
      break;

    case 'books':
      if (f.books) api.say('Bookshelf', 'The four loose books sit pulled out like a chord. The compartment behind them is empty now.');
      else openBooks(api);
      break;

    case 'orrery':
      if (f.orrery) api.say('The orrery', 'Sun, moon and star in their tapestry order. The little planets approve of you.');
      else openDials(api);
      break;

    case 'letterDesk':
      if (!f.letterTaken) {
        f.letterTaken = true; api.give('letter'); api.addScore(50, 'Letter taken'); sfx.page();
        api.say('Reading desk', 'A sealed letter addressed to <b>“whoever is locked in”</b>. The visible ink says only: <i>“The rest is written where only glass can read it.”</i>' +
          (api.has('lens') ? ' You own a reading lens — <b>combine lens + letter</b>.' : ' You will need a lens.'));
      } else if (f.letterRead) api.say('Reading desk', 'The letter lies open. Hidden ink, now read: <b>low, high, middle, high</b> — a song for four bells.');
      else api.say('Reading desk', 'The letter is in your inventory. Its real message is written where only glass can read it.');
      break;

    case 'fireplace':
      if (!f.pokerTaken) {
        f.pokerTaken = true; api.give('poker'); api.addScore(50, 'Poker taken'); sfx.click();
        api.say('Fireplace', 'You take the <b>fire poker</b> from its stand. The fire is low but alive, and something pale is half-buried in the ash at the edge.');
      } else if (!f.candleTaken) {
        if (sel === 'poker' || api.has('poker')) {
          f.candleTaken = true; api.give('candle'); api.addScore(150, 'Candle lit'); sfx.pick();
          api.say('Fireplace', 'The poker fishes a stub of <b>candle</b> from the ash. You touch its wick to an ember — it catches, steady and bright. Wax seals, beware.');
        } else api.say('Fireplace', 'Something pale in the ash. Too hot to grab bare-handed.');
      } else api.say('Fireplace', 'Embers, ash, and the smell of pine. Nothing else is hiding here.');
      break;

    case 'waxbox':
      if (f.waxbox) api.say('Wax-sealed box', 'Open, its seal a red puddle. The crank it guarded is yours now.');
      else if (sel === 'candle' || api.has('candle')) {
        f.waxbox = true; api.consume('candle'); api.give('crank'); api.addScore(200, 'Wax seal melted');
        sfx.unlock(); api.unlockRoom(2);
        api.say('The seal melts', 'Candle flame to red wax: the seal slumps, the lid lifts, and inside lies a <b>winch crank</b>. Behind you, a bookcase sighs sideways — <b>Chamber III, the Bell Vault</b>, is open.',
          [{ label: 'Enter the vault →', fn: () => api.gotoRoom(2) }]);
        api.objective('Chamber III: a key, a winch, and a song.');
      } else { sfx.clunk(); api.say('Wax-sealed box', 'Sealed shut with red wax and a stamped star. No keyhole. Wax, however, has a well-known weakness.'); }
      break;

    case 'plaque':
      api.say('Brass plaque', 'Engraved deep enough to read by touch: <b>“A KEY · A WINCH · A SONG — three locks, then the night is yours.”</b>');
      break;

    case 'vaultDoor':
      if (f.vault) return api.escape();
      if (!f.lockKey) {
        if (sel === 'silverKey' || api.has('silverKey')) {
          f.lockKey = true; api.consume('silverKey'); api.addScore(200, 'Lock I open'); sfx.unlock();
          api.say('Lock I — the key', 'The silver key turns like it was cut yesterday. <b>Lock one of three falls open.</b> Two remain: the winch chain and the bell song.',
            [{ label: 'To the winch', fn: () => api.focus('winch') }]);
        } else { sfx.clunk(); api.say('Midnight door', 'Three locks: a keyhole of bright silver, a chain hauled by the winch, and a mechanism with no keyhole at all — only four bells above it.'); }
      } else api.say('Midnight door', `Lock I hangs open. ${f.lockWinch ? 'The chain is hauled.' : 'The winch chain still binds it.'} ${f.lockBells ? 'The song is sung.' : 'The bells still wait for their song.'}`);
      break;

    case 'winch':
      if (f.lockWinch) api.say('Chain winch', 'Chain hauled tight, lock II open. Your arms file a formal complaint.');
      else if (!f.crankIn) {
        if (sel === 'crank' || api.has('crank')) {
          f.crankIn = true; api.consume('crank'); sfx.gear(); api.addScore(100, 'Crank fitted');
          api.say('Chain winch', 'The crank seats on the square socket. Now haul: stop the needle in the <b>green zone three times</b>. Miss, and the chain slips back a notch.',
            [{ label: 'Haul the chain', fn: () => openWinch(api) }]);
        } else { sfx.clunk(); api.say('Chain winch', 'A heavy winch with a square socket and no handle. The chain runs up to lock II of the midnight door.'); }
      } else openWinch(api);
      break;

    case 'bells':
      if (f.lockBells) api.say('Four bells', 'Great, middle, small and tiny, resting. They have sung their song.');
      else openBells(api);
      break;

    default:
      api.say('Hmm', 'Nothing to do there — yet.');
  }
  api.render();
}

function catchMouse(api, id) {
  const s = api.state;
  if (s.mice.includes(id)) return;
  s.mice.push(id);
  if (!api.has('mouse')) api.give('mouse');
  api.addScore(75, `Clockwork mouse ${s.mice.length}/6`);
  sfx.mouse();
  api.say('A clockwork mouse!', `${MOUSE_SPOTS[id]} <b>Mouse ${s.mice.length} of 6</b> joins your inventory, ticking smugly.`);
  api.render();
}

export function combine(api, a, b) {
  const pair = [a, b].sort().join('+');
  const f = api.state.flags;
  if (pair === 'lens+letter') {
    if (f.letterRead) return api.toast('You already read the hidden ink: low, high, middle, high.');
    f.letterRead = true; api.addScore(200, 'Hidden ink read'); sfx.page();
    api.journal('Hidden ink', 'Through the lens, the letter confesses: “Ring the vault bells LOW, HIGH, MIDDLE, HIGH — great, small, middle, small. Then walk out before I finish my tea.”');
    api.say('Hidden ink!', 'Through the lens, pale writing blooms across the letter: <b>“Ring the vault bells LOW, HIGH, MIDDLE, HIGH — great, small, middle, small. Then walk out.”</b> The third lock is a song, and now you know it.');
  } else if (pair === 'gear+oil') {
    f.gearOiled = true; api.toast('You oil the gear\'s teeth. It gleams, ready for the grandfather clock.');
    sfx.click();
  } else if (pair === 'candle+letter') {
    api.toast('No — the letter is evidence, not kindling. Glass reads it, fire eats it.');
    sfx.error();
  } else {
    api.toast('Those two have nothing to say to each other.');
    sfx.error();
  }
  api.render();
}

/* ---------------- puzzle modals ---------------- */

function openKeypad(api) {
  let code = '';
  api.openModal('Iron safe — keypad', 'Three clocks stopped at three hours. The safe wants them in wall order, left to right. Wrong codes cost 15 seconds of midnight.');
  const body = api.modalBody();
  body.innerHTML = `<div class="code-display" id="kd">···</div>
    <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '⌫'].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div>`;
  const disp = body.querySelector('#kd');
  body.querySelectorAll('button').forEach(btn => btn.onclick = () => {
    const k = btn.dataset.k;
    sfx.click();
    if (k === 'C') code = '';
    else if (k === '⌫') code = code.slice(0, -1);
    else if (code.length < 3) code += k;
    disp.textContent = (code + '···').slice(0, 3);
    disp.classList.remove('err');
    if (code.length === 3) {
      if (code === '729') {
        api.state.flags.safe = true;
        api.give('gear'); api.give('oil'); api.addScore(250, 'Safe opened');
        sfx.unlock(); api.closeModal();
        api.say('The safe opens', '7 · 2 · 9 — the clocks told the truth. Inside: a heavy <b>iron gear</b> and a can of <b>clock oil</b>. Somewhere in this room, a silent clock is missing exactly these.');
        api.objective('Fit the gear into the grandfather clock — but first, light and oil.');
        api.render();
      } else {
        disp.classList.add('err'); sfx.error(); api.penalty(15, 'Wrong code');
        api.toast('Wrong code. The safe buzzes — midnight comes 15 seconds closer.');
        code = ''; setTimeout(() => { disp.textContent = '···'; }, 450);
      }
    }
  });
}

function openBooks(api) {
  let pulled = [];
  api.openModal('The bookshelf', 'Four books are loose. The tapestry showed four stripes: crimson, gold, teal, violet. Pull them in that order — a wrong pull resets the shelf.');
  const body = api.modalBody();
  body.innerHTML = `<div class="books">${BOOKS.map(b =>
    `<button class="book" data-id="${b.id}" style="background:${b.color}">${b.label}</button>`).join('')}</div>
    <p class="seq-dots" id="bd">○ ○ ○ ○</p>`;
  const dots = body.querySelector('#bd');
  body.querySelectorAll('.book').forEach(btn => btn.onclick = () => {
    const id = btn.dataset.id;
    sfx.page();
    if (id === BOOK_ORDER[pulled.length]) {
      pulled.push(id); btn.classList.add('pulled');
      dots.textContent = BOOK_ORDER.map((_, i) => i < pulled.length ? '●' : '○').join(' ');
      if (pulled.length === BOOK_ORDER.length) {
        api.state.flags.books = true;
        api.give('lens'); api.addScore(250, 'Lens found');
        sfx.unlock(); api.closeModal();
        api.say('A compartment clicks open', 'Crimson, gold, teal, violet — behind the books, a <b>reading lens</b> in a brass ring. Secrets written for glass are now readable. The letter on the desk, perhaps?');
        api.render();
      }
    } else {
      pulled = []; sfx.error(); api.penalty(10, 'Wrong book');
      body.querySelectorAll('.book').forEach(b => b.classList.remove('pulled'));
      dots.textContent = '○ ○ ○ ○';
      api.toast('A wrong book — the shelf resets with a sigh. (−10s)');
    }
  });
}

function openDials(api) {
  const pos = [3, 3, 3]; // all rook: deliberately wrong
  const names = ['SUN dial', 'MOON dial', 'STAR dial'];
  api.openModal('The orrery — three dials', 'The tapestry hangs the sky as ☀ sun, ☾ moon, ★ star. Turn each dial to its symbol. (♜ is the clockmaker\'s joke.)');
  const body = api.modalBody();
  body.innerHTML = `<div class="dials">${names.map((n, i) => `
    <div class="dial"><label>${n}</label>
      <div class="face" id="df${i}">${DIAL_FACES[pos[i]]}</div>
      <button data-i="${i}">⟳ turn</button></div>`).join('')}</div>
    <button class="big-btn" id="dial-try">Set the sky</button>`;
  body.querySelectorAll('[data-i]').forEach(btn => btn.onclick = () => {
    const i = Number(btn.dataset.i);
    pos[i] = (pos[i] + 1) % DIAL_FACES.length;
    const face = body.querySelector('#df' + i);
    face.textContent = DIAL_FACES[pos[i]];
    face.style.transform = `rotate(${pos[i] * 90}deg)`;
    sfx.click();
  });
  body.querySelector('#dial-try').onclick = () => {
    if (pos.every((p, i) => p === DIAL_TARGET[i])) {
      api.state.flags.orrery = true;
      api.give('silverKey'); api.addScore(250, 'Silver key won');
      sfx.chime(); api.closeModal();
      api.say('The orrery aligns', 'Sun, moon, star — the rings settle, a drawer in the pedestal sighs open, and a <b>silver key</b> rises on a velvet cushion. Lock I of the vault, meet your match.');
      api.render();
    } else {
      sfx.error(); api.penalty(10, 'Wrong sky');
      api.toast('The orrery grinds and refuses. The tapestry knows the order. (−10s)');
    }
  };
}

function openWinch(api) {
  let good = 0, pos = 0, dir = 1, raf = null, last = performance.now();
  api.openModal('Haul the chain', 'Stop the needle inside the green zone three times. It speeds up after every good stop. A miss slips the chain back.');
  const body = api.modalBody();
  body.innerHTML = `<div class="needle-track">
      <div class="needle-zone" style="left:42%;width:16%"></div>
      <div class="needle" id="nd" style="left:0%"></div></div>
    <p class="seq-dots" id="wd">○ ○ ○</p>
    <button class="big-btn" id="haul">STOP THE NEEDLE</button>`;
  const needle = body.querySelector('#nd');
  const dots = body.querySelector('#wd');
  const step = now => {
    const dt = Math.min(50, now - last); last = now;
    pos += dir * dt * (0.055 + good * 0.02);
    if (pos > 100) { pos = 100; dir = -1; }
    if (pos < 0) { pos = 0; dir = 1; }
    needle.style.left = pos + '%';
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  api.onModalClose(() => cancelAnimationFrame(raf));
  body.querySelector('#haul').onclick = () => {
    if (pos >= 42 && pos <= 58) {
      good++; sfx.gear();
      dots.textContent = [0, 1, 2].map(i => i < good ? '●' : '○').join(' ');
      if (good >= 3) {
        cancelAnimationFrame(raf);
        api.state.flags.lockWinch = true;
        api.addScore(250, 'Lock II open');
        sfx.unlock(); api.closeModal(); api.checkVault();
        api.say('Lock II — the winch', 'Three clean stops. The chain hauls taut, bolts retract with a clang, and <b>lock two of three falls open</b>. Only the bell song remains.');
        api.render();
      } else api.toast(`Good stop! ${good} of 3 — faster now.`);
    } else {
      good = Math.max(0, good - 1); sfx.error(); api.penalty(5, 'Chain slipped');
      dots.textContent = [0, 1, 2].map(i => i < good ? '●' : '○').join(' ');
      api.toast('The chain slips a notch. (−5s)');
    }
  };
}

function openBells(api) {
  let rung = [];
  const bells = [
    { id: 'great', label: 'GREAT · low', size: 64 },
    { id: 'middle', label: 'MIDDLE', size: 52 },
    { id: 'small', label: 'SMALL · high', size: 44 },
    { id: 'tiny', label: 'TINY', size: 36 },
  ];
  api.openModal('The four bells', api.state.flags.letterRead
    ? 'The hidden ink taught the song: <b>low, high, middle, high</b>. Ring it true.'
    : 'Four bells, one song, no instructions on the wall. Perhaps something you carry knows the tune — a letter, read properly?');
  const body = api.modalBody();
  body.innerHTML = `<div class="bells">${bells.map(b =>
    `<button class="bell" data-id="${b.id}"><span class="b" style="font-size:${b.size}px">🔔</span><span>${b.label}</span></button>`).join('')}</div>
    <p class="seq-dots" id="sd">○ ○ ○ ○</p>`;
  const dots = body.querySelector('#sd');
  body.querySelectorAll('.bell').forEach(btn => btn.onclick = () => {
    const id = btn.dataset.id;
    bell(BELL_NOTES[id], 0, 0.18);
    btn.classList.add('ring'); setTimeout(() => btn.classList.remove('ring'), 220);
    if (id === BELL_ORDER[rung.length]) {
      rung.push(id);
      dots.textContent = BELL_ORDER.map((_, i) => i < rung.length ? '●' : '○').join(' ');
      if (rung.length === BELL_ORDER.length) {
        api.state.flags.lockBells = true;
        api.addScore(300, 'Lock III open');
        sfx.chime(); api.closeModal(); api.checkVault();
        api.say('Lock III — the song', 'Low, high, middle, high. The vault hums in sympathy, bolts sing back into the door, and <b>the last lock falls open</b>.');
        api.render();
      }
    } else {
      rung = []; dots.textContent = '○ ○ ○ ○';
      api.penalty(10, 'Wrong bell');
      api.toast('A sour note. The mechanism forgets the song. (−10s)');
    }
  });
}
