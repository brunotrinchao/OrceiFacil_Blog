# Compartilhamento e contador de visualizações

## Compartilhamento (nativo) — `components/ShareButton.vue`

- No celular, o botão **Compartilhar** usa a **Web Share API** (`navigator.share`): abre a tela nativa de compartilhar do sistema, com WhatsApp, Telegram, e-mail, copiar link etc. Não precisa de SDK nem de conta em rede social.
- No desktop (onde a Web Share API não existe na maioria dos navegadores), o botão abre as opções manuais: **Copiar link**, **WhatsApp** e **X**.
- O botão fica no fim de cada post (`pages/blog/[slug].vue`), com título, descrição e URL canônica do artigo.

## Contador de visualizações — sem banco de dados tradicional

### Tem como sem banco de dados?

Sim — com uma ressalva honesta: **o número precisa ficar guardado em algum lugar**, senão ele zera a cada deploy. O que dá para evitar é ter um **servidor de banco de dados para gerenciar** (Postgres, MySQL, tabelas, migrações, backup).

A solução implementada aqui usa um **key-value serverless (Upstash Redis, plano gratuito)**: é só um contador por post, guardado como `blog:views:<slug>`. Não há tabela nem servidor — é um serviço gerenciado que você só usa por HTTP.

- `server/api/views/[slug].ts`: `GET` lê o contador, `POST` incrementa (`INCR`).
- `components/ViewCounter.vue`: dispara **só no navegador, depois da página montar** — o pré-render e os robôs de busca não contam. Conta **1x por sessão** (marca em `sessionStorage`); recarregar a página não infla o número.
- Sem as variáveis configuradas, a rota responde 503 e o contador **simplesmente não aparece** — o post nunca quebra por causa disso.

### Passo a passo (5 minutos, grátis)

1. Cria uma conta em https://upstash.com e cria um banco **Redis** (plano Free: 10 mil comandos/dia — sobra para um blog).
2. Na tela do banco, copia **UPSTASH_REDIS_REST_URL** e **UPSTASH_REDIS_REST_TOKEN** (aba REST API).
3. Na Vercel (projeto do blog → Settings → Environment Variables), adiciona as duas variáveis para **Production** e faz um redeploy (ou espera o próximo deploy do workflow diário).
4. Pronto: cada post passa a mostrar “X visualizações” ao lado do tempo de leitura, e o número só cresce a partir daí (não há como recuperar views antigas — o blog nunca contou antes).

### Alternativa sem escrever contador nenhum

Se preferir não ter nem o key-value: **GoatCounter** (goatcounter.com, grátis) — é só um script de analytics com contador. Ele conta as views e expõe os números por API, sem você guardar nada. O preço é depender de um terceiro para os números e ter que criar conta lá também. O Vercel Analytics e o Google Analytics (GTM) já instalados no blog mostram pageviews no painel deles, mas **não devolvem o número para exibir dentro do post** — por isso o contador próprio.

## Otimizações junto neste lote

- **Home, categorias e tags**: a listagem agora pede só os campos que usa (`title`, `description`, `slug`, `date`, `category`, `image`, `readTime`) — antes vinha o corpo completo de todos os posts no payload da página.
- **Imagens**: `utils/optimizeImage.ts` adiciona `f_auto,q_auto,w_1200` às URLs do Cloudinary (melhor formato — AVIF/WebP quando suportado — e qualidade automática), sem trocar de provedor. Capa do post e destaque carregam com `fetchpriority="high"` e tamanho declarado (1200×675); cards continuam com `loading="lazy"`.
- **Preconnect** para `res.cloudinary.com` no `nuxt.config.ts`, para o navegador abrir a conexão com o CDN antes de pedir a imagem.
