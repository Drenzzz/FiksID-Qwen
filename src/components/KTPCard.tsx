import React, { forwardRef } from "react";
import { KTPData } from "@/types/ktp";
import { StatsBar } from "./LoadingSkeleton";
import { Badge } from "@/components/ui/badge";
import { QrCode, Fingerprint } from "lucide-react";
import { cn } from "@/lib/utils";

export type TemplateStyle = "official" | "retro" | "glitch" | "neon-ramadan";

const templateStyleConfig: Record<
  TemplateStyle,
  {
    containerClassName: string;
    backgroundImage: string;
    accentClassName: string;
    headerClassName: string;
    bloodClassName: string;
    weaknessClassName: string;
    watermarkClassName: string;
    overlayClassName: string;
  }
> = {
  official: {
    containerClassName: "text-black border-[#a9c9e8]/90",
    backgroundImage: "url('/ktp-template.svg')",
    accentClassName: "text-blue-950",
    headerClassName: "text-black border-black/20",
    bloodClassName: "bg-red-500 text-white",
    weaknessClassName: "text-red-700/80",
    watermarkClassName: "opacity-40",
    overlayClassName: "opacity-10",
  },
  retro: {
    containerClassName: "text-[#2f1f13] border-[#c99663]",
    backgroundImage: "linear-gradient(135deg, #f5e2c5 0%, #e6c49f 52%, #d6ab82 100%)",
    accentClassName: "text-[#5b3313]",
    headerClassName: "text-[#4a2a12] border-[#5b3313]/25",
    bloodClassName: "bg-[#6a3d1f] text-[#f6e1c3]",
    weaknessClassName: "text-[#7e2f0f]",
    watermarkClassName: "opacity-25",
    overlayClassName: "opacity-0",
  },
  glitch: {
    containerClassName: "text-slate-100 border-[#7d8cff]",
    backgroundImage:
      "linear-gradient(120deg, #0e1424 0%, #27123c 36%, #10203a 68%, #17233f 100%), repeating-linear-gradient(90deg, rgba(255, 0, 255, 0.15) 0px, rgba(255, 0, 255, 0.15) 3px, transparent 3px, transparent 7px)",
    accentClassName: "text-cyan-200",
    headerClassName: "text-[#e3f5ff] border-cyan-300/25",
    bloodClassName: "bg-fuchsia-600 text-white",
    weaknessClassName: "text-fuchsia-300",
    watermarkClassName: "opacity-60 text-cyan-200",
    overlayClassName: "opacity-30",
  },
  "neon-ramadan": {
    containerClassName: "text-emerald-50 border-[#16a34a]",
    backgroundImage: "linear-gradient(135deg, #022c22 0%, #0f7a54 42%, #22c55e 100%)",
    accentClassName: "text-emerald-100",
    headerClassName: "text-[#d1fae5] border-emerald-200/35",
    bloodClassName: "bg-emerald-500 text-emerald-50",
    weaknessClassName: "text-emerald-100",
    watermarkClassName: "opacity-50 text-emerald-100",
    overlayClassName: "opacity-20",
  },
};

interface KTPCardProps {
  name: string;
  data: KTPData;
  imageUrl?: string;
  className?: string;
  templateStyle?: TemplateStyle;
  profileUrl?: string;
  qrCodeDataUrl?: string;
}

