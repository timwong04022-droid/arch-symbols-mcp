import { num } from "../params.js";
import { iso, isoBBox, isoBox, isoEllipse, isoLine } from "../iso.js";
import { FILL_LIGHT, LW, circle } from "../svg.js";
import { defineSymbol } from "./define.js";
import { dim } from "./helpers.js";

function isoSymbol(
  id: string,
  name: string,
  aliases: string[],
  category: string,
  width: number,
  depth: number,
  height: number,
  extra?: (w: number, d: number, h: number) => string,
) {
  return defineSymbol({
    id,
    name,
    aliases,
    description: `30° isometric / axonometric ${name.toLowerCase()}.`,
    view: "axonometric",
    category,
    default_params: { width_cm: width, depth_cm: depth, height_cm: height },
    param_schema: {
      width_cm: dim(width, Math.max(20, width * 0.5), width * 1.6, "Width."),
      depth_cm: dim(depth, Math.max(20, depth * 0.5), depth * 1.6, "Depth."),
      height_cm: dim(height, Math.max(10, height * 0.5), Math.max(40, height * 1.6), "Height."),
    },
    orientation_notes: "Insertion at the isometric origin of the front-left base corner. +Z rises toward −Y on the sheet.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const h = num(params, "height_cm");
      return {
        inner: [isoBox(w, d, h), extra?.(w, d, h) ?? ""].join(""),
        bbox: isoBBox(w, d, h),
        dimensions_cm: { width: w, depth: d },
      };
    },
  });
}

