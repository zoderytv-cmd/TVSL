# Nexus SL Smart TV

Central de Entretenimento Smart TV 16:9 projetada para rodar em **Media-on-a-Prim (MOAP)** dentro do Second Life, com tema Android TV, suporte bilíngue (PT-BR / EN) e hospedagem 100% estática.

## Desenvolvimento Local

```bash
npm install
npm run dev
```

## Build de Produção

```bash
npm run build
```

Os arquivos prontos para publicação são gerados na pasta `dist/`.

## Publicação na Netlify

1. Conecte seu repositório do GitHub na **Netlify** (ou arraste a pasta `dist/` após rodar `npm run build`).
2. O arquivo `netlify.toml` já configura automaticamente:
   - Comando de build: `npm run build`
   - Pasta publicada: `dist`
   - Redirecionamento SPA (`/* -> /index.html`) e cache otimizado para ativos.

## Publicação no GitHub Pages

1. Suba o projeto para um repositório no **GitHub** (branch `main` ou `master`).
2. No GitHub, acesse **Settings → Pages → Build and deployment → Source** e selecione **GitHub Actions**.
3. O workflow em `.github/workflows/deploy-pages.yml` compila e publica o site automaticamente a cada push.
