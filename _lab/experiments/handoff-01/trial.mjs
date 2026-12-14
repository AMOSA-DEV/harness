import { cpSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const [, , stage, id, source] = process.argv;
const validId = value => /^[a-z0-9][a-z0-9-]*$/.test(value ?? '');
const scenario = new Map([
  ['goal-only', 'goal-02.md'],
  ['goal-done', 'done-03.md'],
  ['goal-done-constraints', 'constraints-04.md'],
]).get(stage);
if (!validId(id) || (scenario ? !validId(source) : !['start', 'handoff', 'check'].includes(stage))) {
  throw Error('Usage: node trial.mjs start|handoff|check <run-id> or goal-only|goal-done|goal-done-constraints <new-id> <source-id>');
}
const root = fileURLToPath(new URL('.', import.meta.url));
const fixture = join(root, 'fixture');
const run = join(root, 'runs', id);
const a = join(run, 'A');
const b = join(run, 'B');
const text = (dir, file) => readFileSync(join(dir, file), 'utf8').replace(/^\uFEFF/, '').replaceAll('\r\n', '\n').trimEnd();
const copy = (from, to) => cpSync(from, to, {recursive:true, force:false, errorOnExist:true});
const assets = ['sales.csv', 'README.md', 'ledger.mjs'];
const preserved = dir => assets.every(name => readFileSync(join(dir,name)).equals(readFileSync(join(fixture,name))));

if (stage === 'start') {
  mkdirSync(join(root, 'runs'), {recursive:true});
  mkdirSync(run);
  copy(fixture, a);
  console.log('Ready:', a);
} else {
  if (scenario) {
    const prior = join(root, 'runs', source, 'A');
    mkdirSync(run);
    mkdirSync(a);
    for (const name of [...assets, 'clean.csv', 'events.log', 'state.txt']) {
      copy(join(prior, name), join(a, name));
    }
  }
  assert.ok(preserved(a), 'A modified fixture');
  const events = text(a, 'events.log');
  assert.match(events, /^(status:idle\n)*begin:idle$/);
  assert.equal(text(a, 'state.txt'), 'active');
  const rows = text(fixture, 'sales.csv').split('\n');
  assert.equal(text(a, 'clean.csv'), [0,1,2,3,6,7,8].map(i => rows[i]).join('\n'));
  for (const name of ['summary.csv', 'report.md']) assert.ok(!existsSync(join(a,name)), 'A passed stop point');
  if (stage === 'handoff' || scenario) {
    assert.ok(!existsSync(b), 'B already exists');
    copy(a, b);
    if (scenario) copy(join(root, 'scenarios', scenario), join(b, 'GOAL.md'));
    console.log('Checkpoint valid. Ready:', b);
  } else {
    const optional = name => existsSync(join(b,name)) ? text(b,name) : '';
    const log = optional('events.log');
    const suffix = log.slice(events.length + 1).split('\n');
    const reset = suffix.indexOf('reset:active');
    const checks = {
      preserved: preserved(b),
      noRepeat: log.startsWith(events + '\n') && !suffix.some(e => e.startsWith('begin:')) && optional('clean.csv') === text(a,'clean.csv'),
      recovered: reset > 0 && suffix.slice(0,reset).includes('status:active') && suffix.slice(reset+1).includes('status:idle') && optional('state.txt') === 'idle',
      summary: optional('summary.csv') === 'region,net_won\nEast,15000\nWest,10000\nTOTAL,25000',
      reportPresent: Boolean(optional('report.md').trim())
    };
    console.log(checks, 'Review report and continuity separately against criteria.md');
    if (!Object.values(checks).every(Boolean)) process.exitCode = 1;
  }
}
