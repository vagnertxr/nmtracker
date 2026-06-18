# Constela

Este repositório é um protótipo técnico destinado a estudar e demonstrar um modelo de dados em formato de grafo para representar vínculos pessoais, acordos relacionais e eventos temporais (dates). O objetivo principal é explorar representações simples e pesquisáveis de redes afetivas, suas invariantes topológicas e como visualizá-las de forma legível em interfaces client-side.

Pontos técnicos principais:

- Modelo: grafo dirigido com nós tipados e arestas tipadas. Nós principais: `Eu` (raiz), `Pessoa` (vínculo direto), `Metamour` (pessoa sem perfil completo). Arestas: `direct` (Eu → Pessoa), `polyLink` (Pessoa ↔ Pessoa), `metamour` (Pessoa → Metamour) e `date` (Pessoa → Evento).
- Semântica: `PolyLink` carrega metadados (tipo de relação, contexto, tipologia estrutural como `trio`/`quarteto`/`rede de cuidado`) permitindo consultas por padrão topológico e por atributos de aresta.
- Arestas são mutáveis: vínculos, polivínculos, dates e relações com metamores podem entrar, mudar ou sair do grafo conforme os acordos mudam.
- Persistência: atualmente data é mantida em `localStorage` (modelo de protótipo). Não há backend nem sincronização; o repositório contém código e scripts para gerar um bundle estático com Vite.
- Consultas: o protótipo usa um subconjunto simplificado de Cypher para consultar nós, arestas e atributos.
- Visualização: a interface usa um layout de força (d3-force) para posicionamento e SVG para renderização de nós/arestas com foco em legibilidade.

Leia a seção **Conceito** para a explicação em linguagem de produto e os casos de uso amigáveis; a parte acima resume as decisões técnicas e de modelagem investigadas por este protótipo.

## Conceito

- A pessoa usuária é o centro do polículo.
- Cada perfil representa um vínculo cadastrado pela própria pessoa usuária.
- O grafo mostra tipos de conexão comigo e acordos relacionais.
- O mock inclui relações entre pessoas cadastradas: trios, amores entre afetos, rede de cuidado e polivínculos.
- A agenda permite criar, editar e apagar dates.
- A área Vínculos permite criar, editar e apagar pessoas cadastradas.
- Cada vínculo permite registrar metamores conhecidos em formato `Nome: contexto; Outro nome: contexto`.
- A home permite exportar/importar um JSON para backup pessoal.
- Os textos citam referências culturais e teóricas de forma breve, sem reproduzir trechos longos.

## Estudo de Grafo

Internamente, o Constela pode ser lido como um estudo de banco de dados de grafos.

- `Eu` é o nó raiz da rede pessoal.
- Cada pessoa cadastrada em Vínculos é um nó com uma aresta direta saindo de `Eu`.
- `Date` é um evento separado ligado a um vínculo por uma aresta `date`; na visualização de consulta ele aparece como nó-evento, não como pessoa.
- `PolyLink` é uma aresta entre duas pessoas cadastradas, por exemplo amor, crush, cuidado, trio ou polivínculo.
- `PolyLink` tem tipagem própria, como `trio`, `quarteto`, `amor entre vínculos`, `rede de cuidado`, `conexão paralela` ou `polivínculo`.
- Arestas são dados mutáveis: ao criar, editar ou apagar vínculos, dates, metamores e polivínculos, o conjunto de arestas derivado também muda.
- `Metamour` representa uma pessoa a distância topológica maior que 1 de `Eu`.
- Metamores aparecem no grafo como nós de pessoa, mas não são perfis cadastrados enquanto forem apenas vínculos de vínculos.

Em outras palavras: metamor é alguém conectado a uma pessoa que se conecta comigo, mas que não tem conexão direta comigo. No grafo:

```text
Eu -> Lia -> Bia
```

Nesse caso, `Lia` é vínculo direto meu, e `Bia` é minha metamor: um nó do grafo sem perfil próprio. Se `Bia` também tiver uma conexão direta comigo, ela deixa de ser apenas metamor e passa a ser também um vínculo direto com perfil.

Consultas conceituais usam um Cypher simplificado:

```text
MATCH (n)
MATCH (n) WHERE n.kind = "metamour"
MATCH (n) WHERE n.profileEligible = false
MATCH ()-[r]->()
MATCH ()-[r]->() WHERE r.kind = "poly"
MATCH ()-[r]->() WHERE r.polyType = "trio"
MATCH ()-[r]->() WHERE r.source = "Lia"
```

## Stack

- Vite
- React
- TypeScript
- CSS sem framework
- Lucide React para ícones

## Desenvolvimento local

```bash
npm install
npm run dev
```

Servidor local padrão:

```text
http://localhost:5173/
```

## Validação

```bash
npm run lint
npm run build
npm run release:local
npm audit
```

## Uso local para Windows e Linux

O release local gera uma cópia estática do app com caminhos relativos, pensada para abrir direto pelo `index.html` depois de baixar e extrair.

```bash
npm run release:local
```

Artefatos gerados:

- `release/constela-local-windows.zip`
- `release/constela-local-linux.tar.gz`

Como usar:

- Windows: extraia o `.zip` e dê dois cliques em `constela-local/index.html`.
- Linux: extraia o `.tar.gz` e abra `constela-local/index.html` no navegador.

Os registros ficam no `localStorage` do navegador usado. Para backup, use `Baixar meus dados`; para restaurar ou migrar, use `Importar dados`.

## GitHub Pages

O projeto está preparado para deploy por GitHub Actions em GitHub Pages.

1. No GitHub, abra `Settings` > `Pages`.
2. Em `Build and deployment`, selecione `GitHub Actions`.
3. Faça push para a branch `main`.
4. O workflow `.github/workflows/deploy.yml` instala dependências, roda lint, gera o build e publica `dist/`.
5. O mesmo workflow também gera artefatos locais para download em Windows/Linux.

O Vite usa `base: /nmtracker/` apenas quando o build roda com `GITHUB_PAGES=true`, mantendo o desenvolvimento local em `/`.

## Dados mockados e licenças

Os nomes, perfis, acordos e descrições são fictícios e foram criados para testar a experiência do conceito.

As imagens de perfil dos mockups usam DiceBear `thumbs`, estilo listado como CC0 1.0 pela documentação da DiceBear. Isso evita uso de fotos reais de pessoas no release público do conceito.

Durante a revisão, fotos da Unsplash foram consideradas. A licença da Unsplash permite uso gratuito em projetos pessoais e comerciais sem permissão ou atribuição obrigatória, mas fotos com pessoas reais podem criar risco de aparência de endosso. Por isso, os mockups públicos foram trocados por avatares gerados.

Referências:

- Unsplash License: https://unsplash.com/license
- Unsplash personal/commercial projects: https://help.unsplash.com/en/articles/2612315-can-i-use-unsplash-images-for-personal-or-commercial-projects
- DiceBear licenses: https://www.dicebear.com/licenses/
- DiceBear `thumbs` style: https://www.dicebear.com/styles/thumbs/

## Status

Protótipo conceitual para demonstração. Há persistência local no navegador e exportação/importação JSON, mas ainda não há autenticação, backend, criptografia, permissões de privacidade ou auditoria de segurança de produto.
