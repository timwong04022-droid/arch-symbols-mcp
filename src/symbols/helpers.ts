import { num } from "../params.js";
import { LW, STROKE, STROKE_CUT, STROKE_SECONDARY, bboxFromSize, circle, line, rect, text } from "../svg.js";
import type { ParamSchema, ParamValues } from "../types.js";
import { defineSymbol } from "./define.js";

export const dim = (def: number, min: number, max: number, description: string) => ({
  type: "number" as const,
  description,
  default: def,
  min,
  max,
});

export function sizeSchema(width: number, depth: number, wMin = 20, dMin = 20, wMax = 400, dMax = 400): ParamSchema {
  return {
    width_cm: dim(width, wMin, wMax, "Overall width in centimetres."),
    depth_cm: dim(depth, dMin, dMax, "Overall depth in centimetres."),
  };
}

export function planBoxSymbol(opts: {
  id: string;
  name: string;
  aliases: string[];
  description: string;
  category: string;
  width: number;
  depth: number;
  label?: string;
  extra?: (w: number, d: number) => string;
  orientation?: string;
}) {
  return defineSymbol({
    id: opts.id,
    name: opts.name,
    aliases: opts.aliases,
    description: opts.description,
    view: "plan",
    category: opts.category,
    default_params: { width_cm: opts.width, depth_cm: opts.depth },
    param_schema: sizeSchema(opts.width, opts.depth),
    orientation_notes: opts.orientation ?? "Insertion at centre. Front faces +Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const inner = [
        rect(-w / 2, -d / 2, w, d, { sw: LW.medium }),
        opts.extra?.(w, d) ?? "",
        opts.label ? text(0, 0, opts.label, { size: Math.min(12, Math.max(8, Math.min(w, d) * 0.18)) }) : "",
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  });
}

export function elevBoxSymbol(opts: {
  id: string;
  name: string;
  aliases: string[];
  description: string;
  category: string;
  width: number;
  height: number;
  extra?: (w: number, h: number) => string;
}) {
  return defineSymbol({
    id: opts.id,
    name: opts.name,
    aliases: opts.aliases,
    description: opts.description,
    view: "elevation",
    category: opts.category,
    default_params: { width_cm: opts.width, height_cm: opts.height },
    param_schema: {
      width_cm: dim(opts.width, 20, 400, "Overall width in centimetres."),
      height_cm: dim(opts.height, 20, 300, "Overall height in centimetres."),
    },
    orientation_notes: "Insertion at the centre of the base on the floor line. Height rises toward −Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const h = num(params, "height_cm");
      const inner = [
        line(-w / 2 - 8, 0, w / 2 + 8, 0, { stroke: STROKE_SECONDARY, width: LW.thin }),
        rect(-w / 2, -h, w, h, { sw: LW.medium }),
        opts.extra?.(w, h) ?? "",
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-w / 2 - 10, -h - 4, w + 20, h + 8),
        dimensions_cm: { width: w, depth: h },
      };
    },
  });
}

export function cutMark(x1: number, y1: number, x2: number, y2: number): string {
  return line(x1, y1, x2, y2, { stroke: STROKE_CUT, width: LW.cut });
}

export function thin(x1: number, y1: number, x2: number, y2: number, dash?: string): string {
  return line(x1, y1, x2, y2, { stroke: STROKE_SECONDARY, width: LW.thin, dash });
}

export function knob(x: number, y: number): string {
  return circle(x, y, 1.8, { fill: STROKE, sw: LW.thin });
}

export type DrawFn = (params: ParamValues) => { inner: string; bbox: ReturnType<typeof bboxFromSize> };
