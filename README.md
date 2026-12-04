# OrceiFacil_Blog

Blog do OrceiFácil — https://blog.orceifacil.com.br

Nuxt 3 + Nuxt Content, deploy na Vercel. Posts em Markdown em `content/posts/`, gerados por IA a partir dos tópicos em `content/topics.json`.

## Publicação automática — 1 post por dia

- Workflow `.github/workflows/generate-post.yml`: todo dia às 11:17 UTC (08:17 BRT), gera **1 post** com Gemini (`scripts/generate.mjs`, fallback Cloudflare Workers AI), commita, faz build e deploy na Vercel.
- A fila de tópicos é `content/topics.json` (223 tópicos: 43 já publicados em set/2026 + 180 novos).
- O gerador publica em **rodízio por categoria, na ordem do arquivo, sem sorteio** — por isso existe um calendário real:
  - **Calendário editorial: `docs/calendario-editorial.md` — 180 posts, 1/dia, de 05/12/2026 a 02/06/2027.**
- Se a fila acabar, o job **falha** (exit 1) em vez de sair em silêncio — foi assim que o blog ficou 79 dias parado em 2026 sem ninguém perceber.

## Qualidade — a validação bloqueia, não só avisa

`scripts/validate.mjs` reprova (e o gerador aborta) posts com:

- descrição placeholder do gerador (ex.: "Resumo introdutório completo de 2 parágrafos", texto começando com `##`);
- menos de 800 palavras, sem FAQ (mín. 2) ou sem CTA para orceifacil.com.br;
- título com afirmação numérica sem fonte (ex.: "3x mais vendas");
- slug duplicado ou com acento.

## Desenvolvimento

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de produção (Nuxt + Vercel)
npm run generate-posts   # gera os posts do dia (precisa de GEMINI_API_KEY no .env)
```

Variáveis: ver `.env.example` (`NUXT_PUBLIC_SITE_URL`, `GEMINI_API_KEY`, `POSTS_PER_DAY=1`, `TIMEZONE=America/Sao_Paulo`).

## Compartilhamento e visualizações

- Cada post tem botão **Compartilhar** (Web Share API nativa no celular; copiar link, WhatsApp e X no desktop).
- O contador de visualizações usa **Upstash Redis (key-value serverless, gratuito)** — sem banco de dados tradicional: `GET/POST /api/views/<slug>`, 1 contagem por sessão, só no navegador. Sem `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN` na Vercel, o contador só não aparece. Passo a passo em `docs/contador-e-compartilhamento.md`.
