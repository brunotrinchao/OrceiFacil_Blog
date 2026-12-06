# Auditoria da página principal — orceifacil.com.br

> Data: 06/12/2026. Escopo: página principal ao vivo (`https://orceifacil.com.br`,
> fetch em 06/12/2026 ~16:04 UTC) + repo `brunotrinchao/orcei` em `main`
> (`d69fc15e`, Nuxt 4 + Vue 3 + TS) + fluxo visitante → cadastro → 1º
> orçamento → compra de créditos. Nenhum dado foi inventado: cada achado
> cita o arquivo/linha ou o trecho da página ao vivo. Nada foi medido com
> Lighthouse nem com login real — ver "Não verificado" no fim.

## Resumo executivo

A página principal é boa como landing — e é por isso que o Bruno decidiu
que ela (e não o login do app) deve ser o destino dos CTAs do blog. Ela
explica o produto, mostra os preços e repete que o 1º orçamento é grátis
sem cartão. Mas o funil tem um gargalo confirmado em código logo no passo
seguinte: **todo CTA da landing leva ao login do app, e o login é uma
tela de "Bem-vindo de volta!" onde o botão "Entrar com Google" só funciona
depois de marcar um checkbox pequeno de aceite de termos**. Visitante novo
e frio bate nessa parede. Além disso, dois problemas silenciosos: o UTM do
blog morre no salto landing → app (nada repassa os parâmetros), e o JSON-LD
da página anuncia preços que não existem (R$ 15,00 avulso e plano mensal de
R$ 29,90). Os três foram tratados nas PRs desta auditoria ou propostos
abaixo.

## Fluxo mapeado (como está hoje)

1. Blog → CTA com UTM → `orceifacil.com.br/?utm_source=blog-orceifacil…`
2. Landing: hero → dor → features → 3 passos → preços → FAQ → CTA final.
3. Qualquer CTA da landing → `app.orceifacil.com.br/auth/login` **sem UTM**
   (`getAppUrl('/auth/login')` em `app/composables/useAppUrl.ts`).
4. Login: checkbox de termos → "Entrar com Google" → OAuth → `/dashboard`.
5. No app: criar orçamento (1º grátis, segundo o FAQ) → sem créditos →
   compra via Stripe (pacotes de `useCreditPackages.ts`, mesmos da landing).

## Achados por gravidade

### Crítico

**C1. O login é um beco sem saída para visitante novo.**
- `app/pages/auth/login.vue`: título `Bem-vindo de volta!`, subtítulo "Faça
  login para continuar…" — copy de quem já tem conta. Não há "Criar conta",
  "Cadastre-se grátis" nem menção ao 1º orçamento grátis em lugar nenhum da
  página de login.
