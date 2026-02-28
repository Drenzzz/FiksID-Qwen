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
  { id: "neon-ramadan", label: "Neon Ramadan" },
];

export function TemplateStyleSwitcher({ value, onChange, disabled }: TemplateStyleSwitcherProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 space-y-3">
      <p className="text-sm font-semibold text-slate-700">Template Style</p>
      <div className="grid grid-cols-2 gap-2">
        {templateOptions.map((option) => (
          <Button
            key={option.id}
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => onChange(option.id)}
            className={cn(
              "h-9",
              value === option.id && "border-blue-500 bg-blue-50 text-blue-700 hover:bg-blue-100"
            )}
          >
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
