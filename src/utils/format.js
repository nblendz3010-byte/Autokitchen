import { SPICE_LABELS } from "../data/recipes.js";

export function formatEuro(val) {
  return "€" + Number(val || 0).toFixed(2).replace(".", ",");
}

export function formatQuantity(amount, unit) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return unit ? `${amount} ${unit}` : String(amount);
  const rounded = Math.round(num * 10) / 10;
  const formatted = Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(1).replace(".", ",");
  return unit ? `${formatted} ${unit}` : formatted;
}

export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderSpiceMeter(level, showLabel = false) {
  const clamped = Math.max(0, Math.min(5, Math.round(Number(level) || 0)));
  const label = SPICE_LABELS[clamped] || "Niet pikant";
  const chilis = Array.from({ length: 5 }, (_, i) => `
    <svg class="chili ${i < clamped ? "is-lit" : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 3c2 0 4 2 4 5 0 6-4 11-7 13-1.5-2-2-6-1-10 .5-2 2-8 4-8z"/>
      <path d="M12 3c0-1 .8-2 2-2"/>
    </svg>
  `).join("");
  return `
    <div class="spice-meter" aria-label="Pikant-score ${clamped} van 5: ${escapeHtml(label)}" title="${clamped}/5 • ${escapeHtml(label)}">
      ${chilis}
      ${showLabel ? `<span class="spice-text">${escapeHtml(label)}</span>` : ""}
    </div>
  `;
}

export function getCurrentSeason() {
  const month = new Date().getMonth(); // 0..11
  if (month >= 2 && month <= 4) return { id: "lente", label: "Lente", subtitle: "Frisse voorjaarsgerechten" };
  if (month >= 5 && month <= 7) return { id: "zomer", label: "Zomer", subtitle: "Lichte zomerse maaltijden" };
  if (month >= 8 && month <= 10) return { id: "herfst", label: "Herfst", subtitle: "Warme herfstfavorieten" };
  return { id: "winter", label: "Winter", subtitle: "Hartverwarmende winterkost" };
}

export const FALLBACK_DISH_SVG =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
      <rect width="800" height="500" fill="#E8E4DC"/>
      <circle cx="400" cy="250" r="120" fill="#FFFFFF" stroke="#D1CCC2" stroke-width="4"/>
      <circle cx="400" cy="250" r="88" fill="none" stroke="#FF9500" stroke-width="3" stroke-dasharray="6 8"/>
      <path d="M368 205v45c0 12 8 20 16 20s16-8 16-20v-45m-16 0v90m44-90v90m0-90c14 0 22 14 22 28s-8 22-22 22" fill="none" stroke="#6E6E73" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`
  );

export function resizeImageFileToDataUrl(file, maxWidth = 960, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Bestand kon niet worden gelezen"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Ongeldige afbeelding"));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
