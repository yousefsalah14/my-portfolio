import { CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from "three";
import type { Billboard } from "./route";

// Reuse a single texture for each brand, even across laps. Labels work without the image.
export function createBillboards(font: string, repaint: () => void) {
  const cache = new Map<string, MeshBasicMaterial>();
  const loading = new Set<HTMLImageElement>();
  function material(item: Billboard, category: string, skill: boolean) {
    const key = category + item.name;
    const existing = cache.get(key);
    if (existing) return existing;
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 244;
    const ctx = canvas.getContext("2d")!;
    const accent = skill ? "#66ffdd" : "#ffce74";
    ctx.fillStyle = "#0b151f";
    ctx.fillRect(0, 0, 640, 244);
    ctx.fillStyle = skill ? "#124146" : "#1b3042";
    ctx.fillRect(8, 8, 624, 228);
    ctx.fillStyle = accent;
    ctx.fillRect(8, 8, 624, 9);
    ctx.fillStyle = "#f6faf7";
    ctx.beginPath();
    ctx.roundRect(28, 42, 165, 165, 18);
    ctx.fill();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#132235";
    ctx.font = "900 86px " + font;
    ctx.fillText(item.name.charAt(0), 110, 124);
    ctx.textAlign = "left";
    ctx.fillStyle = accent;
    ctx.font = "700 39px " + font;
    ctx.fillText(category.toUpperCase(), 216, 68, 390);
    ctx.fillStyle = "#fffaf2";
    const lines = item.name.length > 13 ? item.name.split(/ (?=\S+$)/) : [item.name];
    ctx.font = "800 " + (lines.length === 1 ? 78 : 58) + "px " + font;
    lines.forEach((line, i) => ctx.fillText(line, 215, lines.length === 1 ? 152 : 127 + i * 59, 397));
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    const sign = new MeshBasicMaterial({ map });
    cache.set(key, sign);
    if (item.logo) {
      const image = new Image();
      loading.add(image);
      image.onload = () => {
        loading.delete(image);
        const scale = 137 / Math.max(image.naturalWidth, image.naturalHeight);
        const w = image.naturalWidth * scale,
          h = image.naturalHeight * scale;
        ctx.fillStyle = "#f6faf7";
        ctx.fillRect(43, 56, 136, 137);
        ctx.drawImage(image, 110 - w / 2, 124 - h / 2, w, h);
        map.needsUpdate = true;
        repaint();
      };
      image.onerror = () => loading.delete(image);
      image.src = item.logo;
    }
    return sign;
  }
  return {
    material,
    dispose() {
      for (const image of loading) image.onload = image.onerror = null;
      for (const sign of cache.values()) {
        sign.map?.dispose();
        sign.dispose();
      }
    },
  };
}
