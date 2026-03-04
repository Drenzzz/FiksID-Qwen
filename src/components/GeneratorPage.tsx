"use client";

import { useMemo, useRef, useState } from "react";
import { CharacterForm } from "@/components/CharacterForm";
import { ExampleCard } from "@/components/ExampleCard";
import { KTPCard, TemplateStyle } from "@/components/KTPCard";
import { TemplateStyleSwitcher } from "@/components/TemplateStyleSwitcher";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ViralCaptionGenerator } from "@/components/ViralCaptionGenerator";
import { useGenerator } from "@/lib/useGenerator";
import { buildCharacterProfilePayload, encodeCharacterProfilePayload } from "@/lib/profile-payload";
import { DownloadButton } from "@/components/DownloadButton";
import { ShareButton } from "@/components/ShareButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

export function GeneratorPage() {
  const {
    generate,
    regenerate,
    retryImage,
    phase,
    isGenerating,
    error,
    ktpData,
    ktpPhoto,
    characterName,
    imageRetryCount,
    canRetryImage,
    canRegenerate,
  } = useGenerator();
  const [templateStyle, setTemplateStyle] = useState<TemplateStyle>("official");
  const ktpRef = useRef<HTMLDivElement>(null);

  const profileUrl = useMemo(() => {
    if (!ktpData || !characterName || typeof window === "undefined") {
      return "";
    }

    const payload = buildCharacterProfilePayload(characterName, ktpData, ktpPhoto || undefined);
    const encoded = encodeCharacterProfilePayload(payload);

    return `${window.location.origin}/profile?p=${encoded}`;
  }, [characterName, ktpData, ktpPhoto]);

  const qrCodeImageUrl = useMemo(() => {
    if (!profileUrl) {
      return "";
    }

    return `/api/qr?data=${encodeURIComponent(profileUrl)}`;
  }, [profileUrl]);

  const shareUrl = useMemo(() => {
    if (profileUrl) {
      return profileUrl;
    }

    if (typeof window !== "undefined") {
      return window.location.href;
    }

    return "";
  }, [profileUrl]);

  const loadingLabel =
    phase === "generating-data"
      ? "Sebentar, petugas Dukcapil lagi cari sinyal di atas pohon kelapa..."
      : phase === "submitting-image"
        ? "Sedang melukis wajah dari angan-angan absurdmmu..."
        : "Menunggu foto dilaminating sama abang fotokopian...";

  return (
    <div className="min-h-screen bg-background font-base overflow-x-hidden selection:bg-main selection:text-main-foreground">
      <header className="border-b-4 border-border bg-main sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl font-heading font-black tracking-tighter uppercase transform -rotate-2">
              FiksID<span className="text-white drop-shadow-[2px_2px_0_rgba(0,0,0,1)]">.</span>
            </span>
            <Badge
              variant="neutral"
              className="text-xs font-bold font-heading uppercase tracking-wide hidden sm:inline-flex bg-white"
            >
              Hackathon Edition
            </Badge>
          </div>
          <div className="text-sm font-bold font-heading uppercase text-foreground/80 bg-white border-2 border-border px-3 py-1 rounded-base shadow-shadow">
            By Qwen & Wan
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-3xl mx-auto flex flex-col items-center gap-12">
          
          {/* Header Title Section */}
          <div className="text-center space-y-6 transform -rotate-1 hover:rotate-0 transition-transform duration-300">
            <h1 className="text-5xl md:text-7xl font-heading font-black tracking-tighter leading-none uppercase text-foreground drop-shadow-[4px_4px_0_rgba(0,0,0,1)]">
              KTP Fiksi <br className="hidden md:block" />
              <span className="text-main bg-foreground px-4 py-2 ml-0 md:ml-4 inline-block mt-4 md:mt-0 border-4 border-foreground">
                Otomatis
              </span>
            </h1>
            <p className="text-xl md:text-2xl font-base font-bold bg-white border-4 border-border p-4 shadow-shadow inline-block max-w-2xl mx-auto leading-relaxed">
              Buat identitas karakter seabsurd mungkin dan cetak KTP fiktifnya di Dukcapil Semesta Fiksi.
            </p>
          </div>

          {/* Form & Actions Container */}
          <div className="w-full flex flex-col gap-8 w-full z-10">
            {!isGenerating && !ktpData && <ExampleCard onUseExample={generate} disabled={isGenerating} />}
            <CharacterForm onSubmit={generate} onRegenerate={regenerate} canRegenerate={canRegenerate} isLoading={isGenerating} />
            
            {/* Template Selector Card */}
            <div className="w-full">
              <TemplateStyleSwitcher value={templateStyle} onChange={setTemplateStyle} disabled={isGenerating} />
            </div>
          </div>

          {/* KTP Stage Preview Container */}
          <div className="w-full w-[100vw] sm:w-full relative mt-10" id="ktp-stage">
            {/* Absurd Background Pattern Layer */}
            <div className="absolute inset-0 bg-[radial-gradient(#000_2px,transparent_2px)] [background-size:24px_24px] opacity-10 pointer-events-none rounded-base"></div>
            
            <div className="relative w-full min-h-[500px] flex flex-col items-center justify-center p-6 md:p-12 bg-white border-4 border-border rounded-base shadow-shadow overflow-hidden">
              <AnimatePresence mode="wait">
                {!isGenerating && !ktpData && !error && (
                  <motion.div 
                    key="empty"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    className="text-center space-y-6"
                  >
                    <div className="w-32 h-32 bg-main rounded-base mx-auto flex items-center justify-center shadow-shadow border-4 border-border transform rotate-6 hover:-rotate-6 transition-transform">
                      <span className="text-6xl">🪪</span>
                    </div>
                    <div className="bg-[#f4f4f5] border-2 border-border p-4 rounded-base max-w-sm mx-auto shadow-shadow">
                      <p className="font-heading font-black text-2xl uppercase mb-2">Panggung KTP</p>
                      <p className="text-base font-base">Isi formulir di atas untuk memanggil abang Dukcapil FiksID agar kartu saktimu dicetak di sini.</p>
                    </div>
                  </motion.div>
                )}

                {isGenerating && (
                  <motion.div 
                    key="loading"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                    className="flex flex-col items-center gap-8 w-full max-w-lg mx-auto"
                  >
                    <LoadingSkeleton />
                    <div className="bg-yellow-200 border-4 border-border p-4 rounded-base shadow-shadow font-heading font-bold text-lg text-center animate-pulse uppercase">
                      {loadingLabel}
                    </div>
                  </motion.div>
                )}

                {error && !isGenerating && (
                  <motion.div 
                    key="error"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-center p-8 bg-red-100 border-4 border-red-600 rounded-base shadow-[8px_8px_0px_0px_rgba(220,38,38,1)] w-full max-w-[500px] transform rotate-1"
                  >
                    <p className="font-heading font-black text-3xl uppercase text-red-600 mb-4">Gagal Total!</p>
                    <p className="text-lg font-bold bg-white border-2 border-red-600 p-4 rounded-base">{error}</p>
                    {ktpData && (
                      <p className="mt-3 text-sm font-bold uppercase tracking-wide text-red-800">
                        Data generated successfully. Retrying image is safe.
                        {imageRetryCount > 0 ? ` Auto-retry attempts used: ${imageRetryCount}.` : ""}
                      </p>
                    )}
                    {canRetryImage && (
                      <Button onClick={retryImage} className="mt-8 uppercase font-bold text-lg" variant="default" size="lg">
                        Retry Photo Generation
                      </Button>
                    )}
                  </motion.div>
                )}

                {!isGenerating && ktpData && (
                  <motion.div 
                    key="result"
                    initial={{ opacity: 0, y: -100, rotate: -10, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 12 }}
                    className="flex flex-col items-center gap-10 w-full relative"
                  >
                    <div className="transform hover:scale-105 hover:-rotate-1 transition-transform duration-300">
                      <KTPCard
                        ref={ktpRef}
                        name={characterName}
                        data={ktpData}
                        imageUrl={ktpPhoto || undefined}
                        templateStyle={templateStyle}
                        profileUrl={profileUrl || undefined}
                        qrCodeDataUrl={qrCodeImageUrl || undefined}
                        className="transform rotate-0 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]"
                      />
                    </div>

                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      className="bg-[#f4f4f5] border-4 border-border p-6 rounded-base shadow-shadow flex flex-col items-center gap-6 w-full max-w-2xl"
                    >
                      <h3 className="font-heading font-black text-2xl uppercase border-b-4 border-border pb-2 w-full text-center">
                        Aksi Fiktif
                      </h3>
                      
                      <div className="flex flex-wrap items-center justify-center gap-4 w-full">
                        <DownloadButton ktpRef={ktpRef} filename={characterName} disabled={!ktpPhoto} />
                        <ShareButton
                          characterName={characterName}
                          shareUrl={shareUrl}
                          disabled={!ktpPhoto}
                        />
                      </div>

                      <div className="w-full pt-4 border-t-4 border-border border-dashed">
                        <ViralCaptionGenerator name={characterName} data={ktpData} disabled={!ktpPhoto} />
                      </div>

                      {!ktpPhoto && (
                        <div className="flex flex-col items-center gap-4 mt-4 w-full bg-orange-100 border-4 border-orange-500 p-4 rounded-base shadow-shadow">
                          <p className="text-sm md:text-base font-bold text-orange-800 text-center uppercase tracking-wide">
                            Foto paspor masih dilukis manual sama AI. Tungguin bentar, atau klik tombol di bawah kalo kelamaan ngopi.
                          </p>
                          {canRetryImage && (
                            <Button onClick={retryImage} variant="neutral" size="lg" className="border-orange-500 text-orange-900 font-bold uppercase w-full">
                              Retry Panggil Tukang Foto
                            </Button>
                          )}
                        </div>
                      )}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
