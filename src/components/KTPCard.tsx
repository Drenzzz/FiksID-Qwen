import React, { forwardRef } from "react";
import { KTPData } from "@/types/ktp";
import { StatsBar } from "./LoadingSkeleton";
import { Badge } from "@/components/ui/badge";
import { QrCode, Fingerprint } from "lucide-react";

interface KTPCardProps {
  name: string;
  data: KTPData;
  imageUrl?: string;
  className?: string;
}

// Ensure ref is passed down for html2canvas to capture the DOM
export const KTPCard = forwardRef<HTMLDivElement, KTPCardProps>(
  ({ name, data, imageUrl, className }, ref) => {
    return (
      <div
        ref={ref}
        className={`w-[500px] h-[314px] bg-[#a9c9e8] text-black font-sans relative overflow-hidden rounded-xl shadow-xl flex flex-col pt-3 px-4 pb-2 border-[6px] border-[#a9c9e8]/90 ${className}`}
        style={{
          backgroundImage: "url('/ktp-template.svg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Background Patterns (Fake Map / Garuda Silhouette) */}
        <div className="absolute inset-0 opacity-10 flex items-center justify-center pointer-events-none">
          <div className="w-[300px] h-[300px] rounded-full border-[20px] border-white/40 absolute -top-[50px] -right-[50px]" />
          <div className="w-[150px] h-[150px] rounded-full border-[10px] border-white/40 absolute bottom-[20px] -left-[20px]" />
        </div>

        {/* Header Title */}
        <div className="text-center font-bold tracking-widest text-sm mb-4 border-b border-black/20 pb-1 z-10">
          <h2 className="uppercase">PROVINSI SEMESTA FIKSI</h2>
          <h1 className="uppercase text-lg leading-tight">KARTU TANDA PENDUDUK (KTP)</h1>
        </div>

        {/* Body Content */}
        <div className="flex gap-4 z-10 h-full relative">
          
          {/* Left Side: Photo & Fingerprint */}
          <div className="flex flex-col items-center gap-2 shrink-0">
            <div className="w-[110px] h-[146px] bg-slate-200 border-2 border-slate-300 rounded overflow-hidden relative shadow-inner">
              {imageUrl && imageUrl.trim() !== "" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl} alt="KTP Photo" className="w-full h-full object-cover" crossOrigin="anonymous" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-[10px] text-slate-400 text-center px-2">
                  <span className="text-xl mb-1">📷</span>
                  Foto Gagal Dimuat
                </div>
              )}
            </div>
            
            <div className="text-[9px] uppercase font-bold mt-1 text-center w-full">
              <span className="opacity-70">Gol. Darah</span>
              <div className="bg-red-500 text-white rounded px-1 mt-0.5 text-xs">
                {data.golonganDarah}
              </div>
            </div>

            <div className="mt-auto opacity-50 flex items-center justify-center pt-2">
              <Fingerprint className="w-10 h-10 text-blue-900/50" />
            </div>
          </div>

          {/* Right Side: Data Details */}
          <div className="flex-1 flex flex-col">
            <div className="mb-2">
              <span className="text-[10px] uppercase font-bold opacity-70">NIK</span>
              <div className="font-mono text-xl tracking-widest font-bold font-ocr text-blue-950">
                {data.nik}
              </div>
            </div>

            <div className="grid grid-cols-[80px_1fr] gap-x-2 gap-y-0.5 text-[10px] uppercase font-bold leading-tight flex-1">
              <span className="opacity-70">Nama</span>
              <span className="font-black text-[12px]">{name}</span>

              <span className="opacity-70">Tempat/Tgl Lahir</span>
              <span className="capitalize">{data.ttl}</span>

              <span className="opacity-70">Pekerjaan</span>
              <span className="capitalize">{data.pekerjaan}</span>

              <span className="opacity-70">Kelemahan</span>
              <span className="capitalize text-red-700/80">{data.kelemahanFatal}</span>

              <span className="opacity-70">Zodiak Fiksi</span>
              <span className="capitalize">{data.zodiakAlternatif}</span>
              
              <span className="opacity-70 mt-1">Status MBTI</span>
              <div className="mt-1 flex items-center gap-1 group relative">
                <Badge variant="secondary" className="text-[9px] py-0 px-1 border-black/20 bg-white/50 text-black hover:bg-white cursor-help">
                  {data.mbti}
                </Badge>
                {/* Tooltip for MBTI Reasoning */}
                <div className="absolute hidden group-hover:block bottom-full left-0 bg-black text-white text-[9px] p-2 rounded w-[200px] z-50 normal-case font-normal shadow-lg mb-1">
                  {data.mbtiReasoning}
                </div>
              </div>
            </div>

            {/* Quote and Stats Footer */}
            <div className="mt-auto pt-2 border-t border-black/10">
              <div className="italic text-[9px] text-center mb-2 px-4 opacity-80 line-clamp-2">
                &quot;{data.quoteHidup}&quot;
              </div>
              <StatsBar
                label="Sosial Meter"
                value={data.levelIntrovert}
                leftLabel="No Life"
                rightLabel="Party"
                className="w-full px-2"
              />
            </div>
          </div>
          
          {/* Watermark / QR Code Area */}
          <div className="absolute bottom-0 right-0 opacity-40 flex flex-col items-end pointer-events-none">
            <QrCode className="w-8 h-8 mb-1" />
            <span className="text-[6px] font-mono tracking-widest">FIKSID-GEN</span>
            <span className="text-[6px] font-mono tracking-widest">Generated by FiksID</span>
          </div>

        </div>
      </div>
    );
  }
);

KTPCard.displayName = "KTPCard";
