<script setup lang="ts">
import { appLink } from '~/utils/appLinks'

const config = useRuntimeConfig()
const siteUrl = config.public.siteUrl || 'https://blog.orceifacil.com.br'
const pageUrl = `${siteUrl}/materiais/pack-modelos-orcamento/`

useSeoMeta({
  title: 'Pack gratuito de modelos de orçamento + planilha — Orcei Fácil',
  ogTitle: 'Pack gratuito de modelos de orçamento + planilha | Blog Orcei Fácil',
  description: 'Baixe grátis 5 modelos de orçamento prontos para copiar e colar (elétrica, hidráulica, pintura, reforma e manutenção mensal) + planilha de precificação.',
  ogDescription: '5 modelos de orçamento prontos + planilha de precificação. Baixe grátis, sem cadastro, e pare de escrever proposta do zero.',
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
        name: 'Pack gratuito de modelos de orçamento',
        description: 'Download gratuito de modelos de orçamento para prestadores de serviço e planilha de precificação.',
        inLanguage: 'pt-BR'
      })
    }
  ]
})
</script>

<template>
  <div class="py-12 sm:py-16">
    <article class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <nav class="flex items-center space-x-2 text-xs sm:text-sm text-ink-muted mb-8" aria-label="Breadcrumb">
        <NuxtLink to="/" class="hover:text-brand transition-colors">Início</NuxtLink>
        <span>/</span>
        <NuxtLink to="/ferramentas/" class="hover:text-brand transition-colors">Ferramentas grátis</NuxtLink>
        <span>/</span>
        <span class="text-ink font-medium">Pack de modelos de orçamento</span>
      </nav>

      <header class="space-y-4 pb-8 border-b border-surface-line mb-8">
        <span class="badge-category">Material grátis · sem cadastro</span>
        <h1 class="text-3xl sm:text-5xl font-black text-ink tracking-tight leading-tight">
          Pack de modelos de orçamento + planilha de precificação
        </h1>
        <p class="text-lg text-ink-muted leading-relaxed">
          5 modelos prontos para copiar e colar, com itens discriminados, validade, condições de pagamento e espaço para assinatura — e uma planilha para precificar qualquer serviço sem errar a conta. Download direto, grátis.
        </p>
      </header>

      <section class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
        <div class="p-5 rounded-2xl bg-surface-soft border border-surface-line">
          <h2 class="font-bold text-ink mb-1">⚡ Modelo 1 · Serviço elétrico</h2>
          <p class="text-sm text-ink-muted leading-relaxed">Instalação e reparo elétrico com materiais, mão de obra por ponto e proteções (DR/DPS) discriminadas.</p>
        </div>
        <div class="p-5 rounded-2xl bg-surface-soft border border-surface-line">
          <h2 class="font-bold text-ink mb-1">💧 Modelo 2 · Serviço hidráulico</h2>
          <p class="text-sm text-ink-muted leading-relaxed">Reparo e instalação hidráulica com detecção de vazamento, materiais e garantia do serviço.</p>
        </div>
        <div class="p-5 rounded-2xl bg-surface-soft border border-surface-line">
          <h2 class="font-bold text-ink mb-1">🎨 Modelo 3 · Pintura e acabamento</h2>
          <p class="text-sm text-ink-muted leading-relaxed">Pintura por m² com preparação de parede, demãos, tinta e prazo por cômodo.</p>
        </div>
        <div class="p-5 rounded-2xl bg-surface-soft border border-surface-line">
          <h2 class="font-bold text-ink mb-1">🏗️ Modelo 4 · Reforma por etapas</h2>
          <p class="text-sm text-ink-muted leading-relaxed">Reforma com cronograma por etapa e pagamento amarrado a entrega — sem susto para nenhum dos lados.</p>
        </div>
        <div class="p-5 rounded-2xl bg-surface-soft border border-surface-line">
          <h2 class="font-bold text-ink mb-1">🔧 Modelo 5 · Manutenção mensal</h2>
          <p class="text-sm text-ink-muted leading-relaxed">Contrato mensal de manutenção com escopo, visitas inclusas, reajuste e cancelamento.</p>
        </div>
        <div class="p-5 rounded-2xl bg-surface-soft border border-surface-line">
          <h2 class="font-bold text-ink mb-1">🧮 Planilha de precificação (.csv)</h2>
          <p class="text-sm text-ink-muted leading-relaxed">Tabela pronta para abrir no Excel ou Google Planilhas, com exemplo preenchido e checklist de custos que não podem ficar de fora.</p>
        </div>
      </section>

      <section class="p-8 rounded-3xl bg-navy text-white space-y-5 mb-10 text-center">
        <h2 class="text-2xl font-extrabold">Baixar o pack grátis</h2>
        <p class="text-sm text-slate-300 leading-relaxed max-w-xl mx-auto">
          Sem cadastro e sem e-mail: os arquivos abrem direto no navegador. Use os modelos como base e ajuste valores, prazos e condições para a sua realidade.
        </p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center pt-2">
          <a href="/materiais/pack-modelos-de-orcamento.md" target="_blank" rel="noopener" class="btn-primary text-sm">
            Baixar modelos (.md) →
          </a>
          <a href="/materiais/planilha-precificacao.csv" target="_blank" rel="noopener" class="btn-primary text-sm !bg-white !text-brand hover:!bg-brand-soft">
            Baixar planilha (.csv) →
          </a>
        </div>
      </section>

      <section class="prose prose-lg max-w-none mb-10">
        <h2>Como usar sem parecer "copiado"</h2>
        <p>Troque os campos entre colchetes ([SEU NOME], [CLIENTE], valores e prazos) e ajuste a lista de itens para o serviço real. Um modelo bem preenchido — com validade de 7 a 15 dias e condições de pagamento claras — fecha mais do que um texto bonito sem números.</p>
        <p>Quando quiser parar de montar proposta na mão, gere o orçamento no Orcei Fácil: a IA organiza os itens, gera o PDF e envia o link de aprovação para o cliente. É o mesmo modelo, sem o trabalho manual.</p>
      </section>

      <section class="mb-10">
        <h2 class="text-2xl font-bold text-ink mb-6">Combine com as calculadoras</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NuxtLink to="/ferramentas/calculadora-quanto-cobrar/" class="p-5 rounded-2xl bg-surface-soft border border-surface-line hover:border-brand/40 transition-colors block">
            <h3 class="font-bold text-ink">🧮 Quanto cobrar por serviço</h3>
            <p class="text-sm text-ink-muted mt-1">Ache o preço com lucro antes de preencher o modelo.</p>
          </NuxtLink>
          <NuxtLink to="/ferramentas/calculadora-margem-lucro/" class="p-5 rounded-2xl bg-surface-soft border border-surface-line hover:border-brand/40 transition-colors block">
            <h3 class="font-bold text-ink">📈 Margem e lucro do orçamento</h3>
            <p class="text-sm text-ink-muted mt-1">Confira se o preço do modelo realmente dá lucro.</p>
          </NuxtLink>
        </div>
      </section>

      <CtaBanner
        title="Modelos prontos. Que tal gerar o próximo sozinho?"
        subtitle="No Orcei Fácil você descreve o serviço do seu jeito e a IA monta a proposta completa em PDF, em 2 minutos."
        button-text="Gerar Orçamento Grátis com IA →"
      />

      <div class="text-center mt-8">
        <a :href="appLink('lead-magnet', 'pack-fim')" target="_blank" rel="noopener" class="text-sm font-semibold text-brand hover:underline">
          Ou crie seu orçamento grátis direto no app →
        </a>
      </div>
    </article>
  </div>
</template>
