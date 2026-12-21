// Engine for The Clockmaker's Last Hour: state, rendering, inventory,
// timer, hints, journal, screens and the shot-staging used for the
// entry screenshots (?shot=cover|library|vault|end).
import { ITEMS, ROOMS, LOCKS, HINTS, JOURNAL_SEED, DIFFICULTIES } from './data.js';
import { SCENES } from './scenes.js';
import { handleHotspot, combine } from './puzzles.js';
import { sfx, setMuted, isMuted, startTick, stopTick } from './audio.js';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);

function freshState(diffKey) {
  const diff = DIFFICULTIES[diffKey];
  return {
    diffKey, diff,
    room: 0, unlocked: [true, false, false],
    inventory: [], selected: null, combineFrom: null,
    flags: {}, mice: [], journal: [...JOURNAL_SEED],
    score: 0, hintsUsed: 0, hintTier: 0, moves: 0,
    secondsLeft: diff.minutes ? diff.minutes * 60 : Infinity,
    elapsed: 0, started: false, over: false, paused: false,
    objective: ROOMS[0].objective,
  };
}
let S = freshState('classic');
let timerId = null;
let modalCloseHook = null;

const api = {
  get state() { return S; },
  has: item => S.inventory.includes(item),
  give(item) {
    if (!S.inventory.includes(item)) S.inventory.push(item);
    toast(`Picked up: ${ITEMS[item].icon} ${ITEMS[item].name}`);
    sfx.pick();
  },
  consume(item) {
    S.inventory = S.inventory.filter(i => i !== item);
    if (S.selected === item) S.selected = null;
  },
  addScore(n, why) {
    S.score += Math.round(n * S.diff.mult);
    log(`<b>+${Math.round(n * S.diff.mult)}</b> ${why}`);
  },
  penalty(sec, why) {
    if (Number.isFinite(S.secondsLeft)) S.secondsLeft = Math.max(0, S.secondsLeft - sec);
    log(`<b>−${sec}s</b> ${why}`);
    renderHud();
  },
  say(title, html, actions = []) {
    $('inspect-title').textContent = title;
    $('inspect-text').innerHTML = html;
    const box = $('inspect-actions');
    box.innerHTML = '';
    actions.forEach(a => {
      const b = document.createElement('button');
      b.className = 'act'; b.textContent = a.label;
      b.onclick = () => { sfx.click(); a.fn(); };
      box.appendChild(b);
    });
  },
  toast, log, render,
  objective(text) { S.objective = text; $('objective-text').textContent = text; },
  journal(title, body) {
    if (!S.journal.some(j => j.title === title)) S.journal.push({ title, body });
  },
  unlockRoom(i) { S.unlocked[i] = true; },
  gotoRoom(i) {
    if (!S.unlocked[i]) { toast('That chamber is still locked away.'); sfx.clunk(); return; }
    S.room = i; S.moves++;
    api.objective(ROOMS[i].objective);
    api.say(ROOMS[i].name, i === 1
      ? 'Books, brass and a small mechanical sky. The tapestry on the wall is not decoration — read it first.'
      : 'Stone, candlelight and a door with three locks. A key, a winch, and a song.');
    sfx.page(); render();
  },
  focus(id) {
    const el = document.querySelector(`[data-hotspot="${id}"]`);
    if (el) { el.focus(); el.scrollIntoView({ block: 'nearest' }); }
  },
  openModal(title, subHtml) {
    $('modal-title').textContent = title;
    $('modal-body').innerHTML = subHtml ? `<p class="sub">${subHtml}</p><div id="modal-slot"></div>` : '<div id="modal-slot"></div>';
    $('modal-back').hidden = false;
  },
  modalBody() { return $('modal-slot'); },
  closeModal() {
    $('modal-back').hidden = true;
    if (modalCloseHook) { modalCloseHook(); modalCloseHook = null; }
  },
  onModalClose(fn) { modalCloseHook = fn; },
  checkVault() {
    const f = S.flags;
    if (f.lockKey && f.lockWinch && f.lockBells && !f.vault) {
      f.vault = true;
      api.addScore(500, 'Midnight door open');
      api.objective('All three locks are open. Click the midnight door and walk out.');
      setTimeout(() => toast('🔓 All three locks open — the midnight door awaits.'), 350);
    }
  },
  escape() { endGame(true); },
};

/* ---------------- rendering ---------------- */
function locksOpen() { return LOCKS.filter(k => S.flags[k]).length; }

