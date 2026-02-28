"use client";

import { useState } from "react";
import { ThemeSelector } from "./ThemeSelector";
import { CharacterInput } from "@/types/ktp";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2, Wand2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface CharacterFormProps {
  onSubmit: (data: CharacterInput) => void;
  isLoading: boolean;
}

export function CharacterForm({ onSubmit, isLoading }: CharacterFormProps) {
  const [formData, setFormData] = useState<CharacterInput>({
    name: "",
    description: "",
    theme: "Random",
  });
  const [errors, setErrors] = useState<{ name?: string; description?: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: { name?: string; description?: string } = {};
    if (!formData.name.trim()) newErrors.name = "Nama wajib diisi masa ngaku KTP tapi no name.";
    if (!formData.description.trim()) {
      newErrors.description = "Kasih deskripsi dikit biar AI-nya nggak bingung.";
    } else if (formData.description.trim().length < 10) {
      newErrors.description = "Terlalu pendek, minimal 10 karakter dong.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onSubmit(formData);
  };

  return (
    <Card className="w-full max-w-2xl border-2">
      <CardHeader>
        <CardTitle className="text-2xl font-black uppercase tracking-tight">Identitas Klien Baru</CardTitle>
        <CardDescription>
          Masukkan data fiktif kamu. Tenang, data ini gak masuk Dukcapil.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="name" className="text-base font-semibold">Nama Lengkap (Boleh Absurd)</Label>
              <Input
                id="name"
                placeholder="Contoh: Budi Santoso bin Megatron"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (errors.name) setErrors({ ...errors, name: undefined });
                }}
                disabled={isLoading}
                className={errors.name ? "border-destructive focus-visible:ring-destructive" : ""}
              />
              {errors.name && <p className="text-sm font-medium text-destructive">{errors.name}</p>}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description" className="text-base font-semibold">Sifat & Latar Belakang</Label>
              <Textarea
                id="description"
                placeholder="Contoh: Pemuda tanggung yang hobi rebahan tapi cita-citanya menguasai dunia. Selalu telat bangun sahur."
                className={`min-h-[120px] resize-none ${errors.description ? "border-destructive focus-visible:ring-destructive" : ""}`}
                value={formData.description}
                onChange={(e) => {
                  setFormData({ ...formData, description: e.target.value });
                  if (errors.description) setErrors({ ...errors, description: undefined });
                }}
                disabled={isLoading}
              />
              {errors.description && <p className="text-sm font-medium text-destructive">{errors.description}</p>}
              <p className="text-xs text-muted-foreground mt-1">
                Semakin nyeleneh deskripsinya, semakin lucu hasil AI-nya nanti.
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t">
            <Label className="text-base font-semibold block">Pilih Tema Semesta</Label>
            <ThemeSelector
              value={formData.theme}
              onChange={(val) => setFormData({ ...formData, theme: val })}
            />
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full font-bold uppercase tracking-wider h-14"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Mencetak KTP dari Dukcapil Pusat...
              </>
            ) : (
              <>
                <Wand2 className="mr-2 h-5 w-5" />
                Generate KTP Sekarang
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
