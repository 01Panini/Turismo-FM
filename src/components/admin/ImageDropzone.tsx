"use client";

import { useEffect, useRef, useState } from "react";

const SIZES = {
    featured: {
        width: 1550,
        height: 300,
        maxWidth: 1600,
        title: "Destaque (faixa larga)",
        tip: "Imagem deitada, proporção 31 por 6. As bordas podem ser cortadas no celular.",
    },
    supporter: {
        width: 600,
        height: 150,
        maxWidth: 800,
        title: "Apoiador (logo)",
        tip: "Logo em PNG com fundo transparente fica melhor.",
    },
    program: {
        width: 1350,
        height: 450,
        maxWidth: 1600,
        title: "Banner do programa",
        tip: "Imagem deitada, proporção 3 por 1. O site mostra a imagem inteira, sem cortar.",
    },
} as const;

const MAX_UPLOAD_BYTES = 1.8 * 1024 * 1024;

function loadImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(url);
            resolve(img);
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error("imagem inválida"));
        };
        img.src = url;
    });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
    return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/** Reduz a imagem no navegador antes de enviar, para caber no limite e carregar rápido no site. */
async function shrink(img: HTMLImageElement, maxWidth: number, featured: boolean): Promise<Blob | null> {
    const scale = Math.min(1, maxWidth / img.naturalWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const webp = await canvasToBlob(canvas, "image/webp", 0.86);
    if (webp && webp.type === "image/webp") return webp;
    // Navegadores sem WebP: JPG para a faixa, PNG para o logo (mantém o fundo transparente).
    return featured ? canvasToBlob(canvas, "image/jpeg", 0.88) : canvasToBlob(canvas, "image/png");
}

type Props = {
    /** sponsor: troca o tamanho ideal pela caixa "Destaque"; program: banner de programa. */
    mode?: "sponsor" | "program";
    /** Nome do campo de endereço no formulário. */
    textName?: string;
    defaultValue?: string | null;
    defaultFeatured?: boolean;
};

export default function ImageDropzone({ mode = "sponsor", textName = "logo", defaultValue, defaultFeatured = false }: Props) {
    const wrapRef = useRef<HTMLDivElement>(null);
    const fileRef = useRef<HTMLInputElement>(null);
    const [featured, setFeatured] = useState(defaultFeatured);
    const [url, setUrl] = useState(defaultValue ?? "");
    const [preview, setPreview] = useState<string | null>(defaultValue || null);
    const [dragging, setDragging] = useState(false);
    const [busy, setBusy] = useState(false);
    const [info, setInfo] = useState<string | null>(null);
    const [warning, setWarning] = useState<string | null>(null);

    // Acompanha a caixa "Destaque" do mesmo formulário para mostrar o tamanho certo.
    useEffect(() => {
        if (mode !== "sponsor") return;
        const box = wrapRef.current?.closest("form")?.querySelector<HTMLInputElement>('input[name="featured"]');
        if (!box) return;
        const sync = () => setFeatured(box.checked);
        sync();
        box.addEventListener("change", sync);
        return () => box.removeEventListener("change", sync);
    }, [mode]);

    useEffect(() => {
        return () => {
            if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
        };
    }, [preview]);

    const size = mode === "program" ? SIZES.program : featured ? SIZES.featured : SIZES.supporter;
    const wideCrop = mode === "sponsor" && featured;

    function clearFile() {
        if (fileRef.current) fileRef.current.value = "";
    }

    async function handleFile(file: File | undefined) {
        setWarning(null);
        setInfo(null);
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            clearFile();
            setWarning("Esse arquivo não é uma imagem. Use JPG, PNG ou WebP.");
            return;
        }

        setBusy(true);
        try {
            const img = await loadImage(file);
            const blob = await shrink(img, size.maxWidth, mode === "program" || featured);
            if (!blob || blob.size > MAX_UPLOAD_BYTES) {
                clearFile();
                setWarning("Não consegui preparar essa imagem. Tente outra, de preferência JPG ou PNG.");
                return;
            }

            const ext = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
            const ready = new File([blob], `patrocinador.${ext}`, { type: blob.type });
            const transfer = new DataTransfer();
            transfer.items.add(ready);
            if (fileRef.current) fileRef.current.files = transfer.files;

            setPreview(URL.createObjectURL(ready));
            setUrl("");

            const notes: string[] = [];
            if (img.naturalWidth < size.width * 0.6) {
                notes.push("A imagem é menor que o ideal e pode ficar borrada no site.");
            }
            if (wideCrop && img.naturalWidth / img.naturalHeight < 3.5) {
                notes.push("Ela é mais alta que a faixa, então o site vai cortar em cima e embaixo.");
            }
            if (mode === "program" && img.naturalWidth / img.naturalHeight < 2) {
                notes.push("Ela é mais alta que o ideal, então o card do programa vai ficar mais alto que os outros.");
            }
            setInfo(`Imagem recebida: ${img.naturalWidth} × ${img.naturalHeight} px. Ela só é salva quando você clicar em salvar.`);
            setWarning(notes.length ? notes.join(" ") : null);
        } catch {
            clearFile();
            setWarning("Não consegui abrir essa imagem. Tente outro arquivo.");
        } finally {
            setBusy(false);
        }
    }

    function removeImage() {
        clearFile();
        setPreview(null);
        setUrl("");
        setInfo("Imagem removida. Salve para confirmar.");
        setWarning(null);
    }

    return (
        <div ref={wrapRef}>
            <input
                ref={fileRef}
                type="file"
                name="imageFile"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => handleFile(e.target.files?.[0])}
            />

            <div
                role="button"
                tabIndex={0}
                aria-label="Arraste a imagem ou clique para escolher"
                onClick={() => fileRef.current?.click()}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        fileRef.current?.click();
                    }
                }}
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    handleFile(e.dataTransfer.files?.[0]);
                }}
                className={`mt-2 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-4 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    dragging ? "border-primary bg-amber-50" : "border-gray-300 bg-slate-50 hover:border-primary hover:bg-amber-50/50"
                }`}
            >
                {preview ? (
                    <div className="w-full rounded-lg bg-[#15161b] p-3">
                        {/* Prévia no mesmo formato do site */}
                        {mode === "program" ? (
                            <img src={preview} alt="Prévia da imagem" className="h-auto w-full rounded-md" />
                        ) : featured ? (
                            <img src={preview} alt="Prévia da imagem" className="aspect-[31/6] w-full rounded-md object-cover" />
                        ) : (
                            <img src={preview} alt="Prévia da imagem" className="h-16 w-full rounded-md bg-white/5 object-contain p-2" />
                        )}
                        <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-white/50">Prévia de como fica no site</p>
                    </div>
                ) : (
                    <div
                        className={`flex w-full flex-col items-center justify-center rounded-lg border border-gray-200 bg-white text-slate-400 ${
                            mode === "program" ? "aspect-[3/1]" : featured ? "aspect-[31/6]" : "h-24"
                        }`}
                    >
                        <span className="text-sm font-bold text-slate-700">{busy ? "Preparando a imagem..." : "Arraste a imagem aqui ou clique para escolher"}</span>
                        <span className="mt-1 text-xs font-semibold text-slate-500">
                            Tamanho ideal: {size.width} × {size.height} px · {size.title}
                        </span>
                    </div>
                )}
                <p className="text-xs text-slate-500">
                    {preview ? `Tamanho ideal: ${size.width} × ${size.height} px · ${size.title}. ` : ""}
                    {size.tip} JPG, PNG ou WebP.
                </p>
            </div>

            {info && <p className="mt-2 text-xs font-medium text-slate-600">{info}</p>}
            {warning && <p className="mt-1 text-xs font-semibold text-amber-700">{warning}</p>}

            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                    type="text"
                    name={textName}
                    value={url}
                    onChange={(e) => {
                        const next = e.target.value;
                        setUrl(next);
                        clearFile();
                        setPreview(next.trim() || null);
                        setInfo(null);
                        setWarning(null);
                    }}
                    pattern="(https?://.+|/.+)"
                    title="Use um endereço que comece com https:// ou com /"
                    placeholder="ou cole o endereço da imagem (https://... ou /images/...)"
                    className="block w-full rounded-xl border border-gray-200 bg-slate-50 p-3 text-sm text-slate-900 shadow-inner focus:border-primary focus:bg-white focus:ring-primary"
                />
                {preview && (
                    <button
                        type="button"
                        onClick={removeImage}
                        className="shrink-0 rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wide text-red-500 hover:bg-red-50"
                    >
                        Remover imagem
                    </button>
                )}
            </div>
        </div>
    );
}
