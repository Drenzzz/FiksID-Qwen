"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { KTPData } from "@/types/ktp";
import { buildViralCaption, SocialPlatform } from "@/lib/caption";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface ViralCaptionGeneratorProps {
  name: string;
  data: KTPData;
  disabled?: boolean;
}

const platformOptions: Array<{ id: SocialPlatform; label: string }> = [
  { id: "instagram", label: "Instagram" },
  { id: "tiktok", label: "TikTok" },
  { id: "x", label: "X" },
];

export function ViralCaptionGenerator({ name, data, disabled }: ViralCaptionGeneratorProps) {
  const [platform, setPlatform] = useState<SocialPlatform>("instagram");
  const [isCopied, setIsCopied] = useState(false);

  const caption = useMemo(() => buildViralCaption(platform, name, data), [platform, name, data]);

  const handleCopy = async () => {
    if (disabled) {
      return;
    }

    try {
      await navigator.clipboard.writeText(caption);
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), 1800);
    } catch {
      setIsCopied(false);
    }
  };

  return (
    <Card className="w-full border border-blue-200 bg-white/80">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Viral Caption Generator</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {platformOptions.map((option) => (
            <Button
              key={option.id}
              type="button"
              size="sm"
              variant="neutral"
              disabled={disabled}
              className={cn(
                "h-8",
                platform === option.id ? "border-blue-500 bg-blue-50 text-blue-700 hover:bg-blue-100" : "bg-white"
              )}
              onClick={() => setPlatform(option.id)}
            >
              {option.label}
            </Button>
          ))}
        </div>

        <Textarea className="min-h-[180px] text-sm" value={caption} readOnly />

        <Button type="button" onClick={handleCopy} disabled={disabled} className="w-full sm:w-auto">
          {isCopied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
          {isCopied ? "Caption Copied" : "Copy Caption"}
        </Button>
      </CardContent>
    </Card>
  );
}
