/**
 * Contador de visualizações por post — sem banco de dados tradicional.
 *
 * O número fica guardado num key-value serverless (Upstash Redis, plano
 * gratuito), 1 chave por post: `blog:views:<slug>`. Não há servidor de
 * banco para gerenciar, nem tabela, nem migração — só um contador.
 *
 * - GET  /api/views/<slug> → { views } (só lê)
 * - POST /api/views/<slug> → incrementa e devolve { views }
 *
 * Sem UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN, responde 503 e o
 * componente ViewCounter simplesmente não aparece. Ver
 * docs/contador-e-compartilhamento.md para o passo a passo.
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const baseUrl = (config.upstashRedisRestUrl as string || '').replace(/\/$/, '')
  const token = config.upstashRedisRestToken as string || ''

  const slug = getRouterParam(event, 'slug') || ''
  if (!/^[a-z0-9-]{1,100}$/.test(slug)) {
    throw createError({ statusCode: 400, statusMessage: 'Slug inválido' })
  }

  if (!baseUrl || !token) {
    throw createError({ statusCode: 503, statusMessage: 'Contador de visualizações não configurado' })
  }

  const key = `blog:views:${slug}`
  const headers = { Authorization: `Bearer ${token}` }

  try {
    if (event.method === 'POST') {
      const res = await $fetch<{ result: number | string }>(`${baseUrl}/incr/${key}`, { headers })
      return { views: Number(res.result) || 0 }
    }
    const res = await $fetch<{ result: string | number | null }>(`${baseUrl}/get/${key}`, { headers })
    return { views: Number(res.result) || 0 }
  } catch (err) {
    throw createError({ statusCode: 502, statusMessage: 'Falha ao ler o contador de visualizações' })
  }
})
