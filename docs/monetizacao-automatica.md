# Monetização automática — Blog OrceiFácil → OrceiFácil

> Status: PR #3 merged (4408b8d, 06/12/2026). Redirecionamento dos CTAs para
> a página principal na PR #4 — ver § 6.
> Custo: R$ 0 — só usa o que já existe (blog no ar, Vercel, Stripe do app).

## 1. Auditoria do funil (06/12/2026)

Verificado no repo (main `8c4e7d2`) e no site ao vivo (blog.orceifacil.com.br):

| Etapa | O que existia | Perda encontrada |
|---|---|---|
| Post | `CtaBanner` no fim de todo post + box "Sobre a Redação" | O banner existia, mas o link era `https://orceifacil.com.br` **sem UTM** — clique não era medível por origem |
| Header / rodapé | Botões "Criar Orçamento Grátis" | Mesmo problema: sem UTM, e o rodapé não linkava as ferramentas |
| Conteúdo do post | Validador exige ≥ 1 menção a `orceifacil.com.br` | O gerador pede "2 CTAs" ao modelo, mas o texto varia: link sem UTM, só institucional, ou só no fim. Nada determinístico |
| Ferramentas | Nenhuma página de ferramenta | Zero captura de busca de alta intenção ("calculadora quanto cobrar", "margem de lucro orçamento") |
| Isca / produto | Nenhum | Nada para baixar, nada para vender depois, nenhum motivo para o leitor voltar |
| App | `app.orceifacil.com.br` no ar (tela de login) | **Atenção:** o destino do CTA é uma tela de login. Se não houver link visível de "criar conta" nela, o visitante novo trava. Verificar antes de comemorar cliques (ver § 5) |

O post de 06/12 ("Quanto cobrar por instalação de tomada USB e carregador veicular em 2027") tinha 3 menções a `orceifacil.com.br` e **0** links para o app.

## 2. O que foi construído nesta PR

### CTA global com UTM (vale para todos os posts, antigos e novos)

- `utils/appLinks.ts` — fonte única: `appLink(medium, content)` gera
  `https://app.orceifacil.com.br/?utm_source=blog-orceifacil&utm_medium=<origem>&utm_campaign=monetizacao-automatica&utm_content=<detalhe>`.
- `components/CtaBanner.vue` — o banner do fim de todo post e da home agora aponta para o app com UTM (`post-banner` / `home-banner`). Aceita `href` para sobrescrever.
- `components/AppHeader.vue` — botões desktop/mobile com UTM (`header`); menu ganhou links para Ferramentas e Modelos.
- `components/AppFooter.vue` — CTA do rodapé e links da plataforma com UTM (`footer`); rodapé agora linka as ferramentas e o pack.

### Ferramentas gratuitas (páginas reais, funcionais, em PT-BR)

- `/ferramentas/` — hub das ferramentas.
- `/ferramentas/calculadora-quanto-cobrar/` — horas, valor da hora, materiais, deslocamento, outros custos e margem → preço sugerido, lucro e preço/hora. SEO + FAQ com schema.
- `/ferramentas/calculadora-margem-lucro/` — preço cobrado e custos → lucro em R$, margem %, diagnóstico (prejuízo / apertada / saudável) e preço mínimo para 30% de margem. SEO + FAQ com schema.
- Todas com `useSeoMeta`, canonical e JSON-LD, no mesmo padrão visual do blog (`btn-primary`, `badge-category`, cores da marca). Sem backend, sem cadastro.

### Lead magnet / produto digital (pronto, sem custo)

- `/materiais/pack-modelos-orcamento/` — landing do pack.
- `public/materiais/pack-modelos-de-orcamento.md` — 5 modelos prontos para copiar e colar (elétrica, hidráulica, pintura, reforma por etapas, manutenção mensal) + checklist de precificação.
- `public/materiais/planilha-precificacao.csv` — planilha de precificação com exemplo preenchido (abre no Excel/Google Planilhas, separador `;`).
- Download direto, sem cadastro — não existe backend de captura de e-mail no blog hoje; a captura é um passo futuro (ver § 5).

### Garantia para os próximos posts

- `scripts/ensure-cta.mjs` — idempotente: acrescenta o bloco padrão de CTA (app com UTM + links para a calculadora e o pack) ao fim de todo post em `content/posts/*.md` que ainda não linka o app. `node scripts/ensure-cta.mjs --check` só lista os faltantes (para CI).
- ~~O post de 06/12 já recebeu o bloco nesta PR (prova do mecanismo).~~
  **Correção (06/12/2026, auditoria da página principal):** conferido em
  `main` (4408b8d), o post de 06/12 **não** contém o bloco de CTA — o
  script foi criado, mas nunca executado. O mecanismo passa a valer quando
  o passo `node scripts/ensure-cta.mjs` for ligado ao workflow (ver § 3);
  o banner renderizado já cobre todos os posts enquanto isso.
- **Não foi editado `scripts/generate.mjs` de propósito:** é um arquivo de 36 KB / 1.580 linhas, coração da automação diária. Reescrevê-lo por API para trocar 2 linhas do prompt teria risco alto de corromper o pipeline. O CTA dos posts está garantido por duas camadas independentes (banner renderizado + `ensure-cta.mjs`).

## 3. Como ligar o `ensure-cta` na automação diária (1 passo, 2 minutos)

O workflow `.github/workflows/generate-post.yml` não pode ser editado pela integração do GitHub (a API devolve 403 para `.github/workflows/*`). Adicionar no site do GitHub, logo após o passo `Generate Today's Posts`:

```yaml
      - name: Garantir CTA do app nos posts
        run: node scripts/ensure-cta.mjs
```

