# Constela

Constela é um conceito experimental de SaaS para controle pessoal de vínculos, dates, acordos relacionais e cuidado em redes não-monogâmicas e LGBTQIA+.

Este repositório não é um produto final nem uma recomendação clínica, jurídica ou terapêutica. A aplicação é um protótipo navegável para demonstrar uma ideia de interface: uma planilha afetiva em que a pessoa usuária registra como ela se relaciona com cada vínculo.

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
- `Date` é um evento ligado a um ou mais vínculos, não um requisito do vínculo.
- `PolyLink` é uma aresta entre duas pessoas cadastradas, por exemplo amor, crush, cuidado, trio ou polivínculo.
- `PolyLink` tem tipagem própria, como `trio`, `quarteto`, `amor entre vínculos`, `rede de cuidado`, `conexão paralela` ou `polivínculo`.
- `Metamour` representa um nó a distância topológica maior que 1 de `Eu`.
- Metamores aparecem no grafo como nós, mas não são perfis cadastrados. Eles são nós externos ligados aos vínculos diretos.

Em outras palavras: metamor é alguém conectado a uma pessoa que se conecta comigo, mas que não tem conexão direta comigo. No grafo:

```text
Eu -> Lia -> Bia
```

Nesse caso, `Lia` é vínculo direto meu, e `Bia` é minha metamor: um nó do grafo sem perfil próprio. Se `Bia` também tiver uma conexão direta comigo, ela deixa de ser apenas metamor e passa a ser também um vínculo direto com perfil.

Consultas conceituais que a aplicação começa a suportar:

```text
metamores Lia Monteiro
polivínculos
polivínculos tipo rede de cuidado
trios
quartetos
conexões Mika Azevedo
vínculos acordo poliamor
dates Noah Reis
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
