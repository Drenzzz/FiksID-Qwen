import html2canvas from "html2canvas";

export async function exportElementAsPNG(element: HTMLElement, filename: string): Promise<void> {
  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      backgroundColor: "#a9c9e8",
      logging: false,
      imageTimeout: 30000,
    });

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((nextBlob) => {
        if (!nextBlob) {
          reject(new Error("Failed to create PNG blob."));
          return;
        }

        resolve(nextBlob);
      }, "image/png");
    });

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
