import { num } from "../params.js";
import { LW, STROKE_SECONDARY, bboxFromSize, circle, line, path, rect, text } from "../svg.js";
import { defineSymbol } from "./define.js";
import { dim, elevBoxSymbol } from "./helpers.js";

function figure(id: string, name: string, aliases: string[], pose: "stand" | "walk" | "sit" | "wheel" | "child" | "cycle", height: number) {
  return defineSymbol({
    id,
    name,
    aliases,
    description: `Elevation ${name.toLowerCase()}.`,
    view: "elevation",
    category: "scale",
    default_params: { height_cm: height },
    param_schema: { height_cm: dim(height, 80, 210, "Figure height.") },
    orientation_notes: "Insertion at the feet on grade. Head rises toward −Y.",
    draw: (params) => {
      const h = num(params, "height_cm");
      const parts = [line(-h * 0.2, 0, h * 0.2, 0, { stroke: STROKE_SECONDARY, width: LW.thin })];
      if (pose === "wheel") {
        parts.push(circle(0, -h * 0.28, h * 0.22), circle(0, -h * 0.78, h * 0.08), line(0, -h * 0.7, 0, -h * 0.4));
      } else if (pose === "sit") {
        parts.push(circle(0, -h * 0.82, h * 0.08), line(0, -h * 0.74, 0, -h * 0.42), line(0, -h * 0.42, h * 0.18, -h * 0.42), line(h * 0.18, -h * 0.42, h * 0.18, 0), rect(-h * 0.16, -h * 0.42, h * 0.32, 4));
      } else if (pose === "cycle") {
        parts.push(circle(-h * 0.18, -h * 0.18, h * 0.16), circle(h * 0.18, -h * 0.18, h * 0.16), circle(0, -h * 0.78, h * 0.07), line(0, -h * 0.7, 0, -h * 0.4));
      } else {
        const head = pose === "child" ? h * 0.09 : h * 0.07;
        parts.push(circle(0, -h + head, head), line(0, -h + head * 2.2, 0, -h * 0.48));
        const stride = pose === "walk" ? h * 0.12 : h * 0.07;
        parts.push(line(0, -h * 0.48, -stride, 0), line(0, -h * 0.48, stride, 0), line(0, -h * 0.68, -h * 0.12, -h * 0.5), line(0, -h * 0.68, h * 0.12, -h * 0.5));
        if (pose === "child") parts.push(circle(h * 0.22, -h * 0.55, h * 0.05), line(h * 0.22, -h * 0.5, h * 0.22, 0));
      }
      return { inner: parts.join(""), bbox: bboxFromSize(-h * 0.28, -h - 4, h * 0.56, h + 8), dimensions_cm: { width: h * 0.4, depth: h } };
    },
  });
}

