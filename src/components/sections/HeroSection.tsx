"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { Play, Pause, Loader2 } from "lucide-react";
import { useRef } from "react";
import { useRadioPlayer } from "@/components/player/RadioPlayerProvider";
import ScrollingText from "@/components/ui/ScrollingText";
import SoundBars from "@/components/ui/SoundBars";
import type { Host } from "@/lib/types";

type HeroSectionProps = {
    heroImageUrl?: string | null;
    hosts?: Host[];
};

export default function HeroSection({ heroImageUrl, hosts = [] }: HeroSectionProps) {
    const ref = useRef(null);
    const { isPlaying, isLoading, songTitle, coverUrl, currentProgram, togglePlay } = useRadioPlayer();

    // Programa da grade que está no ar agora (horário de Brasília) e a foto do locutor dele
    const currentHost = currentProgram
        ? hosts.find((h) => h.name.toLowerCase() === currentProgram.hostName.toLowerCase())
        : undefined;
    const nowTitle = currentProgram?.title ?? "Programação Turismo FM";
    const nowSubtitle = isPlaying && songTitle
        ? `Tocando: ${songTitle}`
        : currentHost
            ? `com ${currentHost.name}`
            : "Música e informação 24 horas";
    const nowTime = currentProgram ? `${currentProgram.startTime.replace(":00", "h")} às ${currentProgram.endTime.replace(":00", "h")}` : null;
    const nowImage = currentHost?.avatar || (isPlaying ? coverUrl : null);

    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start start", "end start"],
    });

    const yBg = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
    const yGrid = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);
    const yImg = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);

    return (
        <section ref={ref} className="relative md:min-h-[100dvh] pb-28 md:pb-32 w-full flex items-start md:items-center overflow-hidden bg-[#0B0C10]">
            {/* Animated Background Layers */}
            <motion.div style={{ y: yBg }} className="hero-bg" />
            <motion.div style={{ y: yGrid }} className="absolute inset-0 hero-grid" />

            {/* Subtle Gradient Noise */}
            <div className="absolute inset-0 border-t border-white/5 bg-transparent pointer-events-none" style={{ backgroundImage: "url('data:image/svg+xml,%3Csvg viewBox=\"0 0 200 200\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cfilter id=\"noiseFilter\"%3E%3CfeTurbulence type=\"fractalNoise\" baseFrequency=\"0.65\" numOctaves=\"3\" stitchTiles=\"stitch\"/%3E%3C/filter%3E%3Crect width=\"100%25\" height=\"100%25\" filter=\"url(%23noiseFilter)\"/%3E%3C/svg%3E')", opacity: 0.1, mixBlendMode: "overlay" }} />

            {/* Right-side host/studio image (desktop only) */}
            {heroImageUrl && (
                <motion.div
                    style={{ y: yImg }}
                    className="absolute right-0 top-0 h-full w-1/2 hidden lg:block pointer-events-none select-none"
                >
                    <img
                        src={heroImageUrl}
                        alt=""
                        aria-hidden
                        className="w-full h-full object-cover object-center grayscale-[0.2]"
                    />
                    {/* Blend into the dark background on the left, top and bottom */}
                    <div className="absolute inset-0 bg-gradient-to-r from-[#0B0C10] via-[#0B0C10]/55 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C10] via-transparent to-[#0B0C10]/60" />
                </motion.div>
            )}

            {/* Main Content */}
            <div className="relative z-10 container mx-auto px-6 h-full flex flex-col md:justify-center pt-32 md:pt-40">
                <div className="flex flex-col items-start gap-4 w-full max-w-5xl opacity-0 animate-fadeUp [animation-delay:200ms]">

                    {/* Top Label */}
                    <div className="flex items-center gap-4 text-xs font-bold tracking-[0.2em] text-primary uppercase mb-2 md:mb-4">
                        <div className="w-8 h-[1px] bg-primary" />
                        AO VIVO AGORA &bull; 90.3 MHZ
                    </div>

                    {/* Headline */}
                    <h1 className="flex flex-col font-display font-black leading-[0.9] tracking-tighter w-full uppercase">
                        <span className="text-white text-[2.75rem] xs:text-[3.5rem] sm:text-[7rem] md:text-[9rem]">A Voz</span>
                        <div className="relative w-fit">
                            <span className="text-primary text-[2.75rem] xs:text-[3.5rem] sm:text-[7rem] md:text-[9rem]">Que Move</span>
                        </div>
                        <span className="text-transparent text-outline-strong text-[2.75rem] xs:text-[3.5rem] sm:text-[7rem] md:text-[9rem]">Goiatuba</span>
                    </h1>

                    <p className="text-white/70 text-base md:text-xl font-light max-w-xl mt-4 md:mt-8 leading-relaxed opacity-0 animate-fadeUp [animation-delay:400ms]">
                        Todo mundo ouve, todo mundo gosta. A 90.3 é onde Goiatuba acontece, ao vivo, 24 horas por dia.
                    </p>
                </div>

                {/* Player Actions — no mobile ancora logo acima da navbar; no desktop fica junto ao título */}
                <div className="mt-6 md:mt-12 w-full max-w-5xl flex flex-col xl:flex-row items-start xl:items-center gap-8 opacity-0 animate-fadeUp [animation-delay:600ms]">
                        <div className="relative group p-[1px] rounded-2xl bg-gradient-to-b from-white/10 to-white/5 overflow-hidden w-full max-w-[360px]">
                            <div className="bg-[#111216]/90 backdrop-blur-xl rounded-2xl p-4 flex items-center gap-4 sm:gap-5 w-full overflow-hidden hover:bg-[#18191E]/90 transition-colors">
                                {/* Desktop: interactive play control (no bottom nav on desktop) */}
                                <button
                                    type="button"
                                    onClick={togglePlay}
                                    disabled={isLoading}
                                    className="w-14 h-14 z-10 bg-primary text-black rounded-xl hidden md:flex items-center justify-center shadow-[0_0_15px_rgba(255,184,0,0.3)] shrink-0 hover:scale-105 transition-transform duration-300 disabled:opacity-70"
                                    aria-label={isPlaying ? "Pausar transmissão" : "Tocar transmissão"}
                                >
                                    {isLoading ? <Loader2 size={24} className="animate-spin" /> : isPlaying ? <Pause size={24} className="fill-current" /> : <Play size={24} className="fill-current ml-1" />}
                                </button>
                                {nowImage && (
                                    <img src={nowImage} alt={currentHost ? currentHost.name : "Capa do álbum"} className="hidden md:block w-14 h-14 rounded-xl object-cover object-top border border-primary/30 shrink-0" />
                                )}

                                {/* Mobile: capa do álbum quando disponível, senão barras de som ao vivo */}
                                <div className="md:hidden w-14 h-14 rounded-xl overflow-hidden bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0">
                                    {nowImage ? (
                                        <img src={nowImage} alt={currentHost ? currentHost.name : "Capa do álbum"} className="w-full h-full object-cover object-top" />
                                    ) : (
                                        <SoundBars active={isPlaying} />
                                    )}
                                </div>
                                <div className="flex flex-col flex-1 min-w-0">
                                    <span className="text-[10px] font-bold tracking-[0.2em] text-primary uppercase mb-1 truncate">
                                        NO AR AGORA{nowTime ? ` • ${nowTime}` : ""}
                                    </span>
                                    <ScrollingText
                                        text={nowTitle}
                                        className="w-full text-white font-bold text-base md:text-lg leading-tight mb-0.5"
                                    />
                                    <span className="text-white/60 text-xs truncate">
                                        {nowSubtitle}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            {/* Scroll Indicator Line */}
            <div className="absolute left-[8%] md:left-[5%] top-1/2 -translate-y-1/2 h-32 w-[2px] bg-white/5 hidden md:block">
                <div className="w-full h-full bg-primary origin-top animate-scrollLine" />
            </div>
        </section>
    );
}
