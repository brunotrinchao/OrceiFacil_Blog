<script setup lang="ts">
const props = defineProps<{
  title: string
  text: string
  url: string
}>()

const canNativeShare = ref(false)
const showFallback = ref(false)
const copied = ref(false)

onMounted(() => {
  // Web Share API (o compartilhamento "nativo" do celular/navegador):
  // abre a tela de compartilhar do sistema, com WhatsApp, Telegram, e-mail etc.
  canNativeShare.value = typeof navigator !== 'undefined' && 'share' in navigator
})

async function share() {
  if (canNativeShare.value) {
    try {
      await navigator.share({ title: props.title, text: props.text, url: props.url })
      return
    } catch (err: any) {
      // Usuário fechou a tela de compartilhar: não é erro, só não faz nada.
      if (err?.name === 'AbortError') return
    }
  }
  // Sem Web Share API (desktop, na maioria): mostra as opções manuais.
  showFallback.value = !showFallback.value
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText(props.url)
  } catch {
    // Fallback para navegadores sem acesso à área de transferência
    const el = document.createElement('textarea')
    el.value = props.url
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    document.body.removeChild(el)
  }
  copied.value = true
  setTimeout(() => { copied.value = false }, 2500)
}

const shareText = computed(() => `${props.title} — ${props.url}`)
const whatsappUrl = computed(() => `https://wa.me/?text=${encodeURIComponent(shareText.value)}`)
const xUrl = computed(() => `https://twitter.com/intent/tweet?text=${encodeURIComponent(props.title)}&url=${encodeURIComponent(props.url)}`)
</script>

<template>
  <div class="space-y-3">
    <button type="button" class="btn-secondary text-sm px-5 py-2.5" @click="share">
      <svg class="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="M8.59 13.51l6.83 3.98m-.01-10.98l-6.82 3.98M21 5a3 3 0 11-6 0 3 3 0 016 0zM9 12a3 3 0 11-6 0 3 3 0 016 0zm12 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
      Compartilhar
    </button>

    <div v-if="showFallback" class="flex flex-wrap items-center gap-2 pt-1">
      <button type="button" class="px-4 py-2 rounded-full text-sm font-semibold border bg-white text-ink-muted border-surface-line hover:border-brand/40 hover:text-brand" @click="copyLink">
        {{ copied ? 'Link copiado!' : 'Copiar link' }}
      </button>
      <a :href="whatsappUrl" target="_blank" rel="noopener" class="px-4 py-2 rounded-full text-sm font-semibold border bg-white text-ink-muted border-surface-line hover:border-brand/40 hover:text-brand">
        WhatsApp
      </a>
      <a :href="xUrl" target="_blank" rel="noopener" class="px-4 py-2 rounded-full text-sm font-semibold border bg-white text-ink-muted border-surface-line hover:border-brand/40 hover:text-brand">
        X (Twitter)
      </a>
    </div>
  </div>
</template>
