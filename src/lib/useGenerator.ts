"use client";

import { useState } from "react";
import { CharacterInput, KTPData } from "@/types/ktp";

export function useGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [ktpData, setKtpData] = useState<KTPData | null>(null);
  const [ktpPhoto, setKtpPhoto] = useState<string | null>(null);
  const [characterName, setCharacterName] = useState<string>("");

  const pollImageStatus = async (taskId: string) => {
    try {
      // Poll every 2 seconds
      const pollInterval = setInterval(async () => {
        const res = await fetch(`/api/generate-image/poll?taskId=${taskId}`);
        
        if (!res.ok) {
          clearInterval(pollInterval);
          setError("Gagal memeriksa status gambar KTP. Coba lagi.");
          return;
        }

        const data = await res.json();
        
        if (data.status === "SUCCEEDED") {
          clearInterval(pollInterval);
          if (!data.imageUrl) {
             console.error("Wan generation succeeded but returned empty image URL:", data);
             setError("Berhasil foto, tapi tukang cucinya kabur (Image URL kosong).");
          }
          setKtpPhoto(data.imageUrl || ""); 
          setIsGenerating(false); 
        } else if (data.status === "FAILED") {
          clearInterval(pollInterval);
          console.error("Wan Image failed:", data);
          setError("Duh, kamera Dukcapil rusak. Gagal generate foto.");
          setIsGenerating(false);
        }
        // If PENDING, do nothing, loop continues
      }, 2000);
    } catch (err) {
      setError("Koneksi ke Dukcapil Pusat terputus.");
      setIsGenerating(false);
    }
  };

  const generate = async (input: CharacterInput) => {
    setIsGenerating(true);
    setError(null);
    setKtpData(null);
    setKtpPhoto(null);
    setCharacterName(input.name);

    try {
      // Step 1: Generate JSON Data (Qwen)
      const dataRes = await fetch("/api/generate-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      if (!dataRes.ok) throw new Error("Gagal ngarang identitas. Qwen lagi ngambek.");
      
      const generatedData: KTPData = await dataRes.json();
      setKtpData(generatedData);

      // Step 2: Submit Image Job (Wan) using the visualPrompt from Qwen
      const imageRes = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visualPrompt: generatedData.visualPrompt }),
      });

      if (!imageRes.ok) throw new Error("Gagal motret muka karakter. Wan lagi tidur.");

      const { taskId } = await imageRes.json();

      // Step 3: Poll for Image
      await pollImageStatus(taskId);

    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan super aneh.");
      setIsGenerating(false);
    }
  };

  return {
    generate,
    isGenerating,
    error,
    ktpData,
    ktpPhoto,
    characterName,
  };
}
