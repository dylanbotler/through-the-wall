import { Evening, NINE, TEN } from './evening.mjs';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const BEAT = +new URLSearchParams(location.search).get('beat') || 2300;
const KEY = 'through-the-wall';
const fresh = () => ({ night: 1, radio: 'none', turned: false, memory: {}, did: {} });
let game = fresh();
try { game = JSON.parse(localStorage.getItem(KEY)) || game; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(game)); } catch {} };

const INTRO = {
  1: ['The last box in is the kitchen box, and all you unpack from it is a glass.',
    "There's a bed, a cupboard and a bulb. You sit on the bed with your coat on. It's ten past eight, and the building is going about its evening on every side of you.",
    'You could put the glass to a wall.'],
  2: ['You slept in your coat. Tonight you might hang it up.'],
  3: ['Another box. Four plates and no forks.'],
  4: ["You've put a sheet up at the window. It's nearly a curtain."],
  5: ['The boxes are flat now, and behind the cupboard.'],
};
const LATER = ['It rained all day. The building smells of coats.', "Beans. You've bought a fork.", 'You know which stair creaks now.'];
const LAST = ["You've bought a second glass. It's for drinking out of."];
const ACT = { above: null, below: ['stamp', 'Stamp'], right: ['bang', 'Bang on the wall'], left: ['knock', 'Knock'] };
const DID = {
  stamp: ["You stamp. There's a dip in the board there, and your heel goes into it.", 'You stamp.'],
  bang: ["You bang on the wall. The paper's dented there already.", 'You bang on the wall.'],
  knock: ['You knock, twice.', 'You knock, twice.'],
};
const SPOT = { left: [122, 172, 90], right: [518, 172, -90], above: [226, 48, 180], below: [330, 238, 0], none: [352, 180, 180] };

let ev, wall = null, timer = 0, state = 'intro', paused = false, dots = null;

