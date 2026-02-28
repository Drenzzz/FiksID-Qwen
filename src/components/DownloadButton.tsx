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

  const handleDownload = async () => {
    if (!ktpRef.current) return;
    
    setIsDownloading(true);
    try {
      await exportElementAsPNG(ktpRef.current, filename);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Terjadi kesalahan saat download.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Button
      onClick={handleDownload}
      disabled={disabled || isDownloading}
      className="w-full sm:w-auto h-12 px-8 font-bold text-sm tracking-wide bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md transition-all"
    >
      {isDownloading ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      ) : (
        <Download className="w-4 h-4 mr-2" />
      )}
      UNDUH KTP (.PNG)
    </Button>
  );
}
