import type { BBox } from "./types.js";

export const STROKE = "#111111";
export const STROKE_SECONDARY = "#666666";
export const FILL_NONE = "none";
export const FILL_LIGHT = "#f4f4f4";
export const FILL_SOLID = "#111111";

export function n(value: number, digits = 2): string {
  if (!Number.isFinite(value)) {
    throw new Error(`Non-finite SVG coordinate: ${value}`);
  }
  const rounded = Number(value.toFixed(digits));
  return Object.is(rounded, -0) ? "0" : String(rounded);
}

export function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function polar(cx: number, cy: number, radius: number, deg: number): { x: number; y: number } {
  const rad = degToRad(deg);
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
}

export function line(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  opts: { stroke?: string; width?: number; dash?: string; cap?: string } = {},
): string {
  const stroke = opts.stroke ?? STROKE;
  const width = opts.width ?? 1.5;
  const dash = opts.dash ? ` stroke-dasharray="${opts.dash}"` : "";
  const cap = opts.cap ?? "square";
  return `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${stroke}" stroke-width="${n(width)}" stroke-linecap="${cap}"${dash} />`;
}

export function rect(
  x: number,
  y: number,
  width: number,
  height: number,
  opts: { stroke?: string; fill?: string; sw?: number; dash?: string; rx?: number } = {},
): string {
  const stroke = opts.stroke ?? STROKE;
  const fill = opts.fill ?? FILL_NONE;
  const sw = opts.sw ?? 1.5;
  const dash = opts.dash ? ` stroke-dasharray="${opts.dash}"` : "";
  const rx = opts.rx != null ? ` rx="${n(opts.rx)}"` : "";
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}" fill="${fill}" stroke="${stroke}" stroke-width="${n(sw)}"${rx}${dash} />`;
}

export function circle(
  cx: number,
  cy: number,
  r: number,
  opts: { stroke?: string; fill?: string; sw?: number; dash?: string } = {},
): string {
  const stroke = opts.stroke ?? STROKE;
  const fill = opts.fill ?? FILL_NONE;
  const sw = opts.sw ?? 1.5;
  const dash = opts.dash ? ` stroke-dasharray="${opts.dash}"` : "";
  return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${n(sw)}"${dash} />`;
}

export function ellipse(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  opts: { stroke?: string; fill?: string; sw?: number } = {},
): string {
  const stroke = opts.stroke ?? STROKE;
  const fill = opts.fill ?? FILL_NONE;
  const sw = opts.sw ?? 1.5;
  return `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" stroke="${stroke}" stroke-width="${n(sw)}" />`;
}

export function polyline(
  points: Array<[number, number]>,
  opts: { stroke?: string; fill?: string; sw?: number; dash?: string; close?: boolean } = {},
): string {
  const stroke = opts.stroke ?? STROKE;
  const fill = opts.fill ?? FILL_NONE;
  const sw = opts.sw ?? 1.5;
  const dash = opts.dash ? ` stroke-dasharray="${opts.dash}"` : "";
  const pts = points.map(([x, y]) => `${n(x)},${n(y)}`).join(" ");
  const tag = opts.close ? "polygon" : "polyline";
  return `<${tag} points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${n(sw)}" stroke-linejoin="miter" stroke-linecap="square"${dash} />`;
}

export function path(
  d: string,
  opts: { stroke?: string; fill?: string; sw?: number; dash?: string } = {},
): string {
  const stroke = opts.stroke ?? STROKE;
  const fill = opts.fill ?? FILL_NONE;
  const sw = opts.sw ?? 1.5;
  const dash = opts.dash ? ` stroke-dasharray="${opts.dash}"` : "";
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${n(sw)}" stroke-linecap="square" stroke-linejoin="miter"${dash} />`;
}

export function arc(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  endDeg: number,
  opts: { stroke?: string; sw?: number; dash?: string } = {},
): string {
  const start = polar(cx, cy, radius, startDeg);
  const end = polar(cx, cy, radius, endDeg);
  let delta = endDeg - startDeg;
  while (delta <= -360) delta += 360;
  while (delta > 360) delta -= 360;
  const large = Math.abs(delta) > 180 ? 1 : 0;
  const sweep = delta >= 0 ? 1 : 0;
  const d = `M ${n(start.x)} ${n(start.y)} A ${n(radius)} ${n(radius)} 0 ${large} ${sweep} ${n(end.x)} ${n(end.y)}`;
  return path(d, { stroke: opts.stroke ?? STROKE_SECONDARY, sw: opts.sw ?? 1, dash: opts.dash ?? "4 3" });
}

export function text(
  x: number,
  y: number,
  value: string,
  opts: { size?: number; anchor?: string; fill?: string; weight?: string } = {},
): string {
  const size = opts.size ?? 12;
  const anchor = opts.anchor ?? "middle";
  const fill = opts.fill ?? STROKE;
  const weight = opts.weight ?? "normal";
  return `<text x="${n(x)}" y="${n(y)}" font-family="IBM Plex Sans, Noto Sans, Helvetica, Arial, sans-serif" font-size="${n(size)}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}" dominant-baseline="middle">${escapeXml(value)}</text>`;
}

export function group(content: string, transform?: string): string {
  const t = transform ? ` transform="${transform}"` : "";
  return `<g${t}>${content}</g>`;
}

export function unionBBox(boxes: BBox[]): BBox {
  if (boxes.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  }
  return boxes.reduce(
    (acc, box) => ({
      minX: Math.min(acc.minX, box.minX),
      minY: Math.min(acc.minY, box.minY),
      maxX: Math.max(acc.maxX, box.maxX),
      maxY: Math.max(acc.maxY, box.maxY),
    }),
    { ...boxes[0] },
  );
}

export function bboxFromSize(minX: number, minY: number, width: number, height: number): BBox {
  return { minX, minY, maxX: minX + width, maxY: minY + height };
}

export function expandBBox(box: BBox, pad: number): BBox {
  return {
    minX: box.minX - pad,
    minY: box.minY - pad,
    maxX: box.maxX + pad,
    maxY: box.maxY + pad,
  };
}

export function bboxSize(box: BBox): { width: number; height: number } {
  return { width: box.maxX - box.minX, height: box.maxY - box.minY };
}

export function standaloneSvg(opts: {
  inner: string;
  bbox: BBox;
  title?: string;
  pad?: number;
}): string {
  const pad = opts.pad ?? 8;
  const box = expandBBox(opts.bbox, pad);
  const { width, height } = bboxSize(box);
  const title = opts.title ? `<title>${escapeXml(opts.title)}</title>` : "";
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${n(width)}" height="${n(height)}" viewBox="${n(box.minX)} ${n(box.minY)} ${n(width)} ${n(height)}" fill="none" data-units="cm" data-insertion="0,0">`,
    title,
    `<!-- 1 SVG unit = 1 cm; insertion point (0, 0) -->`,
    opts.inner,
    `</svg>`,
  ].join("");
}

export function wallJambs(x: number, thickness: number): string {
  const half = thickness / 2;
  return line(x, -half, x, half, { width: 2 });
}

export function arrowHead(x: number, y: number, angleDeg: number, size = 8): string {
  const left = polar(x, y, size, angleDeg + 150);
  const right = polar(x, y, size, angleDeg - 150);
  return polyline(
    [
      [left.x, left.y],
      [x, y],
      [right.x, right.y],
    ],
    { sw: 1.25 },
  );
}
