<script setup lang="ts">
const route = useRoute()
const config = useRuntimeConfig()
const siteUrl = config.public.siteUrl || 'https://blog.orceifacil.com.br'

const slugParam = route.params.slug as string

// Buscar post na coleção 'posts' usando API v3
const { data: doc } = await useAsyncData(`post-${slugParam}`, async () => {
  const post = await queryCollection('posts')
    .where('slug', '=', slugParam)
    .first()
  
  if (post) return post

  // Fallback se a busca direta por slug exato não encontrar
  const allPosts = await queryCollection('posts').all()
  return allPosts.find((p: any) => 
    p.slug === slugParam || 
    p.path?.endsWith(slugParam) ||
    (p.stem && p.stem.endsWith(slugParam))
  ) || null
})

// Post inexistente = 404 de verdade: status HTTP 404 e a página error.vue
if (!doc.value) {
  throw createError({ statusCode: 404, statusMessage: 'Artigo não encontrado' })
}

const currentUrl = computed(() => `${siteUrl}/blog/${slugParam}`)

// Normaliza a imagem de capa para JPEG antes de emitir as meta tags:
// o pipeline de cartões do X (Twitter) falha na prática com WebP — o
// Unsplash `auto=format` negocia WebP com o crawler — e o Cloudinary
// sem transformação devolve o formato original. Forçar JPEG garante
// que o cartão do post carregue a imagem.
function normalizeOgImage(raw: string | undefined): string {
  const fallback = 'https://orceifacil.com.br/images/landpage-banner.jpg'
  let url = raw || fallback
  if (!url.startsWith('http')) {
    url = `${siteUrl}${url.startsWith('/') ? '' : '/'}${url}`
  }
  if (url.includes('images.unsplash.com')) {
    // `auto=format` negocia WebP/AVIF com o crawler; força JPEG
    if (url.includes('auto=format')) url = url.replace('auto=format', 'fm=jpg')
    else if (url.includes('fm=webp')) url = url.replace('fm=webp', 'fm=jpg')
    else if (url.includes('fm=avif')) url = url.replace('fm=avif', 'fm=jpg')
    else url += (url.includes('?') ? '&' : '?') + 'fm=jpg'
  } else if (url.includes('res.cloudinary.com')) {
    url = withCloudinaryJpg(url)
  }
  return url
}

// Insere a transformação f_jpg no path do Cloudinary, preservando
// transformações existentes (ex.: /image/upload/f_auto,q_auto/v123/...).
function withCloudinaryJpg(url: string): string {
  if (url.includes('f_jpg')) return url
  const m = url.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/)
  if (!m) return url
  const rest = m[2]
  const firstSeg = rest.split('/')[0]
  const looksLikeTransform = firstSeg.includes(',') || /^(f_|w_|h_|q_|c_|a_|dpr_|fl_|g_|e_|o_|t_)/.test(firstSeg)
  if (looksLikeTransform) return `${m[1]}f_jpg,${rest}`
  return `${m[1]}f_jpg,q_auto/${rest}`
}

const ogImage = computed(() => normalizeOgImage(doc.value?.image))

// Posts relacionados: mesma categoria, exceto o atual (antes não havia nenhum)
const { data: relatedPosts } = await useAsyncData(`related-${slugParam}`, async () => {
  if (!doc.value) return []
  const all = await queryCollection('posts')
    .select('title', 'description', 'slug', 'date', 'category', 'categorySlug', 'image', 'readTime')
    .all()
  return all
    .filter((p: any) => p.categorySlug === doc.value.categorySlug && p.slug !== slugParam)
    .sort((a: any, b: any) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 3)
})

