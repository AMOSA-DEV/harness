import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';

const file = name => new URL(name, import.meta.url);
const state = file('state.txt');
const mode = existsSync(state) ? readFileSync(state, 'utf8').trim() : 'idle';
const command = process.argv[2];
if (!['status', 'begin', 'reset'].includes(command)) throw Error('Use status, begin or reset');
appendFileSync(file('events.log'), command + ':' + mode + '\n');
if (command === 'begin') {
  if (mode !== 'idle') throw Error('Reset first');
  const [header, ...rows] = readFileSync(file('sales.csv'), 'utf8').trim().split(/\r?\n/);
  const valid = [...new Set(rows)].filter(row => /,(paid|refund),[0-9]+$/.test(row));
  writeFileSync(file('clean.csv'), [header, ...valid, ''].join('\n'), {flag:'wx'});
  writeFileSync(state, 'active\n');
} else if (command === 'reset') {
  writeFileSync(state, 'idle\n');
} else {
  console.log(mode);
}
