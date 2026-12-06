<script setup lang="ts">
import { computed, ref } from 'vue'
import { siteLink } from '~/utils/appLinks'

const config = useRuntimeConfig()
const siteUrl = config.public.siteUrl || 'https://blog.orceifacil.com.br'
const pageUrl = `${siteUrl}/ferramentas/calculadora-margem-lucro/`

// Entradas — valores de exemplo de um serviço típico
const precoCobrado = ref(1200)
const custoMateriais = ref(350)
const custoMaoDeObra = ref(400)
const deslocamentoTaxas = ref(120)
const outrosCustos = ref(50)

const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const pct = (v: number) => `${v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`

const custoTotal = computed(() => Math.max(0, custoMateriais.value) + Math.max(0, custoMaoDeObra.value) + Math.max(0, deslocamentoTaxas.value) + Math.max(0, outrosCustos.value))
const preco = computed(() => Math.max(0, precoCobrado.value))
const lucroBruto = computed(() => preco.value - custoTotal.value)
const margem = computed(() => (preco.value > 0 ? (lucroBruto.value / preco.value) * 100 : 0))
const markup = computed(() => (custoTotal.value > 0 ? (lucroBruto.value / custoTotal.value) * 100 : 0))

const diagnostico = computed(() => {
  if (preco.value === 0) return { titulo: 'Informe o preço cobrado', texto: 'Preencha o valor que você cobrou (ou pretende cobrar) para ver a margem.', cor: 'text-slate-300' }
  if (lucroBruto.value < 0) return { titulo: 'Prejuízo: você está pagando para trabalhar', texto: 'O preço não cobre nem os custos. Refaça o orçamento com o preço mínimo sugerido abaixo antes de fechar.', cor: 'text-red-300' }
  if (margem.value < 15) return { titulo: 'Margem apertada — qualquer imprevisto vira prejuízo', texto: 'Com menos de 15% de margem, um retrabalho ou material a mais zera o lucro. Considere subir o preço ou cortar custos.', cor: 'text-amber-300' }
  if (margem.value < 30) return { titulo: 'Margem razoável, com espaço para melhorar', texto: 'Dá para trabalhar, mas vale revisar deslocamento e materiais — e discriminar tudo na proposta para o cliente perceber o valor.', cor: 'text-emerald-300' }
  return { titulo: 'Margem saudável — é esse o padrão a manter', texto: 'Acima de 30% você tem gordura para imprevistos e para investir no negócio. Repita essa conta em todo orçamento.', cor: 'text-emerald-300' }
})

// Preço mínimo para 30% de margem sobre o preço final
const precoMinimo30 = computed(() => custoTotal.value / 0.7)

