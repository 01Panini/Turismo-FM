"use client";

import { motion } from "framer-motion";

import { Host } from "@/lib/types";

const fallbackHosts: Host[] = [
    { id: '5', name: "Lair Mendonça", bio: null, avatar: "/images/equipe/lair-mendonca.jpg", role: "Diretor Geral", sortOrder: 1 },
    { id: '6', name: "Dony Ribeiro", bio: null, avatar: "/images/equipe/dony-ribeiro.jpg", role: "Diretor Artístico", sortOrder: 2 },
    { id: '1', name: "Wellington Vilela", bio: "No comando do Turismo Hits, conduzindo o melhor conteúdo e energia para todas as manhãs.", avatar: "/images/locutores/wellington-vilela.jpg" },
    { id: '2', name: "Gisele Duarte", bio: "Apresentando o programa A Tarde é Nossa! com muita animação, interatividade e os melhores hits.", avatar: "/images/locutores/gisele-duarte.jpg" },
    { id: '3', name: "Frank Cordão", bio: "Comandando o Território Sertanejo, o espaço perfeito para os seus finais de tarde serem acompanhados da boa música caipira.", avatar: "/images/locutores/frank-cordao.jpg" },
];

function bySortOrder(a: Host, b: Host) {
    return (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name, 'pt-BR');
}

export default function HostsSection({ hosts }: { hosts: Host[] }) {
    const displayed = [...(hosts.length > 0 ? hosts : fallbackHosts)].sort(bySortOrder);
    const directors = displayed.filter((h) => h.role);
    const voices = displayed.filter((h) => !h.role);
    const groups = [directors, voices].filter((g) => g.length > 0);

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

            <div className="container mx-auto px-6 space-y-8">
                {groups.map((group, groupIndex) => (
                    <div key={groupIndex} className="flex flex-wrap justify-center gap-8">
                        {group.map((host, i) => {
                            const isDirector = Boolean(host.role);
                            return (
                                <motion.div
                                    key={host.id}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5, delay: i * 0.1 }}
                                    className="w-full sm:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.34rem)] xl:w-[calc(25%-1.5rem)] bg-surface border border-white/5 rounded-[2rem] p-8 text-center flex flex-col items-center group hover:border-primary/50 transition-colors shadow-2xl"
                                >
                                    <div className="relative w-32 h-32 rounded-full overflow-hidden mb-6 border-4 border-background shadow-xl">
                                        <img src={host.avatar || "/images/placeholders/host-placeholder.svg"} alt={host.name} loading="lazy" decoding="async" width={128} height={128} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                                    </div>

                                    <h3 className="text-2xl font-display font-semibold transition-colors group-hover:text-primary mb-1 text-white">{host.name}</h3>
                                    <p className="text-primary text-sm tracking-widest uppercase mb-4">{host.role || "Locutor"}</p>
                                    <p className="text-sm text-balance leading-relaxed text-white/50 mb-6 flex-grow">{host.bio || (isDirector ? "" : "Locutor da Turismo FM")}</p>

                                    <div className="mt-auto rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">
                                        {isDirector ? "Direção Turismo FM" : "No ar na Turismo FM"}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </section>
    );
}
