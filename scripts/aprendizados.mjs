#!/usr/bin/env node
// Wrapper fino: repassa argumentos, stdin e codigo de saida ao programa GLOBAL de aprendizados
// (~/.claude/memoria-global/aprendizados/aprendizados.mjs). Toda a logica fica la, em um lugar so.
// APRENDIZADOS_GLOBAL_SCRIPT (opcional) sobrescreve o caminho.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const global = process.env.APRENDIZADOS_GLOBAL_SCRIPT
  || path.join(os.homedir(), '.claude', 'memoria-global', 'aprendizados', 'aprendizados.mjs');

if (!fs.existsSync(global)) {
  process.stderr.write(`erro: programa global de aprendizados não encontrado em ${global}\n`
    + 'Instale o programa global de aprendizados: veja LEIAME em ~/.claude/memoria-global/aprendizados\n'
    + '(copie a pasta "aprendizados" de outro PC ou do Google Drive; sem ela nao ha add/verificar/consolidar)\n');
  process.exit(1);
}
const r = spawnSync(process.execPath, [global, ...process.argv.slice(2)], { stdio: 'inherit' });
if (r.error || r.signal) process.stderr.write(`erro: o script global não rodou (${r.error?.message ?? `sinal ${r.signal}`})\n`);
process.exit(r.status ?? 3);
