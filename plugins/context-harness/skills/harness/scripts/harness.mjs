import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const templates = fileURLToPath(new URL('../assets/templates/', import.meta.url));
const usage = `node harness.mjs inspect|check|init <root> [--claude] [--purpose <text> (init only)]
node harness.mjs goal <root> <id> --purpose <text> --done <text> [--done ...] [--constraint ...]
node harness.mjs tool <root> <id>`;
const files = [
  'AGENTS.md', 'context/ABOUT-PROJECT.md', 'context/WORKING-RULES.md',
  'context/PROTOCOL.md', 'context/EVALUATION.md', 'context/GLOSSARY.md',
  'context/IMPOSSIBLE.md', 'context/templates/GOAL.md', 'context/templates/TASK.md',
  'context/templates/DECISION.md', 'tools/README.md', 'tools/_template/TOOL.md',
];
const dirs = ['_workspace/goals', 'tools/_template/adapters', 'tools/_template/tests'];
const legacy = ['ROADMAP.md', 'BRIEF.md', 'HANDOFF.md', 'context/ABOUT-ME.md',
  'context/BRAND-VOICE.md', 'context/LESSONS.md', '_workspace/audit', '_workspace/human', '_workspace/machine'];
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const lifecycle = ['Initialization', 'Reset', 'Verification', 'Failure Recovery'];

// Inspect every component before reading or creating a path in an existing project.
function present(root, relative, directory = false) {
  const parts = relative.split('/');
  let path = root;
  for (const [index, part] of parts.entries()) {
    path = join(path, part);
    const stat = lstatSync(path, { throwIfNoEntry: false });
    if (!stat) return false;
    const wantDir = directory || index < parts.length - 1;
    if (stat.isSymbolicLink() || !(wantDir ? stat.isDirectory() : stat.isFile())) {
      throw Error('Path conflict, review manually: ' + relative);
    }
  }
  return true;
}

function structure(root, claude) {
  const required = [...files];
  if (claude || present(root, 'CLAUDE.md')) required.push('CLAUDE.md');
  const missing = required.filter(f => !present(root, f));
  const missingDirs = dirs.filter(d => !present(root, d, true));
  const review = legacy.filter(p => existsSync(join(root, p)));
  return { required, missing, missingDirs, review };
}

