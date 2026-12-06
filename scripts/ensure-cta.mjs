/**
 * ensure-cta.mjs — garante o CTA padrão do OrceiFácil em todo post do blog.
 *
 * Por que este script existe: o gerador (scripts/generate.mjs) pede ao modelo
 * "2 CTAs para https://orceifacil.com.br", mas o texto gerado varia — o link
 * pode vir sem UTM, apontar só para o site institucional ou nem aparecer no
 * corpo. O CTA renderizado (CtaBanner.vue) já cobre o fim da página, mas o
 * CTA dentro do conteúdo é o que o validador conta e o que o leitor encontra
 * no meio da leitura. Este script fecha essa lacuna de forma determinística.
 *
 * Uso:
 *   node scripts/ensure-cta.mjs           # acrescenta o bloco aos posts sem CTA
 *   node scripts/ensure-cta.mjs --check   # só lista os posts sem CTA (exit 1 se houver)
 *
 * Idempotente: posts que já contêm "app.orceifacil.com.br" não são tocados.
 * Só acrescenta texto no fim do arquivo — nunca edita o frontmatter.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const POSTS_DIR = path.join(__dirname, '../content/posts')

export const CTA_MARKER = 'app.orceifacil.com.br'

export const CTA_BLOCK = `## Monte este orçamento em 2 minutos

Não perca tempo montando proposta na mão: descreva o serviço do seu jeito no [Orcei Fácil](https://app.orceifacil.com.br/?utm_source=blog-orceifacil&utm_medium=post-conteudo&utm_campaign=monetizacao-automatica&utm_content=post-fim) e a IA gera um orçamento profissional em PDF, com link de aprovação para o cliente. Grátis para testar.

Quer precificar antes? Use a [calculadora gratuita de quanto cobrar](https://blog.orceifacil.com.br/ferramentas/calculadora-quanto-cobrar/) e baixe o [pack gratuito de modelos de orçamento](https://blog.orceifacil.com.br/materiais/pack-modelos-orcamento/).`

function listPostFiles() {
  if (!fs.existsSync(POSTS_DIR)) return []
  return fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => path.join(POSTS_DIR, f))
    .sort()
}

function needsCta(filePath) {
  const content = fs.readFileSync(filePath, 'utf8')
  return !content.includes(CTA_MARKER)
}

function appendCta(filePath) {
  const content = fs.readFileSync(filePath, 'utf8')
  const ending = content.endsWith('\n') ? '\n' : '\n\n'
  fs.writeFileSync(filePath, `${content}${ending}---\n\n${CTA_BLOCK}\n`, 'utf8')
}

function main() {
  const checkOnly = process.argv.includes('--check')
  const files = listPostFiles()
  const missing = files.filter(needsCta)

  if (missing.length === 0) {
    console.log(`✅ Todos os ${files.length} posts já têm o CTA do app.`)
    return
  }

  console.log(`⚠️ ${missing.length} de ${files.length} posts sem CTA do app:`)
  for (const f of missing) console.log(`   - ${path.basename(f)}`)

  if (checkOnly) {
    process.exit(1)
  }

  for (const f of missing) appendCta(f)
  console.log(`✅ CTA acrescentado a ${missing.length} post(s).`)
}

// Executa só quando chamado direto (o arquivo também pode ser importado em testes).
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main()
}