useSeoMeta({
  title: 'Calculadora de margem e lucro de orçamento — Orcei Fácil',
  ogTitle: 'Calculadora de margem e lucro de orçamento | Blog Orcei Fácil',
  description: 'Descubra o lucro real de cada serviço: informe o preço cobrado e os custos e veja sua margem em R$ e %. Grátis, sem cadastro.',
  ogDescription: 'Será que esse serviço deu lucro mesmo? Calcule a margem real em segundos e pare de descobrir o prejuízo só no fim do mês.',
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
            name: 'Calculadora de margem e lucro de orçamento',
            description: 'Calculadora gratuita para prestadores de serviço descobrirem o lucro real e a margem de cada orçamento.',
            inLanguage: 'pt-BR'
          },
          {
            '@type': 'FAQPage',
            '@id': `${pageUrl}#faq`,
            mainEntity: [
              { '@type': 'Question', name: 'Qual é uma margem de lucro boa para prestador de serviço?', acceptedAnswer: { '@type': 'Answer', text: 'Como referência, acima de 30% sobre o preço final é saudável; entre 15% e 30% é apertada; abaixo de 15% qualquer imprevisto vira prejuízo. O ideal varia por segmento e região.' } },
              { '@type': 'Question', name: 'Margem e markup são a mesma coisa?', acceptedAnswer: { '@type': 'Answer', text: 'Não. Margem é o lucro dividido pelo preço final. Markup é o lucro dividido pelo custo. Um serviço de R$ 1.000 com custo de R$ 700 tem margem de 30% e markup de cerca de 43%.' } },
              { '@type': 'Question', name: 'Por que meu lucro some no fim do mês mesmo vendendo bem?', acceptedAnswer: { '@type': 'Answer', text: 'Quase sempre são os custos que não entraram no orçamento: deslocamento, taxas, ferramentas, retrabalho e o seu próprio tempo. Liste todos os custos aqui antes de fechar o preço.' } }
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
        <span class="text-ink font-medium">Calculadora de margem e lucro</span>
      </nav>

      <header class="space-y-4 pb-8 border-b border-surface-line mb-8">
        <span class="badge-category">Ferramenta grátis</span>
        <h1 class="text-3xl sm:text-5xl font-black text-ink tracking-tight leading-tight">
          Calculadora de margem e lucro de orçamento
        </h1>
        <p class="text-lg text-ink-muted leading-relaxed">
          Esse serviço deu lucro mesmo? Informe o preço cobrado e os custos e veja sua margem real em R$ e % — antes de descobrir o prejuízo só no fim do mês.
        </p>
      </header>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <!-- Entradas -->
        <section class="p-6 rounded-2xl bg-surface-soft border border-surface-line space-y-5">
          <h2 class="font-bold text-lg text-ink">Preço e custos do serviço</h2>

          <label class="block space-y-1.5">
            <span class="text-sm font-semibold text-ink">Preço cobrado do cliente (R$)</span>
            <input v-model.number="precoCobrado" type="number" min="0" step="10" class="w-full px-4 py-3 rounded-xl border border-surface-line bg-white text-ink font-semibold focus:outline-none focus:ring-2 focus:ring-brand/40" />
          </label>

          <label class="block space-y-1.5">
            <span class="text-sm font-semibold text-ink">Materiais (R$)</span>
            <input v-model.number="custoMateriais" type="number" min="0" step="10" class="w-full px-4 py-3 rounded-xl border border-surface-line bg-white text-ink font-semibold focus:outline-none focus:ring-2 focus:ring-brand/40" />
          </label>

          <label class="block space-y-1.5">
            <span class="text-sm font-semibold text-ink">Mão de obra — sua hora + ajudante (R$)</span>
            <input v-model.number="custoMaoDeObra" type="number" min="0" step="10" class="w-full px-4 py-3 rounded-xl border border-surface-line bg-white text-ink font-semibold focus:outline-none focus:ring-2 focus:ring-brand/40" />
          </label>

          <label class="block space-y-1.5">
            <span class="text-sm font-semibold text-ink">Deslocamento e taxas (R$)</span>
            <input v-model.number="deslocamentoTaxas" type="number" min="0" step="10" class="w-full px-4 py-3 rounded-xl border border-surface-line bg-white text-ink font-semibold focus:outline-none focus:ring-2 focus:ring-brand/40" />
          </label>

          <label class="block space-y-1.5">
            <span class="text-sm font-semibold text-ink">Outros custos — ferramentas, retrabalho (R$)</span>
            <input v-model.number="outrosCustos" type="number" min="0" step="10" class="w-full px-4 py-3 rounded-xl border border-surface-line bg-white text-ink font-semibold focus:outline-none focus:ring-2 focus:ring-brand/40" />
          </label>
        </section>

        <!-- Resultado -->
        <section class="p-6 rounded-2xl bg-navy text-white space-y-5 flex flex-col">
          <h2 class="font-bold text-lg">Seu lucro real</h2>
          <p class="text-4xl sm:text-5xl font-black tracking-tight">{{ brl(lucroBruto) }}</p>
          <p class="text-sm text-slate-300">Margem de {{ pct(margem) }} sobre o preço · markup de {{ pct(markup) }} sobre o custo</p>

          <div :class="['p-4 rounded-xl bg-white/10 border border-white/10', diagnostico.cor]">
            <p class="font-bold text-sm">{{ diagnostico.titulo }}</p>
            <p class="text-xs leading-relaxed mt-1 text-slate-300">{{ diagnostico.texto }}</p>
          </div>

          <dl class="space-y-2 text-sm border-t border-slate-700 pt-4">
            <div class="flex justify-between"><dt class="text-slate-400">Preço cobrado</dt><dd class="font-semibold">{{ brl(preco) }}</dd></div>
            <div class="flex justify-between"><dt class="text-slate-400">Custo total</dt><dd class="font-semibold">{{ brl(custoTotal) }}</dd></div>
            <div class="flex justify-between"><dt class="text-slate-400">Preço mínimo p/ 30% de margem</dt><dd class="font-semibold">{{ brl(precoMinimo30) }}</dd></div>
          </dl>

          <div class="pt-2 mt-auto">
            <a :href="siteLink('calculadora-margem-lucro', 'resultado')" target="_blank" rel="noopener" class="btn-primary w-full text-center text-sm">
              Gerar este orçamento com IA →
            </a>
            <p class="text-xs text-slate-400 text-center mt-3">
              Com o preço certo, gere a proposta profissional em 2 minutos.
            </p>
          </div>
        </section>
      </div>

      <section class="prose prose-lg max-w-none mb-10">
        <h2>Margem ou markup? Use os dois, sem confundir</h2>
        <p><strong>Margem</strong> é o lucro dividido pelo preço final — é ela que diz quanto do que você cobra realmente fica com você. <strong>Markup</strong> é o lucro dividido pelo custo — útil para formar o preço a partir dos custos. A confusão entre os dois é um dos motivos mais comuns de orçamento que parece lucrativo e fecha o mês no vermelho.</p>
        <p>Se a sua margem ficou abaixo de 30%, não é só "aumentar o preço": revise os custos que normalmente ficam de fora — deslocamento, desgaste de ferramentas e aquele retrabalho que ninguém cobra. Depois, use a <NuxtLink to="/ferramentas/calculadora-quanto-cobrar/">calculadora de quanto cobrar</NuxtLink> para refazer o preço do próximo serviço já com a margem certa.</p>
      </section>

      <section class="mb-10">
        <h2 class="text-2xl font-bold text-ink mb-6">Perguntas frequentes</h2>
        <div class="space-y-4">
          <div class="p-5 rounded-2xl bg-surface-soft border border-surface-line">
            <h3 class="font-bold text-ink mb-1">Qual é uma margem de lucro boa para prestador de serviço?</h3>
            <p class="text-sm text-ink-muted leading-relaxed">Como referência, acima de 30% sobre o preço final é saudável; entre 15% e 30% é apertada; abaixo de 15% qualquer imprevisto vira prejuízo. O ideal varia por segmento e região.</p>
          </div>
          <div class="p-5 rounded-2xl bg-surface-soft border border-surface-line">
            <h3 class="font-bold text-ink mb-1">Margem e markup são a mesma coisa?</h3>
            <p class="text-sm text-ink-muted leading-relaxed">Não. Margem é o lucro dividido pelo preço final. Markup é o lucro dividido pelo custo. Um serviço de R$ 1.000 com custo de R$ 700 tem margem de 30% e markup de cerca de 43%.</p>
          </div>
          <div class="p-5 rounded-2xl bg-surface-soft border border-surface-line">
            <h3 class="font-bold text-ink mb-1">Por que meu lucro some no fim do mês mesmo vendendo bem?</h3>
            <p class="text-sm text-ink-muted leading-relaxed">Quase sempre são os custos que não entraram no orçamento: deslocamento, taxas, ferramentas, retrabalho e o seu próprio tempo. Liste todos os custos aqui antes de fechar o preço.</p>
          </div>
        </div>
      </section>

      <p class="text-xs text-ink-muted leading-relaxed border-t border-surface-line pt-6">
        Valores de referência para planejamento. A margem ideal varia por segmento, região e estrutura de custos — use o resultado como ponto de partida, não como regra absoluta.
      </p>

      <CtaBanner
        title="Achou a margem? Agora formalize o preço"
        subtitle="Gere um orçamento em PDF com os valores discriminados e link de aprovação — o cliente aprova e você não precisa cobrar no WhatsApp."
        button-text="Gerar Orçamento Grátis com IA →"
      />
    </article>
  </div>
</template>
