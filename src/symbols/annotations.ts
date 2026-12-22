import { num, str } from "../params.js";
import { LW, STROKE_SECONDARY, arrowHead, bboxFromSize, circle, line, path, rect, text } from "../svg.js";
import { defineSymbol } from "./define.js";
import { dim } from "./helpers.js";

export const annotationSymbols = [
  defineSymbol({
    id: "north_arrow_simple",
    name: "Simple north arrow",
    aliases: ["simple north", "簡易指北針", "简易指北针"],
    description: "Minimal north arrow annotation.",
    view: "annotation",
    category: "annotation",
    default_params: { size_cm: 36 },
    param_schema: { size_cm: dim(36, 16, 80, "Arrow size.") },
    orientation_notes: "Insertion at arrow centre. North points toward −Y.",
    draw: (params) => {
      const s = num(params, "size_cm");
      return {
        inner: [line(0, s / 2, 0, -s / 2), arrowHead(0, -s / 2, -90, 8), text(0, -s / 2 - 10, "N", { size: 11, weight: "bold" })].join(""),
        bbox: bboxFromSize(-12, -s / 2 - 18, 24, s + 24),
        dimensions_cm: { width: 20, depth: s },
      };
    },
  }),
  defineSymbol({
    id: "section_cut",
    name: "Section cut line",
    aliases: ["cut line", "剖切線", "剖切线"],
    description: "Section cut line with direction ticks.",
    view: "annotation",
    category: "annotation",
    default_params: { length_cm: 120, label: "A" },
    param_schema: { length_cm: dim(120, 40, 400, "Cut length."), label: { type: "string", description: "Section id.", default: "A" } },
    orientation_notes: "Insertion at the start of the cut. Cut runs along +X.",
    draw: (params) => {
      const l = num(params, "length_cm");
      return {
        inner: [line(0, 0, l, 0, { width: LW.cut, dash: "12 4 2 4" }), text(0, -12, str(params, "label"), { size: 10 }), text(l, -12, str(params, "label"), { size: 10 })].join(""),
        bbox: bboxFromSize(-8, -20, l + 16, 28),
        dimensions_cm: { width: l, depth: 20 },
      };
    },
  }),
  defineSymbol({
    id: "elevation_callout",
    name: "Elevation callout",
    aliases: ["elevation callout", "立面索引", "立面指示"],
    description: "Elevation callout marker.",
    view: "annotation",
    category: "annotation",
    default_params: { label: "1", sheet: "A201" },
    param_schema: { label: { type: "string", description: "Elevation id.", default: "1" }, sheet: { type: "string", description: "Sheet.", default: "A201" } },
    orientation_notes: "Insertion at marker centre. View direction is −Y.",
    draw: (params) => ({
      inner: [circle(0, 0, 12), path("M 0 -22 L 7 -10 L -7 -10 Z", { fill: "#111111" }), text(0, 1, str(params, "label"), { size: 10 }), text(0, 22, str(params, "sheet"), { size: 8 })].join(""),
      bbox: bboxFromSize(-16, -26, 32, 54),
      dimensions_cm: { width: 24, depth: 48 },
    }),
  }),
  defineSymbol({
    id: "detail_callout",
    name: "Detail callout",
    aliases: ["detail bubble", "詳圖索引", "详图索引"],
    description: "Detail callout circle with sheet reference.",
    view: "annotation",
    category: "annotation",
    default_params: { label: "3", sheet: "A501", radius_cm: 16 },
    param_schema: {
      label: { type: "string", description: "Detail id.", default: "3" },
      sheet: { type: "string", description: "Sheet.", default: "A501" },
      radius_cm: dim(16, 10, 30, "Callout radius."),
    },
    orientation_notes: "Insertion at callout centre.",
    draw: (params) => {
      const r = num(params, "radius_cm");
      return {
        inner: [circle(0, 0, r), line(-r, 0, r, 0), text(0, -r * 0.35, str(params, "label"), { size: 9 }), text(0, r * 0.4, str(params, "sheet"), { size: 7 })].join(""),
        bbox: bboxFromSize(-r - 2, -r - 2, r * 2 + 4, r * 2 + 4),
        dimensions_cm: { width: r * 2, depth: r * 2 },
      };
    },
  }),
  defineSymbol({
    id: "revision_cloud",
    name: "Revision cloud",
    aliases: ["rev cloud", " revision雲", "修訂雲", "修订云"],
    description: "Revision cloud around a rectangular area.",
    view: "annotation",
    category: "annotation",
    default_params: { width_cm: 80, depth_cm: 50 },
    param_schema: { width_cm: dim(80, 30, 300, "Cloud width."), depth_cm: dim(50, 20, 200, "Cloud depth.") },
    orientation_notes: "Insertion at cloud centre.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const bumps: string[] = [];
      for (let x = -w / 2; x < w / 2; x += 10) bumps.push(circle(x + 5, -d / 2, 6, { stroke: STROKE_SECONDARY, sw: LW.thin }));
      for (let x = -w / 2; x < w / 2; x += 10) bumps.push(circle(x + 5, d / 2, 6, { stroke: STROKE_SECONDARY, sw: LW.thin }));
      return { inner: bumps.join(""), bbox: bboxFromSize(-w / 2 - 8, -d / 2 - 8, w + 16, d + 16), dimensions_cm: { width: w, depth: d } };
    },
  }),
  tag("room_tag", "Room tag", ["room tag", "房間標籤", "房间标签"], "101"),
  tag("door_tag", "Door tag", ["door tag", "門編號", "门编号"], "D1"),
  tag("window_tag", "Window tag", ["window tag", "窗編號", "窗编号"], "W1"),
  defineSymbol({
    id: "spot_elevation",
    name: "Spot elevation",
    aliases: ["spot level", "標高", "标高", "高程"],
    description: "Spot elevation marker.",
    view: "annotation",
    category: "annotation",
    default_params: { value: "+3.200" },
    param_schema: { value: { type: "string", description: "Elevation text.", default: "+3.200" } },
    orientation_notes: "Insertion at the target point. Text sits to the right.",
    draw: (params) => ({
      inner: [circle(0, 0, 2.2, { fill: "#111111" }), line(0, 0, 18, -12), text(22, -12, str(params, "value"), { size: 9, anchor: "start" })].join(""),
      bbox: bboxFromSize(-4, -20, 70, 28),
      dimensions_cm: { width: 60, depth: 16 },
    }),
  }),
  defineSymbol({
    id: "slope_arrow",
    name: "Slope arrow",
    aliases: ["slope arrow", "坡度箭頭", "坡度箭头"],
    description: "Slope direction arrow with percentage.",
    view: "annotation",
    category: "annotation",
    default_params: { length_cm: 60, slope_percent: 2 },
    param_schema: { length_cm: dim(60, 20, 200, "Arrow length."), slope_percent: dim(2, 0.5, 20, "Slope percent.") },
    orientation_notes: "Insertion at the tail. Arrow points toward +X, downhill if labelled that way.",
    draw: (params) => {
      const l = num(params, "length_cm");
      return {
        inner: [line(0, 0, l, 0), arrowHead(l, 0, 0), text(l / 2, -8, `${num(params, "slope_percent")}%`, { size: 9 })].join(""),
        bbox: bboxFromSize(-2, -16, l + 8, 22),
        dimensions_cm: { width: l, depth: 12 },
      };
    },
  }),
  defineSymbol({
    id: "centerline",
    name: "Centerline",
    aliases: ["centre line", "中心線", "中心线"],
    description: "Dashed centerline annotation.",
    view: "annotation",
    category: "annotation",
    default_params: { length_cm: 100 },
    param_schema: { length_cm: dim(100, 20, 400, "Line length.") },
    orientation_notes: "Insertion at the start. Line runs along +X.",
    draw: (params) => {
      const l = num(params, "length_cm");
      return {
        inner: line(0, 0, l, 0, { stroke: STROKE_SECONDARY, width: LW.thin, dash: "10 3 2 3" }),
        bbox: bboxFromSize(-2, -3, l + 4, 6),
        dimensions_cm: { width: l, depth: 2 },
      };
    },
  }),
];

function tag(id: string, name: string, aliases: string[], label: string) {
  return defineSymbol({
    id,
    name,
    aliases,
    description: `${name} bubble.`,
    view: "annotation",
    category: "annotation",
    default_params: { label, radius_cm: 12 },
    param_schema: { label: { type: "string", description: "Tag text.", default: label }, radius_cm: dim(12, 8, 28, "Radius.") },
    orientation_notes: "Insertion at tag centre.",
    draw: (params) => {
      const r = num(params, "radius_cm");
      return { inner: [circle(0, 0, r), text(0, 0, str(params, "label"), { size: 9 })].join(""), bbox: bboxFromSize(-r - 2, -r - 2, r * 2 + 4, r * 2 + 4), dimensions_cm: { width: r * 2, depth: r * 2 } };
    },
  });
}

void rect;
