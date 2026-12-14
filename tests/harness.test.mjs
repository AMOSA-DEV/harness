import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../', import.meta.url));
const plugin = join(repo, 'plugins/context-harness');
const skill = join(plugin, 'skills/harness');
const script = join(skill, 'scripts/harness.mjs');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

function project(t) {
  const base = realpathSync(tmpdir());
  const temp = mkdtempSync(join(base, 'harness-v4-'));
  t.after(() => {
    const actual = realpathSync(temp);
    assert.equal(dirname(actual), base);
    assert.ok(basename(actual).startsWith('harness-v4-'));
    rmSync(actual, { recursive: true });
  });
  const root = join(temp, '샘플 project');
  mkdirSync(root);
  const path = name => join(root, name);
  function run(expected, mode, ...args) {
    const result = spawnSync(process.execPath, [script, mode, root, ...args], { encoding: 'utf8', windowsHide: true });
    assert.equal(result.status, expected, result.stderr + result.stdout);
    return expected === 2 ? result.stderr : JSON.parse(result.stdout);
  }
  return { root, path, temp, run };
}

test('inspect and check never create files; init is portable and repeatable', t => {
  const { root, path, run } = project(t);
  assert.ok(run(0, 'inspect').missing.includes('AGENTS.md'));
  assert.ok(run(1, 'check').errors.length);
  assert.deepEqual(readdirSync(root), []);
  const initial = run(0, 'init', '--purpose', '월말 정산');
  assert.deepEqual(readdirSync(root).sort(), ['AGENTS.md', '_workspace', 'context', 'tools']);
  assert.ok(read(path('context/ABOUT-PROJECT.md')).includes('월말 정산'));
  assert.ok(existsSync(path('context/templates/DECISION.md')));
  assert.ok(existsSync(path('_workspace/goals')));
  for (const file of initial.created.filter(name => name.endsWith('.md'))) {
    const text = read(path(file));
    assert.ok(!text.includes(skill));
    assert.doesNotMatch(text, /\.mjs|orca orchestration/i);
  }
  assert.deepEqual(run(0, 'init', '--purpose', 'do not overwrite').created, []);
  assert.ok(read(path('context/ABOUT-PROJECT.md')).includes('월말 정산'));
  assert.deepEqual(run(0, 'init', '--claude').created, ['CLAUDE.md']);
  assert.ok(read(path('CLAUDE.md')).includes('AGENTS.md'));
  run(0, 'check', '--claude');
});

