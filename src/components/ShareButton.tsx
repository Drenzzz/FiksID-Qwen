"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Loader2, Share2 } from "lucide-react";

interface ShareButtonProps {
  characterName: string;
  disabled?: boolean;
}

export function ShareButton({ characterName, disabled }: ShareButtonProps) {
  const [isSharing, setIsSharing] = useState(false);
  const [copied, setCopied] = useState(false);

  const title = `FiksID Character: ${characterName}`;
  const text = `Check out my fictional KTP character: ${characterName}`;

  const handleShare = async () => {
    if (disabled || isSharing) {
      return;
    }

    setIsSharing(true);

    try {
      const url = window.location.href;

      if (navigator.share) {
        await navigator.share({ title, text, url });
        return;
      }

      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <Button
      onClick={handleShare}
      disabled={disabled || isSharing}
      variant="outline"
      className="w-full sm:w-auto h-12 px-8 font-bold text-sm tracking-wide"
    >
      {isSharing ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      ) : copied ? (
        <Check className="w-4 h-4 mr-2" />
      ) : (
        <Share2 className="w-4 h-4 mr-2" />
      )}
      {copied ? "LINK COPIED" : "SHARE"}
    </Button>
  );
}
