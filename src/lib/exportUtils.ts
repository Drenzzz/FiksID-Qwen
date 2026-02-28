import html2canvas from "html2canvas";

export async function exportElementAsPNG(element: HTMLElement, filename: string): Promise<void> {
  try {
    const canvas = await html2canvas(element, {
      scale: 2, // High resolution
      useCORS: true, // Allow external images (Wan API output)
      allowTaint: true,
      backgroundColor: "#a9c9e8",
      logging: false, // Turn off noisy logs in console
    });

    // Use toBlob instead of toDataURL for better memory management on large images
    canvas.toBlob((blob) => {
      if (!blob) throw new Error("Gagal kompres gambar KTP.");

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = `${filename.replace(/[^a-zA-Z0-9]/g, "_")}_FiksID.png`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    }, "image/png");
  } catch (error) {
    console.error("Canvas export failed:", error);
    throw new Error("Gagal cetak KTP, mesin printernya macet.");
  }
}