function renderHud() {
  $('room-name').textContent = ROOMS[S.room].name;
  $('score').textContent = S.score.toLocaleString('en-US');
  $('locks').textContent = `${locksOpen()} / 9`;
  $('mice').textContent = `${S.mice.length} / 6`;
  const clock = $('clock');
  if (!Number.isFinite(S.secondsLeft)) clock.textContent = '∞';
  else {
    const m = Math.floor(S.secondsLeft / 60), sec = S.secondsLeft % 60;
    clock.textContent = `${m}:${String(sec).padStart(2, '0')}`;
    clock.classList.toggle('low', S.secondsLeft <= 60 && S.started && !S.over);
  }
  $('objective-text').textContent = S.objective;
  $('nav-prev').disabled = S.room === 0;
  $('nav-next').disabled = S.room === 2 || !S.unlocked[S.room + 1];
  $('room-dots').innerHTML = ROOMS.map((r, i) =>
    `<i class="${i === S.room ? 'on' : ''} ${S.unlocked[i] ? '' : 'locked'}" title="${r.name}"></i>`).join('');
}

function hotspotDone(id) {
  const f = S.flags;
  const map = {
    rug: f.rugKey, desk: f.drawer, safe: f.safe, fusebox: f.fuse,
    grandfather: f.grandfather, books: f.books, orrery: f.orrery,
    waxbox: f.waxbox, winch: f.lockWinch, bells: f.lockBells,
    vaultDoor: f.vault, letterDesk: f.letterRead, fireplace: f.candleTaken,
  };
  if (id.startsWith('mouse')) return S.mice.includes(id);
  return !!map[id];
}

function render() {
  renderHud();
  $('scene').innerHTML = SCENES[ROOMS[S.room].id](S);
  const hs = $('hotspots');
  hs.innerHTML = '';
  ROOMS[S.room].hotspots.forEach(h => {
    if (h.id.startsWith('mouse') && S.mice.includes(h.id)) return;
    const b = document.createElement('button');
    b.className = 'hotspot' + (hotspotDone(h.id) ? ' done' : '');
    b.dataset.hotspot = h.id;
    b.style.left = h.x + '%'; b.style.top = h.y + '%';
    b.setAttribute('aria-label', h.label);
    b.innerHTML = `<span class="dot"></span><span class="tag">${h.label}</span>`;
    b.onclick = () => { if (!S.started || S.over || S.paused) return; S.moves++; handleHotspot(api, h.id); };
    hs.appendChild(b);
  });
  renderInventory();
}

function renderInventory() {
  const box = $('inventory');
  box.innerHTML = '';
  const slots = Math.max(8, S.inventory.length);
  for (let i = 0; i < slots; i++) {
    const item = S.inventory[i];
    const b = document.createElement('button');
    if (!item) {
      b.className = 'slot empty';
      b.innerHTML = `<span class="ico">·</span><span class="nm">empty</span>`;
      b.disabled = true;
    } else {
      b.className = 'slot' + (S.selected === item ? ' sel' : '');
      b.innerHTML = `<span class="ico">${ITEMS[item].icon}</span><span class="nm">${i + 1} · ${ITEMS[item].name}</span>`;
      b.title = ITEMS[item].blurb;
      b.onclick = () => selectItem(item);
    }
    box.appendChild(b);
  }
}

function selectItem(item) {
  sfx.click();
  if (S.combineFrom && S.combineFrom !== item) {
    const a = S.combineFrom;
    S.combineFrom = null; S.selected = null;
    combine(api, a, item);
    return;
  }
  S.selected = S.selected === item ? null : item;
  if (S.selected) {
    api.say(ITEMS[item].name, `${ITEMS[item].blurb}<br><b>Now click where to use it</b>, or press Combine and pick a second item.`);
  }
  renderInventory();
}

let toastTimer = null;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}
function log(html) {
  const li = document.createElement('li');
  li.innerHTML = html;
  const list = $('log');
  list.prepend(li);
  while (list.children.length > 14) list.lastChild.remove();
}

/* ---------------- timer & endings ---------------- */
function startTimer() {
  stopTimer();
  timerId = setInterval(() => {
    if (!S.started || S.over || S.paused) return;
    S.elapsed++;
    if (Number.isFinite(S.secondsLeft)) {
      S.secondsLeft--;
      if (S.secondsLeft === 60) toast('⏰ One minute to midnight!');
      if (S.secondsLeft <= 0) { S.secondsLeft = 0; renderHud(); endGame(false); return; }
    }
    renderHud();
  }, 1000);
}
function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }

function rankFor(score) {
  if (score >= 6800) return 'S';
  if (score >= 5600) return 'A';
  if (score >= 4200) return 'B';
  if (score >= 2800) return 'C';
  return 'D';
}

