// Hand-drawn SVG chambers. Each room is a single frame, as the brief
// asks: locks, a clue in plain sight, a keypad or dial, and the room
// itself all visible at once. State flags change the art (doors open,
// lamps light, locks fall) so screenshots tell the story.
const DEFS = `
<defs>
 <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
   <stop offset="0" stop-color="#3a2c3f"/><stop offset=".55" stop-color="#2c2133"/><stop offset="1" stop-color="#1d1626"/>
 </linearGradient>
 <linearGradient id="wall2" x1="0" y1="0" x2="0" y2="1">
   <stop offset="0" stop-color="#24382f"/><stop offset=".6" stop-color="#1a2a23"/><stop offset="1" stop-color="#101b16"/>
 </linearGradient>
 <linearGradient id="wall3" x1="0" y1="0" x2="0" y2="1">
   <stop offset="0" stop-color="#2b3248"/><stop offset=".6" stop-color="#1e2438"/><stop offset="1" stop-color="#12172a"/>
 </linearGradient>
 <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
   <stop offset="0" stop-color="#5a3d24"/><stop offset="1" stop-color="#33200f"/>
 </linearGradient>
 <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
   <stop offset="0" stop-color="#f2cd7e"/><stop offset=".5" stop-color="#c9963c"/><stop offset="1" stop-color="#8a5f1c"/>
 </linearGradient>
 <linearGradient id="iron" x1="0" y1="0" x2="1" y2="1">
   <stop offset="0" stop-color="#6b7280"/><stop offset=".5" stop-color="#3f4652"/><stop offset="1" stop-color="#23272f"/>
 </linearGradient>
 <radialGradient id="lampGlow"><stop offset="0" stop-color="#ffd97a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd97a" stop-opacity="0"/></radialGradient>
 <radialGradient id="moonGlow"><stop offset="0" stop-color="#cfe4ff" stop-opacity=".5"/><stop offset="1" stop-color="#cfe4ff" stop-opacity="0"/></radialGradient>
 <radialGradient id="fireGlow"><stop offset="0" stop-color="#ffb35c" stop-opacity=".8"/><stop offset="1" stop-color="#ff7a3c" stop-opacity="0"/></radialGradient>
</defs>`;

const floor = (rug = '') => `
 <polygon points="0,470 1200,470 1200,675 0,675" fill="url(#floor)"/>
 ${[0, 1, 2, 3, 4, 5, 6].map(i => `<line x1="${i * 200 - 80}" y1="675" x2="${i * 170 + 60}" y2="470" stroke="#241708" stroke-width="3" opacity=".55"/>`).join('')}
 <line x1="0" y1="520" x2="1200" y2="520" stroke="#241708" stroke-width="2" opacity=".4"/>
 <line x1="0" y1="590" x2="1200" y2="590" stroke="#241708" stroke-width="2" opacity=".4"/>
 ${rug}`;

