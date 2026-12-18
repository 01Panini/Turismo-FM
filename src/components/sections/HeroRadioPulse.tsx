import { RadioTower } from "lucide-react";

type HeroRadioPulseProps = {
    /** Quando a transmissão está tocando, as ondas ficam mais rápidas e o equalizador mais forte. */
    active?: boolean;
};

const RINGS = [0, 1, 2, 3];
const BAR_COUNT = 64;
const TICK_COUNT = 120;

// Valores fixos (sem Math.random) para o servidor e o navegador desenharem igual.
const BARS = Array.from({ length: BAR_COUNT }, (_, i) => ({
    angle: (i * 360) / BAR_COUNT,
    duration: 0.55 + ((i * 37) % 10) / 12,
    delay: -((i * 53) % 10) / 10,
    peak: 0.55 + ((i * 29) % 10) / 22,
}));

const CSS = `
@keyframes tfmRing {
  0% { transform: scale(0.36); opacity: 0; }
  8% { opacity: 0.95; }
  55% { opacity: 0.4; }
  100% { transform: scale(1.05); opacity: 0; }
}
.tfm-ring {
  animation-name: tfmRing;
  animation-timing-function: cubic-bezier(0.2, 0.6, 0.3, 1);
  animation-iteration-count: infinite;
  will-change: transform, opacity;
}
@keyframes tfmBar {
  0%, 100% { transform: scaleY(var(--tfm-lo)); }
  50% { transform: scaleY(var(--tfm-hi)); }
}
.tfm-bar {
  transform-origin: 50% 100%;
  animation-name: tfmBar;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  will-change: transform;
}
@keyframes tfmSpin { to { transform: rotate(360deg); } }
.tfm-spin { animation: tfmSpin 48s linear infinite; transform-origin: 200px 200px; }
.tfm-spin-rev { animation: tfmSpin 72s linear infinite reverse; transform-origin: 200px 200px; }
@keyframes tfmGlow {
  0%, 100% { transform: scale(0.92); opacity: 0.55; }
  50% { transform: scale(1.08); opacity: 1; }
}
.tfm-glow { animation: tfmGlow 3.2s ease-in-out infinite; }
`;

/** Emblema animado de rádio no topo da página (só no computador): ondas saindo da torre da 90.3. */
export default function HeroRadioPulse({ active = false }: HeroRadioPulseProps) {
    const ringSeconds = active ? 3.2 : 5;

    return (
        <div className="relative w-full h-full flex items-center justify-center overflow-hidden" aria-hidden>
            <style>{CSS}</style>

            {/* Brilho amarelo de fundo */}
            <div className="absolute w-[62%] aspect-square rounded-full bg-primary/10 blur-[120px] tfm-glow" />

            <div className="relative w-[min(78%,600px)] aspect-square translate-x-[12%]">
                {/* Ondas saindo do centro */}
                {RINGS.map((i) => (
                    <span
                        key={i}
                        className="tfm-ring absolute inset-0 rounded-full border-2 border-primary shadow-[0_0_28px_rgba(255,184,0,0.35),inset_0_0_28px_rgba(255,184,0,0.2)]"
                        style={{
                            animationDuration: `${ringSeconds}s`,
                            animationDelay: `${(-i * ringSeconds) / RINGS.length}s`,
                        }}
                    />
                ))}

                {/* Dial de frequência com marcação em 90.3 */}
                <svg viewBox="0 0 400 400" className="absolute inset-0 w-full h-full">
                    <g className="tfm-spin-rev">
                        {Array.from({ length: TICK_COUNT }, (_, i) => {
                            const long = i % 10 === 0;
                            return (
                                <line
                                    key={i}
                                    x1="200"
                                    y1={long ? 14 : 18}
                                    x2="200"
                                    y2="26"
                                    stroke="#FFB800"
                                    strokeOpacity={long ? 0.55 : 0.2}
                                    strokeWidth={long ? 2 : 1}
                                    transform={`rotate(${(i * 360) / TICK_COUNT} 200 200)`}
                                />
                            );
                        })}
                    </g>
                    <circle cx="200" cy="200" r="190" fill="none" stroke="#FFB800" strokeOpacity="0.15" />
                    <g className="tfm-spin">
                        <circle cx="200" cy="200" r="150" fill="none" stroke="#FFB800" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="2 10" />
                        <circle cx="200" cy="50" r="4" fill="#FFB800" />
                    </g>
                    <circle cx="200" cy="200" r="118" fill="none" stroke="#FFFFFF" strokeOpacity="0.06" />
                </svg>

                {/* Equalizador em círculo */}
                {BARS.map((bar, i) => (
                    <span key={i} className="absolute inset-0" style={{ transform: `rotate(${bar.angle}deg)` }}>
                        <span
                            className="tfm-bar absolute left-1/2 top-[17%] h-[12%] w-[3px] -ml-[1.5px] rounded-full bg-gradient-to-t from-primary to-primary/30"
                            style={
                                {
                                    animationDuration: `${(active ? bar.duration : bar.duration * 2.4).toFixed(2)}s`,
                                    animationDelay: `${bar.delay}s`,
                                    "--tfm-lo": active ? 0.18 : 0.12,
                                    "--tfm-hi": active ? bar.peak : 0.32,
                                } as React.CSSProperties
                            }
                        />
                    </span>
                ))}

                {/* Centro: torre da rádio e a frequência */}
                <div className="absolute inset-[31%] rounded-full bg-[#111216] border border-primary/40 shadow-[0_0_80px_rgba(255,184,0,0.25)] flex flex-col items-center justify-center gap-1">
                    <div className="w-[34%] aspect-square rounded-full bg-primary text-black flex items-center justify-center shadow-[0_0_30px_rgba(255,184,0,0.5)]">
                        <RadioTower className="w-1/2 h-1/2" strokeWidth={2.2} />
                    </div>
                    <span className="font-display font-black text-white text-4xl xl:text-5xl leading-none tracking-tighter mt-2">90.3</span>
                    <span className="flex items-center gap-2 text-[10px] font-bold tracking-[0.3em] text-primary uppercase">
                        <span className={`w-1.5 h-1.5 rounded-full bg-red-500 ${active ? "animate-pulse-red" : ""}`} />
                        {active ? "No ar" : "FM"}
                    </span>
                </div>
            </div>
        </div>
    );
}
