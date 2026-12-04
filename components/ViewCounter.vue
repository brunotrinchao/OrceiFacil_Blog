<script setup lang="ts">
const props = defineProps<{ slug: string }>()

// null = ainda carregando ou contador não configurado (o componente some)
const views = ref<number | null>(null)

const formatted = computed(() =>
  views.value === null ? '' : views.value.toLocaleString('pt-BR')
)

onMounted(async () => {
  try {
    const seenKey = `viewed:${props.slug}`
    const alreadyCounted = sessionStorage.getItem(seenKey)
    // Conta 1x por sessão: recarregar a página não infla o número.
    // Robôs e o pré-render não passam por aqui (só roda no navegador, após o mount).
    const method = alreadyCounted ? 'GET' : 'POST'
    const res = await $fetch<{ views: number }>(`/api/views/${props.slug}`, { method })
    if (typeof res?.views === 'number') {
      views.value = res.views
      sessionStorage.setItem(seenKey, '1')
    }
  } catch {
    // Sem Upstash configurado (ou API fora): não mostra nada, não quebra o post.
    views.value = null
  }
})
</script>

<template>
  <span v-if="views !== null" class="inline-flex items-center gap-1 text-xs text-ink-muted font-medium">
    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
    {{ formatted }} {{ views === 1 ? 'visualização' : 'visualizações' }}
  </span>
</template>
