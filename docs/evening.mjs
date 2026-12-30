// Four neighbours on one clock. Each is a generator: one yield is one beat,
// a string is a sound, null is a silence. What you did since the last beat
// comes back in as a Set, and all four of them get it.
export const NINE = 24, TEN = 48, END = 68;

const thud = n => n.has('stamp') || n.has('bang') || n.has('knock');
const pick = (night, list) => list[(night - 1) % list.length];

function* above(w) {
  const down = () => w.radio !== 'off';
  const furious = pick(w.night, ['Something small and furious.', 'Small, furious, and just getting going.', 'The small one. It has a point to make.']);
  while (true) {
    yield 'Footsteps, in socks. Window to door, nine.';
    yield 'Door to window, nine.';
    yield furious;
    yield 'Nine. Nine. Four.';
    yield "They've stopped over the corner.";
    yield 'A board creaks one way, then the other.';
    for (let i = 0; i < 5; i++) {
      if (down()) {
        yield 'The board again, slower.';
        yield null; yield null;
        yield 'Nine steps, as if the floor were eggs.';
        yield 'A bed, taking a weight.';
        w.asleep = true;
        while (true) yield null;
      }
      yield null;
    }
    yield 'Five steps.';
    yield furious;
  }
}

function* below(w) {
  let n, first = true;
  while (true) {
    n = yield first ? 'A piano, a long way down in the floor. One bar.' : 'One bar.';
    if (!n.has('stamp')) n = yield 'Two bars.';
    if (n.has('stamp')) { yield 'It stops.'; yield null; yield 'From the top, more carefully.'; first = false; continue; }
    first = false;
    n = yield 'In the third, a finger lands next door to where it was going.';
    let put = n.has('stamp');
    if (!put) { n = yield 'It stops.'; put = n.has('stamp'); }
    for (let i = 0; i < 6 && !put; i++) { n = yield null; put = n.has('stamp'); }
    if (!put) { yield 'A stool creaks.'; continue; }
    yield 'One bar, two bars, quick.';
    yield 'Three.';
    yield 'Four, and out the other side.';
    yield 'There turns out to be a lot more of it.';
    for (let i = 0; i < 4; i++) yield pick(i + 1, ['It goes up some stairs.', 'It comes down them.', 'Something for the left hand.', 'The bit from the beginning, but pleased with itself.']);
    yield 'A lid, closed.';
    w.played = true;
    while (true) yield null;
  }
}

function* right(w) {
  let n, first = true;
  const about = pick(w.night, ["money, or somebody's mother", 'whose turn it was', 'a thing said in a car', 'the same thing as last night', 'a towel']);
  while (true) {
    let quiet = false;
    const calm = [first ? "Two voices, a low one and a lower one. You can't get a word of it." : 'Lower, with one more thing to say.',
      `It has the tune of something about ${about}.`, 'Low. Lower. Low, on top of lower.', 'A cupboard, shut by someone who wants it heard.'];
    first = false;
    for (const line of calm) { n = yield line; if (n.has('bang')) { quiet = true; break; } }
    if (quiet) { yield 'They stop.'; yield null; yield "Low, very quietly. You'd bet it's about you."; yield null; }
    n = yield 'Both at once now, up and up.';
    let put = n.has('bang');
    if (!put) { n = yield 'Then neither. Both of them, in the same breath.'; put = n.has('bang'); }
    for (let i = 0; i < 5 && !put; i++) { n = yield null; put = n.has('bang'); }
    if (!put) continue;
    w.say('Somebody bangs back.', 'right');
    yield 'A bang, back.';
    yield 'Another, lower down. A foot, that one.';
    yield 'Laughing. Two kinds of it.';
    yield null; yield null;
    yield 'Plates.';
    yield 'Low. Lower. No tune to it now, only talk.';
    w.laughed = true;
    while (true) yield null;
  }
}

