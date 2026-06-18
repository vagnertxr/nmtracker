# Constela Agent Guide

## Product

Constela is a web-first SaaS prototype for tracking dates, bonds, agreements, and care routines in non-monogamous and LGBTQIA+ networks. The product language should stay warm, consent-forward, colorful, and minimal.

Internally, treat this service as a graph database study. People, metamours, dates, agreements, and polylinks are domain entities connected by typed, mutable edges. UI fields may look like a spreadsheet, but modeling decisions should preserve graph semantics.

Metamour definition: a metamour is a person node at topological distance greater than 1 from `Eu`; it is connected to someone who is directly connected to the user, but does not itself have a direct edge to the user. In this prototype, metamours are person nodes without full profiles. If that person also has a direct edge to the user, model them as a direct bond with a profile too, not only as a metamour.

## Stack

- Vite + React + TypeScript for fast local development, mobile-friendly web distribution, and easy static release builds.
- CSS lives in `src/styles.css`; keep the interface dense enough to feel like a spreadsheet, but polished enough for young consumer SaaS.
- Mock data and UI pages currently live in `src/App.tsx`; extract data only when the app gains persistence or API boundaries.

## Commands

- `npm run dev` starts the local debug server.
- `npm run build` type-checks and creates the release bundle in `dist/`.
- `npm run preview` serves the release bundle locally.
- `npm run lint` checks the TypeScript/React code.

## Product Rules

- Preserve explicit fields for consent, boundaries, sexual health, communication cadence, relationship style, and chosen-family context.
- Preserve metamour tracking for each bond; the editable format should represent nodes beyond direct user bonds, for example `Nome | tipo | contexto > Outro | tipo | contexto`.
- Preserve typed relationships between people the user dates. These `polyLinks` represent mutable edges such as love, care, crushes, trios, and poly-bonds among registered people. Edges should be allowed to enter, change, or leave the graph as agreements change.
- Keep poly-bond typing distinct from ordinary connection typing. `polyType` should describe the graph structure (`trio`, `quarteto`, `amor entre vínculos`, `rede de cuidado`, `conexão paralela`, `polivínculo`), while `connectionType` describes the affective/relational tone of that edge.
- Query mode should use the simplified Cypher subset documented in the UI: `MATCH (n)`, `MATCH (n) WHERE n.attr = "value"`, `MATCH ()-[r]->()`, and `MATCH ()-[r]->() WHERE r.attr = "value"`.
- Prefer Portuguese UI copy unless a user asks otherwise.
- Use accents in product/UI copy. Mock data may be looser during testing, but visible navigation, headings, labels, and commands should read as polished Portuguese.
- Keep citations short and paraphrased. Do not paste long excerpts from authors.
- Use inclusive language and avoid gamifying people as prizes or collectables.
- Visual direction: modern, colorful, minimal, with multiple color families. Avoid making the product feel like a dating marketplace.
- The main routes are state-driven pages: Início, Vínculos, Agenda, Polículo, Perfis, and Acordos.
- The user-facing route formerly called Mapa should be labeled Vínculos.
- Public mock profile images should use generated avatars with clear licensing, currently DiceBear `thumbs`/CC0, rather than photos of real people.
- The home page and README must state that this is a concept prototype, not a finished product.
- Local personal-use releases are generated with `npm run release:local`, using `LOCAL_RELEASE=true` so assets work from `index.html`.

## Release Notes

The current release target is a static web app. Run `npm run build`, then deploy `dist/` to any static host such as Vercel, Netlify, Cloudflare Pages, or an object-storage CDN.
