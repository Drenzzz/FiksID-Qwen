"use client";

import { CharacterInput } from "@/types/ktp";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles } from "lucide-react";

interface ExampleCardProps {
  onUseExample: (input: CharacterInput) => void;
  disabled?: boolean;
}

const defaultExample: CharacterInput = {
  name: "Bambang Matrix",
  description:
    "Cyberpunk ojol driver who uses his modified hover-vario to deliver pecel lele across dimensions. Hates traffic jams on the space bridge.",
  theme: "Sci-Fi",
};

export function ExampleCard({ onUseExample, disabled }: ExampleCardProps) {
  return (
    <Card className="w-full bg-white">
      <CardHeader className="pb-3 border-b-2 border-border mb-4">
        <CardTitle className="text-xl font-heading font-black uppercase flex items-center gap-2">
          <Sparkles className="w-5 h-5" /> 
          Demo-Ready Example
        </CardTitle>
        <CardDescription className="text-foreground/80 font-base">
          Use this sample to generate a complete KTP instantly during demos.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-base border-2 border-border bg-[#f4f4f5] p-4 text-sm font-base">
          <p className="mb-1">
            <span className="font-bold uppercase tracking-wide">Name:</span> {defaultExample.name}
          </p>
          <p className="mb-3">
            <span className="font-bold uppercase tracking-wide">Theme:</span> {defaultExample.theme}
          </p>
          <p className="text-foreground leading-relaxed italic border-l-4 border-border pl-3">
            &quot;{defaultExample.description}&quot;
          </p>
        </div>

        <Button 
          className="w-full font-heading font-bold uppercase tracking-wider h-12 text-lg" 
          variant="reverse" 
          onClick={() => onUseExample(defaultExample)} 
          disabled={disabled}
        >
          Generate This Example
        </Button>
      </CardContent>
    </Card>
  );
}
