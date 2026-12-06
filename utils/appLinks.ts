/**
 * Links do OrceiFácil com UTM — fonte única de verdade da monetização.
 *
 * Todo CTA do blog que leva ao app usa `appLink()`, para que os cliques
 * sejam medíveis no analytics (origem blog-orceifacil, campanha
 * monetizacao-automatica) sem depender de texto solto no Markdown.
 *
 * Regra: nunca inventar outro destino de conversão. O destino é sempre
 * https://app.orceifacil.com.br/ (o app, onde já existe cobrança por
 * créditos no Stripe). O site institucional https://orceifacil.com.br
 * continua sendo usado só para páginas informativas (planos, termos).
 */
export const APP_BASE_URL = 'https://app.orceifacil.com.br'
export const SITE_URL = 'https://orceifacil.com.br'
export const BLOG_URL = 'https://blog.orceifacil.com.br'

export function appLink(medium: string, content?: string): string {
  const params = new URLSearchParams({
    utm_source: 'blog-orceifacil',
    utm_medium: medium,
    utm_campaign: 'monetizacao-automatica'
  })
  if (content) params.set('utm_content', content)
  return `${APP_BASE_URL}/?${params.toString()}`
}

/** Link interno do blog (ferramentas, materiais). Sem UTM: é navegação interna. */
export function blogLink(path: string): string {
  return `${BLOG_URL}${path}`
}