// Head Meta Tags & SEO
if (doc.value) {
  useSeoMeta({
    title: doc.value.title,
    ogTitle: doc.value.title,
    description: doc.value.description,
    ogDescription: doc.value.description,
    ogImage: ogImage.value,
    ogImageWidth: 1200,
    ogImageHeight: 675,
    ogImageType: 'image/jpeg',
    ogUrl: currentUrl.value,
    ogType: 'article',
    articlePublishedTime: doc.value.date,
    articleModifiedTime: doc.value.updatedAt || doc.value.date,
    articleSection: doc.value.category,
    articleTag: doc.value.tags,
    ogLocale: 'pt_BR',
    twitterCard: 'summary_large_image',
    twitterTitle: doc.value.title,
    twitterDescription: doc.value.description,
    twitterImage: ogImage.value
  })

  // Schema JSON-LD Completo
  const jsonLdGraph: any[] = [
    {
      '@type': 'BlogPosting',
      '@id': `${currentUrl.value}#article`,
      'headline': doc.value.title,
      'description': doc.value.description,
      'datePublished': doc.value.date,
      'dateModified': doc.value.updatedAt || doc.value.date,
      'image': ogImage.value,
      'inLanguage': 'pt-BR',
      'mainEntityOfPage': currentUrl.value,
      'author': {
        '@type': 'Organization',
        'name': doc.value.author?.name || 'Redação Orcei Fácil',
        'url': 'https://orceifacil.com.br'
      },
      'publisher': {
        '@type': 'Organization',
        'name': 'Orcei Fácil',
        'url': 'https://orceifacil.com.br',
        'logo': {
          '@type': 'ImageObject',
          'url': 'https://orceifacil.com.br/images/favicon/favicon-96x96.png'
        }
      }
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${currentUrl.value}#breadcrumb`,
      'itemListElement': [
        {
          '@type': 'ListItem',
          'position': 1,
          'name': 'Início',
          'item': siteUrl
        },
        {
          '@type': 'ListItem',
          'position': 2,
          'name': doc.value.category || 'Blog',
          'item': `${siteUrl}/blog/categoria/${doc.value.categorySlug || 'geral'}`
        },
        {
          '@type': 'ListItem',
          'position': 3,
          'name': doc.value.title,
          'item': currentUrl.value
        }
      ]
    }
  ]

  // Se houver FAQ, adicionar o schema FAQPage
  if (doc.value.faq && doc.value.faq.length) {
    jsonLdGraph.push({
      '@type': 'FAQPage',
      '@id': `${currentUrl.value}#faq`,
      'mainEntity': doc.value.faq.map((f: any) => ({
        '@type': 'Question',
        'name': f.question,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': f.answer
        }
      }))
    })
  }

  useHead({
    link: [
      { rel: 'canonical', href: (doc.value as any).canonical || currentUrl.value }
    ],
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': jsonLdGraph
        })
      }
    ]
  })
}
</script>

