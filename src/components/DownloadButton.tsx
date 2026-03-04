"use client";

import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { exportElementAsPNG } from "@/lib/exportUtils";

interface DownloadButtonProps {
  ktpRef: React.RefObject<HTMLDivElement | null>;
  filename: string;
  disabled?: boolean;
}

export function DownloadButton({ ktpRef, filename, disabled }: DownloadButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleDownload = async () => {
    if (!ktpRef.current) {
      setErrorMessage("Export target is not ready yet.");
      return;
    }

    setIsDownloading(true);
    setErrorMessage(null);

    try {
      await exportElementAsPNG(ktpRef.current, filename);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unexpected download error.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="w-full sm:w-auto space-y-2">
      <Button
        onClick={handleDownload}
        disabled={disabled || isDownloading}
        className="w-full sm:w-auto h-12 px-8 font-bold text-sm tracking-wide bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md transition-all"
      >
        {isDownloading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
        UNDUH KTP (.PNG)
      </Button>
      {errorMessage ? <p className="text-xs font-semibold text-red-700 text-center sm:text-left">{errorMessage}</p> : null}
    </div>
  );
}