export const elevationSymbols = [
  figure("figure_standing", "Standing figure", ["standing person", "立姿人", "站立人物"], "stand", 175),
  figure("figure_walking", "Walking figure", ["walking person", "行走人物", "步行人"], "walk", 175),
  figure("figure_seated", "Seated figure", ["seated person", "坐姿人", "坐姿人物"], "sit", 130),
  figure("figure_wheelchair", "Wheelchair figure", ["wheelchair user", "輪椅使用者", "轮椅使用者"], "wheel", 130),
  figure("figure_adult_child", "Adult and child", ["adult child", "成人與兒童", "成人与儿童"], "child", 175),
  figure("figure_cyclist", "Cyclist", ["cyclist", "自行車騎士", "骑车人"], "cycle", 175),
  elevBoxSymbol({ id: "door_single_elev", name: "Single door (elevation)", aliases: ["door elevation", "單開門立面", "单开门立面"], description: "Elevation of a single door.", category: "doors", width: 90, height: 210, extra: (w, h) => [rect(-w / 2 + 6, -h + 6, w - 12, h - 12), circle(w / 2 - 14, -h / 2, 2, { fill: "#1a1a1a" })].join("") }),
  elevBoxSymbol({ id: "door_double_elev", name: "Double door (elevation)", aliases: ["double door elevation", "雙開門立面", "双开门立面"], description: "Elevation of a double door.", category: "doors", width: 160, height: 210, extra: (w, h) => line(0, -h, 0, 0) }),
  elevBoxSymbol({ id: "door_sliding_elev", name: "Sliding door (elevation)", aliases: ["slider elevation", "推拉門立面", "推拉门立面"], description: "Elevation of a sliding door.", category: "doors", width: 180, height: 210, extra: (w, h) => [line(0, -h, 0, 0), line(-w / 4, -h / 2, -w / 4 + 16, -h / 2)].join("") }),
  elevBoxSymbol({ id: "door_glazed_elev", name: "Glazed door (elevation)", aliases: ["glass door", "玻璃門立面", "玻璃门立面"], description: "Elevation of a glazed door.", category: "doors", width: 90, height: 210, extra: (w, h) => rect(-w / 2 + 8, -h + 10, w - 16, h - 28) }),
  elevBoxSymbol({ id: "window_fixed_elev", name: "Fixed window (elevation)", aliases: ["fixed window elevation", "固定窗立面"], description: "Elevation of a fixed window.", category: "windows", width: 120, height: 140, extra: (w, h) => [line(0, -h, 0, 0), line(-w / 2, -h / 2, w / 2, -h / 2)].join("") }),
  elevBoxSymbol({ id: "window_casement_elev", name: "Casement window (elevation)", aliases: ["casement elevation", "平開窗立面", "平开窗立面"], description: "Elevation of a casement window.", category: "windows", width: 90, height: 140, extra: (w, h) => [line(0, -h, 0, 0), line(-w / 2 + 8, -h / 2, 0, -h + 10)].join("") }),
  elevBoxSymbol({ id: "window_sliding_elev", name: "Sliding window (elevation)", aliases: ["sliding window elevation", "推拉窗立面"], description: "Elevation of a sliding window.", category: "windows", width: 150, height: 120, extra: (w, h) => line(0, -h, 0, 0) }),
  treeElev("tree_conifer_elev", "Conifer (elevation)", ["conifer elevation", "針葉樹立面", "针叶树立面"], 700, "conifer"),
  treeElev("tree_palm_elev", "Palm (elevation)", ["palm elevation", "棕櫚立面", "棕榈立面"], 600, "palm"),
  treeElev("shrub_elev", "Shrub (elevation)", ["shrub elevation", "灌木立面"], 120, "shrub"),
  defineSymbol({
    id: "car_elevation",
    name: "Car (elevation)",
    aliases: ["car elevation", "汽車立面", "汽车立面"],
    description: "Side elevation of a passenger car.",
    view: "elevation",
    category: "site",
    default_params: { length_cm: 450, height_cm: 150 },
    param_schema: { length_cm: dim(450, 300, 600, "Length."), height_cm: dim(150, 120, 200, "Height.") },
    orientation_notes: "Insertion at mid-wheelbase on grade. Front faces −X.",
    draw: (params) => {
      const l = num(params, "length_cm");
      const h = num(params, "height_cm");
      return {
        inner: [line(-l / 2 - 10, 0, l / 2 + 10, 0, { stroke: STROKE_SECONDARY, width: LW.thin }), rect(-l / 2, -h * 0.55, l, h * 0.4, { rx: 8 }), rect(-l * 0.15, -h, l * 0.4, h * 0.45, { rx: 4 }), circle(-l * 0.28, -h * 0.15, h * 0.15), circle(l * 0.28, -h * 0.15, h * 0.15)].join(""),
        bbox: bboxFromSize(-l / 2 - 12, -h - 4, l + 24, h + 8),
        dimensions_cm: { width: l, depth: h },
      };
    },
  }),
  defineSymbol({
    id: "bicycle_elevation",
    name: "Bicycle (elevation)",
    aliases: ["bike elevation", "自行車立面", "自行车立面"],
    description: "Side elevation of a bicycle.",
    view: "elevation",
    category: "site",
    default_params: { length_cm: 170, height_cm: 100 },
    param_schema: { length_cm: dim(170, 120, 200, "Length."), height_cm: dim(100, 80, 120, "Height.") },
    orientation_notes: "Insertion at mid-wheelbase on grade.",
    draw: (params) => {
      const l = num(params, "length_cm");
      const h = num(params, "height_cm");
      return {
        inner: [circle(-l / 2 + 25, -25, 25), circle(l / 2 - 25, -25, 25), line(-l / 2 + 25, -25, 0, -h * 0.55), line(0, -h * 0.55, l / 2 - 25, -25), line(0, -h * 0.55, 10, -h)].join(""),
        bbox: bboxFromSize(-l / 2 - 2, -h - 4, l + 4, h + 8),
        dimensions_cm: { width: l, depth: h },
      };
    },
  }),
  elevBoxSymbol({ id: "sofa_elev", name: "Sofa (elevation)", aliases: ["sofa elevation", "沙發立面", "沙发立面"], description: "Front elevation of a sofa.", category: "furniture", width: 180, height: 80, extra: (w, h) => [line(-w / 2, -h + 18, w / 2, -h + 18), rect(-w / 2, -28, 12, 28), rect(w / 2 - 12, -28, 12, 28)].join("") }),
  elevBoxSymbol({ id: "chair_elev", name: "Chair (elevation)", aliases: ["chair elevation", "椅子立面"], description: "Front elevation of a chair.", category: "furniture", width: 50, height: 85, extra: (w, h) => line(-w / 2, -45, w / 2, -45) }),
  elevBoxSymbol({ id: "table_elev", name: "Table (elevation)", aliases: ["table elevation", "桌子立面"], description: "Elevation of a table.", category: "furniture", width: 140, height: 75, extra: (w) => [line(-w / 2 + 8, 0, -w / 2 + 8, -70), line(w / 2 - 8, 0, w / 2 - 8, -70)].join("") }),
  elevBoxSymbol({ id: "bed_elev", name: "Bed (elevation)", aliases: ["bed elevation", "床立面"], description: "Side elevation of a bed.", category: "furniture", width: 200, height: 55, extra: (w, h) => [rect(-w / 2, -h, 8, h), rect(-w / 2 + 10, -h + 8, 40, 16)].join("") }),
  elevBoxSymbol({ id: "desk_elev", name: "Desk (elevation)", aliases: ["desk elevation", "書桌立面", "书桌立面"], description: "Elevation of a desk.", category: "furniture", width: 140, height: 75 }),
  elevBoxSymbol({ id: "wardrobe_elev", name: "Wardrobe (elevation)", aliases: ["wardrobe elevation", "衣櫃立面", "衣柜立面"], description: "Elevation of a wardrobe.", category: "furniture", width: 120, height: 220, extra: (w, h) => [line(0, -h, 0, 0), circle(-8, -h / 2, 1.6, { fill: "#1a1a1a" }), circle(8, -h / 2, 1.6, { fill: "#1a1a1a" })].join("") }),
  elevBoxSymbol({ id: "toilet_elev", name: "WC (elevation)", aliases: ["toilet elevation", "馬桶立面", "马桶立面"], description: "Side elevation of a WC.", category: "sanitary", width: 70, height: 80, extra: (w, h) => rect(-w / 2, -h, 18, 30) }),
  elevBoxSymbol({ id: "basin_elev", name: "Basin (elevation)", aliases: ["basin elevation", "洗手盆立面"], description: "Elevation of a washbasin.", category: "sanitary", width: 55, height: 85, extra: (w) => [line(0, -85, 0, -70), rect(-w / 2, -20, w, 8)].join("") }),
  defineSymbol({
    id: "datum_level",
    name: "Datum level marker",
    aliases: ["level marker", "基準高程", "基准高程", "樓層標高"],
    description: "Elevation datum / level marker.",
    view: "elevation",
    category: "annotation",
    default_params: { label: "±0.000" },
    param_schema: { label: { type: "string", description: "Level text.", default: "±0.000" } },
    orientation_notes: "Insertion at the level line. Marker sits above the line.",
    draw: (params) => ({
      inner: [line(-30, 0, 30, 0, { width: LW.cut }), path("M 0 0 L -8 -12 L 8 -12 Z"), text(14, -16, String(params.label), { size: 9, anchor: "start" })].join(""),
      bbox: bboxFromSize(-32, -24, 90, 28),
      dimensions_cm: { width: 80, depth: 16 },
    }),
  }),
  defineSymbol({
    id: "height_bar",
    name: "Height bar",
    aliases: ["height scale", "高度尺", "身高尺"],
    description: "Vertical height bar for elevations.",
    view: "elevation",
    category: "annotation",
    default_params: { height_cm: 300 },
    param_schema: { height_cm: dim(300, 100, 600, "Bar height.") },
    orientation_notes: "Insertion at the base. Height rises toward −Y.",
    draw: (params) => {
      const h = num(params, "height_cm");
      const parts = [line(0, 0, 0, -h, { width: LW.cut })];
      for (let y = 0; y <= h; y += 50) parts.push(line(-6, -y, 6, -y), text(10, -y, String(y / 100), { size: 8, anchor: "start" }));
      return { inner: parts.join(""), bbox: bboxFromSize(-8, -h - 4, 36, h + 8), dimensions_cm: { width: 20, depth: h } };
    },
  }),
];

