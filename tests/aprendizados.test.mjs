// Testes do wrapper scripts/aprendizados.mjs (a logica e testada no programa global).
// Rodar isolado: node --test tests/aprendizados.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SCRIPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'scripts', 'aprendizados.mjs');
const roda = (env, args = [], input = '') =>
  spawnSync(process.execPath, [SCRIPT, ...args], { env: { ...process.env, ...env }, input, encoding: 'utf8' });

test('global ausente: erro claro em portugues e codigo 1', () => {
  const r = roda({ APRENDIZADOS_GLOBAL_SCRIPT: path.join(os.tmpdir(), 'nao-existe-aprend.mjs') });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Instale o programa global de aprendizados/);
});

test('repassa argumentos, stdin e codigo de saida ao global', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aprend-wrap-'));
  try {
    const falso = path.join(dir, 'falso.mjs');
    fs.writeFileSync(falso, "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{console.log(JSON.stringify({a:process.argv.slice(2),s}));process.exit(7);});");
    const r = roda({ APRENDIZADOS_GLOBAL_SCRIPT: falso }, ['x', '--y'], 'entrada');
    assert.equal(r.status, 7);
    assert.deepEqual(JSON.parse(r.stdout), { a: ['x', '--y'], s: 'entrada' });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('contrato com o global real (se existir neste PC): `onde` termina com codigo 0', { skip: !fs.existsSync(path.join(os.homedir(), '.claude', 'memoria-global', 'aprendizados', 'aprendizados.mjs')) && 'programa global ausente' }, () => {
  const r = roda({ APRENDIZADOS_GLOBAL_SCRIPT: '' }, ['onde']);
  assert.equal(r.status, 0, r.stderr);
});