test('rule reviews travel with the project and preserve custom evaluation criteria', t => {
  const { path, run } = project(t);
  run(0, 'init', '--claude');
  const file = path('context/EVALUATION.md');
  const evaluation = read(file);
  assert.equal(evaluation, read(join(skill, 'assets/templates/context/EVALUATION.md')));
  assert.match(evaluation, /^## 작업환경 개선$/m);
  assert.match(evaluation, /\(templates\/DECISION\.md\)/);
  assert.doesNotMatch(evaluation, /\.harness\/|harness-loop/);
  const custom = evaluation + '\n추가 기준: 월말 CSV의 열 순서를 검증한다.\n';
  writeFileSync(file, custom);
  run(0, 'inspect', '--claude');
  run(0, 'check', '--claude');
  assert.deepEqual(run(0, 'init', '--claude').created, []);
  assert.equal(read(file), custom);
  assert.deepEqual(readdirSync(path('_workspace/goals')), ['.gitkeep']);
  assert.ok(!existsSync(path('.harness')));
});

test('v3 content and authored rules survive; incomplete entry points are reported', t => {
  const { path, run } = project(t);
  const originals = ['AGENTS.md', 'CLAUDE.md', 'context/WORKING-RULES.md', 'context/LESSONS.md',
    'context/ABOUT-ME.md', 'ROADMAP.md', '_workspace/machine/tasks/a.md', 'tools/build.js'];
  for (const file of originals) {
    mkdirSync(dirname(path(file)), { recursive: true });
    writeFileSync(path(file), '보존: ' + file);
  }
  const plan = run(0, 'inspect');
  assert.ok(plan.review.includes('ROADMAP.md') && plan.review.includes('_workspace/machine'));
  const result = run(1, 'init');
  assert.ok(result.errors.some(e => e.startsWith('AGENTS.md')));
  assert.ok(existsSync(path('context/PROTOCOL.md')));
  assert.deepEqual(run(1, 'init').created, []);
  for (const file of originals) assert.equal(read(path(file)), '보존: ' + file);
});

test('goal captures the handoff contract with no extra session files', t => {
  const { path, run } = project(t);
  run(0, 'init');
  const id = '20261214-sales';
  const args = [id, '--purpose', '실수령액 비교', '--done', 'summary.csv', '--done', 'report.md',
    '--constraint', 'region,net_won', '--constraint', 'East, West, TOTAL'];
  const result = run(0, 'goal', ...args);
  const file = path(result.created);
  assert.equal(file, path('_workspace/goals/' + id + '/GOAL.md'));
  assert.deepEqual(readdirSync(dirname(file)), ['GOAL.md']);
  const saved = read(file);
  for (const field of args.slice(2).filter(s => !s.startsWith('--'))) assert.ok(saved.includes(field));
  assert.doesNotMatch(saved, /\{\{/);
  assert.match(run(2, 'goal', ...args), /Already exists/);
  assert.equal(read(file), saved);
  const second = run(0, 'goal', 'follow-up', '--purpose', '재검토', '--done', '검증');
  assert.doesNotMatch(read(path(second.created)), /\{\{|summary.csv/);
});

test('invalid input and incomplete project templates fail without creating a goal', t => {
  const { path, run } = project(t);
  run(0, 'init');
  for (const id of ['../escape', 'bad/name', 'bad\\name', 'con', '.hidden', 'bad--name']) {
    run(2, 'tool', id);
    run(2, 'goal', id, '--purpose', 'a', '--done', 'b');
  }
  run(2, 'goal', 'a', '--purpose', 'missing done');
  run(2, 'goal', 'a', '--purpose', 'a', '--done', '  ');
  writeFileSync(path('context/templates/GOAL.md'), 'custom template');
  run(2, 'goal', 'a', '--purpose', 'a', '--done', 'b');
  assert.ok(!existsSync(path('_workspace/goals/a')));
  assert.ok(run(1, 'check').errors.some(e => e.includes('GOAL.md')));
});

test('tool drafts require initialization, reset, verification and recovery', t => {
  const { path, run } = project(t);
  run(0, 'init');
  const draft = run(0, 'tool', 'sales-ledger');
  assert.equal(draft.status, 'draft');
  const doc = path('tools/sales-ledger/TOOL.md');
  for (const folder of ['adapters', 'tests']) assert.ok(existsSync(join(dirname(doc), folder)));
  assert.ok(run(1, 'check').errors.some(e => e.includes('unfinished')));
  const sections = ['Initialization', 'Reset', 'Verification', 'Failure Recovery'];
  const guide = sections.map(name => '## ' + name + '\n\n' + name + ' instructions\n').join('\n');
  writeFileSync(doc, guide.replace('Reset instructions', ''));
  assert.ok(run(1, 'check').errors.some(e => e.includes('Reset')));
  writeFileSync(doc, guide);
  run(0, 'check');
  run(2, 'tool', 'sales-ledger');
  assert.equal(read(doc), guide);
});

test('refuses path conflicts and filesystem links before scaffolding', t => {
  const { root, path, temp, run } = project(t);
  const outside = join(temp, 'outside');
  mkdirSync(outside);
  symlinkSync(outside, path('context'), 'junction');
  assert.match(run(2, 'init'), /Path conflict/);
  assert.deepEqual(readdirSync(outside), []);
  assert.deepEqual(readdirSync(root), ['context']);
});

test('check reports broken documentation links without rewriting them', t => {
  const { path, run } = project(t);
  run(0, 'init');
  const file = path('context/WORKING-RULES.md');
  writeFileSync(file, '[reference](missing.md)');
  assert.ok(run(1, 'check').errors.some(e => e.includes('missing.md')));
  assert.equal(read(file), '[reference](missing.md)');
});

test('both plugin manifests expose the same v4 skill; bundled references resolve', () => {
  const data = file => JSON.parse(read(join(repo, file)));
  const codex = data('plugins/context-harness/.codex-plugin/plugin.json');
  const claude = data('plugins/context-harness/.claude-plugin/plugin.json');
  const listing = data('.claude-plugin/marketplace.json').plugins[0];
  for (const item of [claude, codex, listing]) {
    assert.equal(item.name, 'context-harness');
    assert.equal(item.version, '4.1.0');
  }
  const local = data('.agents/plugins/marketplace.json').plugins[0];
  assert.equal(local.name, codex.name);
  assert.equal(local.source.source, 'local');
  assert.equal(realpathSync(join(repo, local.source.path)), realpathSync(plugin));
  assert.equal(realpathSync(join(repo, listing.source)), realpathSync(plugin));
  assert.equal(join(plugin, codex.skills, 'harness'), skill);
  assert.deepEqual(readdirSync(plugin).sort(), ['.claude-plugin', '.codex-plugin', 'LICENSE', 'NOTICE', 'skills']);
  for (const file of ['LICENSE', 'NOTICE']) assert.equal(read(join(plugin, file)), read(join(repo, file)));
  for (const relative of ['SKILL.md', ...readdirSync(join(skill, 'references')).map(f => 'references/' + f)]) {
    const file = join(skill, relative);
    for (const [, target] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
      assert.ok(existsSync(join(dirname(file), target)), relative + ': ' + target);
    }
  }
});