function treeElev(id: string, name: string, aliases: string[], height: number, kind: "conifer" | "palm" | "shrub") {
  return defineSymbol({
    id,
    name,
    aliases,
    description: `Elevation ${name.toLowerCase()}.`,
    view: "elevation",
    category: "site",
    default_params: { height_cm: height },
    param_schema: { height_cm: dim(height, 60, 2000, "Height.") },
    orientation_notes: "Insertion at the base on grade. Canopy rises toward −Y.",
    draw: (params) => {
      const h = num(params, "height_cm");
      const parts = [line(-h * 0.3, 0, h * 0.3, 0, { stroke: STROKE_SECONDARY, width: LW.thin })];
      if (kind === "conifer") {
        parts.push(line(0, 0, 0, -h * 0.2), `<polygon points="0,${-h} ${h * 0.22},${-h * 0.35} ${-h * 0.22},${-h * 0.35}" fill="none" stroke="#1a1a1a" stroke-width="1.4" />`);
      } else if (kind === "palm") {
        parts.push(line(0, 0, 0, -h * 0.7), circle(-h * 0.12, -h * 0.78, h * 0.16), circle(h * 0.12, -h * 0.78, h * 0.16), circle(0, -h * 0.88, h * 0.14));
      } else {
        parts.push(circle(0, -h * 0.45, h * 0.4));
      }
      return { inner: parts.join(""), bbox: bboxFromSize(-h * 0.35, -h - 4, h * 0.7, h + 8), dimensions_cm: { width: h * 0.5, depth: h } };
    },
  });
}

void text;
