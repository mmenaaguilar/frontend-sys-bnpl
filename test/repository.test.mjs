import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import ts from 'typescript';

const root = join(import.meta.dirname, '..');
const read = (path) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const listFiles = (folder) =>
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));

/** Devuelve los comentarios que no son documentación. */
function findComments(path, code) {
  if (path.endsWith('.html')) return code.match(/<!--[^]*?-->/g) ?? [];
  if (path.endsWith('.css')) return code.match(/\/\*[^]*?\*\//g) ?? [];
  const source = ts.createSourceFile(path, code, ts.ScriptTarget.Latest, true);
  const comments = new Map();
  const visit = (node) => {
    if (ts.isJSDoc(node)) return;
    const ranges = [
      ...(ts.getLeadingCommentRanges(code, node.getFullStart()) ?? []),
      ...(ts.getTrailingCommentRanges(code, node.getEnd()) ?? []),
    ];
    for (const { pos, end } of ranges) comments.set(pos, code.slice(pos, end));
    node.getChildren(source).forEach(visit);
  };
  visit(source);
  return [...comments.values()].filter((text) => !text.startsWith('/**'));
}

test('el código solo tiene comentarios de documentación', () => {
  const files = ['src', 'test', 'scripts', 'stores']
    .flatMap((folder) => listFiles(join(root, folder)))
    .concat(join(root, 'proxy.conf.mjs'))
    .filter((path) => /\.(ts|mjs|html|css)$/.test(path));
  const found = files.flatMap((path) =>
    findComments(path, read(path)).map((text) => `${path}: ${text}`),
  );

  assert.ok(files.length > 5);
  assert.deepEqual(found, []);
});

test('detecta un comentario en cada tipo de archivo', () => {
  assert.equal(findComments('a.ts', 'const a = 1; // nota').length, 1);
  assert.equal(findComments('a.html', '<!-- nota --><p></p>').length, 1);
  assert.equal(findComments('a.css', 'a { /* nota */ }').length, 1);
  assert.equal(findComments('a.ts', "/** Suma. */\nconst a = 'http://b';").length, 0);
});

const original = join(root, '.claude/skills');
const copy = join(root, '.agents/skills');
const readTree = (folder) =>
  Object.fromEntries(listFiles(folder).map((path) => [path.slice(folder.length), read(path)]));

test('.agents/skills es igual a .claude/skills (npm run skills:sync)', () => {
  assert.deepEqual(readTree(copy), readTree(original));
});

for (const skill of readdirSync(original)) {
  test(`la guía ${skill} es válida y no apunta a nada inexistente`, () => {
    const { scripts } = JSON.parse(read(join(root, 'package.json')));
    const text = read(join(original, skill, 'SKILL.md'));
    const [, name, description] = /^---\nname: (.+)\ndescription: (.+)\n---\n/.exec(text) ?? [];

    assert.equal(name, skill);
    assert.ok(description.length <= 1024 && !description.includes(': '));
    for (const [, command] of text.matchAll(/npm run ([\w:-]+)/g))
      assert.ok(scripts[command], command);
    for (const [, path] of text.matchAll(/`((?:src|test)\/[^`<>]+)`/g)) {
      assert.ok(existsSync(join(root, path)), path);
    }
    assert.ok(read(join(root, 'AGENTS.md')).includes(`.agents/skills/${skill}/SKILL.md`));
  });
}

test('la dirección de la API solo se escribe en environments', () => {
  const repeated = listFiles(join(root, 'src'))
    .filter((path) => path.endsWith('.ts') && !path.endsWith('.spec.ts'))
    .filter((path) => !path.includes('environments') && /['"`]\/api\b/.test(read(path)));

  assert.deepEqual(repeated, []);
});
