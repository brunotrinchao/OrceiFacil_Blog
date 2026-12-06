/**
 * ensure-cta.mjs — garante o CTA padrão do OrceiFácil em todo post do blog.
 *
 * Destino do CTA (decisão do Bruno, 06/12/2026): a PÁGINA PRINCIPAL
 * https://orceifacil.com.br/ com UTM — não mais o app. A página explica o
 * produto, mostra os preços e o 1º orçamento grátis, e deve converter
 * melhor o tráfego frio do que a tela de login do app (onde o botão
 * "Entrar com Google" só funciona depois de marcar o aceite de termos).
 *
 * Por que este script existe: o gerador (scripts/generate.mjs) pede ao modelo
 * "2 CTAs para https://orceifacil.com.br", mas o texto gerado varia — o link
 * pode vir sem UTM ou nem aparecer no corpo. O CTA renderizado (CtaBanner.vue)
 * já cobre o fim da página, mas o CTA dentro do conteúdo é o que o validador
 * conta e o que o leitor encontra no meio da leitura. Este script fecha essa
 * lacuna de forma determinística.
 *
 * Migração: posts que já têm o bloco antigo apontando para o app recebem a
 * troca da URL no lugar — nada é duplicado e nenhum post é reescrito do zero.
 *
 * Uso:
 *   node scripts/ensure-cta.mjs           # acrescenta o bloco aos posts sem CTA e migra os antigos
 *   node scripts/ensure-cta.mjs --check   # só lista os posts sem CTA ou com o destino antigo (exit 1 se houver)
 *
 * Idempotente: posts que já contêm o bloco com o destino novo não são tocados.
 * Só acrescenta texto no fim do arquivo (ou troca a URL do bloco) — nunca
 * edita o frontmatter.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const POSTS_DIR = path.join(__dirname, '../content/posts')

export const CTA_MARKER = '## Monte este orçamento em 2 minutos'

export const OLD_CTA_URL = 'https://app.orceifacil.com.br/?utm_source=blog-orceifacil&utm_medium=post-conteudo&utm_campaign=monetizacao-automatica&utm_content=post-fim'

export const NEW_CTA_URL = 'https://orceifacil.com.br/?utm_source=blog-orceifacil&utm_medium=post-conteudo&utm_campaign=monetizacao-automatica&utm_content=post-fim'

export const CTA_BLOCK = `## Monte este orçamento em 2 minutos

Não perca tempo montando proposta na mão: veja como funciona o [Orcei Fácil](https://orceifacil.com.br/?utm_source=blog-orceifacil&utm_medium=post-conteudo&utm_campaign=monetizacao-automatica&utm_content=post-fim) — descreva o serviço do seu jeito e a IA gera um orçamento profissional em PDF, com link de aprovação para o cliente. O primeiro orçamento é grátis, sem cartão.

Quer precificar antes? Use a [calculadora gratuita de quanto cobrar](https://blog.orceifacil.com.br/ferramentas/calculadora-quanto-cobrar/) e baixe o [pack gratuito de modelos de orçamento](https://blog.orceifacil.com.br/materiais/pack-modelos-orcamento/).`

function listPostFiles() {
  if (!fs.existsSync(POSTS_DIR)) return []
  return fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => path.join(POSTS_DIR, f))
    .sort()
}

function ctaState(filePath) {
  const content = fs.readFileSync(filePath, 'utf8')
  if (!content.includes(CTA_MARKER)) return 'missing'
  if (content.includes(OLD_CTA_URL)) return 'migrate'
  return 'ok'
}

function appendCta(filePath) {
  const content = fs.readFileSync(filePath, 'utf8')
  const ending = content.endsWith('\n') ? '\n' : '\n\n'
  fs.writeFileSync(filePath, `${content}${ending}---\n\n${CTA_BLOCK}\n`, 'utf8')
}

function migrateCta(filePath) {
  const content = fs.readFileSync(filePath, 'utf8')
  fs.writeFileSync(filePath, content.replaceAll(OLD_CTA_URL, NEW_CTA_URL), 'utf8')
}

function main() {
  const checkOnly = process.argv.includes('--check')
  const files = listPostFiles()
  const missing = files.filter((f) => ctaState(f) === 'missing')
  const toMigrate = files.filter((f) => ctaState(f) === 'migrate')

  if (missing.length === 0 && toMigrate.length === 0) {
    console.log(`✅ Todos os ${files.length} posts já têm o CTA da página principal.`)
    return
  }

  if (missing.length > 0) {
    console.log(`⚠️ ${missing.length} de ${files.length} posts sem CTA:`)
    for (const f of missing) console.log(`   - ${path.basename(f)}`)
  }
  if (toMigrate.length > 0) {
    console.log(`⚠️ ${toMigrate.length} post(s) com o CTA antigo (app — será migrado para a página principal):`)
    for (const f of toMigrate) console.log(`   - ${path.basename(f)}`)
  }

  if (checkOnly) {
    process.exit(1)
  }

  for (const f of missing) appendCta(f)
  for (const f of toMigrate) migrateCta(f)
  console.log(`✅ CTA acrescentado a ${missing.length} post(s) e migrado em ${toMigrate.length} post(s).`)
}

// Executa só quando chamado direto (o arquivo também pode ser importado em testes).
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main()
}