function endGame(won) {
  if (S.over) return;
  S.over = true;
  stopTick();
  let timeBonus = 0;
  if (won) {
    timeBonus = Number.isFinite(S.secondsLeft) ? S.secondsLeft * 2 : 300;
    S.score += timeBonus;
    sfx.win();
  } else sfx.lose();
  const best = Number(localStorage.getItem('clockmaker-best') || 0);
  if (won && S.score > best) localStorage.setItem('clockmaker-best', String(S.score));
  const mins = Math.floor(S.elapsed / 60), secs = S.elapsed % 60;
  showScreen(won ? `
    <p class="kicker">THE BELL TOLLS · YOU ARE OUTSIDE IT</p>
    <h1>You escaped the<br>Clockmaker's Last Hour</h1>
    <div class="rank">${rankFor(S.score)}</div>
    <p class="lede">Moonlight, cold air, and behind you a house full of clocks
    striking an hour that does not exist. The clockmaker, wherever he is, is applauding.</p>
    <div class="score-grid">
      <div>Final score <b>${S.score.toLocaleString('en-US')}</b></div>
      <div>Time bonus <b>+${timeBonus}</b></div>
      <div>Escape time <b>${mins}:${String(secs).padStart(2, '0')}</b></div>
      <div>Difficulty <b>${S.diff.label} ×${S.diff.mult}</b></div>
      <div>Locks opened <b>${locksOpen()} / 9</b></div>
      <div>Clockwork mice <b>${S.mice.length} / 6</b></div>
      <div>Hints used <b>${S.hintsUsed}</b></div>
      <div>Best score <b>${Math.max(best, S.score).toLocaleString('en-US')}</b></div>
    </div>
    <button class="big-btn" id="again">Play again — faster this time</button>`
  : `
    <p class="kicker">MIDNIGHT</p>
    <h1>The bell tolls…<br>and the locks reset</h1>
    <p class="lede">Twelve deep notes roll through the house. Gears turn backwards,
    keys walk home, and the workshop door clicks shut — with you inside.
    You opened <b>${locksOpen()} of 9 locks</b> and found <b>${S.mice.length} of 6 mice</b>.</p>
    <div class="score-grid">
      <div>Score <b>${S.score.toLocaleString('en-US')}</b></div>
      <div>Difficulty <b>${S.diff.label}</b></div>
    </div>
    <button class="big-btn" id="again">Try again before midnight</button>
    <button class="ghost-btn" id="casual">Continue this run without a clock</button>`);
  $('again').onclick = () => showTitle();
  const casual = $('casual');
  if (casual) casual.onclick = () => {
    S.over = false; S.secondsLeft = Infinity;
    $('screen-back').hidden = true;
    toast('The clock stops. Escape at your leisure.');
    render();
  };
  renderHud();
}

/* ---------------- screens ---------------- */
function showScreen(html) {
  $('screen').innerHTML = html;
  $('screen-back').hidden = false;
}

function showTitle() {
  stopTimer(); stopTick();
  let chosen = 'classic';
  showScreen(`
    <p class="kicker">AN ESCAPE ROOM IN THREE CHAMBERS</p>
    <h1>The Clockmaker's<br>Last Hour</h1>
    <p class="lede">The door clicks shut. Above you, a bell is counting to midnight.
    Every clue in this house is <b>hidden in plain sight</b> — three stopped clocks,
    a tapestry, a letter only glass can read. Open <b>nine locks</b>, gather what you find,
    and walk out before the bell finishes.</p>
    <div class="features">
      <div><b>3 chambers · 9 locks</b>Workshop, library &amp; orrery, bell vault — one chained escape.</div>
      <div><b>Keypad · dials · bells</b>A safe code, book order, sky dials, a timing winch, a bell song.</div>
      <div><b>Inventory &amp; hints</b>Combine items, keep a journal, take 3-tier hints, find 6 clockwork mice.</div>
    </div>
    <div class="diff-row">${Object.entries(DIFFICULTIES).map(([k, d]) => `
      <button class="diff ${k === chosen ? 'sel' : ''}" data-diff="${k}">
        <b>${d.label}</b><span>${d.blurb}</span></button>`).join('')}
    </div>
    <button class="big-btn" id="start">🔓 &nbsp;Start the last hour</button>
    <p class="lede" style="font-size:13px;color:var(--ink-dim);margin-top:12px">
      Mouse to explore · 1–9 select items · H hint · J journal · ←/→ chambers · P pause</p>`);
  document.querySelectorAll('[data-diff]').forEach(b => b.onclick = () => {
    chosen = b.dataset.diff;
    document.querySelectorAll('[data-diff]').forEach(x => x.classList.toggle('sel', x === b));
    sfx.click();
  });
  $('start').onclick = () => startGame(chosen);
}

