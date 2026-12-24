import { renderSymbol, type SymbolRegistry } from "./registry.js";
import {
  LW,
  STROKE,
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
import type {
  BBox,
  ComposeOptions,
  ComposeResult,
  DimensionLine,
  PlacedSymbol,
  RoomLabel,
  WallSegment,
} from "./types.js";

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

function drawWall(wall: WallSegment, cap: "square" | "butt" = "square"): string {
  const thickness = wall.thickness_cm ?? 15;
  return `<line x1="${n(wall.x1)}" y1="${n(wall.y1)}" x2="${n(wall.x2)}" y2="${n(wall.y2)}" stroke="${STROKE_CUT}" stroke-width="${n(thickness)}" stroke-linecap="${cap}" />`;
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

function formatDimension(lenCm: number): string {
  if (lenCm >= 100) {
    return `${(lenCm / 100).toFixed(2)} m`;
  }
  return `${Math.round(lenCm)} cm`;
}

function drawDimension(dim: DimensionLine): { svg: string; bbox: BBox } | null {
  const dx = dim.x2 - dim.x1;
  const dy = dim.y2 - dim.y1;
  const len = Math.hypot(dx, dy);
  if (len <= 0.01) return null;

  const ux = dx / len;
  const uy = dy / len;
  // Clockwise perimeter walls offset outward with positive offset_cm.
  const nx = uy;
  const ny = -ux;
  const offset = dim.offset_cm ?? 28;
  const sign = offset >= 0 ? 1 : -1;

  const p1x = dim.x1 + nx * offset;
  const p1y = dim.y1 + ny * offset;
  const p2x = dim.x2 + nx * offset;
  const p2y = dim.y2 + ny * offset;

  const extStart = sign * 6;
  const extEnd = offset + sign * 8;
  const tickDx = (ux - nx) * 3.5;
  const tickDy = (uy - ny) * 3.5;

  const mx = (p1x + p2x) / 2 + nx * sign * 11;
  const my = (p1y + p2y) / 2 + ny * sign * 11;
  const labelText = dim.label ?? formatDimension(len);
  const labelSvg = text(mx, my, labelText, { size: 10, fill: STROKE_SECONDARY });
  const orientedLabel =
    Math.abs(dy) > Math.abs(dx)
      ? `<g transform="rotate(-90 ${n(mx)} ${n(my)})">${labelSvg}</g>`
      : labelSvg;

  const svg = [
    `<g data-annotation="dimension">`,
    line(dim.x1 + nx * extStart, dim.y1 + ny * extStart, dim.x1 + nx * extEnd, dim.y1 + ny * extEnd, {
      stroke: STROKE_SECONDARY,
      width: LW.thin,
    }),
    line(dim.x2 + nx * extStart, dim.y2 + ny * extStart, dim.x2 + nx * extEnd, dim.y2 + ny * extEnd, {
      stroke: STROKE_SECONDARY,
      width: LW.thin,
    }),
    line(p1x, p1y, p2x, p2y, { stroke: STROKE_SECONDARY, width: LW.thin }),
    line(p1x - tickDx, p1y - tickDy, p1x + tickDx, p1y + tickDy, { stroke: STROKE, width: LW.medium }),
    line(p2x - tickDx, p2y - tickDy, p2x + tickDx, p2y + tickDy, { stroke: STROKE, width: LW.medium }),
    orientedLabel,
    `</g>`,
  ].join("");

  const xs = [dim.x1, dim.x2, p1x, p2x, mx];
  const ys = [dim.y1, dim.y2, p1y, p2y, my];
  const bbox: BBox = {
    minX: Math.min(...xs) - 16,
    minY: Math.min(...ys) - 12,
    maxX: Math.max(...xs) + 16,
    maxY: Math.max(...ys) + 12,
  };
  return { svg, bbox };
}

function drawRoomLabel(room: RoomLabel): { svg: string; bbox: BBox } {
  const parts = [text(room.x, room.y, room.name, { size: 12, fill: STROKE, weight: "600" })];
  if (room.area_m2 != null && Number.isFinite(room.area_m2)) {
    parts.push(text(room.x, room.y + 14, `${Number(room.area_m2.toFixed(1))} m²`, { size: 9.5, fill: STROKE_SECONDARY }));
  }
  const svg = `<g data-room-label="${escapeXml(room.name)}">${parts.join("")}</g>`;
  const halfW = Math.max(24, room.name.length * 4);
  return {
    svg,
    bbox: {
      minX: room.x - halfW,
      minY: room.y - 10,
      maxX: room.x + halfW,
      maxY: room.y + (room.area_m2 != null ? 22 : 10),
    },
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
  const wallOpeningSymbols: PlacedSymbol[] = [];

  for (const wall of options.walls ?? []) {
    if (!wall.openings?.length) {
      groups.push(drawWall(wall));
      boxes.push(wallBBox(wall));
      continue;
    }

    const dx = wall.x2 - wall.x1;
    const dy = wall.y2 - wall.y1;
    const len = Math.hypot(dx, dy);
    if (len <= 0.01) {
      throw new Error("Wall segment with openings must have non-zero length.");
    }
    const ux = dx / len;
    const uy = dy / len;
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    const thickness = wall.thickness_cm ?? 15;

    const resolvedOpenings = wall.openings.map((opening) => {
      const def = registry.require(opening.id);
      const mergedParams: Record<string, unknown> = { ...(opening.params ?? {}) };
      if ("wall_thickness_cm" in def.param_schema && mergedParams.wall_thickness_cm === undefined) {
        mergedParams.wall_thickness_cm = thickness;
      }
      const { rendered } = renderSymbol(registry, opening.id, mergedParams);
      const span =
        typeof rendered.params.width_cm === "number"
          ? rendered.params.width_cm
          : rendered.dimensions_cm.width;
      const start = opening.offset_cm;
      const end = start + span;
      if (start < -0.01 || end > len + 0.01) {
        throw new Error(
          `Opening "${opening.id}" (${start}..${end} cm) does not fit within wall length ${Number(len.toFixed(1))} cm.`,
        );
      }
      return { opening, mergedParams, start, end, span };
    });

    resolvedOpenings.sort((a, b) => a.start - b.start);
    for (let i = 1; i < resolvedOpenings.length; i += 1) {
      if (resolvedOpenings[i].start < resolvedOpenings[i - 1].end - 0.01) {
        throw new Error(
          `Wall openings "${resolvedOpenings[i - 1].opening.id}" and "${resolvedOpenings[i].opening.id}" overlap.`,
        );
      }
    }

    let cursor = 0;
    const segments: Array<[number, number]> = [];
    for (const item of resolvedOpenings) {
      if (item.start - cursor > 0.01) segments.push([cursor, item.start]);
      cursor = item.end;
    }
    if (len - cursor > 0.01) segments.push([cursor, len]);

    for (const [segStart, segEnd] of segments) {
      // Extend outer wall corners by half thickness so corners join cleanly,
      // while keeping opening cuts flush at the jambs.
      const startExt = segStart <= 0.01 ? -thickness / 2 : 0;
      const endExt = segEnd >= len - 0.01 ? thickness / 2 : 0;
      const sx = wall.x1 + ux * (segStart + startExt);
      const sy = wall.y1 + uy * (segStart + startExt);
      const ex = wall.x1 + ux * (segEnd + endExt);
      const ey = wall.y1 + uy * (segEnd + endExt);
      groups.push(drawWall({ x1: sx, y1: sy, x2: ex, y2: ey, thickness_cm: thickness }, "butt"));
    }
    boxes.push(wallBBox(wall));

    for (const item of resolvedOpenings) {
      const anchorDist = item.opening.mirror_x ? item.end : item.start;
      wallOpeningSymbols.push({
        id: item.opening.id,
        params: item.mergedParams,
        x: wall.x1 + ux * anchorDist,
        y: wall.y1 + uy * anchorDist,
        rotation_deg: angleDeg,
        mirror_x: item.opening.mirror_x,
        mirror_y: item.opening.mirror_y,
        label: item.opening.label,
      });
    }
  }

  for (const item of [...wallOpeningSymbols, ...options.symbols]) {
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

  for (const room of options.room_labels ?? []) {
    const drawn = drawRoomLabel(room);
    groups.push(drawn.svg);
    boxes.push(drawn.bbox);
  }

  for (const dim of options.dimensions ?? []) {
    const drawn = drawDimension(dim);
    if (drawn) {
      groups.push(drawn.svg);
      boxes.push(drawn.bbox);
    }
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
