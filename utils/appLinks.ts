/**
 * Links de conversão do blog — fonte única de verdade da monetização.
 *
 * Destino padrão (decisão do Bruno, 06/12/2026): a PÁGINA PRINCIPAL
 * https://orceifacil.com.br/. Ela explica o produto, mostra os preços
 * (R$ 5,99 a R$ 149) e deixa claro que o primeiro orçamento é grátis sem
 * cartão — para tráfego frio ela deve converter melhor do que cair direto
 * na tela de login do app, onde o botão "Entrar com Google" só funciona
 * depois de marcar o aceite de termos e o título é "Bem-vindo de volta!"
 * (copy de quem já tem conta, não de visitante novo).
 *
 * `siteLink()` é o link de conversão padrão: banner, header, rodapé,
 * calculadoras, pack e o bloco de CTA dentro dos posts.
 *
 * `appLink()` fica SÓ para o link secundário "direto no app" do hub de
 * ferramentas e do pack de modelos — o leitor que já conhece o produto e
 * quer pular a landing. Manter os dois separados permite comparar depois
 * qual destino converte mais (o utm_medium distingue a origem).
 */
export const APP_BASE_URL = 'https://app.orceifacil.com.br'
export const SITE_URL = 'https://orceifacil.com.br'
export const BLOG_URL = 'https://blog.orceifacil.com.br'

function utmParams(medium: string, content?: string): URLSearchParams {
  const params = new URLSearchParams({
    utm_source: 'blog-orceifacil',
    utm_medium: medium,
    utm_campaign: 'monetizacao-automatica'
  })
  if (content) params.set('utm_content', content)
  return params
}

/**
 * Link de conversão padrão: página principal com UTM.
 * `path` opcional (ex.: '/planos') — sem ele, vai para a home.
 */
export function siteLink(medium: string, content?: string, path = ''): string {
  const cleanPath = path ? (path.startsWith('/') ? path : `/${path}`) : ''
  return `${SITE_URL}${cleanPath}/?${utmParams(medium, content).toString()}`
}

/**
 * Exceção: link direto para o app, só no "direto no app" secundário.
 * Não usar como CTA principal — ver o comentário no topo do arquivo.
 */
export function appLink(medium: string, content?: string): string {
  return `${APP_BASE_URL}/?${utmParams(medium, content).toString()}`
}

/** Link interno do blog (ferramentas, materiais). Sem UTM: é navegação interna. */
export function blogLink(path: string): string {
  return `${BLOG_URL}${path}`
}