function startGame(diffKey) {
  S = freshState(diffKey);
  S.started = true;
  $('screen-back').hidden = true;
  $('log').innerHTML = '';
  api.say('Locked in', 'The workshop door clicks shut behind you. Somewhere above, a bell is counting down to midnight. <b>Click anything that catches your eye</b> — the rug, the desk, the three stopped clocks.');
  log(`<b>${S.diff.label}</b> — ${S.diff.minutes ? S.diff.minutes + ' minutes to midnight' : 'no countdown'}`);
  startTimer(); startTick(); render();
  toast('🔒 Locked in. Nine locks between you and the night.');
}

/* ---------------- hints / journal / help ---------------- */
function showHint() {
  if (!S.started || S.over) return;
  const hintIndex = HINTS.findIndex(h => h.when(S));
  const hint = HINTS[hintIndex];
  if (S.hintFor !== hintIndex) { S.hintFor = hintIndex; S.hintTier = 0; }
  const tier = Math.min(S.hintTier, 2);
  const cost = S.diffKey === 'story' ? 0 : [25, 60, 120][tier];
  S.hintsUsed++;
  S.score = Math.max(0, S.score - cost);
  api.openModal('A hint, from the house itself', `Tier ${tier + 1} of 3 for your current lock${cost ? ` · −${cost} score` : ' · free in Story mode'}. Ask again for a stronger hint.`);
  api.modalBody().innerHTML =
    hint.tiers.slice(0, tier + 1).map((t, i) =>
      `<p class="hint-tier"><b>${['Whisper', 'Nudge', 'Answer'][i]}:</b> ${t}</p>`).join('') +
    `<button class="big-btn" onclick="document.getElementById('modal-x').click()">Back to the room</button>`;
  S.hintTier = Math.min(2, S.hintTier + 1);
  sfx.page(); renderHud();
}

function showJournal() {
  api.openModal('Journal', 'Everything the house has told you, written down before midnight can take it back.');
  api.modalBody().innerHTML = S.journal.map(j =>
    `<div class="journal-entry"><h4>${j.title}</h4><p>${j.body}</p></div>`).join('');
  sfx.page();
}

function showHelp() {
  api.openModal('How to escape', 'One room per frame. Everything you need is visible — the trick is reading it.');
  api.modalBody().innerHTML = `
    <p class="hint-tier"><b>Explore:</b> click the brass markers. Each opens an inspection with actions.</p>
    <p class="hint-tier"><b>Use items:</b> click an inventory item to select it, then click where it belongs. <b>Combine…</b> joins two items (a lens and a letter, say).</p>
    <p class="hint-tier"><b>Chain:</b> nine locks in order — rug, drawer, safe, fuse, grandfather clock, books, orrery, wax box, vault. Each feeds the next.</p>
    <p class="hint-tier"><b>Score:</b> locks, mice and leftover time add; hints and wrong codes subtract.</p>
    <p class="hint-tier"><b>Keys:</b> 1–9 items · H hint · J journal · ←/→ chambers · P pause · Esc close.</p>`;
}

/* ---------------- wiring ---------------- */
$('btn-hint').onclick = showHint;
$('btn-journal').onclick = showJournal;
$('btn-help').onclick = showHelp;
$('btn-sound').onclick = () => {
  setMuted(!isMuted());
  $('btn-sound').textContent = isMuted() ? '🔇' : '🔊';
  if (!isMuted() && S.started && !S.over) startTick();
};
$('btn-pause').onclick = togglePause;
$('btn-combine').onclick = () => {
  if (!S.selected) { toast('Select an item first, then Combine, then a second item.'); return; }
  S.combineFrom = S.selected;
  toast(`Combining ${ITEMS[S.combineFrom].name} with… click a second item.`);
  sfx.click();
};
$('modal-x').onclick = () => api.closeModal();
$('modal-back').addEventListener('click', e => { if (e.target === $('modal-back')) api.closeModal(); });
$('nav-prev').onclick = () => api.gotoRoom(S.room - 1);
$('nav-next').onclick = () => api.gotoRoom(S.room + 1);