function clockFace(cx, cy, r, hour, label) {
  const a = (hour / 12) * Math.PI * 2 - Math.PI / 2;
  const hx = cx + Math.cos(a) * r * 0.58, hy = cy + Math.sin(a) * r * 0.58;
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const t = (i / 12) * Math.PI * 2;
    return `<line x1="${cx + Math.cos(t) * r * 0.82}" y1="${cy + Math.sin(t) * r * 0.82}" x2="${cx + Math.cos(t) * r * 0.94}" y2="${cy + Math.sin(t) * r * 0.94}" stroke="#5a422a" stroke-width="${i % 3 ? 2 : 4}"/>`;
  }).join('');
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="${r + 9}" fill="url(#brass)" stroke="#5a3d12" stroke-width="3"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#f6ead0"/>${ticks}
    <line x1="${cx}" y1="${cy}" x2="${hx}" y2="${hy}" stroke="#c0392b" stroke-width="8" stroke-linecap="round"/>
    <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r * 0.8}" stroke="#33241a" stroke-width="4" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="6" fill="#33241a"/>
    <text x="${cx}" y="${cy + r + 34}" text-anchor="middle" font-size="17" fill="#e8d5ae" font-family="Georgia">${label}</text>
  </g>`;
}

function padlock(x, y, open, scale = 1) {
  return `<g transform="translate(${x},${y}) scale(${scale})">
    <path d="M-16,-6 v-14 a16,16 0 0 1 32,0 ${open ? '' : 'v14'}" fill="none" stroke="url(#brass)" stroke-width="8"
      ${open ? 'transform="rotate(-28 16 -6)"' : ''}/>
    <rect x="-24" y="-8" width="48" height="40" rx="8" fill="${open ? '#7d9b6a' : 'url(#brass)'}" stroke="#5a3d12" stroke-width="2.5"/>
    <circle cx="0" cy="8" r="6" fill="#2b1c0c"/><rect x="-3" y="10" width="6" height="11" fill="#2b1c0c"/>
  </g>`;
}

function mouse(x, y, found) {
  if (found) return '';
  return `<g transform="translate(${x},${y})" opacity=".95">
    <ellipse cx="0" cy="0" rx="17" ry="11" fill="#b8a88f"/><circle cx="15" cy="-4" r="8" fill="#c9b99c"/>
    <circle cx="11" cy="-12" r="5" fill="#a08a6a"/><circle cx="18" cy="-5" r="1.8" fill="#241a12"/>
    <path d="M-16,2 q-22,4 -26,-8" fill="none" stroke="#8a7658" stroke-width="3"/>
    <circle cx="-2" cy="-3" r="6" fill="none" stroke="url(#brass)" stroke-width="3"/>
    <text x="0" y="-24" text-anchor="middle" font-size="13" fill="#ffd97a">♪</text></g>`;
}

export function workshopScene(s) {
  const f = s.flags;
  return `<svg viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Clockmaker workshop with three stopped clocks, an iron safe with keypad, and a door with three locks">
  ${DEFS}
  <rect width="1200" height="675" fill="url(#wall)"/>
  ${[90, 300, 510, 720, 930].map(x => `<rect x="${x}" y="26" width="180" height="420" fill="none" stroke="#4a3a52" stroke-width="3" opacity=".6"/>`).join('')}
  ${floor(`<g><polygon points="250,566 560,566 640,652 170,652" fill="#7a2e35" stroke="#c9963c" stroke-width="4"/>
    <polygon points="292,584 522,584 574,634 240,634" fill="none" stroke="#e8d5ae" stroke-width="3" opacity=".7"/>
    ${f.rugKey ? `<polygon points="250,566 420,566 380,652 170,652" fill="#5e2229" opacity=".85"/>` : ''}
    <text x="405" y="616" text-anchor="middle" font-size="16" fill="#f0dcae" font-family="Georgia">${f.rugKey ? 'the rug, lifted' : 'a worn rug'}</text></g>`)}
  <!-- moon window -->
  <g><rect x="42" y="52" width="132" height="196" rx="60" fill="#16223f" stroke="#5a422a" stroke-width="7"/>
  <circle cx="128" cy="104" r="27" fill="#e9f1ff"/><circle cx="116" cy="96" r="24" fill="#16223f" opacity=".35"/>
  ${[[66, 84], [86, 150], [140, 176], [64, 210], [150, 70]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="#dfeaff"/>`).join('')}
  <line x1="108" y1="52" x2="108" y2="248" stroke="#5a422a" stroke-width="5"/><line x1="42" y1="150" x2="174" y2="150" stroke="#5a422a" stroke-width="5"/>
  <ellipse cx="108" cy="150" rx="150" ry="150" fill="url(#moonGlow)"/></g>
  <!-- three stopped clocks: the clue in plain sight -->
  ${clockFace(430, 128, 62, 7, 'stopped at seven')}
  ${clockFace(600, 108, 74, 2, 'stopped at two')}
  ${clockFace(770, 128, 62, 9, 'stopped at nine')}
  <text x="600" y="34" text-anchor="middle" font-size="19" letter-spacing="4" fill="#c9b48c" font-family="Georgia">THREE CLOCKS · THREE HOURS · ONE CODE</text>
  <!-- centre door with three locks -->
  <g>
    <rect x="492" y="238" width="216" height="262" rx="10" fill="${f.grandfather ? '#0f1a2c' : '#4a2f1a'}" stroke="#2b1c0c" stroke-width="8"/>
    ${f.grandfather
      ? `<rect x="512" y="258" width="176" height="242" fill="#1b2c47"/><circle cx="640" cy="320" r="30" fill="#e9f1ff" opacity=".9"/>
         <text x="600" y="452" text-anchor="middle" font-size="21" fill="#ffd97a" font-family="Georgia">THE LIBRARY →</text>`
      : [530, 575, 620, 665].map(x => `<line x1="${x}" y1="246" x2="${x}" y2="492" stroke="#33200f" stroke-width="5"/>`).join('') +
        `<circle cx="672" cy="372" r="11" fill="url(#brass)"/>
         ${padlock(545, 300, !!f.rugKey)}${padlock(600, 352, !!f.safe)}${padlock(655, 300, !!f.grandfather)}
         <text x="600" y="262" text-anchor="middle" font-size="16" letter-spacing="3" fill="#e8d5ae" font-family="Georgia">NO WAY OUT — YET</text>`}
  </g>
  <!-- desk -->
  <g>
    <rect x="56" y="392" width="252" height="20" fill="#6b471f"/><rect x="70" y="412" width="224" height="86" fill="#4a2f1a"/>
    <rect x="88" y="428" width="188" height="38" rx="5" fill="${f.drawer ? '#2b1c0c' : '#5a3a20'}" stroke="#2b1c0c" stroke-width="3"/>
    <circle cx="182" cy="447" r="7" fill="url(#brass)"/>
    <text x="182" y="490" text-anchor="middle" font-size="15" fill="#c9b48c" font-family="Georgia">${f.drawer ? 'drawer open' : 'locked drawer'}</text>
    <rect x="86" y="356" width="58" height="36" fill="#e8dcc0" transform="rotate(-6 115 374)"/>
    <circle cx="248" cy="368" r="24" fill="none" stroke="url(#brass)" stroke-width="7"/>
    <path d="M248 344 v48 M224 368 h48" stroke="url(#brass)" stroke-width="5"/>
    ${f.fuse ? `<ellipse cx="182" cy="330" rx="190" ry="150" fill="url(#lampGlow)"/>
      <path d="M170 392 l12-58 12 58z" fill="#2e7f7a"/><ellipse cx="182" cy="332" rx="34" ry="12" fill="#ffd97a"/>` : ''}
  </g>
  <!-- fuse box -->
  <g><rect x="762" y="232" width="76" height="104" rx="8" fill="url(#iron)" stroke="#14171d" stroke-width="3"/>
    <text x="800" y="226" text-anchor="middle" font-size="14" fill="#c9b48c" font-family="Georgia">FUSE</text>
    ${f.fusePanel ? `<rect x="776" y="250" width="48" height="66" fill="#14171d"/>
      <rect x="792" y="264" width="16" height="38" rx="7" fill="${f.fuse ? '#ffd97a' : '#3a3f47'}"/>`
      : [0, 1, 2].map(i => `<circle cx="${782 + i * 18}" cy="284" r="5" fill="#c9ced6"/>`).join('')}
  </g>
  <!-- iron safe with keypad -->
  <g>
    <rect x="906" y="368" width="196" height="168" rx="14" fill="url(#iron)" stroke="#14171d" stroke-width="6"/>
    <rect x="924" y="386" width="112" height="132" rx="10" fill="${f.safe ? '#101318' : '#2b3038'}" stroke="#14171d" stroke-width="4"/>
    ${f.safe ? `<text x="980" y="462" text-anchor="middle" font-size="30" fill="#ffd97a">⚙</text>` : `<circle cx="980" cy="452" r="34" fill="none" stroke="url(#brass)" stroke-width="8"/>
      <path d="M980 418 v68 M946 452 h68 M956 428 l48 48 M1004 428 l-48 48" stroke="url(#brass)" stroke-width="5"/>`}
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<circle cx="${1058 + (i % 3) * 17}" cy="${404 + Math.floor(i / 3) * 22}" r="6.5" fill="${f.safe ? '#7d9b6a' : '#ffd97a'}" opacity=".92"/>`).join('')}
    <rect x="1048" y="478" width="42" height="16" rx="4" fill="${f.safe ? '#3fa7a0' : '#c8553d'}"/>
    <text x="972" y="360" text-anchor="middle" font-size="15" letter-spacing="2" fill="#e8d5ae" font-family="Georgia">IRON SAFE · KEYPAD</text>
  </g>
  <!-- grandfather clock -->
  <g>
    <rect x="1096" y="120" width="86" height="386" rx="12" fill="#4a2f1a" stroke="#2b1c0c" stroke-width="5"/>
    ${clockFace(1139, 186, 34, 12, '')}
    <rect x="1112" y="248" width="54" height="196" fill="#1d130b" stroke="#2b1c0c" stroke-width="3"/>
    <line x1="1139" y1="256" x2="${f.grandfather ? 1162 : 1139}" y2="392" stroke="url(#brass)" stroke-width="5"/>
    <circle cx="${f.grandfather ? 1164 : 1139}" cy="404" r="17" fill="url(#brass)"/>
    ${f.gearIn ? `<text x="1139" y="322" text-anchor="middle" font-size="34" fill="#ffd97a">⚙</text>` : ''}
    <text x="1139" y="532" text-anchor="middle" font-size="14" fill="#c9b48c" font-family="Georgia">${f.grandfather ? 'it chimed!' : 'silent'}</text>
  </g>
  ${mouse(72, 600, s.mice.includes('mouse1'))}
  ${mouse(888, 96, s.mice.includes('mouse2'))}
  </svg>`;
}

export function libraryScene(s) {
  const f = s.flags;
  const bookCols = ['#2e7f7a', '#a63a2e', '#6b4a9e', '#c99b2e', '#4a5568', '#7a4a2e', '#33526e', '#8a2e4a'];
  return `<svg viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Library with tapestry, bookshelf, orrery with three dials, fireplace and reading desk">
  ${DEFS}
  <rect width="1200" height="675" fill="url(#wall2)"/>
  ${[70, 400, 730].map(x => `<rect x="${x}" y="24" width="400" height="446" fill="none" stroke="#33503f" stroke-width="3" opacity=".65"/>`).join('')}
  ${floor(`<polygon points="380,580 820,580 900,656 300,656" fill="#274a42" stroke="#c9963c" stroke-width="3" opacity=".92"/>`)}
  <!-- tapestry: book order + dial symbols, hidden in plain sight -->
  <g>
    <rect x="96" y="44" width="248" height="190" fill="#241a2e" stroke="url(#brass)" stroke-width="6"/>
    ${['#a63a2e', '#c99b2e', '#2e7f7a', '#6b4a9e'].map((c, i) => `<rect x="${112 + i * 54}" y="60" width="42" height="86" fill="${c}"/>`).join('')}
    <text x="220" y="176" text-anchor="middle" font-size="34" fill="#ffd97a">☀ ☾ ★</text>
    <text x="220" y="210" text-anchor="middle" font-size="15" letter-spacing="2" fill="#e8d5ae" font-family="Georgia">READ THE WALL, THEN THE SHELF</text>
    <line x1="96" y1="234" x2="344" y2="234" stroke="#c9963c" stroke-width="4"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<line x1="${112 + i * 30}" y1="234" x2="${112 + i * 30}" y2="256" stroke="#c9963c" stroke-width="3"/>`).join('')}
  </g>
  <!-- bookshelf -->
  <g>
    <rect x="52" y="282" width="300" height="226" fill="#3a2413" stroke="#211407" stroke-width="6"/>
    ${[0, 1].map(row => `<g>${bookCols.map((c, i) => {
      const pulled = f.books && [1, 3, 0, 2].includes(i) && row === 0;
      return `<rect x="${72 + i * 33}" y="${300 + row * 104 - (pulled ? 16 : 0)}" width="27" height="88" rx="3" fill="${c}" stroke="#160d05" stroke-width="2"/>`;
    }).join('')}<rect x="60" y="${392 + row * 104}" width="284" height="12" fill="#241708"/></g>`).join('')}
    ${f.books ? `<circle cx="202" cy="356" r="20" fill="url(#lampGlow)"/><text x="202" y="366" text-anchor="middle" font-size="26">🔍</text>` : ''}
    <text x="202" y="532" text-anchor="middle" font-size="15" fill="#c9b48c" font-family="Georgia">four books are loose</text>
  </g>
  <!-- orrery with three dials -->
  <g>
    <ellipse cx="600" cy="330" rx="238" ry="238" fill="url(#moonGlow)" opacity=".55"/>
    ${[196, 146, 96].map((r, i) => `<circle cx="600" cy="330" r="${r}" fill="none" stroke="${['#c9963c', '#8fb8b2', '#b8a8d8'][i]}" stroke-width="3" stroke-dasharray="7 6" opacity=".9"/>`).join('')}
    <circle cx="600" cy="330" r="42" fill="url(#brass)" stroke="#7d5514" stroke-width="4"/>
    <text x="600" y="344" text-anchor="middle" font-size="38" fill="#5a3d12">☀</text>
    <circle cx="696" cy="330" r="21" fill="#dfe6ee"/><text x="696" y="338" text-anchor="middle" font-size="19" fill="#33415c">☾</text>
    <circle cx="600" cy="184" r="17" fill="#ffd97a"/><text x="600" y="191" text-anchor="middle" font-size="16" fill="#7d5514">★</text>
    <circle cx="452" cy="452" r="24" fill="#b85c38"/><circle cx="768" cy="470" r="15" fill="#3fa7a0"/>
    <rect x="560" y="486" width="80" height="52" fill="#4a2f1a"/><polygon points="500,560 700,560 656,510 544,510" fill="#33200f"/>
    ${['☀', '☾', '★'].map((sym, i) => `<g><circle cx="${548 + i * 52}" cy="535" r="21" fill="url(#brass)" stroke="#7d5514" stroke-width="3"/>
      <text x="${548 + i * 52}" y="543" text-anchor="middle" font-size="21" fill="#3a2a12">${sym}</text></g>`).join('')}
    ${f.orrery ? `<text x="600" y="452" text-anchor="middle" font-size="30">🔑</text>` : ''}
    <text x="600" y="96" text-anchor="middle" font-size="18" letter-spacing="3" fill="#e8d5ae" font-family="Georgia">THE ORRERY · THREE DIALS</text>
    <text x="600" y="596" text-anchor="middle" font-size="15" fill="#c9b48c" font-family="Georgia">${f.orrery ? 'the silver key is yours' : 'sun · moon · star, says the tapestry'}</text>
  </g>
  <!-- fireplace -->
  <g>
    <rect x="952" y="150" width="206" height="300" fill="#4a3436" stroke="#241a1c" stroke-width="6"/>
    ${[0, 1, 2, 3, 4].map(r => [0, 1, 2].map(c => `<rect x="${966 + c * 62 + (r % 2) * 26}" y="${166 + r * 34}" width="54" height="26" fill="#5e4044" stroke="#332326" stroke-width="2"/>`).join('')).join('')}
    <path d="M986 450 v-110 a69 69 0 0 1 138 0 v110z" fill="#160c08"/>
    <ellipse cx="1055" cy="392" rx="96" ry="86" fill="url(#fireGlow)"/>
    <path d="M1055 440 q-44-52 -18-104 q10 30 24 40 q-4-44 22-70 q34 46 18 92 q-8 30 -46 42z" fill="#ff9a3c"/>
    <path d="M1055 440 q-24-34 -8-66 q16 22 20 8 q20 30 4 52 q-6 10 -16 6z" fill="#ffd97a"/>
    <rect x="1002" y="436" width="106" height="17" rx="8" fill="#33200f" transform="rotate(-5 1055 444)"/>
    <line x1="972" y1="470" x2="1018" y2="392" stroke="#8a8f98" stroke-width="6" stroke-linecap="round"/>
    <text x="1055" y="132" text-anchor="middle" font-size="15" fill="#e8d5ae" font-family="Georgia">still warm</text>
  </g>
  <!-- reading desk + letter -->
  <g>
    <rect x="884" y="470" width="268" height="18" fill="#6b471f"/>
    <rect x="900" y="488" width="26" height="72" fill="#4a2f1a"/><rect x="1110" y="488" width="26" height="72" fill="#4a2f1a"/>
    <rect x="946" y="428" width="104" height="44" rx="4" fill="#f0e2c4" transform="rotate(-4 998 450)"/>
    <path d="M946 428 l52 30 52-30" fill="none" stroke="#b8a37a" stroke-width="3"/>
    <circle cx="998" cy="456" r="11" fill="#a63a2e"/>
    <text x="998" y="420" text-anchor="middle" font-size="15" fill="#e8d5ae" font-family="Georgia">${f.letterRead ? 'the ink has spoken' : 'a letter, for you'}</text>
    <ellipse cx="1096" cy="420" rx="70" ry="70" fill="url(#lampGlow)"/>
    <path d="M1084 470 l12-44 12 44z" fill="#2e7f7a"/><ellipse cx="1096" cy="424" rx="27" ry="10" fill="#ffd97a"/>
  </g>
  <!-- wax-sealed box -->
  <g>
    <rect x="742" y="528" width="118" height="66" rx="9" fill="#5a3a20" stroke="#2b1c0c" stroke-width="4"/>
    <rect x="742" y="552" width="118" height="9" fill="#33200f"/>
    ${f.waxbox ? `<rect x="754" y="506" width="94" height="30" rx="7" fill="#6b471f" transform="rotate(-16 800 520)"/>
      <text x="801" y="576" text-anchor="middle" font-size="24">🕹️</text>`
      : `<circle cx="801" cy="556" r="17" fill="#a63a2e"/><text x="801" y="563" text-anchor="middle" font-size="15" fill="#ffd9d0">✦</text>`}
    <text x="801" y="620" text-anchor="middle" font-size="14" fill="#c9b48c" font-family="Georgia">${f.waxbox ? 'wax melted' : 'sealed in wax'}</text>
  </g>
  ${mouse(430, 606, s.mice.includes('mouse3'))}
  ${mouse(1148, 600, s.mice.includes('mouse4'))}
  </svg>`;
}

