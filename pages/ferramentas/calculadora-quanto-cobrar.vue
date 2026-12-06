<script setup lang="ts">
import { computed, ref } from 'vue'
import { siteLink } from '~/utils/appLinks'

const config = useRuntimeConfig()
const siteUrl = config.public.siteUrl || 'https://blog.orceifacil.com.br'
const pageUrl = `${siteUrl}/ferramentas/calculadora-quanto-cobrar/`

// Entradas — valores iniciais de exemplo, o usuário ajusta para a realidade dele
const horasEstimadas = ref(4)
const valorHora = ref(60)
const custoMateriais = ref(150)
const deslocamento = ref(40)
const outrosCustos = ref(30)
const margemLucro = ref(30)

const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const custoMaoDeObra = computed(() => Math.max(0, horasEstimadas.value) * Math.max(0, valorHora.value))
const custoTotal = computed(() => custoMaoDeObra.value + Math.max(0, custoMateriais.value) + Math.max(0, deslocamento.value) + Math.max(0, outrosCustos.value))
const margem = computed(() => Math.min(90, Math.max(0, margemLucro.value)) / 100)
const precoSugerido = computed(() => (margem.value >= 1 ? custoTotal.value : custoTotal.value / (1 - margem.value)))
const lucro = computed(() => precoSugerido.value - custoTotal.value)
const precoPorHora = computed(() => horasEstimadas.value > 0 ? precoSugerido.value / horasEstimadas.value : precoSugerido.value)