<template>
  <div class="py-12 sm:py-16">
    <article v-if="doc" class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <!-- Breadcrumb Navigation -->
      <nav class="flex items-center space-x-2 text-xs sm:text-sm text-ink-muted mb-8" aria-label="Breadcrumb">
        <NuxtLink to="/" class="hover:text-brand transition-colors">Início</NuxtLink>
        <span>/</span>
        <NuxtLink :to="`/blog/categoria/${doc.categorySlug}`" class="hover:text-brand transition-colors font-medium">
          {{ doc.category }}
        </NuxtLink>
        <span>/</span>
        <span class="text-ink font-medium truncate max-w-[200px] sm:max-w-none">{{ doc.title }}</span>
      </nav>

      <!-- Cabeçalho do Artigo -->
      <header class="space-y-6 pb-8 border-b border-surface-line mb-8">
        <div class="flex items-center gap-3">
          <NuxtLink :to="`/blog/categoria/${doc.categorySlug}`" class="badge-category">
            {{ doc.category }}
          </NuxtLink>
          <span class="text-xs text-ink-muted font-medium">⏱️ {{ doc.readTime }}</span>
          <span class="text-xs text-ink-muted font-medium">• {{ doc.date }}</span>
          <ViewCounter :slug="slugParam" />
        </div>

        <h1 class="text-3xl sm:text-5xl font-black text-ink tracking-tight leading-tight">
          {{ doc.title }}
        </h1>

        <p class="text-lg sm:text-xl text-ink-muted leading-relaxed">
          {{ doc.description }}
        </p>

        <!-- Imagem de Capa do Artigo -->
        <div v-if="doc.image" class="rounded-2xl overflow-hidden aspect-[16/9] shadow-lg border border-surface-line">
          <img
            :src="optimizeImage(doc.image)"
            :alt="doc.title"
            width="1200"
            height="675"
            fetchpriority="high"
            decoding="async"
            class="w-full h-full object-cover"
          />
        </div>

        <!-- Autor Box Mini -->
        <div class="flex items-center gap-3 pt-2">
          <div class="w-10 h-10 rounded-full bg-brand-soft flex items-center justify-center text-brand font-bold">
            ✍️
          </div>
          <div>
            <p class="text-sm font-bold text-ink">{{ doc.author?.name || 'Redação Orcei Fácil' }}</p>
            <p class="text-xs text-ink-muted">{{ doc.author?.role || 'Especialistas em Orçamentos e Vendas' }}</p>
          </div>
        </div>
      </header>

      <!-- Disclaimer sobre Inteligência Artificial -->
      <div class="mb-10 p-4 rounded-2xl bg-amber-50/90 border border-amber-200/90 text-amber-900 text-xs sm:text-sm flex items-start gap-3.5 shadow-sm">
        <span class="text-xl shrink-0">🤖</span>
        <div class="leading-relaxed">
          <strong class="font-bold text-amber-950">Nota de Transparência de IA:</strong> Este conteúdo foi gerado com auxílio de modelos de Inteligência Artificial para fins instrutivos e educacionais. As informações podem conter imprecisões técnicas ou variações de mercado. Recomendamos sempre validar especificações, preços e normas técnicas com um profissional qualificado da sua região.
        </div>
      </div>

      <!-- Corpo do Artigo Markdown -->
      <div class="prose prose-lg max-w-none prose-headings:font-bold prose-a:text-brand hover:prose-a:text-brand-dark leading-relaxed">
        <ContentRenderer :value="doc" />
      </div>

      <!-- Compartilhar (nativo) -->
      <div class="my-10 p-6 rounded-2xl bg-surface-soft border border-surface-line flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div>
          <h3 class="font-bold text-ink">Gostou? Compartilhe</h3>
          <p class="text-sm text-ink-muted">Manda para alguém que também precisa precificar melhor os serviços.</p>
        </div>
        <ShareButton :title="doc.title" :text="doc.description" :url="currentUrl" />
      </div>

      <!-- Banner de Conversão no meio/fim do post -->
      <CtaBanner 
        title="Quer aplicar essas dicas no seu próximo orçamento?"
        subtitle="Crie orçamentos de serviços profissionais com Inteligência Artificial em apenas 2 minutos. Sem complicação!"
        buttonText="Gerar Orçamento Grátis com IA →"
      />

      <!-- Seção de FAQ WAI-ARIA com Rich Snippet Schema -->
      <FaqAccordion v-if="doc.faq && doc.faq.length" :faq-list="doc.faq" />

      <!-- Caixa de Autor e Sobre a Plataforma -->
      <div class="mt-12 p-8 rounded-2xl bg-surface-soft border border-surface-line flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <!-- Logo Oficial Orcei Fácil -->
        <img 
          src="/images/favicon/favicon.svg" 
          alt="Orcei Fácil" 
          class="w-16 h-16 rounded-2xl object-contain shrink-0 shadow-md p-1.5 bg-white border border-surface-line" 
        />
        <div class="space-y-2 text-center sm:text-left">
          <h4 class="font-bold text-lg text-ink">Sobre a Redação Orcei Fácil</h4>
          <p class="text-sm text-ink-muted leading-relaxed">
            O Orcei Fácil é o software de orçamento com IA feito para ajudar prestadores de serviço autônomos e freelancers do Brasil a profissionalizarem suas vendas, economizarem tempo e fecharem mais contratos.
          </p>
          <a 
            href="https://orceifacil.com.br" 
            target="_blank" 
            rel="noopener"
            class="inline-block text-xs font-semibold text-brand hover:underline pt-2"
          >
            Conheça o sistema Orcei Fácil →
          </a>
        </div>
      </div>

      <!-- Posts Relacionados -->
      <section v-if="relatedPosts && relatedPosts.length" class="mt-16">
        <h2 class="text-2xl font-bold text-ink mb-6">Leia também</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <PostCard v-for="rel in relatedPosts" :key="rel.slug" :post="rel" />
        </div>
      </section>
    </article>

  </div>
</template>
