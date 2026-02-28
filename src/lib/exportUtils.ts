import { toBlob } from "html-to-image";

export async function exportElementAsPNG(element: HTMLElement, filename: string): Promise<void> {
  try {
    const blob = await toBlob(element, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: "#a9c9e8",
    });

    if (!blob) {
      throw new Error("Failed to create PNG blob.");
    }

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `${filename.replace(/[^a-zA-Z0-9]/g, "_")}_FiksID.png`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Canvas export failed:", error);
    throw new Error("Failed to export KTP as PNG.");
  }
}
