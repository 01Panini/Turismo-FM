import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Prévia: patrocinadores | Turismo FM 90.3',
  robots: { index: false, follow: false },
};

type Supporter = {
  name: string;
  segment: string;
  initials: string;
  tint: string;
};

// Apoiadores de exemplo, só para visualizar o formato.
const supporters: Supporter[] = [
  { name: 'Supermercado Exemplo', segment: 'Supermercado', initials: 'SE', tint: 'from-emerald-500/30 to-emerald-500/5' },
  { name: 'Farmácia Exemplo', segment: 'Farmácia', initials: 'FE', tint: 'from-sky-500/30 to-sky-500/5' },
  { name: 'Auto Peças Exemplo', segment: 'Auto peças', initials: 'AE', tint: 'from-rose-500/30 to-rose-500/5' },
];

function WhatsIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.2h.01c5.46 0 9.91-4.45 9.91-9.91A9.84 9.84 0 0 0 12.04 2Zm5.8 14.03c-.24.68-1.42 1.3-1.95 1.34-.5.05-1.13.07-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.18-4.94-4.37-.14-.2-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.65.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.2-.15.31-.29.48-.15.17-.31.38-.44.51-.15.14-.3.3-.13.6.17.29.76 1.25 1.63 2.03 1.12 1 2.07 1.31 2.36 1.46.29.14.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.65-.14.27.1 1.7.8 1.99.95.29.14.48.22.55.34.07.12.07.68-.17 1.36Z" />
    </svg>
  );
}

export default function SponsorsPreviewPage() {
  return (
    <main className="min-h-screen bg-background pt-28">
      <div className="container mx-auto px-6">
        <div className="mx-auto mb-10 w-fit rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
          Prévia da seção de patrocinadores · não está no site
        </div>
      </div>

      <section id="patrocinadores" className="relative overflow-hidden border-y border-white/5 bg-surface py-24">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

        <div className="container relative mx-auto px-6">
          <div className="mb-14 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="mb-2 block text-sm font-bold uppercase tracking-widest text-primary">Patrocinadores</span>
              <h2 className="text-4xl font-display font-medium text-balance md:text-5xl">
                Marcas que fazem a 90.3 acontecer.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-white/50">
              Quem apoia a Turismo FM fala com Goiatuba todos os dias. Conheça e chame direto no WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Patrocinador Master */}
            <article className="group relative overflow-hidden rounded-[2rem] border border-primary/40 bg-gradient-to-br from-primary/15 via-[#15161b] to-[#111216] p-6 shadow-[0_0_60px_rgba(255,184,0,0.12)] sm:col-span-2 md:p-8 lg:col-span-4">
              <div className="grid items-center gap-8 lg:grid-cols-[1.7fr_1fr]">
                <div className="overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
                  <img
                    src="/images/patrocinadores/gostinho-da-roca.jpg"
                    alt="Restaurante Gostinho da Roça"
                    className="aspect-[31/6] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex flex-col items-start">
                  <div className="mb-5 flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-primary px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.2em] text-black">
                      Patrocinador Master
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">Cota ouro</span>
                  </div>
                  <h3 className="text-3xl font-display font-semibold text-white md:text-4xl">Gostinho da Roça</h3>
                  <p className="mt-2 text-sm uppercase tracking-widest text-white/50">Restaurante · comida caseira</p>
                  <a
                    href="#"
                    className="mt-6 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary px-6 py-3 text-sm font-bold uppercase tracking-wider text-black shadow-[0_0_30px_rgba(255,184,0,0.35)] transition-transform hover:scale-[1.03]"
                  >
                    <WhatsIcon />
                    Chamar no WhatsApp
                  </a>
                </div>
              </div>
            </article>

            {/* Apoiadores */}
            {supporters.map((s) => (
              <article
                key={s.name}
                className="relative flex flex-col rounded-[1.75rem] border border-white/5 bg-[#15161b] p-6 transition-colors hover:border-primary/40"
              >
                <span className="absolute right-5 top-5 rounded-full border border-white/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-white/40">
                  Exemplo
                </span>
                <div className={`mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${s.tint} text-xl font-display font-bold text-white`}>
                  {s.initials}
                </div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Apoiador</span>
                <h3 className="mt-1 text-xl font-display font-semibold text-white">{s.name}</h3>
                <p className="mt-1 text-sm text-white/50">{s.segment}</p>
                <a href="#" className="mt-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white/80 transition-colors hover:border-primary/50 hover:text-primary">
                  <WhatsIcon className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              </article>
            ))}

            {/* Convite único */}
            <a
              href="#"
              className="group flex flex-col justify-between rounded-[1.75rem] border border-dashed border-primary/50 bg-primary/5 p-6 transition-colors hover:bg-primary/10"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Sua marca aqui</span>
                <h3 className="mt-2 text-2xl font-display font-semibold leading-tight text-white">Anuncie na 90.3</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">Cotas Master e Apoiador. Fale com o comercial.</p>
              </div>
              <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-bold uppercase tracking-wider text-black">
                <WhatsIcon className="h-3.5 w-3.5" />
                Quero anunciar
              </span>
            </a>
          </div>
        </div>
      </section>

      <div className="h-24" />
    </main>
  );
}
