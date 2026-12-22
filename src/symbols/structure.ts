import { num, str } from "../params.js";
import {
  STROKE_SECONDARY,
  bboxFromSize,
  circle,
  line,
  path,
  polar,
  polyline,
  rect,
  text,
} from "../svg.js";
import { defineSymbol } from "./define.js";

export const structureSymbols = [
  defineSymbol({
    id: "column_rect",
    name: "Rectangular column",
    aliases: ["square column", "rect column", "矩形柱", "方柱", "柱"],
    description: "Plan-view rectangular structural column, typically hatched.",
    view: "plan",
    category: "structure",
    default_params: { width_cm: 40, depth_cm: 40 },
    param_schema: {
      width_cm: { type: "number", description: "Column width in centimetres.", default: 40, min: 15, max: 120 },
      depth_cm: { type: "number", description: "Column depth in centimetres.", default: 40, min: 15, max: 120 },
    },
    orientation_notes: "Insertion at column centre.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const inner = [
        rect(-w / 2, -d / 2, w, d, { sw: 2, fill: "#f4f4f4" }),
        line(-w / 2, -d / 2, w / 2, d / 2, { width: 1.15 }),
        line(-w / 2, d / 2, w / 2, -d / 2, { width: 1.15 }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),

  defineSymbol({
    id: "column_round",
    name: "Round column",
    aliases: ["circular column", "圓柱", "圆柱", "圓形柱", "圆形柱"],
    description: "Plan-view circular structural column.",
    view: "plan",
    category: "structure",
    default_params: { diameter_cm: 40 },
    param_schema: {
      diameter_cm: { type: "number", description: "Column diameter in centimetres.", default: 40, min: 15, max: 120 },
    },
    orientation_notes: "Insertion at column centre.",
    draw: (params) => {
      const dia = num(params, "diameter_cm");
      const r = dia / 2;
      const inner = [
        circle(0, 0, r, { sw: 2, fill: "#f4f4f4" }),
        line(-r * 0.7, -r * 0.7, r * 0.7, r * 0.7, { width: 1.15 }),
        line(-r * 0.7, r * 0.7, r * 0.7, -r * 0.7, { width: 1.15 }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-r - 2, -r - 2, dia + 4, dia + 4),
        dimensions_cm: { width: dia, depth: dia },
      };
    },
  }),

  defineSymbol({
    id: "north_arrow",
    name: "North arrow",
    aliases: ["north point", "compass", "指北針", "指北针", "北向", "指北"],
    description: "Annotation north arrow for orienting a drawing.",
    view: "annotation",
    category: "annotation",
    default_params: { size_cm: 40, rotation_deg: 0 },
    param_schema: {
      size_cm: { type: "number", description: "Overall arrow height in centimetres.", default: 40, min: 20, max: 120 },
      rotation_deg: {
        type: "number",
        description: "Clockwise rotation of north from −Y.",
        default: 0,
        min: -180,
        max: 180,
      },
    },
    orientation_notes: "Insertion at arrow centre. Default north points toward −Y (up the sheet if +Y is down).",
    draw: (params) => {
      const size = num(params, "size_cm");
      const rot = num(params, "rotation_deg");
      const h = size / 2;
      const body = [
        circle(0, 0, h, { sw: 1.25, stroke: STROKE_SECONDARY }),
        polyline(
          [
            [0, -h + 4],
            [h * 0.28, h * 0.15],
            [0, 0],
            [-h * 0.28, h * 0.15],
          ],
          { close: true, sw: 1.5 },
        ),
        text(0, -h - 8, "N", { size: Math.max(10, size * 0.28), weight: "bold" }),
      ].join("");
      const inner = `<g transform="rotate(${rot})">${body}</g>`;
      const extent = h + 16;
      return {
        inner,
        bbox: bboxFromSize(-extent, -extent, extent * 2, extent * 2),
        dimensions_cm: { width: extent * 2, depth: extent * 2 },
      };
    },
  }),

  defineSymbol({
    id: "scale_bar",
    name: "Scale bar",
    aliases: ["graphic scale", "bar scale", "比例尺", "圖示比例", "图示比例"],
    description: "Graphic scale bar labelled in metres.",
    view: "annotation",
    category: "annotation",
    default_params: { length_m: 5, segments: 5 },
    param_schema: {
      length_m: { type: "number", description: "Total bar length in metres.", default: 5, min: 1, max: 20 },
      segments: { type: "integer", description: "Number of alternating segments.", default: 5, min: 2, max: 10 },
    },
    orientation_notes: "Insertion at the left end of the bar, on the baseline.",
    draw: (params) => {
      const lengthCm = num(params, "length_m") * 100;
      const segments = num(params, "segments");
      const seg = lengthCm / segments;
      const h = 8;
      const parts = [rect(0, -h, lengthCm, h, { sw: 1.25 })];
      for (let i = 0; i < segments; i += 1) {
        if (i % 2 === 0) {
          parts.push(rect(i * seg, -h, seg, h, { sw: 1, fill: "#111111" }));
        }
        parts.push(text(i * seg, 10, String((i * num(params, "length_m")) / segments), { size: 8, anchor: "middle" }));
      }
      parts.push(text(lengthCm, 10, `${num(params, "length_m")} m`, { size: 8, anchor: "middle" }));
      return {
        inner: parts.join(""),
        bbox: bboxFromSize(-4, -h - 4, lengthCm + 20, h + 22),
        dimensions_cm: { width: lengthCm, depth: h },
      };
    },
  }),

  defineSymbol({
    id: "section_marker",
    name: "Section marker",
    aliases: ["section cut", "section tag", "剖面符號", "剖面符号", "剖切號", "剖切号"],
    description: "Section cut marker with view direction and sheet reference.",
    view: "annotation",
    category: "annotation",
    default_params: { label: "A", sheet: "A301", length_cm: 80, direction: "right" },
    param_schema: {
      label: { type: "string", description: "Section letter or id.", default: "A" },
      sheet: { type: "string", description: "Target sheet reference.", default: "A301" },
      length_cm: { type: "number", description: "Cut line length.", default: 80, min: 30, max: 400 },
      direction: {
        type: "enum",
        description: "View direction relative to the cut.",
        default: "right",
        values: ["left", "right"],
      },
    },
    orientation_notes: "Insertion at the start of the cut line. Cut runs along +X.",
    draw: (params) => {
      const length = num(params, "length_cm");
      const dir = str(params, "direction") === "left" ? -1 : 1;
      const label = str(params, "label");
      const sheet = str(params, "sheet");
      const inner = [
        line(0, 0, length, 0, { width: 1.25, dash: "10 4 2 4" }),
        circle(0, 0, 10, { sw: 1.5 }),
        circle(length, 0, 10, { sw: 1.5 }),
        text(0, 0, label, { size: 10, weight: "bold" }),
        text(length, 0, label, { size: 10, weight: "bold" }),
        line(0, 0, 0, dir * 18, { width: 1.5 }),
        line(length, 0, length, dir * 18, { width: 1.5 }),
        polyline(
          [
            [-4, dir * 14],
            [0, dir * 20],
            [4, dir * 14],
          ],
          { sw: 1.25 },
        ),
        text(0, dir * 30, sheet, { size: 8 }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-14, Math.min(-14, dir * 38), length + 28, Math.abs(dir * 38) + 20),
        dimensions_cm: { width: length, depth: 40 },
      };
    },
  }),

  defineSymbol({
    id: "elevation_marker",
    name: "Elevation marker",
    aliases: ["elevation tag", "view marker", "立面符號", "立面符号", "向視圖", "向视图"],
    description: "Elevation view marker with direction triangle and sheet reference.",
    view: "annotation",
    category: "annotation",
    default_params: { label: "1", sheet: "A201", rotation_deg: 0 },
    param_schema: {
      label: { type: "string", description: "Elevation id.", default: "1" },
      sheet: { type: "string", description: "Target sheet reference.", default: "A201" },
      rotation_deg: { type: "number", description: "View direction rotation.", default: 0, min: -180, max: 180 },
    },
    orientation_notes: "Insertion at marker centre. Default view direction is −Y.",
    draw: (params) => {
      const rot = num(params, "rotation_deg");
      const body = [
        circle(0, 0, 12, { sw: 1.5 }),
        path("M 0 -22 L 8 -10 L -8 -10 Z", { sw: 1.5, fill: "#111111" }),
        text(0, 1, str(params, "label"), { size: 10, weight: "bold" }),
        text(0, 22, str(params, "sheet"), { size: 8 }),
      ].join("");
      return {
        inner: `<g transform="rotate(${rot})">${body}</g>`,
        bbox: bboxFromSize(-24, -28, 48, 56),
        dimensions_cm: { width: 24, depth: 50 },
      };
    },
  }),

  defineSymbol({
    id: "tag_bubble",
    name: "Tag bubble",
    aliases: ["room tag", "door tag", "keynote", "標籤", "标签", "編號泡", "编号泡", "房間編號", "房间编号"],
    description: "Circular tag bubble for room, door, or window identifiers.",
    view: "annotation",
    category: "annotation",
    default_params: { label: "101", radius_cm: 14 },
    param_schema: {
      label: { type: "string", description: "Tag text.", default: "101" },
      radius_cm: { type: "number", description: "Bubble radius in centimetres.", default: 14, min: 8, max: 40 },
    },
    orientation_notes: "Insertion at bubble centre.",
    draw: (params) => {
      const r = num(params, "radius_cm");
      const label = str(params, "label");
      const size = Math.max(7, Math.min(r * 0.85, (r * 1.6) / Math.max(label.length, 1) * 1.4));
      const inner = [circle(0, 0, r, { sw: 1.5 }), text(0, 0, label, { size })].join(
        "",
      );
      return {
        inner,
        bbox: bboxFromSize(-r - 2, -r - 2, r * 2 + 4, r * 2 + 4),
        dimensions_cm: { width: r * 2, depth: r * 2 },
      };
    },
  }),
];
