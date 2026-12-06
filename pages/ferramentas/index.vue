<script setup lang="ts">
import { appLink } from '~/utils/appLinks'

const config = useRuntimeConfig()
const siteUrl = config.public.siteUrl || 'https://blog.orceifacil.com.br'
const pageUrl = `${siteUrl}/ferramentas/`

useSeoMeta({
  title: 'Ferramentas grátis para precificar serviços — Orcei Fácil',
  ogTitle: 'Ferramentas grátis para precificar serviços | Blog Orcei Fácil',
  description: 'Calculadoras gratuitas para prestadores de serviço: quanto cobrar por serviço e qual a margem e o lucro real de cada orçamento. Sem cadastro.',
  ogDescription: 'Calcule quanto cobrar e descubra o lucro real de cada serviço — grátis, direto no navegador, sem cadastro.',
  ogImage: 'https://orceifacil.com.br/images/landpage-banner.jpg',
  ogUrl: pageUrl,
  ogType: 'website',
  ogLocale: 'pt_BR',
  twitterCard: 'summary_large_image'
})

useHead({
  link: [{ rel: 'canonical', href: pageUrl }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: 'Ferramentas grátis para precificar serviços',
        description: 'Calculadoras gratuitas de precificação e margem para prestadores de serviço.',
        inLanguage: 'pt-BR'
      })
    }
  ]
})
</script>

<template>
  <div class="py-12 sm:py-16">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <header class="max-w-3xl space-y-4 pb-10 border-b border-surface-line mb-10">
        <span class="badge-category">Ferramentas grátis</span>
        <h1 class="text-3xl sm:text-5xl font-black text-ink tracking-tight leading-tight">
          Ferramentas grátis para precificar serviços
        </h1>
        <p class="text-lg text-ink-muted leading-relaxed">
          Calcule quanto cobrar e descubra o lucro real de cada orçamento — direto no navegador, sem cadastro e sem instalar nada.
        </p>
      </header>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <NuxtLink to="/ferramentas/calculadora-quanto-cobrar/" class="glass-card rounded-3xl p-8 space-y-3 hover:border-brand/40 transition-colors block">
          <span class="text-3xl">🧮</span>
          <h2 class="text-xl font-bold text-ink">Calculadora de quanto cobrar</h2>
          <p class="text-sm text-ink-muted leading-relaxed">Some mão de obra, materiais, deslocamento e margem de lucro e veja o preço sugerido na hora.</p>
          <span class="inline-block text-sm font-semibold text-brand">Calcular meu preço →</span>
        </NuxtLink>

        <NuxtLink to="/ferramentas/calculadora-margem-lucro/" class="glass-card rounded-3xl p-8 space-y-3 hover:border-brand/40 transition-colors block">
          <span class="text-3xl">📈</span>
          <h2 class="text-xl font-bold text-ink">Calculadora de margem e lucro</h2>
          <p class="text-sm text-ink-muted leading-relaxed">Informe o preço cobrado e os custos e descubra se o serviço deu lucro mesmo — em R$ e %.</p>
          <span class="inline-block text-sm font-semibold text-brand">Ver minha margem →</span>
        </NuxtLink>

        <NuxtLink to="/materiais/pack-modelos-orcamento/" class="glass-card rounded-3xl p-8 space-y-3 hover:border-brand/40 transition-colors block">
          <span class="text-3xl">📄</span>
          <h2 class="text-xl font-bold text-ink">Pack de modelos de orçamento</h2>
          <p class="text-sm text-ink-muted leading-relaxed">5 modelos prontos para copiar e colar + planilha de precificação para baixar grátis.</p>
          <span class="inline-block text-sm font-semibold text-brand">Baixar o pack grátis →</span>
        </NuxtLink>
      </div>

      <section class="max-w-3xl prose prose-lg mb-12">
        <h2>Por que calcular antes de mandar o preço?</h2>
        <p>Quem precifica de cabeça costuma esquecer deslocamento, desgaste de ferramentas e o próprio tempo — e descobre o prejuízo só no fim do mês. As calculadoras acima usam a conta certa: margem sobre o preço final, custos discriminados e preço mínimo para não trabalhar de graça.</p>
        <p>Depois de calcular, gere a proposta formal no Orcei Fácil: orçamento em PDF com validade, condições de pagamento e link de aprovação para o cliente.</p>
      </section>

      <CtaBanner
        title="Calculou? Agora transforme em proposta profissional"
        subtitle="Gere um orçamento com IA em 2 minutos, com os valores discriminados e link de aprovação. Grátis para testar!"
        button-text="Gerar Orçamento Grátis com IA →"
      />

      <div class="text-center mt-8">
        <a :href="appLink('ferramentas-hub', 'hub-fim')" target="_blank" rel="noopener" class="text-sm font-semibold text-brand hover:underline">
          Ou crie seu orçamento grátis direto no app →
        </a>
      </div>
    </div>
  </div>
</template>
