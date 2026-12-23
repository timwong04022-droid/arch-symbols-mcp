import { renderSymbol, type SymbolRegistry } from "./registry.js";
import {
  STROKE_CUT,
  STROKE_GRID,
  STROKE_SECONDARY,
  bboxSize,
  escapeXml,
  expandBBox,
  line,
  n,
  standaloneSvg,
  text,
  unionBBox,
} from "./svg.js";
import type { BBox, ComposeOptions, ComposeResult, PlacedSymbol, WallSegment } from "./types.js";

function placedBBox(bbox: BBox, item: PlacedSymbol): BBox {
  const corners = [
    [bbox.minX, bbox.minY],
    [bbox.minX, bbox.maxY],
    [bbox.maxX, bbox.minY],
    [bbox.maxX, bbox.maxY],
  ].map(([x, y]) => transformPoint(x, y, item));
  return {
    minX: Math.min(...corners.map((p) => p.x)),
    minY: Math.min(...corners.map((p) => p.y)),
    maxX: Math.max(...corners.map((p) => p.x)),
    maxY: Math.max(...corners.map((p) => p.y)),
  };
}

function transformPoint(x: number, y: number, item: PlacedSymbol): { x: number; y: number } {
  const mx = item.mirror_x ? -1 : 1;
  const my = item.mirror_y ? -1 : 1;
  const px = x * mx;
  const py = y * my;
  const rad = ((item.rotation_deg ?? 0) * Math.PI) / 180;
  const rx = px * Math.cos(rad) - py * Math.sin(rad);
  const ry = px * Math.sin(rad) + py * Math.cos(rad);
  return { x: rx + item.x, y: ry + item.y };
}

function placementTransform(item: PlacedSymbol): string {
  const parts = [`translate(${n(item.x)} ${n(item.y)})`];
  if (item.rotation_deg) parts.push(`rotate(${n(item.rotation_deg)})`);
  const sx = item.mirror_x ? -1 : 1;
  const sy = item.mirror_y ? -1 : 1;
  if (sx !== 1 || sy !== 1) parts.push(`scale(${sx} ${sy})`);
  return parts.join(" ");
}

function drawWall(wall: WallSegment): string {
  const thickness = wall.thickness_cm ?? 15;
  return `<line x1="${n(wall.x1)}" y1="${n(wall.y1)}" x2="${n(wall.x2)}" y2="${n(wall.y2)}" stroke="${STROKE_CUT}" stroke-width="${n(thickness)}" stroke-linecap="square" />`;
}

function wallBBox(wall: WallSegment): BBox {
  const pad = (wall.thickness_cm ?? 15) / 2;
  return {
    minX: Math.min(wall.x1, wall.x2) - pad,
    minY: Math.min(wall.y1, wall.y2) - pad,
    maxX: Math.max(wall.x1, wall.x2) + pad,
    maxY: Math.max(wall.y1, wall.y2) + pad,
  };
}

function gridMarkup(box: BBox, grid: number): string {
  const parts: string[] = [];
  const startX = Math.floor(box.minX / grid) * grid;
  const startY = Math.floor(box.minY / grid) * grid;
  for (let x = startX; x <= box.maxX + 0.001; x += grid) {
    parts.push(line(x, box.minY, x, box.maxY, { stroke: STROKE_GRID, width: 0.4 }));
  }
  for (let y = startY; y <= box.maxY + 0.001; y += grid) {
    parts.push(line(box.minX, y, box.maxX, y, { stroke: STROKE_GRID, width: 0.4 }));
  }
  return parts.join("");
}

export function composeSvg(registry: SymbolRegistry, options: ComposeOptions): ComposeResult {
  if (!Array.isArray(options.symbols)) {
    throw new Error("compose_svg requires a symbols array.");
  }

  const padding = options.padding_cm ?? 40;
  const groups: string[] = [];
  const boxes: BBox[] = [];
  const placed: ComposeResult["placed"] = [];

  for (const wall of options.walls ?? []) {
    groups.push(drawWall(wall));
    boxes.push(wallBBox(wall));
  }

  for (const item of options.symbols) {
    const { rendered } = renderSymbol(registry, item.id, item.params);
    const transform = placementTransform(item);
    groups.push(`<g data-symbol="${escapeXml(item.id)}" transform="${transform}">${rendered.inner}</g>`);
    if (item.label) {
      // Keep annotation text upright: place it at the transformed anchor, but do not
      // inherit mirror_x / mirror_y / rotation from the symbol group.
      const labelAt = transformPoint(0, rendered.bbox.maxY + 12, item);
      groups.push(text(labelAt.x, labelAt.y, item.label, { size: 11, fill: STROKE_SECONDARY }));
    }
    boxes.push(placedBBox(rendered.bbox, item));
    placed.push({
      id: item.id,
      x: item.x,
      y: item.y,
      rotation_deg: item.rotation_deg ?? 0,
      dimensions_cm: rendered.dimensions_cm,
    });
  }

  let contentBox = boxes.length ? unionBBox(boxes) : { minX: 0, minY: 0, maxX: 100, maxY: 100 };

  if (options.include_north_arrow) {
    const north = renderSymbol(registry, "north_arrow", { size_cm: 36 });
    const nx = (options.width_cm ?? contentBox.maxX) - 70;
    const ny = (options.height_cm ? 0 : contentBox.minY) + 80;
    groups.push(`<g data-symbol="north_arrow" transform="translate(${n(nx)} ${n(ny)})">${north.rendered.inner}</g>`);
    boxes.push(placedBBox(north.rendered.bbox, { id: "north_arrow", x: nx, y: ny }));
    contentBox = unionBBox(boxes);
  }

  contentBox = expandBBox(contentBox, padding);

  if (options.include_scale_bar) {
    const bar = renderSymbol(registry, "scale_bar", { length_m: 2, segments: 4 });
    const bx = contentBox.minX + 16;
    const by = contentBox.maxY - 18;
    groups.push(`<g data-symbol="scale_bar" transform="translate(${n(bx)} ${n(by)})">${bar.rendered.inner}</g>`);
    contentBox = unionBBox([contentBox, placedBBox(bar.rendered.bbox, { id: "scale_bar", x: bx, y: by })]);
  }

  if (options.title) {
    const tx = (options.width_cm ? 0 : contentBox.minX) + 12;
    const ty = (options.height_cm ? 0 : contentBox.minY) + 18;
    groups.unshift(text(tx, ty, options.title, { size: 16, anchor: "start", weight: "bold" }));
  }

  const width = options.width_cm ?? bboxSize(contentBox).width;
  const height = options.height_cm ?? bboxSize(contentBox).height;
  const originX = options.width_cm ? 0 : contentBox.minX;
  const originY = options.height_cm ? 0 : contentBox.minY;
  const viewBox = `${n(originX)} ${n(originY)} ${n(width)} ${n(height)}`;
  const canvas = { minX: originX, minY: originY, maxX: originX + width, maxY: originY + height };
  const grid =
    options.grid_cm && options.grid_cm > 0 ? gridMarkup(canvas, options.grid_cm) : "";

  const svg = standaloneSvg({
    inner: `${grid}${groups.join("")}`,
    bbox: canvas,
    title: options.title ?? "Architectural composition",
    pad: 0,
  });

  return { svg, width_cm: width, height_cm: height, viewBox, placed };
}