function* left(w) {
  const m = w.memory;
  let n = new Set(), i = 0, put = false;
  const evening = m.cross
    ? { 1: 'A chair.', 3: 'A cup, going down hard for a cup.', 9: 'Humming. Not a tune.', 15: 'The cup.', 22: 'A page.', 27: 'A page.', 33: 'The cup.', 38: 'A page.', 44: 'A chair, pushed in.' }
    : m.answered
    ? { 2: 'A chair, a good way off from the wall.', 20: 'A cup, put down as if somebody were asleep.', 41: 'A chair.' }
    : pick(w.night, [
      { 1: 'A chair.', 4: 'A cup, going down on a saucer.', 11: 'A page, turned.', 15: 'The cup.', 21: 'A page.', 29: 'The cup.', 35: 'A page. The same page, turned back.', 42: 'A chair, pushed in.' },
      { 2: 'A cup, going down on a saucer.', 8: 'Scissors.', 10: 'Scissors.', 18: 'The cup.', 26: 'Something small, dropped. It rolls.', 30: 'A chair.', 39: 'The cup.' },
      { 1: 'A tap. A kettle.', 7: 'A cup, going down on a saucer.', 13: 'A drawer.', 14: 'The next drawer.', 23: 'The cup.', 32: 'The first drawer again.', 42: 'A chair, pushed in.' }]);
  while (w.beat < TEN) {
    if (thud(n) && !put) { put = true; n = yield 'The cup goes down.'; continue; }
    if (thud(n)) { n = yield 'A chair, moved an inch.'; continue; }
    n = yield (put ? null : evening[w.beat] ?? null);
  }
  // ten
  const cross = function* () {
    yield 'Slippers. Quick ones.';
    let said = false;
    do {
      w.say(said ? 'Two more. The bulb swings.' : 'Two knocks on the left wall. Knuckles.', 'left');
      said = true;
      for (let j = 0; j < 6; j++) { yield null; if (w.radio !== 'loud') break; }
    } while (w.radio === 'loud');
    yield 'Slippers, going away. Not quick.';
    yield 'A cup, picked up.';
    m.cross = true;
    w.crossTonight = true;
    while (true) yield null;
  };
  const loud = () => w.radio === 'loud' || n.has('loud');

  yield null;
  if (loud()) yield* cross();
  n = yield 'Slippers, coming towards you.';
  if (loud()) yield* cross();
  n = yield 'They stop just the other side of the paper.';
  if (loud()) yield* cross();

  if (m.cross) {
    w.say('Two knocks on the left wall. Knuckles.', 'left');
    let back = false; // a knock counts from the moment theirs lands
    for (let j = 0; j < 2; j++) { n = yield null; back ||= n.has('knock'); }
    w.say(w.radio === 'low' ? "The radio's hardly on." : "The radio isn't on.", 'room');
    for (let j = 0; j < 9 && !back; j++) { n = yield null; back = n.has('knock'); }
    if (back) { w.knockedBack = true; yield null; }
    yield 'Slippers, going away.';
    yield 'A cup, picked up.';
    yield null;
    w.over = true;
    while (true) yield null;
  }
  if (m.answered) {
    for (let j = 0; j < 7; j++) { n = yield null; if (loud()) yield* cross(); }
    n = yield 'The slippers go away.';
    while (true) { if (loud()) yield* cross(); n = yield null; }
  }
  w.say('Two knocks on the left wall. Soft, the side of a hand.', 'left');
  for (let j = 0; ; j++) {
    n = yield (j === 8 ? "The slippers don't go away." : null);
    if (n.has('knock')) {
      m.answered = true;
      for (let k = 0; k < 6; k++) { n = yield null; if (loud()) yield* cross(); }
      n = yield 'A chair, sat in all at once.';
      while (true) { if (loud()) yield* cross(); n = yield null; }
    }
    if (loud()) yield* cross();
  }
}

const WALLS = { above, below, right, left };

export class Evening {
  constructor(night, memory) {
    this.night = night; this.memory = memory; this.beat = 0;
    this.radio = 'off'; this.now = new Set(); this.out = [];
    this.walls = {};
    for (const k in WALLS) this.walls[k] = WALLS[k](this);
    this.primed = false;
  }
  say(text, from) { this.out.push({ text, from }); }
  do(what) {
    if (what === 'loud' || what === 'low' || what === 'off') this.radio = what;
    this.now.add(what);
  }
  // one beat: { heard: {above, below, right, left}, room: [{text, from}] }
  tick() {
    const n = this.now; this.now = new Set(); this.out = [];
    if (this.beat === NINE) this.say('Somewhere a clock does nine.', 'room');
    if (this.beat === TEN) {
      this.say('Somewhere a clock does ten.', 'room');
      if (this.radio === 'low' && !this.memory.cross) {
        this.do('loud'); n.add('loud');
        this.say('On the radio the talking ends, and a brass band begins.', 'room');
      }
    }
    const heard = {};
    for (const k in this.walls) heard[k] = this.walls[k].next(n).value;
    this.beat++;
    return { heard, room: this.out };
  }
  get done() { return this.over || (this.beat >= END && this.radio !== 'loud'); }
}