- `app/composables/pages/useLoginPage.ts` (`onGoogleLoginClick`): se
  `acceptedTerms` for falso, o login é bloqueado com um aviso ("Você precisa
  aceitar os Termos de Uso…"). O botão em `login.vue` fica com
  `opacity-50 cursor-not-allowed` até o checkbox ser marcado — foi exatamente
  isso que o teste ao vivo de 06/12 observou (botão acinzentado).
- O painel da direita, que vende os benefícios ("Seus orçamentos criados em
  segundos com a Poderosa IA"), é `hidden md:flex` — no celular o visitante
  vê só o formulário.
- Consequência: o clique que a landing trabalhou para conseguir morre num
  formulário que pede aceite de termos antes de explicar qualquer coisa.
  **Ação tomada:** destino dos CTAs do blog mudou para a página principal
  (PR #4 do blog). **Proposta (não implementada — decisão de produto):**
  na tela de login, trocar o título para visitante novo ("Crie sua conta
  grátis") quando não há sessão, e/ou pré-marcar o fluxo com o benefício
  ("1º orçamento grátis") ao lado do botão do Google.

**C2. "Comprar N Créditos" leva ao login antes de qualquer checkout.**
- `app/components/landing/LandingPricing.vue`: todos os botões de preço
  ("Comprar 1 Crédito", "Comprar 10 Créditos"…) apontam para
  `getAppUrl('/auth/login')`. Quem decide comprar precisa logar + aceitar
  termos antes de ver o checkout do Stripe — e a seção de preços não ancora
  no 1º orçamento grátis (não diz "comece grátis e pague só depois").
- **Proposta (não implementada):** no botão de preço, levar o visitante
  logado ao checkout e o não-logado ao login com retorno ao checkout
  (`/auth/login?redirect=/planos` ou equivalente) e um microcopy "1º
  orçamento grátis — pague só quando precisar de mais".

### Alto

**A1. O UTM do blog morre no salto landing → app.**
- `app/composables/useAppUrl.ts`: `getAppUrl()` monta
  `${base}${cleanPath}` sem repassar nenhum parâmetro da URL atual. Ou
  seja: o clique do blog chega à landing com
  `utm_campaign=monetizacao-automatica`, mas o clique seguinte (landing →
  app) perde a origem — a medição para no meio do funil.
- **Ação tomada:** PR no repo `orcei` (branch
  `fix/utm-passthrough-e-jsonld`): `getAppUrl()` passa a repassar
  `utm_source/medium/campaign/content/term` da URL atual para o link do
  app. Não muda o fluxo de compra (só acrescenta query params ignorados
  por auth/checkout).

**A2. JSON-LD anuncia preços que não existem.**
- `app/composables/pages/useLandingPage.ts` (bloco `Product` /
  `AggregateOffer`): `lowPrice: '0.00'`, `highPrice: '29.90'`,
  `offerCount: '3'`, com ofertas "Plano Avulso — Créditos de IA" por
  **R$ 15,00** e "Plano Profissional Mensal" por **R$ 29,90**.
- O catálogo real (Stripe, confirmado em 04/12 e em
  `app/composables/useCreditPackages.ts`) é: Avulso R$ 5,99 (1 crédito),
  Starter R$ 29,00 (10), Profissional R$ 69,00 (30), Agência R$ 149,00
  (100) — tudo one-time, **sem mensalidade e sem plano de R$ 29,90**.
- Risco: rich result errado no Google e desconfiança de quem compara o
  preço anunciado com o preço real.
- **Ação tomada:** corrigido na mesma PR do repo `orcei` (ofertas reais:
  grátis R$ 0,00 + 4 pacotes; `highPrice: '149.00'`, `offerCount: '5'`).
  Só metadados — nenhum comportamento muda.

**A3. Zero prova social com nome e rosto.**
- `app/pages/index.vue`: `<LandingTestimonials />` está **comentado**.
  A única "prova" são 3 números em `LandingStats.vue` — "2.400+
  Orçamentos Criados", "< 2 min Tempo Médio", "98% Satisfação Geral" —
  sem fonte, data ou base no código. A CTA final fala em "centenas de
  profissionais autônomos", número que não casa com nenhuma fonte
  verificável no repo.
- **Proposta (não implementada — precisa de depoimentos reais do Bruno):**
  reativar `LandingTestimonials` com 3 depoimentos reais (nome, segmento,
  resultado) ou, no mínimo, trocar os números por dados com lastro
  ("2.400+ orçamentos criados até Nov/2026" — só se o número for real).

### Médio

**M1. O H1 ao vivo não é o H1 do código — e não dá para mudar por PR.**
- Ao vivo o H1 é "Orçamentos que fecham negócios." (fetch 06/12). No
  código, o fallback em `useLandingPage.ts` é "Gere seu primeiro orçamento
  profissional grátis em 2 minutos." — o título real vem do banco, via
  `/api/system/status` (`landingPage.heroTitle`).
- O H1 ao vivo é vago: não diz "grátis", não diz tempo, não diz público.
  **Para o Bruno:** a troca do H1 é no painel/admin (ou no dado de
  `landingPage`), não em código. Sugestão: usar o próprio fallback do
  código, que é mais específico e vende o grátis.

**M2. No celular, o header não tem CTA.**
- `app/layouts/landing.vue`: o botão "Entrar" é `hidden sm:inline-flex` —
  em telas pequenas só existe o menu hambúrguer, e dentro dele só "Entrar"
  também. Visitante mobile precisa de 2 toques para qualquer ação, e o
  primeiro CTA visível é só o do hero.
- **Proposta:** mostrar um CTA compacto ("Começar grátis") no header
  mobile, ou um CTA fixo no rodapé da tela.

**M3. O rodapé da landing não converte nada.**
- `app/layouts/landing.vue` (footer): só logo, descrição, Termos/
  Privacidade e "Voltar ao topo". Nenhum link para preços, nenhum CTA,
  nenhum contato ou rede social. Fim de página desperdiçado.

**M4. A landing não explica o que acontece depois do 1º orçamento grátis.**
- O FAQ repete "primeiro orçamento 100% grátis, sem cartão", mas nenhuma
  seção diz quantos créditos o grátis inclui nem quando o visitante
  precisa pagar (é 1 orçamento? 1 crédito? por tempo?). É um gap de
  expectativa no momento da decisão.
- **Para o Bruno:** confirmar a regra do grátis no app e escrever 1 linha
  na landing ("1º orçamento grátis — depois, créditos a partir de R$ 5,99,
  sem mensalidade").

### Baixo

**B1. "Gere 1 Orçamentos ou Relatórios" (erro de concordância no texto ao
vivo da seção de preços).**
- Origem: as features vêm dos produtos no Stripe, mapeadas em
  `useCreditPackages.ts` a partir de `/api/stripe/plans` (o fallback do
  código está certo: "Gere 1 Orçamento ou Relatório IA"). Correção é no
  painel do Stripe, não no código.

**B2. Sitemap desatualizado.**
- `nuxt.config.ts` (`sitemap.urls`): `lastmod: '2026-07-09'` e só 4 URLs
  (`/`, `/planos`, `/privacy`, `/terms`). As rotas privadas estão
  corretamente excluídas.

**B3. `sameAs` do JSON-LD aponta perfis não confirmados.**
- `useLandingPage.ts`: `https://www.instagram.com/orceifacil` e
  `https://www.linkedin.com/company/orceifacil`. O Instagram ainda não foi
  criado (pendente do Bruno) e a company page do LinkedIn não foi
  verificada — os links podem levar a perfil inexistente/404.

## O que é bom (e deve ser mantido)

- SEO técnico: `useSeoMeta` completo (title/OG/Twitter), canonical,
  JSON-LD `Organization` + `WebSite` + `WebApplication` + `FAQPage`,
  `robots: index, follow`, `lang="pt-BR"`, sitemap excluindo rotas
  privadas (`/dashboard/**`, `/auth/**`, `/api/**`, `/p/**`).
- FAQ com 7 objeções reais e respostas diretas (`LandingFAQ.vue`).
- Copy de dor bem escrita (3 dores: processo lento, zero visibilidade,
  insegurança no preço) e diferencial claro nos preços ("Créditos
  vitalícios, sem mensalidade").
- Landing com ISR de 300 s (`nuxt.config.ts`), headers de segurança
  (HSTS, CSP, `X-Frame-Options`) e foco em acessibilidade (WCAG AA).

## O que foi alterado por esta auditoria

- **Blog (PR #4, branch `redirecionar-cta-pagina-principal`):** todos os
  CTAs principais passam a apontar para `orceifacil.com.br` com UTM
  (`utils/appLinks.ts` → `siteLink()`; `CtaBanner`, `AppHeader`,
  `AppFooter`, 2 calculadoras, `ensure-cta.mjs` com migração do bloco
  antigo). Exceção: link secundário "direto no app" no hub de ferramentas
  e no pack (leitor que já conhece o produto).
- **App/site (PR no repo `orcei`, branch `fix/utm-passthrough-e-jsonld`):**
  `useAppUrl()` repassa `utm_*` para o app; JSON-LD de ofertas corrigido
  para o catálogo real do Stripe. Nada no fluxo de compra muda.

## Não verificado nesta auditoria

- Performance real (Lighthouse / Core Web Vitals) e peso do vídeo do hero
  (`/videos/orceifacil-create-proposal-ia.mp4`, autoplay + loop) — subagente
  sem navegador; medir no PageSpeed antes de otimizar.
- Fluxo OAuth do Google e checkout Stripe de ponta a ponta (nenhum login
  ou compra foi testado; o botão do Google não foi clicado).
- Analytics reais (cliques, cadastros, conversão) — medir por
  `utm_campaign=monetizacao-automatica` após o merge das duas PRs.
- A duplicidade aparente do FAQ no texto extraído da página ao vivo é o
  JSON-LD `FAQPage` renderizado como texto pelo extrator, não uma seção
  duplicada — `LandingFAQ.vue` renderiza o FAQ uma única vez.

## Pendente — só o Bruno pode fazer

1. Fazer merge das duas PRs (blog #4 e `orcei` `fix/utm-passthrough-e-jsonld`)
   e conferir o preview no Vercel (build não foi rodado localmente — ver
   PRs).
2. Ligar o passo `node scripts/ensure-cta.mjs` no workflow do blog
   (a API devolve 403 para `.github/workflows/*` — edição no site do
   GitHub, após `Generate Today's Posts`).
3. Decidir sobre C1/C2/M2/M3 (copy do login, retorno ao checkout, CTA no
   header mobile, CTA no rodapé) — são decisões de produto/copy, não
   foram implementadas de propósito.
4. Trocar o H1 ao vivo (M1) no admin/BD, e corrigir o texto "Gere 1
   Orçamentos" (B1) no painel do Stripe.
5. Criar o Instagram `@orceifacil` (o `sameAs` do JSON-LD já aponta para
   ele) e confirmar a company page do LinkedIn (B3).
6. Fornecer depoimentos reais para reativar `LandingTestimonials` (A3).
