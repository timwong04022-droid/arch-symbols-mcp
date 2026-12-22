import { num } from "../params.js";
import { LW, STROKE_CUT, STROKE_SECONDARY, arc, bboxFromSize, circle, line, polar, rect, wallJambs } from "../svg.js";
import { defineSymbol, wallParam, widthParam } from "./define.js";

function opening(width: number, thickness: number): string {
  return [wallJambs(0, thickness), wallJambs(width, thickness)].join("");
}

export const extraDoorSymbols = [
  defineSymbol({
    id: "door_unequal",
    name: "Unequal double door",
    aliases: ["unequal pair", "子母門", "子母门", "大小扇門", "大小扇门"],
    description: "Plan-view double door with unequal leaf widths.",
    view: "plan",
    category: "doors",
    default_params: { width_cm: 150, major_ratio: 0.67, open_angle_deg: 90, wall_thickness_cm: 15 },
    param_schema: {
      width_cm: widthParam(150, 110, 240),
      major_ratio: { type: "number", description: "Share of width for the larger leaf.", default: 0.67, min: 0.55, max: 0.8 },
      open_angle_deg: { type: "number", description: "Leaf opening angle.", default: 90, min: 0, max: 180 },
      wall_thickness_cm: wallParam(),
    },
    orientation_notes: "Insertion at the left jamb. Larger leaf hinges on the left. Wall along +X.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const t = num(params, "wall_thickness_cm");
      const major = w * num(params, "major_ratio");
      const minor = w - major;
      const angle = num(params, "open_angle_deg");
      const left = polar(0, 0, major, angle);
      const right = polar(w, 0, minor, 180 - angle);
      return {
        inner: [
          opening(w, t),
          line(0, 0, left.x, left.y, { width: LW.medium }),
          line(w, 0, right.x, right.y, { width: LW.medium }),
          arc(0, 0, major, 0, angle),
          arc(w, 0, minor, 180, 180 - angle),
        ].join(""),
        bbox: { minX: -2, minY: -t / 2 - 2, maxX: w + 2, maxY: Math.max(major, t / 2) + 4 },
        dimensions_cm: { width: w, depth: t },
      };
    },
  }),
  defineSymbol({
    id: "door_sliding_3",
    name: "Three-panel sliding door",
    aliases: ["triple slider", "三扇推拉門", "三扇推拉门"],
    description: "Plan-view three-panel sliding door.",
    view: "plan",
    category: "doors",
    default_params: { width_cm: 270, wall_thickness_cm: 15 },
    param_schema: { width_cm: widthParam(270, 180, 420), wall_thickness_cm: wallParam() },
    orientation_notes: "Insertion at the left jamb. Wall along +X.",
    draw: (params) => slidingPanels(num(params, "width_cm"), num(params, "wall_thickness_cm"), 3),
  }),
  defineSymbol({
    id: "door_sliding_4",
    name: "Four-panel sliding door",
    aliases: ["quad slider", "四扇推拉門", "四扇推拉门"],
    description: "Plan-view four-panel sliding door.",
    view: "plan",
    category: "doors",
    default_params: { width_cm: 360, wall_thickness_cm: 15 },
    param_schema: { width_cm: widthParam(360, 240, 520), wall_thickness_cm: wallParam() },
    orientation_notes: "Insertion at the left jamb. Wall along +X.",
    draw: (params) => slidingPanels(num(params, "width_cm"), num(params, "wall_thickness_cm"), 4),
  }),
  defineSymbol({
    id: "door_pocket_double",
    name: "Double pocket door",
    aliases: ["double pocket", "雙扇口袋門", "双扇口袋门"],
    description: "Plan-view double pocket door with cavities on both sides.",
    view: "plan",
    category: "doors",
    default_params: { width_cm: 180, wall_thickness_cm: 15 },
    param_schema: { width_cm: widthParam(180, 120, 280), wall_thickness_cm: wallParam() },
    orientation_notes: "Insertion at the left jamb. Pockets extend beyond both jambs.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const t = num(params, "wall_thickness_cm");
      const leaf = w / 2;
      return {
        inner: [
          opening(w, t),
          rect(-leaf, -t / 2, leaf, t, { stroke: STROKE_SECONDARY, sw: LW.thin, dash: "4 3" }),
          rect(w, -t / 2, leaf, t, { stroke: STROKE_SECONDARY, sw: LW.thin, dash: "4 3" }),
          rect(-leaf * 0.3, -2, leaf, 4),
          rect(w - leaf * 0.7, -2, leaf, 4),
        ].join(""),
        bbox: bboxFromSize(-leaf - 2, -t / 2 - 2, w + leaf * 2 + 4, t + 4),
        dimensions_cm: { width: w + leaf * 2, depth: t },
      };
    },
  }),
  defineSymbol({
    id: "door_cased",
    name: "Cased opening",
    aliases: ["cased opening", "doorless opening", "門洞", "门洞", "無門開口", "无门开口"],
    description: "Plan-view cased opening without a leaf.",
    view: "plan",
    category: "doors",
    default_params: { width_cm: 100, wall_thickness_cm: 15 },
    param_schema: { width_cm: widthParam(100, 70, 240), wall_thickness_cm: wallParam() },
    orientation_notes: "Insertion at the left jamb. Wall along +X.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const t = num(params, "wall_thickness_cm");
      return {
        inner: [opening(w, t), line(0, -t / 2, w, -t / 2, { stroke: STROKE_CUT, width: LW.cut }), line(0, t / 2, w, t / 2, { stroke: STROKE_CUT, width: LW.cut })].join(""),
        bbox: bboxFromSize(-2, -t / 2 - 2, w + 4, t + 4),
        dimensions_cm: { width: w, depth: t },
      };
    },
  }),
  defineSymbol({
    id: "door_arch",
    name: "Arched opening",
    aliases: ["arch opening", "拱門", "拱门", "拱形開口", "拱形开口"],
    description: "Plan-view arched opening with curved head indication.",
    view: "plan",
    category: "doors",
    default_params: { width_cm: 120, wall_thickness_cm: 20 },
    param_schema: { width_cm: widthParam(120, 80, 240), wall_thickness_cm: wallParam(20) },
    orientation_notes: "Insertion at the left jamb. Wall along +X.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const t = num(params, "wall_thickness_cm");
      return {
        inner: [opening(w, t), arc(w / 2, 0, w / 2, 180, 360, { dash: "3 2" })].join(""),
        bbox: bboxFromSize(-2, -w / 2 - 2, w + 4, w / 2 + t / 2 + 4),
        dimensions_cm: { width: w, depth: t },
      };
    },
  }),
  defineSymbol({
    id: "door_garage",
    name: "Overhead garage door",
    aliases: ["garage door", "overhead door", "車庫門", "车库门", "捲門", "卷帘门"],
    description: "Plan-view overhead garage door with track ticks.",
    view: "plan",
    category: "doors",
    default_params: { width_cm: 300, wall_thickness_cm: 20 },
    param_schema: { width_cm: widthParam(300, 240, 600), wall_thickness_cm: wallParam(20) },
    orientation_notes: "Insertion at the left jamb. Door leaf sits on the wall centreline.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const t = num(params, "wall_thickness_cm");
      return {
        inner: [opening(w, t), rect(2, -3, w - 4, 6), line(8, t / 2 + 6, w - 8, t / 2 + 6, { stroke: STROKE_SECONDARY, width: LW.thin, dash: "5 3" })].join(""),
        bbox: bboxFromSize(-2, -t / 2 - 2, w + 4, t + 14),
        dimensions_cm: { width: w, depth: t },
      };
    },
  }),
  defineSymbol({
    id: "door_storefront",
    name: "Storefront entry",
    aliases: ["shopfront door", "店面門", "店面门", "商店入口"],
    description: "Plan-view glazed storefront entry with sidelights.",
    view: "plan",
    category: "doors",
    default_params: { width_cm: 240, door_width_cm: 100, wall_thickness_cm: 15 },
    param_schema: {
      width_cm: widthParam(240, 160, 420, "Overall storefront width."),
      door_width_cm: widthParam(100, 80, 140, "Centre door leaf width."),
      wall_thickness_cm: wallParam(),
    },
    orientation_notes: "Insertion at the left jamb. Wall along +X. Centre leaf swings toward +Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const door = Math.min(num(params, "door_width_cm"), w - 40);
      const t = num(params, "wall_thickness_cm");
      const x0 = (w - door) / 2;
      const tip = polar(x0, 0, door, 90);
      return {
        inner: [
          opening(w, t),
          line(0, 0, w, 0),
          line(x0, -t / 2, x0, t / 2, { stroke: STROKE_CUT, width: LW.cut }),
          line(x0 + door, -t / 2, x0 + door, t / 2, { stroke: STROKE_CUT, width: LW.cut }),
          line(x0, 0, tip.x, tip.y),
          arc(x0, 0, door, 0, 90),
        ].join(""),
        bbox: { minX: -2, minY: -t / 2 - 2, maxX: w + 2, maxY: door + 4 },
        dimensions_cm: { width: w, depth: t },
      };
    },
  }),
  defineSymbol({
    id: "curtain_wall_bay",
    name: "Curtain wall bay",
    aliases: ["curtain wall", "glazed bay", "帷幕牆", "幕墙", "玻璃幕牆單元"],
    description: "Plan-view curtain-wall bay with mullions.",
    view: "plan",
    category: "windows",
    default_params: { width_cm: 300, wall_thickness_cm: 18, bays: 3 },
    param_schema: {
      width_cm: widthParam(300, 120, 600),
      wall_thickness_cm: wallParam(18),
      bays: { type: "integer", description: "Mullion bay count.", default: 3, min: 2, max: 8 },
    },
    orientation_notes: "Insertion at the left jamb. Wall along +X.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const t = num(params, "wall_thickness_cm");
      const bays = num(params, "bays");
      const parts = [opening(w, t), line(0, -2, w, -2), line(0, 2, w, 2)];
      for (let i = 1; i < bays; i += 1) {
        const x = (w * i) / bays;
        parts.push(line(x, -t / 2, x, t / 2, { width: LW.medium }));
      }
      return { inner: parts.join(""), bbox: bboxFromSize(-2, -t / 2 - 2, w + 4, t + 4), dimensions_cm: { width: w, depth: t } };
    },
  }),
];

function slidingPanels(w: number, t: number, panels: number) {
  const overlap = 8;
  const panelW = (w + overlap * (panels - 1)) / panels;
  const parts = [opening(w, t)];
  for (let i = 0; i < panels; i += 1) {
    const x = i * (panelW - overlap);
    const y = i % 2 === 0 ? -t / 2 + 1.5 : 0.5;
    parts.push(rect(x, y, panelW, t / 2 - 2));
  }
  return { inner: parts.join(""), bbox: bboxFromSize(-2, -t / 2 - 2, w + 4, t + 4), dimensions_cm: { width: w, depth: t } };
}

void circle;
