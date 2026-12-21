import { num } from "../params.js";
import { isoBBox, isoBox, isoLine } from "../iso.js";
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
    description: `30° isometric ${name.toLowerCase()}.`,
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
  isoSymbol("bed_single_iso", "Single bed (isometric)", ["single bed iso", "單人床軸測", "单人床轴测"], "furniture", 90, 200, 45),
  isoSymbol("bed_queen_iso", "Queen bed (isometric)", ["queen bed iso", "雙人床軸測", "双人床轴测"], "furniture", 160, 200, 50),
  isoSymbol("sofa_iso", "Sofa (isometric)", ["sofa iso", "沙發軸測", "沙发轴测"], "furniture", 180, 90, 80, (w, d) => isoBox(w, 16, 70, [0, 0, 10])),
  isoSymbol("armchair_iso", "Armchair (isometric)", ["armchair iso", "扶手椅軸測", "扶手椅轴测"], "furniture", 80, 80, 80),
  isoSymbol("dining_iso", "Dining table (isometric)", ["dining iso", "餐桌軸測", "餐桌轴测"], "furniture", 140, 80, 75),
  isoSymbol("desk_iso", "Desk and chair (isometric)", ["desk iso", "書桌軸測", "书桌轴测"], "furniture", 140, 70, 75, (w, d) => isoBox(45, 45, 80, [w + 10, 10, 0])),
  isoSymbol("wardrobe_iso", "Wardrobe (isometric)", ["wardrobe iso", "衣櫃軸測", "衣柜轴测"], "furniture", 120, 60, 220),
  isoSymbol("bookshelf_iso", "Bookshelf (isometric)", ["bookshelf iso", "書架軸測", "书架轴测"], "furniture", 90, 35, 180, (w, d, h) => isoLine([0, 0, h / 2], [w, 0, h / 2])),
  isoSymbol("island_iso", "Kitchen island (isometric)", ["island iso", "中島軸測", "中岛轴测"], "kitchen", 180, 90, 90),
  isoSymbol("bathtub_iso", "Bathtub (isometric)", ["tub iso", "浴缸軸測", "浴缸轴测"], "sanitary", 170, 75, 55),
  isoSymbol("toilet_iso", "WC (isometric)", ["toilet iso", "馬桶軸測", "马桶轴测"], "sanitary", 40, 70, 75),
  isoSymbol("basin_iso", "Basin (isometric)", ["basin iso", "洗手盆軸測", "洗手盆轴测"], "sanitary", 55, 45, 85),
  isoSymbol("stair_iso", "Straight stair (isometric)", ["stair iso", "樓梯軸測", "楼梯轴测"], "circulation", 90, 280, 175, (_w, d, h) => {
    const parts: string[] = [];
    for (let i = 1; i < 8; i += 1) parts.push(isoLine([0, (d * i) / 8, (h * i) / 8], [90, (d * i) / 8, (h * i) / 8]));
    return parts.join("");
  }),
  isoSymbol("column_iso", "Column (isometric)", ["column iso", "柱軸測", "柱轴测"], "structure", 40, 40, 280),
  isoSymbol("massing_cube", "Massing cube", ["massing", "量體方塊", "体块"], "structure", 300, 300, 300),
  defineSymbol({
    id: "tree_iso",
    name: "Tree (isometric)",
    aliases: ["tree iso", "樹軸測", "树轴测"],
    description: "Isometric tree with trunk and canopy.",
    view: "axonometric",
    category: "site",
    default_params: { height_cm: 400 },
    param_schema: { height_cm: dim(400, 150, 900, "Height.") },
    orientation_notes: "Insertion at trunk base.",
    draw: (params) => {
      const h = num(params, "height_cm");
      return {
        inner: [isoBox(20, 20, h * 0.35, [-10, -10, 0]), isoBox(h * 0.35, h * 0.35, h * 0.45, [-h * 0.175, -h * 0.175, h * 0.35])].join(""),
        bbox: isoBBox(h * 0.4, h * 0.4, h),
        dimensions_cm: { width: h * 0.4, depth: h },
      };
    },
  }),
  defineSymbol({
    id: "figure_iso",
    name: "Scale figure (isometric)",
    aliases: ["figure iso", "人物軸測", "人物轴测"],
    description: "Isometric scale figure.",
    view: "axonometric",
    category: "scale",
    default_params: { height_cm: 175 },
    param_schema: { height_cm: dim(175, 90, 210, "Height.") },
    orientation_notes: "Insertion at the feet.",
    draw: (params) => {
      const h = num(params, "height_cm");
      return {
        inner: [isoBox(30, 20, h * 0.55, [-15, -10, 0]), isoBox(22, 22, h * 0.18, [-11, -11, h * 0.78])].join(""),
        bbox: isoBBox(40, 30, h),
        dimensions_cm: { width: 40, depth: h },
      };
    },
  }),
  isoSymbol("car_iso", "Car (isometric)", ["car iso", "汽車軸測", "汽车轴测"], "site", 180, 450, 150),
  isoSymbol("table_iso", "Table (isometric)", ["table iso", "桌子軸測", "桌子轴测"], "furniture", 120, 70, 75),
  isoSymbol("chair_iso", "Chair (isometric)", ["chair iso", "椅子軸測", "椅子轴测"], "furniture", 50, 50, 85),
  defineSymbol({
    id: "north_iso",
    name: "North arrow (isometric)",
    aliases: ["iso north", "軸測指北", "轴测指北"],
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