function togglePause() {
  if (!S.started || S.over) return;
  S.paused = !S.paused;
  $('btn-pause').textContent = S.paused ? '▶' : '⏸';
  if (S.paused) { stopTick(); showScreen(`<p class="kicker">PAUSED</p><h1>The clock holds<br>its breath</h1>
    <p class="lede">${locksOpen()} of 9 locks open · score ${S.score.toLocaleString('en-US')}</p>
    <button class="big-btn" id="resume">Resume the last hour</button>
    <button class="ghost-btn" id="restart">Restart from the workshop</button>`);
    $('resume').onclick = togglePause;
    $('restart').onclick = () => { S.paused = false; showTitle(); };
  } else {
    $('screen-back').hidden = true;
    startTick();
  }
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { api.closeModal(); return; }
  if (!S.started || S.over) return;
  if (e.key >= '1' && e.key <= '9') {
    const item = S.inventory[Number(e.key) - 1];
    if (item) selectItem(item);
  } else if (e.key === 'h' || e.key === 'H') showHint();
  else if (e.key === 'j' || e.key === 'J') showJournal();
  else if (e.key === 'p' || e.key === 'P') togglePause();
  else if (e.key === 'ArrowLeft') api.gotoRoom(S.room - 1);
  else if (e.key === 'ArrowRight') api.gotoRoom(S.room + 1);
});

/* ---------------- screenshot staging ----------------
   ?shot=cover|library|vault|end stages a real mid-game state so the
   entry screenshots are honest renders of the game's own code. */
function stageShot(kind) {
  S = freshState('classic');
  S.started = true;
  const f = S.flags;
  if (kind === 'cover') {
    Object.assign(f, { rugKey: true, drawer: true, clocksRead: true });
    S.inventory = ['screwdriver'];
    S.score = 250; S.secondsLeft = 13 * 60 + 24;
    api.say('Three stopped clocks', 'Left to right, the red hour hands stopped at <b>seven</b>, <b>two</b> and <b>nine</b> — a combination hidden in plain sight. The iron safe has a keypad. The door has three locks. Your inventory has a screwdriver and a plan.');
    log('<b>+150</b> Drawer unlocked'); log('<b>+100</b> Brass key found');
    api.objective('Read the three clocks left to right, then use the safe keypad.');
    render(); // one frame: room, three locks, clock clue, keypad safe, inventory
  } else if (kind === 'library') {
    Object.assign(f, { rugKey: true, drawer: true, safe: true, fusePanel: true, fuse: true, gearIn: true, grandfather: true, tapestryRead: true });
    S.unlocked = [true, true, false]; S.room = 1;
    S.inventory = ['screwdriver', 'lens', 'letter'];
    S.mice = ['mouse1', 'mouse2']; S.score = 1450; S.secondsLeft = 9 * 60 + 41;
    api.objective('Set the orrery dials: sun · moon · star, as the tapestry hangs them.');
    api.say('The orrery', 'Three dials under a mechanical sky. The tapestry says <b>☀ sun, ☾ moon, ★ star</b> — and the pedestal drawer is exactly silver-key shaped.');
    log('<b>+250</b> Library door chimed open'); log('<b>+250</b> Lens found');
    render();
  } else if (kind === 'vault') {
    Object.assign(f, { rugKey: true, drawer: true, safe: true, fuse: true, grandfather: true, books: true, letterRead: true, orrery: true, waxbox: true, crankIn: true, lockKey: true });
    S.unlocked = [true, true, true]; S.room = 2;
    S.inventory = ['screwdriver', 'lens', 'letter', 'poker', 'mouse'];
    S.mice = ['mouse1', 'mouse2', 'mouse3', 'mouse4']; S.score = 2650; S.secondsLeft = 4 * 60 + 57;
    api.objective('Lock I is open. Haul the winch, then ring low · high · middle · high.');
    api.say('The Bell Vault', 'Lock I hangs open. The crank is fitted, the bells are listening, and the letter in your pocket knows the song: <b>low, high, middle, high</b>.');
    log('<b>+200</b> Lock I open'); log('<b>+100</b> Crank fitted');
    render();
  } else if (kind === 'end') {
    Object.assign(f, { rugKey: true, drawer: true, safe: true, fuse: true, grandfather: true, books: true, letterRead: true, orrery: true, waxbox: true, lockKey: true, lockWinch: true, lockBells: true, vault: true });
    S.unlocked = [true, true, true]; S.room = 2;
    S.inventory = ['screwdriver', 'lens', 'letter', 'poker', 'mouse'];
    S.mice = ['mouse1', 'mouse2', 'mouse3', 'mouse4', 'mouse5', 'mouse6'];
    S.score = 6200; S.secondsLeft = 3 * 60 + 18; S.elapsed = 11 * 60 + 42;
    render();
    endGame(true);
  }
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else { render(); showTitle(); }
