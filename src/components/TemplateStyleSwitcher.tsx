"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { TemplateStyle } from "@/components/KTPCard";

interface TemplateStyleSwitcherProps {
  value: TemplateStyle;
  onChange: (style: TemplateStyle) => void;
  disabled?: boolean;
}

const templateOptions: Array<{ id: TemplateStyle; label: string }> = [
  { id: "official", label: "Official" },
  { id: "retro", label: "Retro" },
  { id: "glitch", label: "Glitch" },
];

export function TemplateStyleSwitcher({ value, onChange, disabled }: TemplateStyleSwitcherProps) {
  return (
    <div className="rounded-base border-2 border-border bg-white p-4 space-y-3 shadow-shadow">
      <p className="text-sm font-heading font-bold text-foreground">Template Style</p>
      <div className="grid grid-cols-3 gap-2">
        {templateOptions.map((option) => (
          <Button
            key={option.id}
            type="button"
            variant="neutral"
            size="sm"
            disabled={disabled}
            onClick={() => onChange(option.id)}
            className={cn(
              "h-9 font-base",
              value === option.id && "bg-main text-main-foreground shadow-none translate-x-boxShadowX translate-y-boxShadowY"
            )}
          >
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
