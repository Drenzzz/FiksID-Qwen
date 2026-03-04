"use client";

import * as React from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Sparkles, Swords, Atom, MoonStar } from "lucide-react";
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
    title: "Ramadan Chaos",
    icon: <MoonStar className="h-5 w-5 mb-2" />,
    description: "Karakter dengan vibe ngabuburit, sahur, dan drama takjil multiverse.",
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
      className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {THEMES.map((theme) => (
        <div key={theme.id} className="relative">
          <RadioGroupItem
            value={theme.id}
            id={theme.id}
            className="peer sr-only"
          />
          <Label
            htmlFor={theme.id}
            className={cn(
              "flex flex-col items-start justify-between rounded-base border-2 border-border bg-main p-4 cursor-pointer transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none shadow-shadow",
              value === theme.id 
                ? "translate-x-boxShadowX translate-y-boxShadowY shadow-none bg-yellow-200" 
                : "bg-white"
            )}
          >
            <div className="flex items-center justify-between w-full text-foreground">
              <div className="flex flex-col items-start">
                {theme.icon}
                <span className="font-heading font-bold">{theme.title}</span>
              </div>
            </div>
            <span className="text-sm mt-2 font-base leading-relaxed text-foreground/80">
              {theme.description}
            </span>
          </Label>
        </div>
      ))}
    </RadioGroup>
  );
}
