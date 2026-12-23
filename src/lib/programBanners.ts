// Banners oficiais dos programas (vindos do site antigo da rádio).
// h é a altura do banner para 1350 de largura; o card mostra o banner inteiro, sem cortar.
// Valem quando o programa não tem imagem própria cadastrada no painel.
export const programBanners: Record<string, { src: string; h: number }> = {
    "Canta Viola": { src: "/images/programas/canta-viola.jpg", h: 450 },
    "Turismo Hits": { src: "/images/programas/turismo-hits.jpg", h: 450 },
    "A Tarde é Nossa!": { src: "/images/programas/a-tarde-e-nossa.jpg", h: 350 },
    "Território Sertanejo": { src: "/images/programas/territorio-sertanejo.jpg", h: 350 },
    "A Voz do Brasil": { src: "/images/programas/a-voz-do-brasil.jpg", h: 450 },
    "Love Songs": { src: "/images/programas/love-songs.jpg", h: 350 },
};

/** Imagem que aparece no site para o programa: a do painel, ou a padrão pelo título. */
export function programImage(program: { title: string; image?: string | null }): string | null {
    return program.image || programBanners[program.title]?.src || null;
}