useSeoMeta({
  title: 'Calculadora de quanto cobrar por serviço — Orcei Fácil',
  ogTitle: 'Calculadora de quanto cobrar por serviço | Blog Orcei Fácil',
  description: 'Calcule quanto cobrar por um serviço: some mão de obra, materiais, deslocamento e margem de lucro e veja o preço sugerido na hora. Grátis, sem cadastro.',
  ogDescription: 'Descubra o preço certo do seu serviço em segundos: mão de obra, materiais, deslocamento e lucro — sem cobrar no chute.',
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
        '@graph': [
          {
            '@type': 'WebPage',
            '@id': `${pageUrl}#webpage`,
            url: pageUrl,
            name: 'Calculadora de quanto cobrar por serviço',
            description: 'Calculadora gratuita para prestadores de serviço precificarem mão de obra, materiais, deslocamento e margem de lucro.',
            inLanguage: 'pt-BR'
          },
          {
            '@type': 'FAQPage',
            '@id': `${pageUrl}#faq`,
            mainEntity: [
              { '@type': 'Question', name: 'Como sei quanto vale minha hora de trabalho?', acceptedAnswer: { '@type': 'Answer', text: 'Some quanto você precisa ganhar por mês (contas, impostos, reserva) e divida pelas horas que realmente consegue trabalhar no mês. O valor encontrado é o piso da sua hora — nunca cobre abaixo dele.' } },
              { '@type': 'Question', name: 'A margem de lucro vai sobre o custo ou sobre o preço final?', acceptedAnswer: { '@type': 'Answer', text: 'Sobre o preço final. Se o custo é R$ 500 e você quer 30% de margem, o preço é R$ 500 dividido por 0,70, ou seja, cerca de R$ 714 — e não R$ 650, que seria só 30% sobre o custo.' } },
              { '@type': 'Question', name: 'Devo cobrar deslocamento separado?', acceptedAnswer: { '@type': 'Answer', text: 'Sim, sempre que houver visita ou entrega. Deixe o deslocamento discriminado no orçamento: o cliente entende o valor e você não paga para trabalhar.' } }
            ]
          }
        ]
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
        <span class="text-ink font-medium">Calculadora de quanto cobrar</span>
      </nav>

      <header class="space-y-4 pb-8 border-b border-surface-line mb-8">
        <span class="badge-category">Ferramenta grátis</span>
        <h1 class="text-3xl sm:text-5xl font-black text-ink tracking-tight leading-tight">
          Calculadora de quanto cobrar por serviço
        </h1>
        <p class="text-lg text-ink-muted leading-relaxed">
          Preencha os custos do serviço e veja na hora o preço sugerido com lucro — sem precificar no chute e sem trabalhar de graça. Grátis, sem cadastro.
        </p>
      </header>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <!-- Entradas -->
        <section class="p-6 rounded-2xl bg-surface-soft border border-surface-line space-y-5">
          <h2 class="font-bold text-lg text-ink">Os números do seu serviço</h2>

          <label class="block space-y-1.5">
            <span class="text-sm font-semibold text-ink">Horas estimadas de trabalho</span>
            <input v-model.number="horasEstimadas" type="number" min="0" step="0.5" class="w-full px-4 py-3 rounded-xl border border-surface-line bg-white text-ink font-semibold focus:outline-none focus:ring-2 focus:ring-brand/40" />
          </label>

          <label class="block space-y-1.5">
            <span class="text-sm font-semibold text-ink">Quanto vale sua hora (R$)</span>
            <input v-model.number="valorHora" type="number" min="0" step="5" class="w-full px-4 py-3 rounded-xl border border-surface-line bg-white text-ink font-semibold focus:outline-none focus:ring-2 focus:ring-brand/40" />
            <span class="text-xs text-ink-muted">Se não sabe, comece com R$ 50 a R$ 80 e ajuste depois.</span>
          </label>

          <label class="block space-y-1.5">
            <span class="text-sm font-semibold text-ink">Materiais (R$)</span>
            <input v-model.number="custoMateriais" type="number" min="0" step="10" class="w-full px-4 py-3 rounded-xl border border-surface-line bg-white text-ink font-semibold focus:outline-none focus:ring-2 focus:ring-brand/40" />
          </label>

          <label class="block space-y-1.5">
            <span class="text-sm font-semibold text-ink">Deslocamento e visita (R$)</span>
            <input v-model.number="deslocamento" type="number" min="0" step="10" class="w-full px-4 py-3 rounded-xl border border-surface-line bg-white text-ink font-semibold focus:outline-none focus:ring-2 focus:ring-brand/40" />
          </label>

          <label class="block space-y-1.5">
            <span class="text-sm font-semibold text-ink">Outros custos — taxas, ajudante, ferramentas (R$)</span>
            <input v-model.number="outrosCustos" type="number" min="0" step="10" class="w-full px-4 py-3 rounded-xl border border-surface-line bg-white text-ink font-semibold focus:outline-none focus:ring-2 focus:ring-brand/40" />
          </label>

          <label class="block space-y-1.5">
            <span class="text-sm font-semibold text-ink">Margem de lucro desejada (%)</span>
            <input v-model.number="margemLucro" type="number" min="0" max="90" step="5" class="w-full px-4 py-3 rounded-xl border border-surface-line bg-white text-ink font-semibold focus:outline-none focus:ring-2 focus:ring-brand/40" />
          </label>
        </section>

        <!-- Resultado -->
        <section class="p-6 rounded-2xl bg-navy text-white space-y-5 flex flex-col">
          <h2 class="font-bold text-lg">Preço sugerido</h2>
          <p class="text-4xl sm:text-5xl font-black tracking-tight">{{ brl(precoSugerido) }}</p>
          <p class="text-sm text-slate-300">{{ brl(precoPorHora) }} por hora de trabalho</p>

          <dl class="space-y-2 text-sm border-t border-slate-700 pt-4">
            <div class="flex justify-between"><dt class="text-slate-400">Mão de obra</dt><dd class="font-semibold">{{ brl(custoMaoDeObra) }}</dd></div>
            <div class="flex justify-between"><dt class="text-slate-400">Materiais</dt><dd class="font-semibold">{{ brl(Math.max(0, custoMateriais)) }}</dd></div>
            <div class="flex justify-between"><dt class="text-slate-400">Deslocamento</dt><dd class="font-semibold">{{ brl(Math.max(0, deslocamento)) }}</dd></div>
            <div class="flex justify-between"><dt class="text-slate-400">Outros custos</dt><dd class="font-semibold">{{ brl(Math.max(0, outrosCustos)) }}</dd></div>
            <div class="flex justify-between border-t border-slate-700 pt-2"><dt class="text-slate-400">Custo total</dt><dd class="font-semibold">{{ brl(custoTotal) }}</dd></div>
            <div class="flex justify-between"><dt class="text-slate-400">Seu lucro ({{ margemLucro }}%)</dt><dd class="font-bold text-emerald-300">{{ brl(lucro) }}</dd></div>
          </dl>

          <p class="text-xs text-slate-400 leading-relaxed">
            A margem é calculada sobre o preço final — é assim que o lucro não evapora no primeiro imprevisto.
          </p>

          <div class="pt-2 mt-auto">
            <a :href="siteLink('calculadora-quanto-cobrar', 'resultado')" target="_blank" rel="noopener" class="btn-primary w-full text-center text-sm">
              Gerar este orçamento com IA →
            </a>
            <p class="text-xs text-slate-400 text-center mt-3">
              Monte a proposta profissional em 2 minutos no Orcei Fácil.
            </p>
          </div>
        </section>
      </div>

      <section class="prose prose-lg max-w-none mb-10">
        <h2>Como usar o preço sem perder o cliente</h2>
        <p>Mostre o valor discriminado: mão de obra, materiais e deslocamento separados. O cliente entende o que está pagando e para de comparar só o número final com o concorrente. E nunca dê o preço de cabeça no WhatsApp — calcule aqui, depois gere a proposta formal no Orcei Fácil com validade, condições de pagamento e assinatura.</p>
        <p>Quer os textos prontos para copiar e colar? Baixe o <NuxtLink to="/materiais/pack-modelos-orcamento/">pack gratuito de modelos de orçamento</NuxtLink> com 5 propostas prontas e a planilha de precificação.</p>
      </section>

      <section class="mb-10">
        <h2 class="text-2xl font-bold text-ink mb-6">Perguntas frequentes</h2>
        <div class="space-y-4">
          <div class="p-5 rounded-2xl bg-surface-soft border border-surface-line">
            <h3 class="font-bold text-ink mb-1">Como sei quanto vale minha hora de trabalho?</h3>
            <p class="text-sm text-ink-muted leading-relaxed">Some quanto você precisa ganhar por mês (contas, impostos, reserva) e divida pelas horas que realmente consegue trabalhar no mês. O valor encontrado é o piso da sua hora — nunca cobre abaixo dele.</p>
          </div>
          <div class="p-5 rounded-2xl bg-surface-soft border border-surface-line">
            <h3 class="font-bold text-ink mb-1">A margem de lucro vai sobre o custo ou sobre o preço final?</h3>
            <p class="text-sm text-ink-muted leading-relaxed">Sobre o preço final. Se o custo é R$ 500 e você quer 30% de margem, o preço é R$ 500 dividido por 0,70, cerca de R$ 714 — e não R$ 650, que seria só 30% sobre o custo.</p>
          </div>
          <div class="p-5 rounded-2xl bg-surface-soft border border-surface-line">
            <h3 class="font-bold text-ink mb-1">Devo cobrar deslocamento separado?</h3>
            <p class="text-sm text-ink-muted leading-relaxed">Sim, sempre que houver visita ou entrega. Deixe o deslocamento discriminado no orçamento: o cliente entende o valor e você não paga para trabalhar.</p>
          </div>
        </div>
      </section>

      <p class="text-xs text-ink-muted leading-relaxed border-t border-surface-line pt-6">
        Valores de referência para planejamento. Preços reais variam por região, complexidade do serviço e custo local de materiais — valide sempre com a sua realidade antes de fechar a proposta.
      </p>

      <CtaBanner
        title="Gostou do preço? Transforme em proposta profissional"
        subtitle="Jogue esses números no Orcei Fácil e gere um orçamento em PDF com link de aprovação em 2 minutos."
        button-text="Gerar Orçamento Grátis com IA →"
      />
    </article>
  </div>
</template>
