"use client";

import * as React from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Sparkles, MoonStar, Swords, Atom } from "lucide-react";
import { cn } from "@/lib/utils";
import { CharacterInput } from "@/types/ktp";

interface ThemeOption {
  id: CharacterInput["theme"];
  title: string;
  icon: React.ReactNode;
  description: string;
}

const THEMES: ThemeOption[] = [
  {
    id: "Random",
    title: "Random Absurd",
    icon: <Sparkles className="h-5 w-5 mb-2" />,
    description: "Serahkan pada AI untuk membuat skenario paling tidak masuk akal.",
  },
  {
    id: "Ramadan",
    title: "Spesial Ramadan",
    icon: <MoonStar className="h-5 w-5 mb-2" />,
    description: "Karakter dengan vibe sahur telat dan bukber wacana.",
  },
  {
    id: "Fantasy",
    title: "High Fantasy",
    icon: <Swords className="h-5 w-5 mb-2" />,
    description: "Ksatria, naga, dan penyihir dengan masalah modern.",
  },
  {
    id: "Sci-Fi",
    title: "Sci-Fi Dystopia",
    icon: <Atom className="h-5 w-5 mb-2" />,
    description: "Cyborg dan alien yang lelah dengan kehidupan korporat galaksi.",
  },
];

interface ThemeSelectorProps {
  value: CharacterInput["theme"];
  onChange: (value: CharacterInput["theme"]) => void;
}

export function ThemeSelector({ value, onChange }: ThemeSelectorProps) {
  return (
    <RadioGroup
      value={value}
      onValueChange={(val) => onChange(val as CharacterInput["theme"])}
      className="grid grid-cols-1 md:grid-cols-2 gap-4"
    >
      {THEMES.map((theme) => (
        <div key={theme.id}>
          <RadioGroupItem
            value={theme.id}
            id={theme.id}
            className="peer sr-only"
          />
          <Label
            htmlFor={theme.id}
            className={cn(
              "flex flex-col items-start justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all",
              value === theme.id && "border-primary bg-accent/50 text-accent-foreground shadow-sm"
            )}
          >
            <div className="flex items-center justify-between w-full">
              <div className="flex flex-col items-start">
                {theme.icon}
                <span className="font-semibold">{theme.title}</span>
              </div>
            </div>
            <span className="text-sm text-muted-foreground mt-2 font-normal leading-relaxed">
              {theme.description}
            </span>
          </Label>
        </div>
      ))}
    </RadioGroup>
  );
}
