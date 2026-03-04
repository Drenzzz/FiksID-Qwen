"use client";

import { useState } from "react";
import { ThemeSelector } from "./ThemeSelector";
import { CharacterInput } from "@/types/ktp";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2, Zap } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface CharacterFormProps {
  onSubmit: (data: CharacterInput) => void;
  onRegenerate?: () => void;
  canRegenerate?: boolean;
  isLoading: boolean;
}

export function CharacterForm({ onSubmit, onRegenerate, canRegenerate = false, isLoading }: CharacterFormProps) {
  const [formData, setFormData] = useState<CharacterInput>({
    name: "",
    description: "",
    theme: "Random",
  });
  const [errors, setErrors] = useState<{ name?: string; description?: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: { name?: string; description?: string } = {};
    if (!formData.name.trim()) newErrors.name = "Wajib diisi! Masa mau bikin KTP gaib ga ada namanya.";
    if (!formData.description.trim()) {
      newErrors.description = "Isi dikit ngapa, biar AI Dukcapil-nya ga bingung.";
    } else if (formData.description.trim().length < 10) {
      newErrors.description = "Terlalu pendek, minimal 10 karakter dong. Cerewet dikit napa.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onSubmit(formData);
  };

  return (
    <Card className="w-full bg-white">
      <CardHeader className="pb-4 border-b-2 border-border mb-6">
        <CardTitle className="text-2xl font-heading font-black uppercase tracking-tight">
          Formulir Dukcapil Fiksi
        </CardTitle>
        <CardDescription className="text-foreground/80 font-base text-base">
          Masukkan data fiktif orang aneh di otakmu. Tenang, data ini gak bakal masuk database pemerintah beneran.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-6">
            <div className="grid gap-3">
              <Label htmlFor="name" className="text-lg font-heading font-bold uppercase tracking-wide">
                Nama Lengkap (Boleh Absurd)
              </Label>
              <Input
                id="name"
                placeholder="Contoh: Budi Santoso bin Megatron"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (errors.name) setErrors({ ...errors, name: undefined });
                }}
                disabled={isLoading}
                className={`text-lg py-6 focus:bg-yellow-100 transition-colors ${
                  errors.name ? "border-red-500 bg-red-50" : ""
                }`}
              />
              {errors.name && <p className="text-sm font-bold text-red-600 bg-red-100 inline-block px-2 py-1 border-2 border-red-600 rounded-base w-max">{errors.name}</p>}
            </div>

            <div className="grid gap-3">
              <Label htmlFor="description" className="text-lg font-heading font-bold uppercase tracking-wide">
                Sifat & Latar Belakang
              </Label>
              <Textarea
                id="description"
                placeholder="Contoh: Pemuda tanggung yang hobi rebahan tapi cita-citanya menguasai dunia. Selalu telat bayar kas RT."
                className={`min-h-[140px] resize-none text-base focus:bg-yellow-100 transition-colors leading-relaxed ${
                  errors.description ? "border-red-500 bg-red-50" : ""
                }`}
                value={formData.description}
                onChange={(e) => {
                  setFormData({ ...formData, description: e.target.value });
                  if (errors.description) setErrors({ ...errors, description: undefined });
                }}
                disabled={isLoading}
              />
              {errors.description && <p className="text-sm font-bold text-red-600 bg-red-100 inline-block px-2 py-1 border-2 border-red-600 rounded-base w-max">{errors.description}</p>}
              <p className="text-sm text-foreground/70 font-base italic bg-[#f4f4f5] p-2 rounded-base border-2 border-border/50">
                Tip: Semakin nyeleneh dan detail deskripsinya, semakin lucu hasil KTP-nya nanti. Coba mode Ramadan buat vibe yang lebih lokal.
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-6 border-t-2 border-border border-dashed">
            <Label className="text-lg font-heading font-bold uppercase tracking-wide block">
              Pilih Tema Semesta
            </Label>
            <ThemeSelector
              value={formData.theme}
              onChange={(val) => setFormData({ ...formData, theme: val })}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button
              type="submit"
              size="lg"
              variant="default"
              className="w-full font-heading font-black uppercase tracking-widest h-16 text-xl"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-3 h-6 w-6 animate-spin" />
                  Mencetak KTP dari Dukcapil...
                </>
              ) : (
                <>
                  <Zap className="mr-3 h-6 w-6" />
                  Generate KTP Sekarang
                </>
              )}
            </Button>

            <Button
              type="button"
              size="lg"
              variant="neutral"
              className="w-full sm:w-auto h-16 px-6 font-heading font-black uppercase tracking-wide"
              disabled={!canRegenerate || isLoading}
              onClick={onRegenerate}
            >
              Generate Ulang
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
