# Galeria NASA

Explorador de fotografia espacial construído com **React 19.3.1** e **TypeScript**, consumindo a **NASA Image and Video Library API** (API pública gratuita e sem necessidade de chave).

![Captura de tela da Galeria NASA](docs/screenshot.png)

## Funcionalidades

- **Exploração do acervo real da NASA** via `https://images-api.nasa.gov/search` com paginação.
- **Missões curadas em destaque**: atalhos rápidos para *Apollo 11*, *James Webb*, *Marte*, *Saturno*, *ISS* e *Nebulosas*.
- **Busca com debounce (350 ms)** e **filtro por intervalo de anos**, incluindo atalhos históricos (Era Apollo, Era Hubble e Era Webb).
- **Modal Lightbox em alta resolução** com descrição completa, data de registro, centro NASA, fotógrafo/crédito, NASA ID, palavras-chave e link direto ao acervo oficial.
- **Minha Coleção Espacial** persistida em `localStorage`, com contagem em tempo real e remoção individual ou total.
- **Tratamento completo de estados**: esqueletos de carregamento, banner de erro com botão de nova tentativa e estado vazio orientativo.

## Stack

- **React 19.3.1** + **TypeScript 5.9** (modo estrito)
- **Vite 8**
- **Vitest 5** + **Testing Library** + **jsdom** (31 testes unitários e de componente com `fetch` mockado)
- **Oxlint** (`--deny-warnings`)
- **GitHub Actions** (CI em Node 22: lint, testes e build)

## Estrutura de pastas

```text
src/
├── components/
│   ├── Header.tsx
│   ├── ImageCard.tsx
│   ├── LightboxModal.tsx
│   ├── SearchControls.tsx
│   └── StateFeedback.tsx
├── constants/
│   └── missions.ts
├── hooks/
│   ├── useDebounce.ts
│   └── useSpaceCollection.ts
├── services/
│   └── nasaApi.ts
├── test/
│   └── setup.ts
├── types/
│   └── nasa.ts
├── App.tsx
├── index.css
└── main.tsx
```

## Como executar localmente

```bash
# Instalar dependências
npm install

# Rodar em modo desenvolvimento
npm run dev

# Executar linter
npm run lint

# Executar testes unitários e de componente
npm test

# Gerar build de produção
npm run build
```

## API pública utilizada

- **NASA Image and Video Library API** — `https://images-api.nasa.gov/search` (sem necessidade de API key).
