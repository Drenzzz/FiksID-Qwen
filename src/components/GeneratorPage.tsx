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

export function GeneratorPage() {
  const { generate, retryImage, phase, isGenerating, error, ktpData, ktpPhoto, characterName } = useGenerator();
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

  const loadingLabel =
    phase === "generating-data"
      ? "Generating structured identity data..."
      : phase === "submitting-image"
        ? "Submitting image generation request..."
        : "Waiting for image rendering...";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-200">
      <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black tracking-tighter text-blue-700">
              Fiks<span className="text-slate-900">ID</span>
            </span>
            <Badge
              variant="outline"
              className="text-[10px] hidden sm:inline-flex bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-default"
            >
              Hackathon Edition
            </Badge>
          </div>
          <div className="text-sm font-medium text-slate-500">Powered by Qwen & Wan</div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 md:py-16">
        <div className="max-w-3xl mx-auto text-center mb-12 space-y-4">
          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
            KTP Fiksi Otomatis <br className="hidden md:block" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              Buat Karakter Absurdmu
            </span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Deskripsikan orang aneh di otakmu, pilih semestanya, dan biarkan AI kami mencetak Kartu Tanda Penduduk
            fiktifnya lengkap dengan foto paspor.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-start max-w-6xl mx-auto">
          <section className="flex flex-col gap-6">
            {!isGenerating && !ktpData && <ExampleCard onUseExample={generate} disabled={isGenerating} />}
            <CharacterForm onSubmit={generate} isLoading={isGenerating} />
            <TemplateStyleSwitcher value={templateStyle} onChange={setTemplateStyle} disabled={isGenerating} />
          </section>

          <section className="flex flex-col items-center justify-center min-h-[400px] lg:sticky lg:top-32 bg-slate-100 rounded-3xl p-8 border border-slate-200 shadow-sm relative overflow-hidden">
            <div
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage: "radial-gradient(#CBD5E1 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            />

            <div className="relative z-10 w-full flex flex-col items-center gap-8">
              {!isGenerating && !ktpData && !error && (
                <div className="text-center space-y-4 px-6 text-slate-400">
                  <div className="w-20 h-20 bg-slate-200 rounded-full mx-auto flex items-center justify-center shadow-inner">
                    <span className="text-4xl">🪪</span>
                  </div>
                  <p className="font-medium text-slate-500">KTP akan muncul di sini.</p>
                  <p className="text-sm max-w-xs mx-auto">Isi form di samping untuk mulai memanggil pegawai Dukcapil FiksID.</p>
                </div>
              )}

              {isGenerating && (
                <div className="flex flex-col items-center gap-6 w-full">
                  <LoadingSkeleton />
                  <div className="text-sm font-medium animate-pulse text-blue-600 bg-blue-50 px-4 py-2 rounded-full shadow-sm border border-blue-100">
                    {loadingLabel}
                  </div>
                </div>
              )}

              {error && !isGenerating && (
                <div className="text-center p-6 bg-red-50 border-2 border-red-200 text-red-600 rounded-xl w-full max-w-[450px]">
                  <p className="font-bold mb-1">Generation Error:</p>
                  <p className="text-sm">{error}</p>
                  {ktpData && (
                    <Button onClick={retryImage} className="mt-4" variant="outline">
                      Retry Image Generation
                    </Button>
                  )}
                </div>
              )}

              {!isGenerating && ktpData && (
                <div className="flex flex-col items-center gap-6 w-full relative group">
                  <KTPCard
                    ref={ktpRef}
                    name={characterName}
                    data={ktpData}
                    imageUrl={ktpPhoto || undefined}
                    templateStyle={templateStyle}
                    profileUrl={profileUrl || undefined}
                    qrCodeDataUrl={qrCodeImageUrl || undefined}
                    className="transform transition-transform hover:scale-[1.02] cursor-default"
                  />

                  <div className="flex items-center gap-4 w-full justify-center">
                    <DownloadButton ktpRef={ktpRef} filename={characterName} disabled={!ktpPhoto} />
                    <ShareButton characterName={characterName} disabled={!ktpPhoto} />
                  </div>

                  <ViralCaptionGenerator name={characterName} data={ktpData} disabled={!ktpPhoto} />

                  {!ktpPhoto && (
                    <div className="flex flex-col items-center gap-2">
                      <p className="text-xs text-orange-600 font-medium bg-orange-50 px-3 py-1 rounded-full border border-orange-200 animate-pulse text-center">
                        Image rendering is still in progress. You can retry if it stalls.
                      </p>
                      {!isGenerating && (
                        <Button onClick={retryImage} variant="outline" size="sm">
                          Retry Image
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
