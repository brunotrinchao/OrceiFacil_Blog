/**
 * Otimiza URLs de imagem do Cloudinary sem trocar de provedor:
 * insere a transformação f_auto (melhor formato, ex.: AVIF/WebP),
 * q_auto (qualidade automática) e largura máxima na URL.
 * Imagens locais ou de outro host voltam intactas.
 */
export function optimizeImage(image: string | undefined, width = 1200): string | undefined {
  if (!image) return image
  if (!image.includes('res.cloudinary.com')) return image
  if (image.includes('/upload/f_auto')) return image
  return image.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`)
}
