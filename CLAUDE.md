# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Site thneppel.com.br (portfólio, blog, páginas legais e landing pages) em Astro 7, EN e PT-BR. Contexto da marca em `D:\PROJECTS\THNEPPEL\CLAUDE.md`. O `README.md` tem a tabela completa de endereços que precisam continuar funcionando.

## Comandos

```powershell
npm install
npx astro dev --background        # http://localhost:4321; parar com: npx astro dev stop (status/logs também existem)
npm run build                     # gera dist/
npm run preview                   # serve dist/ para conferir
node scripts/youtube-views.mjs    # atualiza src/data/youtube-views.json (total de views usado na página Sobre)
```

Não há testes nem linter. A verificação é `npm run build` sem erros (o schema das coleções valida o frontmatter) e conferir no `dev`.

## Publicação

Push na `main` publica o site: `.github/workflows/deploy.yml` roda `npm ci && npm run build` e publica `dist/` na branch `pages` (GitHub Pages, com `CNAME`). Commit na `main` é deploy em produção.

## Arquitetura

- **Idiomas:** inglês na raiz, português em `/pt-br/` (`i18n` em `astro.config.mjs`, `trailingSlash: 'always'`). Cada rota existe duas vezes em `src/pages/` e `src/pages/pt-br/`, mas esses arquivos são finos: só chamam um componente em `src/components/` (ex.: `AboutPage`, `ProjectPage`, `blog/PostPage`). Mudança de layout vai no componente; uma página nova precisa do arquivo nos dois lados.
- **Textos fixos da interface** ficam em `src/i18n/ui.ts` (`t(locale, key)`, `localePath`, `alternatePath`), sempre com EN e PT-BR.
- **Conteúdo** (`src/content.config.ts`), sempre um arquivo por idioma na pasta do item, com imagens ao lado:
  - `projects/<slug>/en.md` e `pt-br.md`: o slug é o endereço (`/<slug>/`). `group` define a aba da home (`product` vai para o destaque, fora da grade), `order` ordena, `link` faz o card abrir um site externo (sem página própria), `media[].featured` marca os Destaques da home (9 no total, grade 3x3).
  - `posts/<slug>/en.md` e `pt-br.md`: endereço `/blog/posts/<ano>/<slug>/`; `draft: true` esconde.
  - `legal/<página>/en.md` e `pt-br.md`.
- `src/lib/`: acesso às coleções (`projects.ts`, `posts.ts`), RSS e o parser de links do YouTube (`youtube.ts`, aceita youtu.be, watch, shorts, embed, live).
- **Abertura (hero):** animações em `src/scripts/` (three.js). A página `/lab/hero/` existe só no `dev` (integração `hero-lab`) e grava a escolha em `src/data/hero.json`.
- **Integrações** (`integrations/`):
  - `site-files.mjs` gera no fim da build `sitemap.xml`, `robots.txt` e os endereços antigos de sitemap e RSS do Hugo.
  - `public-index.mjs` faz o `dev` servir landing pages estáticas de `public/<pasta>/index.html` (ex.: `public/midiaimobiliariapoa/`, que é HTML à parte, só em PT).
  - `markdown-figure.mjs`: `![alt](foto.jpg "Legenda")` vira `<figure>` com `<figcaption>`.
- **Endereços antigos** (do site em Hugo): redirecionamentos em `redirects` no `astro.config.mjs`. Ao mudar ou remover uma página, mantenha um redirecionamento.