export const axonometricSymbols = [
  isoSymbol("bed_single_iso", "Single bed (isometric)", ["single bed iso", "axonometric", "單人床軸測", "单人床轴测"], "furniture", 90, 200, 45, (w, d) =>
    [isoBox(w - 8, d - 16, 8, [4, 8, 37]), isoBox(w, 8, 55, [0, 0, 0]), isoBox(28, 18, 8, [10, 16, 45]), isoBox(28, 18, 8, [w - 38, 16, 45])].join(""),
  ),
  isoSymbol("bed_queen_iso", "Queen bed (isometric)", ["queen bed iso", "axonometric", "雙人床軸測", "双人床轴测"], "furniture", 160, 200, 50, (w, d) =>
    [isoBox(w - 10, d - 18, 10, [5, 10, 40]), isoBox(w, 10, 70, [0, 0, 0]), isoBox(42, 22, 8, [16, 18, 50]), isoBox(42, 22, 8, [w - 58, 18, 50])].join(""),
  ),
  isoSymbol("sofa_iso", "Sofa (isometric)", ["sofa iso", "couch", "axonometric", "沙發軸測", "沙发轴测"], "furniture", 180, 90, 80, (w, d) =>
    [isoBox(w, 16, 70, [0, 0, 10]), isoBox(16, d, 50, [0, 0, 0]), isoBox(16, d, 50, [w - 16, 0, 0]), isoBox(w - 40, d - 28, 10, [20, 18, 42])].join(""),
  ),
  isoSymbol("armchair_iso", "Armchair (isometric)", ["armchair iso", "axonometric", "扶手椅軸測", "扶手椅轴测"], "furniture", 80, 80, 80, (w, d) =>
    [isoBox(w, 14, 62, [0, 0, 18]), isoBox(12, d, 42, [0, 0, 0]), isoBox(12, d, 42, [w - 12, 0, 0])].join(""),
  ),
  isoSymbol("dining_iso", "Dining table (isometric)", ["dining iso", "axonometric", "餐桌軸測", "餐桌轴测"], "furniture", 140, 80, 75, (w, d) =>
    [isoBox(8, 8, 71, [8, 8, 0]), isoBox(8, 8, 71, [w - 16, 8, 0]), isoBox(8, 8, 71, [8, d - 16, 0]), isoBox(8, 8, 71, [w - 16, d - 16, 0])].join(""),
  ),
  isoSymbol("desk_iso", "Desk and chair (isometric)", ["desk iso", "axonometric", "書桌軸測", "书桌轴测"], "furniture", 140, 70, 75, (w, d) =>
    [isoBox(8, 8, 71, [8, 8, 0]), isoBox(8, 8, 71, [w - 16, d - 16, 0]), isoBox(45, 45, 8, [w + 10, 10, 42]), isoBox(45, 8, 40, [w + 10, 10, 50]), isoBox(45, 45, 80, [w + 10, 10, 0])].join(""),
  ),
  isoSymbol("wardrobe_iso", "Wardrobe (isometric)", ["wardrobe iso", "axonometric", "衣櫃軸測", "衣柜轴测"], "furniture", 120, 60, 220, (w, _d, h) =>
    [isoLine([w / 2, 0, 8], [w / 2, 0, h - 8]), isoLine([w * 0.42, 0, h / 2], [w * 0.46, 0, h / 2]), isoLine([w * 0.54, 0, h / 2], [w * 0.58, 0, h / 2])].join(""),
  ),
  isoSymbol("bookshelf_iso", "Bookshelf (isometric)", ["bookshelf iso", "axonometric", "書架軸測", "书架轴测"], "furniture", 90, 35, 180, (w, d, h) =>
    [isoLine([0, 0, h / 3], [w, 0, h / 3]), isoLine([0, 0, (2 * h) / 3], [w, 0, (2 * h) / 3]), isoLine([0, d, h / 3], [w, d, h / 3])].join(""),
  ),
  isoSymbol("island_iso", "Kitchen island (isometric)", ["island iso", "axonometric", "中島軸測", "中岛轴测"], "kitchen", 180, 90, 90, (w, d) => isoBox(w - 12, d - 12, 4, [6, 6, 86])),
  isoSymbol("bathtub_iso", "Bathtub (isometric)", ["tub iso", "axonometric", "浴缸軸測", "浴缸轴测"], "sanitary", 170, 75, 55, (w, d) => isoBox(w - 16, d - 16, 8, [8, 8, 47])),
  isoSymbol("toilet_iso", "WC (isometric)", ["toilet iso", "wc", "axonometric", "馬桶軸測", "马桶轴测"], "sanitary", 40, 70, 75, (w, d) =>
    [isoBox(w, 18, 40, [0, 0, 35]), isoEllipse(w / 2, d * 0.62, 42, 14, 10, { fill: FILL_LIGHT, sw: LW.medium })].join(""),
  ),
  isoSymbol("basin_iso", "Basin (isometric)", ["basin iso", "axonometric", "洗手盆軸測", "洗手盆轴测"], "sanitary", 55, 45, 85, (w, d) =>
    [isoBox(10, 10, 70, [w / 2 - 5, 4, 0]), isoEllipse(w / 2, d / 2, 82, 16, 10, { fill: FILL_LIGHT, sw: LW.medium })].join(""),
  ),
  isoSymbol("stair_iso", "Straight stair (isometric)", ["stair iso", "axonometric", "樓梯軸測", "楼梯轴测"], "circulation", 90, 280, 175, (w, d, h) => {
    const parts: string[] = [];
    for (let i = 1; i < 8; i += 1) {
      parts.push(isoLine([0, (d * i) / 8, (h * i) / 8], [w, (d * i) / 8, (h * i) / 8]));
      parts.push(isoLine([0, (d * i) / 8, (h * (i - 1)) / 8], [0, (d * i) / 8, (h * i) / 8]));
    }
    parts.push(isoLine([0, 0, 90], [0, d, h + 90]));
    parts.push(isoLine([w, 0, 90], [w, d, h + 90]));
    return parts.join("");
  }),
  isoSymbol("column_iso", "Column (isometric)", ["column iso", "axonometric", "柱軸測", "柱轴测"], "structure", 40, 40, 280),
  isoSymbol("massing_cube", "Massing cube", ["massing", "axonometric", "量體方塊", "体块"], "structure", 300, 300, 300),
  defineSymbol({
    id: "tree_iso",
    name: "Tree (isometric)",
    aliases: ["tree iso", "axonometric", "樹軸測", "树轴测"],
    description: "Isometric tree with trunk and rounded canopy.",
    view: "axonometric",
    category: "site",
    default_params: { height_cm: 400 },
    param_schema: { height_cm: dim(400, 150, 900, "Height.") },
    orientation_notes: "Insertion at trunk base.",
    draw: (params) => {
      const h = num(params, "height_cm");
      const canopy = h * 0.28;
      return {
        inner: [
          isoBox(18, 18, h * 0.38, [-9, -9, 0]),
          isoEllipse(0, 0, h * 0.62, canopy, canopy * 0.78, { fill: FILL_LIGHT, sw: LW.medium }),
          isoEllipse(-canopy * 0.35, canopy * 0.1, h * 0.55, canopy * 0.55, canopy * 0.42, { fill: FILL_LIGHT, sw: LW.thin }),
          isoEllipse(canopy * 0.32, -canopy * 0.08, h * 0.58, canopy * 0.5, canopy * 0.4, { fill: FILL_LIGHT, sw: LW.thin }),
        ].join(""),
        bbox: isoBBox(h * 0.4, h * 0.4, h),
        dimensions_cm: { width: h * 0.4, depth: h },
      };
    },
  }),
  defineSymbol({
    id: "figure_iso",
    name: "Scale figure (isometric)",
    aliases: ["figure iso", "people", "person", "axonometric", "人物軸測", "人物轴测"],
    description: "Isometric scale figure with head, torso, and legs.",
    view: "axonometric",
    category: "scale",
    default_params: { height_cm: 175 },
    param_schema: { height_cm: dim(175, 90, 210, "Height.") },
    orientation_notes: "Insertion at the feet.",
    draw: (params) => {
      const h = num(params, "height_cm");
      const head = iso(0, 0, h * 0.9);
      return {
        inner: [
          isoBox(10, 8, h * 0.46, [-12, -4, 0]),
          isoBox(10, 8, h * 0.46, [2, -4, 0]),
          isoBox(26, 16, h * 0.32, [-13, -8, h * 0.46]),
          isoLine([-13, 0, h * 0.72], [-22, 4, h * 0.5]),
          isoLine([13, 0, h * 0.72], [22, 4, h * 0.5]),
          circle(head.x, head.y, h * 0.07, { fill: FILL_LIGHT, sw: LW.medium }),
        ].join(""),
        bbox: isoBBox(40, 30, h),
        dimensions_cm: { width: 40, depth: h },
      };
    },
  }),
  isoSymbol("car_iso", "Car (isometric)", ["car iso", "axonometric", "汽車軸測", "汽车轴测"], "site", 180, 450, 150, (w, d, h) =>
    [
      isoBox(w - 16, d * 0.42, h * 0.38, [8, d * 0.28, h * 0.42]),
      isoEllipse(18, d * 0.22, 28, 16, 22, { fill: FILL_LIGHT, sw: LW.medium }),
      isoEllipse(18, d * 0.78, 28, 16, 22, { fill: FILL_LIGHT, sw: LW.medium }),
      isoEllipse(w - 18, d * 0.22, 28, 16, 22, { fill: FILL_LIGHT, sw: LW.medium }),
      isoEllipse(w - 18, d * 0.78, 28, 16, 22, { fill: FILL_LIGHT, sw: LW.medium }),
    ].join(""),
  ),
  isoSymbol("table_iso", "Table (isometric)", ["table iso", "axonometric", "桌子軸測", "桌子轴测"], "furniture", 120, 70, 75, (w, d) =>
    [isoBox(7, 7, 71, [8, 8, 0]), isoBox(7, 7, 71, [w - 15, 8, 0]), isoBox(7, 7, 71, [8, d - 15, 0]), isoBox(7, 7, 71, [w - 15, d - 15, 0])].join(""),
  ),
  isoSymbol("chair_iso", "Chair (isometric)", ["chair iso", "axonometric", "椅子軸測", "椅子轴测"], "furniture", 50, 50, 85, (w, d) =>
    [isoBox(w, 8, 42, [0, 0, 43]), isoBox(6, 6, 43, [4, 4, 0]), isoBox(6, 6, 43, [w - 10, 4, 0]), isoBox(6, 6, 43, [4, d - 10, 0]), isoBox(6, 6, 43, [w - 10, d - 10, 0])].join(""),
  ),
  defineSymbol({
    id: "north_iso",
    name: "North arrow (isometric)",
    aliases: ["iso north", "axonometric", "軸測指北", "轴测指北"],
    description: "Isometric north arrow.",
    view: "axonometric",
    category: "annotation",
    default_params: { size_cm: 40 },
    param_schema: { size_cm: dim(40, 20, 80, "Size.") },
    orientation_notes: "Insertion at arrow origin. North follows the isometric −Y ground axis.",
    draw: (params) => {
      const s = num(params, "size_cm");
      return {
        inner: [isoLine([0, 0, 0], [0, -s, 0]), isoLine([0, -s, 0], [-6, -s + 10, 0]), isoLine([0, -s, 0], [6, -s + 10, 0])].join(""),
        bbox: isoBBox(20, s, 4),
        dimensions_cm: { width: 20, depth: s },
      };
    },
  }),
];
