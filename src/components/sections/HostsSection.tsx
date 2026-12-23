"use client";

import { motion } from "framer-motion";

import { Host } from "@/lib/types";

const fallbackHosts: Host[] = [
    { id: '5', name: "Lair Mendonça", bio: "À frente da Turismo FM, cuidando para que a rádio siga perto de quem ouve, todos os dias.", avatar: "/images/equipe/lair-mendonca.jpg", role: "Diretor Geral", sortOrder: 1 },
    { id: '6', name: "Dony Ribeiro", bio: "Responsável pela identidade artística da programação, para cada hora no ar ter a cara da Turismo FM.", avatar: "/images/equipe/dony-ribeiro.jpg", role: "Diretor Artístico", sortOrder: 2 },
    { id: '1', name: "Wellington Vilela", bio: "No comando do Turismo Hits, conduzindo o melhor conteúdo e energia para todas as manhãs.", avatar: "/images/locutores/wellington-vilela.jpg" },
    { id: '2', name: "Gisele Duarte", bio: "Apresentando o programa A Tarde é Nossa! com muita animação, interatividade e os melhores hits.", avatar: "/images/locutores/gisele-duarte.jpg" },
    { id: '3', name: "Frank Cordão", bio: "Comandando o Território Sertanejo, o espaço perfeito para os seus finais de tarde serem acompanhados da boa música caipira.", avatar: "/images/locutores/frank-cordao.jpg" },
];

function bySortOrder(a: Host, b: Host) {
    return (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name, 'pt-BR');
}

function HostCard({ host }: { host: Host }) {
    const isDirector = Boolean(host.role);
    return (
        <div className="mr-6 md:mr-8 w-[260px] sm:w-[300px] shrink-0 bg-surface border border-white/5 rounded-[2rem] p-8 text-center flex flex-col items-center group hover:border-primary/50 transition-colors shadow-2xl">
            <div className="relative w-32 h-32 rounded-full overflow-hidden mb-6 border-4 border-background shadow-xl">
                <img src={host.avatar || "/images/placeholders/host-placeholder.svg"} alt={host.name} loading="lazy" decoding="async" width={128} height={128} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
            </div>

            <h3 className="text-2xl font-display font-semibold transition-colors group-hover:text-primary mb-1 text-white">{host.name}</h3>
            <p className="text-primary text-sm tracking-widest uppercase mb-4">{host.role || "Locutor"}</p>
            <p className="text-sm text-balance leading-relaxed text-white/50 mb-6 flex-grow">{host.bio || (isDirector ? "" : "Locutor da Turismo FM")}</p>

            <div className="mt-auto rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">
                {isDirector ? "Direção Turismo FM" : "No ar na Turismo FM"}
            </div>
        </div>
    );
}

export default function HostsSection({ hosts }: { hosts: Host[] }) {
    const displayed = [...(hosts.length > 0 ? hosts : fallbackHosts)].sort(
        (a, b) => Number(Boolean(b.role)) - Number(Boolean(a.role)) || bySortOrder(a, b)
    );
    // Velocidade constante (~35px/s), independente de quantas pessoas houver.
    const duration = `${Math.max(30, displayed.length * 9)}s`;

    return (
        <section id="equipe" className="py-24 bg-background relative overflow-hidden">
            <div className="text-center mb-16">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                >
                    <span className="text-primary font-bold tracking-widest uppercase text-sm mb-2 block">Nossa Voz</span>
                    <h2 className="text-4xl md:text-5xl font-display font-medium text-balance">
                        Quem faz a rádio acontecer.
                    </h2>
                </motion.div>
            </div>

            <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="team-marquee relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
                aria-label="Equipe da Turismo FM"
            >
                <div
                    className="team-marquee-track flex w-max items-stretch py-2"
                    style={{ ["--marquee-duration" as string]: duration }}
                >
                    {displayed.map((host) => (
                        <HostCard key={host.id} host={host} />
                    ))}
                    <div className="flex items-stretch" aria-hidden="true">
                        {displayed.map((host) => (
                            <HostCard key={`dup-${host.id}`} host={host} />
                        ))}
                    </div>
                </div>
            </motion.div>
        </section>
    );
}