function line(text) {
  const box = $('#heard');
  if (text === null) {
    if (!dots) { dots = document.createElement('p'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true'); box.append(dots); }
    if (dots.textContent.length >= 24) dots.textContent = '';
    dots.textContent += '.';
  } else {
    dots = null;
    const p = document.createElement('p'); p.textContent = text; box.append(p);
  }
  const all = [...box.children];
  all.forEach((p, i) => p.classList.toggle('old', i < all.length - 1));
  while (box.children.length > 9) box.firstChild.remove();
}
const clear = () => { $('#heard').replaceChildren(); dots = null; };
let hereAt = -9;
function here(text) {
  const el = $('#here');
  // things said in the same beat, or the one before, share the line
  el.textContent = ev && ev.beat - hereAt <= 1 && el.textContent ? el.textContent + ' ' + text : text;
  hereAt = ev ? ev.beat : -9;
}

function draw() {
  $$('[data-wall]').forEach(e => { const on = e.dataset.wall === wall; e.classList.toggle('on', on); if (e.tagName === 'BUTTON') e.setAttribute('aria-pressed', on); });
  const [x, y, a] = SPOT[wall || 'none'];
  $('#glass').style.transform = `translate(${x}px,${y}px) rotate(${a}deg)`;
  $('#glass').style.visibility = state === 'end' ? 'hidden' : '';
  const n = game.night;
  $('#sheet').style.display = n >= 4 ? '' : 'none';
  $('#box3').style.display = n < 2 ? '' : 'none';
  $('#box2').style.display = n < 3 ? '' : 'none';
  $('#box1').style.display = n < 5 ? '' : 'none';
  const r = $('#radio'); r.style.display = game.radio === 'placed' ? '' : 'none';
  r.classList.toggle('lit', !!ev && ev.radio !== 'off'); r.classList.toggle('loud', !!ev && ev.radio === 'loud');
  const b = ev ? ev.beat : 0;
  $('#when').textContent = state === 'end' ? '' : `Night ${n}. ` + (state === 'slept' ? 'Late.' : b <= NINE ? 'After eight.' : b <= TEN ? 'After nine.' : 'After ten.');
  $('#walls').hidden = state === 'end' || state === 'slept';
  $('#pause').hidden = state !== 'on';
  $('#pause').textContent = paused ? 'Go on' : 'Hold everything';
  acts();
}

function acts() {
  const want = [];
  if (state === 'end') want.push(['Move in again', () => { game = fresh(); save(); begin(); }]);
  if (state === 'slept') want.push(['The next evening', () => { game.night++; save(); begin(); }]);
  if (state === 'on' && !paused) {
    const a = ACT[wall];
    if (a) want.push([a[1], () => act(a[0])]);
    if (game.night > 1) {
      if (game.radio === 'none') want.push(['Hang your coat up', () => { game.radio = 'found'; here("Your coat goes in the cupboard. At the back, behind where a coat goes, there's a radio."); }]);
      else if (game.radio === 'found') want.push(['Put the radio on the shelf', () => { game.radio = 'placed'; here('The plug reaches.'); }]);
      else if (ev.radio === 'off') want.push(['Switch the radio on', () => {
        if (game.turned) { ev.do('low'); here('A man is talking, low, about soil.'); }
        else { ev.do('loud'); clear(); here("It's on. It was left turned right up."); }
      }]);
      else if (ev.radio === 'loud') want.push(['Turn it down', () => { game.turned = true; ev.do('low'); here(ev.beat > TEN ? 'You turn it down.' : 'You turn it down. A man is talking about soil.'); }]);
      else want.push(['Turn it up', () => { ev.do('loud'); clear(); here('You turn it up.'); }], ['Switch it off', () => { ev.do('off'); here('You switch it off.'); }]);
    }
    const last = game.memory.cross && !ev.crossTonight;
    if (ev.beat < TEN - 1 && ev.radio !== 'loud') want.push([ev.beat < NINE ? 'Let it get to nine' : 'Let it get to ten', skip]);
    else if (ev.beat > TEN + 7 && ev.radio !== 'loud' && !last) want.push(['Go to sleep', sleep]);
  }
  const box = $('#acts'), old = [...box.children];
  if (old.map(b => b.textContent).join('|') !== want.map(w => w[0]).join('|')) {
    const had = old.indexOf(document.activeElement);
    box.replaceChildren(...want.map(([t]) => { const b = document.createElement('button'); b.textContent = t; return b; }));
    if (had >= 0 && box.children.length) box.children[Math.min(had, box.children.length - 1)].focus();
  }
  [...box.children].forEach((b, i) => { b.onclick = () => { want[i][1](); save(); draw(); }; });
}

function act(what) {
  ev.do(what);
  here(DID[what][game.did[what] ? 1 : 0]);
  game.did[what] = true;
}

function skip() {
  const to = ev.beat < NINE ? NINE : TEN;
  clear();
  while (ev.beat < to) ev.tick();
  beat();
}

function beat() {
  clearTimeout(timer);
  if (state !== 'on' || paused) return;
  // before the tick, so the night's last line gets its moment
  if (ev.over) return finish();
  if (ev.done) return sleep();
  const { heard, room } = ev.tick();
  if (ev.beat - hereAt > 8) $('#here').textContent = '';
  // a noise from the wall you're listening to is told once, by the wall
  for (const r of room) if (r.from !== wall || !heard[wall] || ev.radio === 'loud') here(r.text);
  if (ev.radio === 'loud') { if (!$('#heard').children.length) line('Nothing but radio.'); }
  else line(heard[wall]);
  draw();
  timer = setTimeout(beat, BEAT);
}

function sleep() { clearTimeout(timer); state = 'slept'; clear(); hereAt = -9; here('You sleep.'); save(); draw(); }
function finish() {
  clearTimeout(timer); state = 'end'; wall = null; clear(); $('#heard').className = 'intro';
  line('You fill the glass at the tap, and drink it, and go to bed.');
  hereAt = -9; here(''); save(); draw();
}
function begin() {
  clearTimeout(timer); state = 'intro'; wall = null; paused = false; ev = new Evening(game.night, game.memory);
  clear(); $('#heard').className = 'intro'; hereAt = -9; $('#here').textContent = '';
  const last = game.memory.cross;
  for (const t of last ? LAST : INTRO[game.night] || [LATER[game.night % LATER.length]]) line(t);
  $$('#heard p').forEach(p => p.classList.remove('old'));
  draw();
}
function put(where) {
  if (state !== 'intro' && state !== 'on' || paused) return;
  if (where === wall) return;
  wall = where; clear(); $('#heard').className = where;
  const start = state === 'intro'; state = 'on'; draw();
  if (start) beat();
}
function hold() { if (state !== 'on') return; paused = !paused; draw(); if (paused) clearTimeout(timer); else timer = setTimeout(beat, BEAT / 2); }

$$('[data-wall]').forEach(e => e.addEventListener('click', () => put(e.dataset.wall)));
$('#pause').onclick = hold;
addEventListener('keydown', e => {
  const w = { ArrowUp: 'above', ArrowDown: 'below', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
  if (w && !e.ctrlKey && !e.altKey && !e.metaKey && (state === 'on' || state === 'intro')) { e.preventDefault(); put(w); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'on' && !paused) hold(); });
$('#paper').innerHTML = Array.from({ length: 17 }, (_, i) => `<path d="M${160 + i * 20} 60V215"/>`).join('');
begin();
