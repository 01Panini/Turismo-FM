import { Sponsor } from "@/lib/types";

const COMMERCIAL_WHATSAPP =
    "https://wa.me/5564984081842?text=Vim%20do%20site%20e%20quero%20anunciar%20na%20Turismo%20FM";

function WhatsIcon({ className = "h-4 w-4" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.2h.01c5.46 0 9.91-4.45 9.91-9.91A9.84 9.84 0 0 0 12.04 2Zm5.8 14.03c-.24.68-1.42 1.3-1.95 1.34-.5.05-1.13.07-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.18-4.94-4.37-.14-.2-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.65.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.2-.15.31-.29.48-.15.17-.31.38-.44.51-.15.14-.3.3-.13.6.17.29.76 1.25 1.63 2.03 1.12 1 2.07 1.31 2.36 1.46.29.14.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.65-.14.27.1 1.7.8 1.99.95.29.14.48.22.55.34.07.12.07.68-.17 1.36Z" />
        </svg>
    );
}

function contactHref(s: Sponsor): string | null {
    if (s.whatsapp) return `https://wa.me/${s.whatsapp}`;
    if (s.website) return s.website;
    return null;
}

function initials(name: string) {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join("");
}

function FeaturedCard({ sponsor }: { sponsor: Sponsor }) {
    const href = contactHref(sponsor);
    return (
        <article className="group relative overflow-hidden rounded-[2rem] border border-primary/40 bg-gradient-to-br from-primary/15 via-[#15161b] to-[#111216] p-6 shadow-[0_0_60px_rgba(255,184,0,0.12)] sm:col-span-2 md:p-8 lg:col-span-4">
            <div className="grid items-center gap-8 lg:grid-cols-[1.7fr_1fr]">
                {sponsor.logo ? (
                    <div className="overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
                        <img
                            src={sponsor.logo}
                            alt={sponsor.name}
                            loading="lazy"
                            decoding="async"
                            className="aspect-[31/6] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                    </div>
                ) : (
                    <div className="flex aspect-[31/6] items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-4xl font-display font-bold text-white">
                        {sponsor.name}
                    </div>
                )}

                <div className="flex flex-col items-start">
                    <h3 className="text-3xl font-display font-semibold text-white md:text-4xl">{sponsor.name}</h3>
                    {sponsor.segment && (
                        <p className="mt-2 text-sm uppercase tracking-widest text-white/50">{sponsor.segment}</p>
                    )}
                    {href && (
                        <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-6 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary px-6 py-3 text-sm font-bold uppercase tracking-wider text-black shadow-[0_0_30px_rgba(255,184,0,0.35)] transition-transform hover:scale-[1.03]"
                        >
                            {sponsor.whatsapp && <WhatsIcon />}
                            {sponsor.whatsapp ? "Chamar no WhatsApp" : "Visitar site"}
                        </a>
                    )}
                </div>
            </div>
        </article>
    );
}

function SupporterCard({ sponsor }: { sponsor: Sponsor }) {
    const href = contactHref(sponsor);
    return (
        <article className="relative flex flex-col rounded-[1.75rem] border border-white/5 bg-[#15161b] p-6 transition-colors hover:border-primary/40">
            {sponsor.logo ? (
                <img
                    src={sponsor.logo}
                    alt={sponsor.name}
                    loading="lazy"
                    decoding="async"
                    className="mb-5 h-16 w-full rounded-2xl bg-white/5 object-contain p-2"
                />
            ) : (
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/30 to-primary/5 text-xl font-display font-bold text-white">
                    {initials(sponsor.name)}
                </div>
            )}
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Apoiador</span>
            <h3 className="mt-1 text-xl font-display font-semibold text-white">{sponsor.name}</h3>
            {sponsor.segment && <p className="mt-1 text-sm text-white/50">{sponsor.segment}</p>}
            {href && (
                <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white/80 transition-colors hover:border-primary/50 hover:text-primary"
                >
                    {sponsor.whatsapp && <WhatsIcon className="h-3.5 w-3.5" />}
                    {sponsor.whatsapp ? "WhatsApp" : "Site"}
                </a>
            )}
        </article>
    );
}

function AdvertiseCard({ wide }: { wide: boolean }) {
    return (
        <a
            href={COMMERCIAL_WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className={`group flex rounded-[1.75rem] border border-dashed border-primary/50 bg-primary/5 p-6 transition-colors hover:bg-primary/10 ${
                wide
                    ? "flex-col gap-6 sm:col-span-2 md:flex-row md:items-center md:justify-between lg:col-span-4 md:p-8"
                    : "flex-col justify-between"
            }`}
        >
            <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Sua marca aqui</span>
                <h3 className="mt-2 text-2xl font-display font-semibold leading-tight text-white">Anuncie na 90.3</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">Coloque sua marca em destaque na 90.3. Fale com o comercial.</p>
            </div>
            <span className={`inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-full bg-primary px-4 py-2 text-xs font-bold uppercase tracking-wider text-black ${wide ? "" : "mt-6"}`}>
                <WhatsIcon className="h-3.5 w-3.5" />
                Quero anunciar
            </span>
        </a>
    );
}

export default function SponsorsSection({ sponsors }: { sponsors: Sponsor[] }) {
    const featured = sponsors.filter((s) => s.featured);
    const supporters = sponsors.filter((s) => !s.featured);

    return (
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
                    {featured.map((s) => (
                        <FeaturedCard key={s.id} sponsor={s} />
                    ))}
                    {supporters.map((s) => (
                        <SupporterCard key={s.id} sponsor={s} />
                    ))}
                    <AdvertiseCard wide={supporters.length % 4 === 0} />
                </div>
            </div>
        </section>
    );
}
