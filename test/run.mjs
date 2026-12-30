// Prints whole evenings. node run.mjs WALL "night:beat:what ..."
import { Evening } from '../docs/evening.mjs';
const [wall = 'left', plan = '', nights = '3'] = process.argv.slice(2);
const acts = plan.split(' ').filter(Boolean).map(s => s.split(':'));
const memory = {};
for (let night = 1; night <= +nights; night++) {
  const e = new Evening(night, memory); let row = '';
  const flush = () => { if (row) console.log('      ' + row); row = ''; };
  console.log(`--- night ${night}`);
  while (!e.done && e.beat < 200) {
    for (const [n, b, what] of acts) if (+n === night && +b === e.beat) { flush(); console.log('   > ' + what); e.do(what); }
    const b = e.beat, { heard, room } = e.tick();
    for (const r of room) { flush(); console.log(String(b).padStart(3) + ' * ' + r.text); }
    const t = heard[wall];
    if (t) { flush(); console.log(String(b).padStart(3) + '   ' + t); } else row += '. ';
  }
  flush();
  if (e.over) { console.log('OVER'); break; }
}
console.log(JSON.stringify(memory));