function validateTools(root, errors) {
  if (!present(root, 'tools', true)) return;
  const prompts = read(join(templates, 'tools/_template/TOOL.md')).split(/^## /m).slice(1);
  for (const entry of readdirSync(join(root, 'tools'), { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === '_template') continue;
    const file = 'tools/' + entry.name + '/TOOL.md';
    if (!present(root, file)) continue; // Existing project directories are not necessarily harness tools.
    const doc = read(join(root, file));
    const sections = new Map(doc.split(/^## /m).slice(1).map(section => {
      const [name, ...body] = section.split(/\r?\n/);
      return [name.trim(), body.join('\n').trim()];
    }));
    for (const section of lifecycle) {
      if (!sections.get(section)) errors.push(file + ' missing procedure: ' + section);
    }
    if (prompts.some(section => doc.includes(section.trim()))) errors.push(file + ' unfinished template');
  }
}

function validate(root, { required, missing, missingDirs }) {
  const errors = [...missing, ...missingDirs].map(p => 'Missing: ' + p);
  for (const file of required) {
    if (missing.includes(file)) continue;
    const text = read(join(root, file));
    if (!text.trim()) errors.push('Empty: ' + file);
    if (file === 'AGENTS.md' || file === 'CLAUDE.md') {
      const links = ['context/ABOUT-PROJECT.md', 'context/WORKING-RULES.md',
        'context/PROTOCOL.md', 'context/EVALUATION.md', 'tools/README.md', '_workspace/goals/'];
      const delegated = file === 'CLAUDE.md' && text.includes('AGENTS.md');
      for (const link of delegated ? [] : links) if (!text.includes(link)) errors.push(file + ' needs a reference to ' + link);
    }
    if (file === 'context/ABOUT-PROJECT.md' && /\{\{(project|purpose)\}\}/.test(text)) {
      errors.push(file + ' unresolved project fields');
    }
    if (file === 'context/templates/GOAL.md') {
      for (const key of ['purpose', 'done', 'constraints']) {
        if (!text.includes('{{' + key + '}}')) errors.push(file + ' missing field: ' + key);
      }
    }
    if (file === 'tools/_template/TOOL.md') {
      for (const field of ['{{tool}}', ...lifecycle.map(name => '## ' + name)]) {
        if (!text.includes(field)) errors.push(file + ' missing field: ' + field);
      }
    }
    for (const [, target] of text.matchAll(/\]\(([^\s)#]+)(?:#[^)]*)?\)/g)) {
      if (/^(?:[a-z]+:|\/)/i.test(target)) continue;
      const rel = posix.join(posix.dirname(file), target);
      if (rel === '..' || rel.startsWith('../') || rel.includes('\\')) continue;
      if (!existsSync(join(root, rel))) errors.push(file + ' broken link: ' + target);
    }
  }
  validateTools(root, errors);
  return errors;
}

function render(text, fields) {
  const used = new Set();
  const output = text.replace(/\{\{(\w+)\}\}/g, (token, key) => {
    if (!Object.hasOwn(fields, key)) return token;
    used.add(key);
    return fields[key];
  });
  for (const field of Object.keys(fields)) {
    if (!used.has(field)) throw Error('Template missing field: ' + field);
  }
  return output;
}

function create(root, file, content) {
  mkdirSync(join(root, posix.dirname(file)), { recursive: true });
  writeFileSync(join(root, file), content, { flag: 'wx' });
}

function init(root, plan, purpose) {
  const additions = plan.missing.map(file => {
    const text = read(join(templates, file));
    return [file, file === 'context/ABOUT-PROJECT.md' ? render(text, {
      project: basename(root) || 'Project', purpose: purpose || '프로젝트 목적 미확인. 의뢰 또는 프로젝트 문서에서 확인한다.',
    }) : text];
  });
  for (const [file, text] of additions) create(root, file, text);
  for (const dir of plan.missingDirs) create(root, dir + '/.gitkeep', '');
  return [...plan.missing, ...plan.missingDirs];
}

function startWork(root, mode, id, options) {
  const goal = mode === 'goal';
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || (!goal && !/^[a-z]/.test(id)) ||
      /^(?:con|prn|aux|nul|com\d|lpt\d)$/.test(id)) throw Error('Invalid ID: use lowercase kebab-case');
  const folder = (goal ? '_workspace/goals/' : 'tools/') + id;
  const source = goal ? 'context/templates/GOAL.md' : 'tools/_template/TOOL.md';
  if (!present(root, source) || !present(root, posix.dirname(folder), true)) throw Error('Run init first');
  if (present(root, folder, true)) throw Error('Already exists: ' + folder);
  const template = read(join(root, source));
  const bullets = items => items.map(item => '- ' + item.trim()).join('\n');
  const content = goal ? render(template, {
    purpose: options.purpose.trim(), done: bullets(options.done),
    constraints: options.constraint ? bullets(options.constraint) : '추가 제약 없음',
  }) : render(template, { tool: id });
  const file = folder + (goal ? '/GOAL.md' : '/TOOL.md');
  mkdirSync(join(root, folder));
  create(root, file, content);
  if (!goal) {
    for (const dir of ['adapters', 'tests']) create(root, folder + '/' + dir + '/.gitkeep', '');
  }
  return { created: file, status: goal ? 'defined' : 'draft' };
}

function main() {
  const { positionals, values } = parseArgs({ allowPositionals: true, options: {
    claude: { type: 'boolean' }, purpose: { type: 'string' },
    done: { type: 'string', multiple: true }, constraint: { type: 'string', multiple: true },
  } });
  const [mode, target, id] = positionals;
  const flags = new Map([['inspect', ['claude']], ['check', ['claude']], ['init', ['claude', 'purpose']],
    ['goal', ['purpose', 'done', 'constraint']], ['tool', []]]);
  const work = mode === 'goal' || mode === 'tool';
  if (!target || !flags.has(mode) || positionals.length !== (work ? 3 : 2) ||
      Object.keys(values).some(key => !flags.get(mode).includes(key)) ||
      Object.values(values).flat().some(v => typeof v === 'string' && !v.trim()) ||
      (mode === 'goal' && (!values.purpose || !values.done))) throw Error(usage);
  const root = realpathSync(target);
  if (!lstatSync(root).isDirectory()) throw Error('Expected a project directory');
  if (work) return startWork(root, mode, id, values);
  let plan = structure(root, values.claude);
  if (mode === 'inspect') return { root, ...plan };
  const created = mode === 'init' ? init(root, plan, values.purpose) : [];
  if (mode === 'init') plan = structure(root, values.claude);
  const errors = validate(root, plan);
  if (errors.length) process.exitCode = 1;
  return { root, created, review: plan.review, errors };
}

try {
  console.log(JSON.stringify(main(), null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