export const KTPCard = forwardRef<HTMLDivElement, KTPCardProps>(
  ({ name, data, imageUrl, className, templateStyle = "official", profileUrl, qrCodeDataUrl }, ref) => {
    const styleConfig = templateStyleConfig[templateStyle];

    return (
      <div
        ref={ref}
        className={cn(
          "w-[500px] h-[314px] font-sans relative overflow-hidden rounded-xl shadow-xl flex flex-col pt-3 px-4 pb-2 border-[6px]",
          styleConfig.containerClassName,
          className
        )}
        style={{
          backgroundImage: styleConfig.backgroundImage,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className={cn("absolute inset-0 flex items-center justify-center pointer-events-none", styleConfig.overlayClassName)}>
          <div className="w-[300px] h-[300px] rounded-full border-[20px] border-white/40 absolute -top-[50px] -right-[50px]" />
          <div className="w-[150px] h-[150px] rounded-full border-[10px] border-white/40 absolute bottom-[20px] -left-[20px]" />
        </div>

        <div className={cn("text-center font-bold tracking-widest text-sm mb-4 border-b pb-1 z-10", styleConfig.headerClassName)}>
          <h2 className="uppercase">PROVINSI SEMESTA FIKSI</h2>
          <h1 className="uppercase text-lg leading-tight">KARTU TANDA PENDUDUK (KTP)</h1>
        </div>

        <div className="flex gap-4 z-10 h-full relative">
          <div className="flex flex-col items-center gap-2 shrink-0">
            <div className="w-[110px] h-[146px] bg-slate-200 border-2 border-slate-300 rounded overflow-hidden relative shadow-inner">
              {imageUrl && imageUrl.trim() !== "" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl} alt="KTP Photo" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-[10px] text-slate-400 text-center px-2">
                  <span className="text-xl mb-1">📷</span>
                  Photo unavailable
                </div>
              )}
            </div>

            <div className="text-[9px] uppercase font-bold mt-1 text-center w-full">
              <span className="opacity-70">Gol. Darah</span>
              <div className={cn("rounded px-1 mt-0.5 text-xs", styleConfig.bloodClassName)}>{data.golonganDarah}</div>
            </div>

            <div className="mt-auto opacity-50 flex items-center justify-center pt-2">
              <Fingerprint className="w-10 h-10 text-blue-900/50" />
            </div>
          </div>

          <div className="flex-1 flex flex-col">
            <div className="mb-2">
              <span className="text-[10px] uppercase font-bold opacity-70">NIK</span>
              <div className={cn("font-mono text-xl tracking-widest font-bold font-ocr", styleConfig.accentClassName)}>{data.nik}</div>
            </div>

            <div className="grid grid-cols-[80px_1fr] gap-x-2 gap-y-0.5 text-[10px] uppercase font-bold leading-tight flex-1">
              <span className="opacity-70">Nama</span>
              <span className="font-black text-[12px]">{name}</span>

              <span className="opacity-70">Tempat/Tgl Lahir</span>
              <span className="capitalize">{data.ttl}</span>

              <span className="opacity-70">Pekerjaan</span>
              <span className="capitalize">{data.pekerjaan}</span>

              <span className="opacity-70">Kelemahan</span>
              <span className={cn("capitalize", styleConfig.weaknessClassName)}>{data.kelemahanFatal}</span>

              <span className="opacity-70">Zodiak Fiksi</span>
              <span className="capitalize">{data.zodiakAlternatif}</span>

              <span className="opacity-70 mt-1">Status MBTI</span>
              <div className="mt-1 flex items-center gap-1 group relative">
                <Badge variant="secondary" className="text-[9px] py-0 px-1 border-black/20 bg-white/50 text-black hover:bg-white cursor-help">
                  {data.mbti}
                </Badge>
                <div className="absolute hidden group-hover:block bottom-full left-0 bg-black text-white text-[9px] p-2 rounded w-[200px] z-50 normal-case font-normal shadow-lg mb-1">
                  {data.mbtiReasoning}
                </div>
              </div>
            </div>

            <div className="mt-auto pt-2 border-t border-black/10">
              <div className="italic text-[9px] text-center mb-2 px-4 opacity-80 line-clamp-2">&quot;{data.quoteHidup}&quot;</div>
              <StatsBar label="Sosial Meter" value={data.levelIntrovert} leftLabel="No Life" rightLabel="Party" className="w-full px-2" />
            </div>
          </div>

          <div className={cn("absolute bottom-0 right-0 flex flex-col items-end", styleConfig.watermarkClassName)}>
            {profileUrl ? (
              <a href={profileUrl} target="_blank" rel="noreferrer" className="pointer-events-auto mb-1" aria-label="Open character mini profile">
                {qrCodeDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qrCodeDataUrl} alt="Character profile QR" className="w-8 h-8 rounded-sm border border-white/40 bg-white/50" />
                ) : (
                  <QrCode className="w-8 h-8" />
                )}
              </a>
            ) : (
              <QrCode className="w-8 h-8 mb-1" />
            )}
            <span className="text-[6px] font-mono tracking-widest">FIKSID-GEN</span>
            <span className="text-[6px] font-mono tracking-widest">Generated by FiksID</span>
          </div>
        </div>
      </div>
    );
  }
);

KTPCard.displayName = "KTPCard";