O passo seguinte (`Commit and Push`) já commita `content/posts`, então o CTA entra no mesmo commit do post do dia. Sem esse passo, o CTA continua garantido pelo banner da página — o script só padroniza o CTA dentro do texto.

## 4. Como medir (sem nenhuma ferramenta nova)

- **Cliques no app:** filtrar no analytics por `utm_campaign=monetizacao-automatica` (o blog já tem GTM `GTM-PDLCTT2M` e Vercel Analytics). Comparar `utm_medium`: `post-banner`, `header`, `footer`, `calculadora-quanto-cobrar`, `calculadora-margem-lucro`, `lead-magnet`, `post-conteudo`.
- **Tráfego das ferramentas:** Search Console / Analytics nas URLs `/ferramentas/*` e `/materiais/*`.
- **Conversão final:** cadastros e créditos vendidos no Stripe do app (já existente). O blog não vende nada direto — ele entrega o clique medido.
- **Expectativa honesta:** sem tráfego novo, o ganho é zero. O dinheiro começa quando as ferramentas e os posts diários rankearem (semanas a meses). Não há promessa de valor.

## 5. Pendente — só o Bruno pode fazer

1. **Verificar a tela de login do app** (`app.orceifacil.com.br`): confirmar que um visitante novo encontra "Criar conta" facilmente. Se não houver, o CTA desta PR leva o clique a um beco sem saída — nesse caso o destino deve voltar para `orceifacil.com.br` (que explica o produto) até o app ter cadastro visível. **Resolvido em 06/12/2026 (ver § 6 e `docs/auditoria-pagina-principal.md`):** o login é Google OAuth, mas o botão só funciona depois de marcar o aceite de termos e o título é "Bem-vindo de volta!" — ou seja, o beco sem saída foi confirmado em código, e o destino mudou para a página principal.
2. **Ligar o `ensure-cta` no workflow** (ver § 3) — edição no site do GitHub.
3. **Criar a conta do Instagram @orceifacil** — ver `docs/social/kit-instagram-orceifacil.md`. Exige e-mail/telefone e verificação do Bruno; nada foi publicado.
4. **Quando houver tráfego/venda:** criar conta de recebimento (AdSense, afiliados ou plataforma de produto digital) com CPF/banco dele. Nada foi criado nesta PR.
5. **Futuro (não nesta PR):** captura de e-mail no download do pack, página de vendas do pack como produto pago, e teste A/B do destino do CTA (app vs. site institucional). **Atualização 06/12/2026:** o Bruno decidiu pelo site institucional como destino padrão (ver § 6); o link secundário "direto no app" mantido no hub e no pack deixa a comparação app vs. site mensurável pelo `utm_medium`.

## 6. Redirecionamento para a página principal (06/12/2026)

Decisão do Bruno: o destino de conversão do blog passa a ser a **página principal https://orceifacil.com.br/**, não mais o app. Motivo, confirmado na auditoria (`docs/auditoria-pagina-principal.md`): a página principal explica o produto, mostra os preços e o 1º orçamento grátis sem cartão; o app abre na tela de login ("Bem-vindo de volta!"), onde o botão "Entrar com Google" só funciona depois de marcar o aceite de termos — fricção para visitante novo e frio. O teste de R$ 50 no Meta, quando acontecer, também vai mandar para a página principal (gasto pausado por enquanto — nenhuma campanha deve ser criada até o Bruno dizer).

### O que mudou (PR #4, branch `redirecionar-cta-pagina-principal`)

- `utils/appLinks.ts` — nova fonte única: `siteLink(medium, content, path?)` gera `https://orceifacil.com.br{path}/?utm_source=blog-orceifacil&utm_medium=<origem>&utm_campaign=monetizacao-automatica&utm_content=<detalhe>`. `appLink()` continua existindo só para o link secundário "direto no app".
- `components/CtaBanner.vue`, `components/AppHeader.vue`, `components/AppFooter.vue` — CTAs principais passam a usar `siteLink`. No rodapé, o link "Planos & Preços" também ganhou UTM (`footer-planos`); Privacidade/Termos continuam sem UTM (links legais).
- `pages/ferramentas/calculadora-quanto-cobrar.vue` e `pages/ferramentas/calculadora-margem-lucro.vue` — botão de resultado passa a usar `siteLink`.
- Exceções (app mantido, de propósito): o link de texto "Ou crie seu orçamento grátis direto no app →" no fim de `/ferramentas/` e de `/materiais/pack-modelos-orcamento/` — leitor que já conhece o produto e quer pular a landing. Isso também deixa a comparação app vs. site mensurável pelo `utm_medium`.
- `scripts/ensure-cta.mjs` — bloco novo aponta para a página principal; o script agora também **migra** o bloco antigo (troca a URL do app pela da página principal no lugar, sem duplicar). Na `main` atual nenhum post contém o bloco antigo (verificado no post de 06/12), então a migração é uma salvaguarda.

### Atenção: o UTM se perde no salto página principal → app

Os CTAs da landing (repo `orcei`) levam ao login do app sem repassar os parâmetros UTM — ou seja, o clique chegaria ao app sem origem. Por isso foi aberta uma PR separada no repo `orcei` (branch `fix/utm-passthrough-e-jsonld`): `useAppUrl()` passa a repassar `utm_*` da URL da landing para o link do app. Sem essa PR, a medição por `utm_campaign=monetizacao-automatica` para no clique na landing. A mesma PR corrige o JSON-LD de ofertas da landing, que listava preços inexistentes (R$ 15,00 avulso e plano mensal de R$ 29,90) — ver auditoria.
