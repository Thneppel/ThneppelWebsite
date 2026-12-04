// Soma as visualizações de todos os vídeos do YouTube que aparecem no site
// (conteúdo em src/ e a landing em public/midiaimobiliariapoa) e grava o total em
// src/data/youtube-views.json, que a página Sobre usa.
//
// Rodar de vez em quando para atualizar o número:  node scripts/youtube-views.mjs
// Não precisa de chave de API: lê a contagem pública da página de cada vídeo.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const ROOTS = ['src/content', 'src/components', 'public/midiaimobiliariapoa'];
const ID_RE = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^"'\s]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/g;
const OUT = 'src/data/youtube-views.json';

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (/\.(md|mdx|astro|ts|json|html)$/.test(entry.name)) yield full;
  }
}

const ids = new Set();
for (const root of ROOTS) {
  for await (const file of walk(root)) {
    for (const m of (await readFile(file, 'utf-8')).matchAll(ID_RE)) ids.add(m[1]);
  }
}

const previous = JSON.parse(await readFile(OUT, 'utf-8').catch(() => '{"videos":{}}'));
const videos = {};
const failed = [];
for (const id of [...ids].sort()) {
  try {
    const res = await fetch(`https://www.youtube.com/watch?v=${id}&hl=en`, {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en' },
    });
    const html = await res.text();
    const views = html.match(/"videoDetails":\{.*?"viewCount":"(\d+)"/)?.[1];
    if (!views) throw new Error('sem contagem');
    videos[id] = Number(views);
  } catch {
    // Vídeo fora do ar ou privado: mantém o último número conhecido, se houver.
    if (previous.videos?.[id]) videos[id] = previous.videos[id];
    failed.push(id);
  }
  await new Promise((r) => setTimeout(r, 300));
}

const total = Object.values(videos).reduce((a, b) => a + b, 0);
await writeFile(
  OUT,
  JSON.stringify({ total, count: Object.keys(videos).length, updatedAt: new Date().toISOString().slice(0, 10), videos }, null, 2) + '\n',
);
console.log(`${Object.keys(videos).length}/${ids.size} vídeos, ${total.toLocaleString('pt-BR')} visualizações`);
if (failed.length) console.log(`Sem contagem nova: ${failed.join(', ')}`);
