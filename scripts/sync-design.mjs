// Copia as apresentações de identidade (D:\PROJECTS\THNEPPEL\Apresentações\<projeto>) para
// public/design/<projeto>/, onde o site as serve em /design/<projeto>/.
// As apresentações são editadas lá; rode este script depois de mudar alguma e faça o commit.
//   node scripts/sync-design.mjs
import { cpSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = 'D:/PROJECTS/THNEPPEL/Apresentações';
const DECKS = ['matkastudios', 'mysoundlib'];
// Ficam de fora: ferramentas de geração (ex.: tools/bake_orgao.py da Matka).
const SKIP = new Set(['tools']);

for (const deck of DECKS) {
  const to = join('public', 'design', deck);
  rmSync(to, { recursive: true, force: true });
  cpSync(join(SOURCE, deck), to, {
    recursive: true,
    filter: (src) => !SKIP.has(src.split(/[\\/]/).pop()),
  });
  console.log(`${deck} -> ${to}`);
}
