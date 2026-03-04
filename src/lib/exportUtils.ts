import { toBlob } from "html-to-image";

async function waitForFonts(): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) {
    return;
  }

  await document.fonts.ready;
}

async function waitForImages(element: HTMLElement): Promise<void> {
  const images = Array.from(element.querySelectorAll("img"));

  await Promise.all(
    images.map(async (image) => {
      if (image.complete && image.naturalWidth > 0) {
        return;
      }

      if (typeof image.decode === "function") {
        await image.decode().catch(() => undefined);
        return;
      }

      await new Promise<void>((resolve) => {
        image.addEventListener("load", () => resolve(), { once: true });
        image.addEventListener("error", () => resolve(), { once: true });
      });
    })
  );
}

export async function exportElementAsPNG(element: HTMLElement, filename: string): Promise<void> {
  try {
    await waitForFonts();
    await waitForImages(element);

    const computedBackground = window.getComputedStyle(element).backgroundColor;

    const blob = await toBlob(element, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: computedBackground && computedBackground !== "rgba(0, 0, 0, 0)" ? computedBackground : "#a9c9e8",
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
