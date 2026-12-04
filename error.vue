<script setup lang="ts">
// Página de erro global do Nuxt. A página do post lança um erro 404 quando
// o slug não existe, e é esta página que o visitante vê — com status HTTP
// 404 de verdade (antes, o post inexistente devolvia 200 com um aviso).
const error = useError()

const isNotFound = computed(() => error.value?.statusCode === 404)

useHead({
  title: isNotFound.value
    ? 'Página Não Encontrada | Blog Orcei Fácil'
    : 'Algo deu errado | Blog Orcei Fácil',
  meta: [
    { name: 'robots', content: 'noindex, follow' }
  ]
})
</script>

<template>
  <div class="min-h-screen flex flex-col justify-between bg-surface-soft text-ink font-sans">
    <AppHeader />

    <div class="max-w-3xl mx-auto px-4 py-20 text-center space-y-6">
      <div class="w-20 h-20 rounded-3xl bg-brand-soft text-brand font-black text-4xl flex items-center justify-center mx-auto shadow-inner">
        {{ error?.statusCode || 404 }}
      </div>
      <h1 class="text-3xl sm:text-4xl font-extrabold text-ink">
        {{ isNotFound ? 'Ops! Página não encontrada' : 'Algo deu errado' }}
      </h1>
      <p class="text-ink-muted text-base max-w-md mx-auto leading-relaxed">
        <template v-if="isNotFound">
          O artigo ou conteúdo que você procurava pode ter sido movido ou excluído.
        </template>
        <template v-else>
          Ocorreu um erro inesperado ao carregar esta página. Tente novamente em instantes.
        </template>
      </p>

      <div class="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
        <button type="button" class="btn-primary text-sm px-6 py-3" @click="clearError({ redirect: '/' })">
          ← Voltar para o Blog
        </button>
        <a href="https://orceifacil.com.br" target="_blank" rel="noopener" class="btn-secondary text-sm px-6 py-3">
          Ir para o Orcei Fácil
        </a>
      </div>

      <div v-if="isNotFound" class="pt-6">
        <p class="text-xs text-ink-muted font-medium mb-3">Ou explore uma categoria:</p>
        <div class="flex flex-wrap items-center justify-center gap-2">
          <NuxtLink to="/blog/categoria/vendas" class="badge-category">Vendas</NuxtLink>
          <NuxtLink to="/blog/categoria/reformas" class="badge-category">Reformas</NuxtLink>
          <NuxtLink to="/blog/categoria/eletrica" class="badge-category">Elétrica</NuxtLink>
          <NuxtLink to="/blog/categoria/gestao-financeira" class="badge-category">Gestão Financeira</NuxtLink>
        </div>
      </div>
    </div>

    <AppFooter />
  </div>
</template>
