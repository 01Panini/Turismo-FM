"use client";

import { motion } from "framer-motion";
import { Clock, User } from "lucide-react";

import { Program } from "@/lib/types";
import { useRadioPlayer } from "@/components/player/RadioPlayerProvider";

const fallbackPrograms: Program[] = [
    { id: '1', title: "Canta Viola", startTime: "05:00", endTime: "08:00", hostName: "Ivosmar Santana", dayOfWeek: 1, live: false },
    { id: '2', title: "Turismo Hits", startTime: "08:00", endTime: "11:00", hostName: "Wellington Vilela", dayOfWeek: 1, live: true },
    { id: '3', title: "Programação Musical", startTime: "11:00", endTime: "13:00", hostName: "Turismo FM", dayOfWeek: 1, live: false },
    { id: '4', title: "A Tarde é Nossa!", startTime: "13:00", endTime: "16:00", hostName: "Gisele Duarte", dayOfWeek: 1, live: false },
    { id: '5', title: "Território Sertanejo", startTime: "16:00", endTime: "22:00", hostName: "Frank Cordão", dayOfWeek: 1, live: false },
    { id: '6', title: "Love Songs", startTime: "22:00", endTime: "05:00", hostName: "Turismo FM", dayOfWeek: 1, live: false },
];

// Banners oficiais dos programas (vindos do site antigo da rádio)
// h é a altura do banner para 1350 de largura; o card mostra o banner inteiro, sem cortar
const programBanners: Record<string, { src: string; h: number }> = {
    "Canta Viola": { src: "/images/programas/canta-viola.jpg", h: 450 },
    "Turismo Hits": { src: "/images/programas/turismo-hits.jpg", h: 450 },
    "A Tarde é Nossa!": { src: "/images/programas/a-tarde-e-nossa.jpg", h: 350 },
    "Território Sertanejo": { src: "/images/programas/territorio-sertanejo.jpg", h: 350 },
    "A Voz do Brasil": { src: "/images/programas/a-voz-do-brasil.jpg", h: 450 },
    "Love Songs": { src: "/images/programas/love-songs.jpg", h: 350 },
};

const daysMap = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function getDayLabel(dayOfWeek: number): string {
    if (dayOfWeek === -1) return 'Todos os dias';
    if (dayOfWeek === 7) return 'Seg a Sex';
    return daysMap[dayOfWeek];
}

export default function RadioProgramsSection({ programs }: { programs: Program[] }) {
    const displayedPrograms = programs.length > 0 ? programs : fallbackPrograms;
    const { currentProgram } = useRadioPlayer();

    return (
        <section id="programacao" className="py-24 bg-background text-white relative overflow-hidden">
            <div className="container mx-auto px-6 mb-16">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                >
                    <span className="text-primary font-bold tracking-widest uppercase text-sm mb-2 block">Programação</span>
                    <h2 className="text-4xl md:text-5xl font-display font-medium text-balance">
                        Nossa grade.
                    </h2>
                </motion.div>
            </div>

            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {displayedPrograms.map((prog, i) => (
                        <motion.div
                            key={prog.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: i * 0.1 }}
                            className="bg-surface border border-white/5 rounded-3xl p-8 relative overflow-hidden group hover:border-primary/50 transition-colors"
                        >
                            {programBanners[prog.title] && (
                                <img
                                    src={programBanners[prog.title].src}
                                    alt={`Banner do programa ${prog.title}`}
                                    loading="lazy"
                                    decoding="async"
                                    width={1350}
                                    height={programBanners[prog.title].h}
                                    style={{ aspectRatio: `1350 / ${programBanners[prog.title].h}` }}
                                    className="-mx-8 -mt-8 mb-6 block w-[calc(100%+4rem)] max-w-none h-auto object-cover"
                                />
                            )}

                            {(prog.live || currentProgram?.id === prog.id) && (
                                <div className="absolute z-10 top-6 right-6 flex items-center gap-2 bg-red-500/10 border border-red-500/30 px-3 py-1 rounded-full">
                                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                                    <span className="text-[10px] font-bold tracking-widest text-red-500 uppercase">NO AR</span>
                                </div>
                            )}

                            <h3 className="text-2xl font-display font-bold mb-6 text-white group-hover:text-primary transition-colors">{prog.title}</h3>

                            <div className="flex flex-col gap-3 text-white/70">
                                <div className="flex items-center gap-3">
                                    <Clock size={18} className="text-primary" />
                                    <span className="text-sm font-medium">{getDayLabel(prog.dayOfWeek)} • {prog.startTime} - {prog.endTime}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <User size={18} className="text-primary" />
                                    <span className="text-sm font-medium">{prog.hostName}</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
