"use client";

import { CharacterInput } from "@/types/ktp";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ExampleCardProps {
  onUseExample: (input: CharacterInput) => void;
  disabled?: boolean;
}

const defaultExample: CharacterInput = {
  name: "Rangga Photon",
  description:
    "A sleepy sahur superhero who works as a moonlight noodle courier, always late to meetings but somehow saves the city before sunrise.",
  theme: "Ramadan",
};

export function ExampleCard({ onUseExample, disabled }: ExampleCardProps) {
  return (
    <Card className="w-full max-w-2xl border border-blue-200 bg-blue-50/40">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold text-blue-900">Demo-Ready Example</CardTitle>
        <CardDescription>Use this sample to generate a complete KTP instantly during demos.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="rounded-lg border border-blue-100 bg-white p-3 text-sm">
          <p>
            <span className="font-semibold">Name:</span> {defaultExample.name}
          </p>
          <p>
            <span className="font-semibold">Theme:</span> {defaultExample.theme}
          </p>
          <p className="text-slate-600 mt-2">{defaultExample.description}</p>
        </div>

        <Button className="w-full" variant="outline" onClick={() => onUseExample(defaultExample)} disabled={disabled}>
          Generate This Example
        </Button>
      </CardContent>
    </Card>
  );
}