export function vaultScene(s) {
  const f = s.flags;
  const bell = (x, y, size, name, rung) => `<g transform="translate(${x},${y})">
    <line x1="0" y1="${-y + 66}" x2="0" y2="${-size * 0.55}" stroke="#8a7658" stroke-width="4"/>
    <path d="M${-size * 0.52} ${size * 0.42} q${size * 0.1} ${-size * 1.05} ${size * 0.52} ${-size * 1.12} q${size * 0.42} ${size * 0.07} ${size * 0.52} ${size * 1.12} l${size * 0.14} ${size * 0.2} h${-size * 1.32}z"
      fill="url(#brass)" stroke="#7d5514" stroke-width="3"/>
    <circle cx="0" cy="${size * 0.72}" r="${size * 0.17}" fill="#5a3d12"/>
    <text x="0" y="${size + 34}" text-anchor="middle" font-size="15" letter-spacing="2" fill="${rung ? '#8fe3c8' : '#e8d5ae'}" font-family="Georgia">${name}${rung ? ' ✓' : ''}</text>
  </g>`;
  return `<svg viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Bell vault with the midnight door, three locks, a chain winch and four bells">
  ${DEFS}
  <rect width="1200" height="675" fill="url(#wall3)"/>
  ${[0, 1, 2, 3, 4, 5].map(r => [0, 1, 2, 3, 4, 5, 6, 7].map(c =>
    `<rect x="${c * 154 + (r % 2) * 70 - 40}" y="${r * 82}" width="146" height="74" fill="none" stroke="#39415e" stroke-width="3" opacity=".55"/>`).join('')).join('')}
  ${floor(`<polygon points="420,584 780,584 850,656 350,656" fill="#3a2c4a" stroke="#c9963c" stroke-width="3"/>`)}
  <!-- plaque -->
  <g><rect x="408" y="34" width="384" height="62" rx="10" fill="url(#brass)" stroke="#7d5514" stroke-width="3"/>
    <text x="600" y="62" text-anchor="middle" font-size="20" letter-spacing="3" fill="#3a2a12" font-family="Georgia">A KEY · A WINCH · A SONG</text>
    <text x="600" y="86" text-anchor="middle" font-size="14" fill="#5a3d12" font-family="Georgia">three locks, then the night is yours</text></g>
  <!-- midnight door -->
  <g>
    <path d="M452 560 v-330 a148 148 0 0 1 296 0 v330z" fill="${f.vault ? '#0d1a30' : '#3d2c1c'}" stroke="#17100a" stroke-width="10"/>
    ${f.vault
      ? `<circle cx="664" cy="238" r="42" fill="#e9f1ff"/><ellipse cx="600" cy="330" rx="180" ry="210" fill="url(#moonGlow)"/>
         ${[[520, 200], [560, 300], [700, 340], [500, 400], [690, 170]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#dfeaff"/>`).join('')}
         <text x="600" y="512" text-anchor="middle" font-size="26" letter-spacing="3" fill="#ffd97a" font-family="Georgia">STEP INTO THE NIGHT →</text>`
      : [492, 548, 604, 660, 716].map(x => `<line x1="${x}" y1="150" x2="${x}" y2="552" stroke="#241708" stroke-width="6"/>`).join('') +
        `<rect x="452" y="300" width="296" height="26" fill="url(#iron)"/><rect x="452" y="440" width="296" height="26" fill="url(#iron)"/>
         ${padlock(600, 250, !!f.lockKey, 1.25)}${padlock(516, 382, !!f.lockWinch, 1.25)}${padlock(684, 382, !!f.lockBells, 1.25)}
         <text x="600" y="196" text-anchor="middle" font-size="15" fill="#e8d5ae" font-family="Georgia">I · the key</text>
         <text x="516" y="452" text-anchor="middle" font-size="15" fill="#e8d5ae" font-family="Georgia">II · the winch</text>
         <text x="684" y="452" text-anchor="middle" font-size="15" fill="#e8d5ae" font-family="Georgia">III · the song</text>`}
  </g>
  <!-- winch -->
  <g>
    <rect x="86" y="470" width="190" height="26" fill="#33200f"/>
    <circle cx="181" cy="404" r="72" fill="none" stroke="url(#iron)" stroke-width="17"/>
    <circle cx="181" cy="404" r="30" fill="url(#brass)" stroke="#7d5514" stroke-width="4"/>
    ${[0, 60, 120, 180, 240, 300].map(a => {
      const t = a * Math.PI / 180;
      return `<line x1="${181 + Math.cos(t) * 30}" y1="${404 + Math.sin(t) * 30}" x2="${181 + Math.cos(t) * 66}" y2="${404 + Math.sin(t) * 66}" stroke="#6b7280" stroke-width="9"/>`;
    }).join('')}
    <path d="M181 332 q120-70 271-52" fill="none" stroke="#9aa2ae" stroke-width="6" stroke-dasharray="11 7"/>
    ${f.crankIn ? `<line x1="181" y1="404" x2="248" y2="356" stroke="url(#brass)" stroke-width="11" stroke-linecap="round"/>
      <circle cx="254" cy="352" r="13" fill="#7a2e35"/>` : `<circle cx="181" cy="404" r="11" fill="#17100a"/>`}
    <text x="181" y="532" text-anchor="middle" font-size="16" fill="#e8d5ae" font-family="Georgia">${f.lockWinch ? 'chain hauled ✓' : f.crankIn ? 'crank fitted — haul!' : 'a winch, missing its crank'}</text>
  </g>
  <!-- four bells -->
  <rect x="826" y="56" width="344" height="16" fill="#33200f"/>
  ${bell(884, 216, 62, 'GREAT', f.lockBells)}
  ${bell(986, 196, 48, 'MIDDLE', f.lockBells)}
  ${bell(1072, 182, 38, 'SMALL', f.lockBells)}
  ${bell(1138, 172, 28, 'TINY', false)}
  <text x="998" y="356" text-anchor="middle" font-size="15" fill="#c9b48c" font-family="Georgia">${f.lockBells ? 'the song is sung ✓' : 'ring what the letter taught you'}</text>
  <!-- candles -->
  ${[[356, 520], [844, 520]].map(p => `<g><ellipse cx="${p[0]}" cy="${p[1] - 42}" rx="62" ry="62" fill="url(#lampGlow)"/>
    <rect x="${p[0] - 9}" y="${p[1] - 34}" width="18" height="46" rx="4" fill="#f0e2c4"/>
    <path d="M${p[0]} ${p[1] - 62} q11 16 0 28 q-11-12 0-28z" fill="#ffb35c"/></g>`).join('')}
  ${mouse(96, 140, s.mice.includes('mouse5'))}
  ${mouse(1116, 592, s.mice.includes('mouse6'))}
  </svg>`;
}

export const SCENES = { workshop: workshopScene, library: libraryScene, vault: vaultScene };
