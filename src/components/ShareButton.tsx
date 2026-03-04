"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Copy, Loader2, MessageCircle, Share2 } from "lucide-react";

interface ShareButtonProps {
  characterName: string;
  shareUrl: string;
  disabled?: boolean;
}

const X_SHARE_BASE_URL = "https://x.com/intent/tweet";
const WHATSAPP_SHARE_BASE_URL = "https://wa.me/";

export function ShareButton({ characterName, shareUrl, disabled }: ShareButtonProps) {
  const [isSharingNative, setIsSharingNative] = useState(false);
  const [copied, setCopied] = useState(false);

  const title = `FiksID Character: ${characterName}`;
  const text = `Check out my fictional KTP character: ${characterName} (${shareUrl})`;

  const copyLink = async () => {
    if (!shareUrl) {
      return;
    }

    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    if (disabled || isSharingNative || !shareUrl) {
      return;
    }

    setIsSharingNative(true);

    try {
      if (navigator.share) {
        await navigator.share({ title, text, url: shareUrl });
        return;
      }

      await copyLink();
    } catch {
      await copyLink();
    } finally {
      setIsSharingNative(false);
    }
  };

  const handleXShare = () => {
    if (disabled || !shareUrl) {
      return;
    }

    const intentUrl = `${X_SHARE_BASE_URL}?text=${encodeURIComponent(text)}`;
    window.open(intentUrl, "_blank", "noopener,noreferrer");
  };

  const handleWhatsAppShare = () => {
    if (disabled || !shareUrl) {
      return;
    }

    const intentUrl = `${WHATSAPP_SHARE_BASE_URL}?text=${encodeURIComponent(text)}`;
    window.open(intentUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="w-full flex flex-wrap items-center justify-center gap-3">
      <Button
        onClick={copyLink}
        disabled={disabled}
        variant="neutral"
        className="w-full sm:w-auto h-12 px-6 font-bold text-sm tracking-wide"
      >
        {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
        {copied ? "LINK COPIED" : "COPY LINK"}
      </Button>

      <Button
        onClick={handleWhatsAppShare}
        disabled={disabled}
        variant="neutral"
        className="w-full sm:w-auto h-12 px-6 font-bold text-sm tracking-wide"
      >
        <MessageCircle className="w-4 h-4 mr-2" />
        WHATSAPP
      </Button>

      <Button
        onClick={handleXShare}
        disabled={disabled}
        variant="neutral"
        className="w-full sm:w-auto h-12 px-6 font-bold text-sm tracking-wide"
      >
        <Share2 className="w-4 h-4 mr-2" />
        X / TWITTER
      </Button>

      <Button
        onClick={handleNativeShare}
        disabled={disabled || isSharingNative}
        variant="neutral"
        className="w-full sm:w-auto h-12 px-6 font-bold text-sm tracking-wide"
      >
        {isSharingNative ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Share2 className="w-4 h-4 mr-2" />}
        SHARE SHEET
      </Button>
    </div>
  );
}
