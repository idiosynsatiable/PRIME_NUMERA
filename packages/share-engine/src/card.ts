import {
  assertPublicSharePayloadSafe,
  type PublicSharePayload,
} from "@prime-numera/numerology-core";
import { SHARE_CANVAS_SIZES } from "./index.js";

const escapeXml = (value: string): string =>
  value.replace(
    /[&<>"']/gu,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[character]!,
  );

/** The local preview, offline export and online card use this same public projection. */
export function renderShareCardSvg(payload: PublicSharePayload): string {
  assertPublicSharePayloadSafe(payload);
  const { width, height } = SHARE_CANVAS_SIZES[payload.aspectRatio];
  const count = payload.values.length;
  const columns = count > 5 ? 2 : 1;
  const rows = Math.ceil(count / columns);
  const columnWidth = (width - 144) / columns;
  const top = payload.displayLabel === null ? 254 : 335;
  const rowHeight = (height - top - 165) / rows;
  const title = Array.from(payload.displayLabel ?? "Selected numbers");
  const lines: string[] = [];
  for (let i = 0; i < title.length; i += 30) {
    lines.push(escapeXml(title.slice(i, i + 30).join("")));
  }
  const titleSize = payload.displayLabel === null ? 68 : 27;
  const heading = lines
    .map(
      (line, i) =>
        `<text x="72" y="${196 + i * 34}" font-family="serif" font-size="${titleSize}">${line}</text>`,
    )
    .join("");
  const values = payload.values
    .map((item, index) => {
      const x = 72 + (index % columns) * columnWidth;
      const y = top + Math.floor(index / columns) * rowHeight;
      const value =
        item.compoundValue === undefined
          ? String(item.value)
          : `${item.compoundValue} → ${item.value}`;
      if (count === 1 && item.compoundValue === undefined) {
        const radius = Math.min(368, rowHeight * 0.33);
        const cy = top + rowHeight / 2 - 26;
        return `<g transform="translate(${width / 2} ${cy})" text-anchor="middle">
          <g fill="none" stroke="#749b9d">
            <circle r="${radius}" stroke-width="3" stroke-dasharray="2 12"/>
            <circle r="${radius - 22}" stroke-width="2"/>
            <ellipse rx="${radius * 1.33}" ry="${radius * 0.72}" transform="rotate(-18)" opacity=".48"/>
            <ellipse rx="${radius * 1.33}" ry="${radius * 0.72}" transform="rotate(18)" opacity=".48"/>
          </g>
          <circle cy="${22 - radius}" r="8" fill="#f5d599"/>
          <text y="${radius * 0.3}" font-size="${radius * (value.length > 2 ? 0.73 : 0.92)}" font-family="serif" fill="#f5d599">${value}</text>
          <text y="${radius + 70}" font-size="53">${escapeXml(item.label)}</text>
        </g>`;
      }
      const stacked = columns === 2 || item.compoundValue !== undefined;
      const size = stacked
        ? Math.min(
            50,
            rowHeight * 0.36,
            Math.floor((columnWidth - 32) / (value.length * 0.75)),
          )
        : Math.min(146, rowHeight * 0.68);
      return `<g transform="translate(${x} ${y})">
      <path d="M0 0H${columnWidth - 28}" stroke="#49727c" stroke-width="2"/>
      <text y="${stacked ? rowHeight / 2 - 8 : rowHeight / 2 + 14}" font-size="${stacked ? 27 : 42}">${escapeXml(item.label)}</text>
      <text x="${stacked ? 0 : columnWidth - 28}" y="${rowHeight / 2 + size * (stacked ? 1.05 : 0.34)}" text-anchor="${stacked ? "start" : "end"}" font-size="${size}" font-family="serif" fill="#f5d599">${value}</text>
    </g>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title description">
    <title id="title">PRIME NUMERA · selected numbers</title>
    <desc id="description">Pythagorean calculation results selected for sharing. Numerology is an interpretive tradition, not a scientific prediction.</desc>
    <defs><radialGradient id="glow" cx="95%" cy="10%" r="94%"><stop stop-color="#174352"/><stop offset="1" stop-color="#071d26"/></radialGradient></defs>
    <rect width="${width}" height="${height}" fill="url(#glow)"/>
    <rect x="25" y="25" width="${width - 50}" height="${height - 50}" fill="none" stroke="#917d57" stroke-width="2"/>
    <g transform="translate(${width - 134} 127)" stroke="#d6bd87" fill="none" stroke-width="2">
      <circle r="64"/><circle r="25"/><ellipse rx="85" ry="30" transform="rotate(-45)"/>
      <ellipse rx="85" ry="30" transform="rotate(45)"/><circle r="6" fill="#f5d599"/>
    </g>
    <g font-family="sans-serif" fill="#f1eee5">
      <text x="72" y="99" font-size="28" letter-spacing="5" fill="#f5d599">PRIME NUMERA</text>
      ${heading}${values}
      <path d="M72 ${height - 165}H${width - 100}" stroke="#49727c" stroke-width="2"/>
      <text x="72" y="${height - 87}" font-size="24" fill="#d3dddb">Pythagorean · For personal reflection only</text>
    </g>
  </svg>`;
}
