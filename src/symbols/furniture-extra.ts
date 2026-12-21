import { num } from "../params.js";
import { LW, bboxFromSize, circle, ellipse, line, rect, text } from "../svg.js";
import { defineSymbol } from "./define.js";
import { dim, planBoxSymbol } from "./helpers.js";

function bedSymbol(id: string, name: string, aliases: string[], width: number, depth: number) {
  return defineSymbol({
    id,
    name,
    aliases,
    description: `Plan-view ${name.toLowerCase()}.`,
    view: "plan",
    category: "furniture",
    default_params: { width_cm: width, depth_cm: depth },
    param_schema: {
      width_cm: dim(width, Math.min(60, width), 220, "Mattress width."),
      depth_cm: dim(depth, Math.min(110, depth), 230, "Mattress length."),
    },
    orientation_notes: "Insertion at bed centre. Headboard faces −Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const pillows = w > 110 ? 2 : 1;
      const pw = Math.min(50, w * 0.38);
      const parts = [rect(-w / 2, -d / 2, w, d, { rx: 3 }), rect(-w / 2, -d / 2, w, 8, { fill: "#f4f4f4" })];
      if (pillows === 1) parts.push(rect(-pw / 2, -d / 2 + 14, pw, 28, { rx: 3 }));
      else {
        parts.push(rect(-w / 2 + 8, -d / 2 + 14, pw, 28, { rx: 3 }));
        parts.push(rect(w / 2 - 8 - pw, -d / 2 + 14, pw, 28, { rx: 3 }));
      }
      return { inner: parts.join(""), bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4), dimensions_cm: { width: w, depth: d } };
    },
  });
}

export const extraFurnitureSymbols = [
  bedSymbol("bed_single", "Single bed", ["single bed", "單人床", "单人床"], 90, 200),
  bedSymbol("bed_twin", "Twin bed", ["twin bed", "加大單人床", " twin床"], 100, 200),
  bedSymbol("bed_double", "Double bed", ["double bed", "雙人床", "双人床"], 140, 200),
  bedSymbol("bed_queen", "Queen bed", ["queen bed", "加大雙人床", "Queen床"], 160, 200),
  bedSymbol("bed_king", "King bed", ["king bed", "特大雙人床", "King床"], 180, 200),
  defineSymbol({
    id: "bed_bunk",
    name: "Bunk bed",
    aliases: ["bunk", "雙層床", "双层床"],
    description: "Plan-view bunk bed with ladder.",
    view: "plan",
    category: "furniture",
    default_params: { width_cm: 100, depth_cm: 200 },
    param_schema: { width_cm: dim(100, 80, 140, "Width."), depth_cm: dim(200, 160, 220, "Length.") },
    orientation_notes: "Insertion at bed centre. Headboard faces −Y. Ladder on +X.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      return {
        inner: [rect(-w / 2, -d / 2, w, d), rect(-w / 2 + 6, -d / 2 + 12, w - 20, 26), line(w / 2, -20, w / 2 + 12, -20), line(w / 2, 0, w / 2 + 12, 0), line(w / 2, 20, w / 2 + 12, 20)].join(""),
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 18, d + 4),
        dimensions_cm: { width: w + 12, depth: d },
      };
    },
  }),
  bedSymbol("crib", "Crib", ["cot", "嬰兒床", "婴儿床"], 70, 130),
  planBoxSymbol({ id: "bedside_table", name: "Bedside table", aliases: ["nightstand", "床頭櫃", "床头柜"], description: "Plan-view bedside table.", category: "furniture", width: 45, depth: 40 }),
  planBoxSymbol({ id: "sofa_2", name: "Two-seat sofa", aliases: ["2 seat sofa", "雙人沙發", "双人沙发"], description: "Plan-view two-seat sofa.", category: "furniture", width: 150, depth: 90, extra: sofaExtra }),
  planBoxSymbol({ id: "sofa_3", name: "Three-seat sofa", aliases: ["3 seat sofa", "三人沙發", "三人沙发"], description: "Plan-view three-seat sofa.", category: "furniture", width: 210, depth: 90, extra: sofaExtra }),
  planBoxSymbol({ id: "sofa_4", name: "Four-seat sofa", aliases: ["4 seat sofa", "四人沙發", "四人沙发"], description: "Plan-view four-seat sofa.", category: "furniture", width: 260, depth: 95, extra: sofaExtra }),
  defineSymbol({
    id: "sofa_l",
    name: "L-shaped sectional",
    aliases: ["sectional", "L型沙發", "L型沙发"],
    description: "Plan-view L-shaped sectional sofa.",
    view: "plan",
    category: "furniture",
    default_params: { width_cm: 240, depth_cm: 180, seat_depth_cm: 90 },
    param_schema: {
      width_cm: dim(240, 180, 360, "Overall width."),
      depth_cm: dim(180, 150, 280, "Overall depth."),
      seat_depth_cm: dim(90, 70, 110, "Seat depth."),
    },
    orientation_notes: "Insertion at bounding-box centre. Chaise runs toward +Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const s = num(params, "seat_depth_cm");
      return {
        inner: [rect(-w / 2, -d / 2, w, s), rect(-w / 2, -d / 2, s, d)].join(""),
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),
  defineSymbol({
    id: "sofa_curved",
    name: "Curved sofa",
    aliases: ["curved sofa", "弧形沙發", "弧形沙发"],
    description: "Plan-view curved sofa.",
    view: "plan",
    category: "furniture",
    default_params: { width_cm: 200, depth_cm: 90 },
    param_schema: { width_cm: dim(200, 140, 300, "Width."), depth_cm: dim(90, 70, 120, "Depth.") },
    orientation_notes: "Insertion at sofa centre. Back faces −Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      return {
        inner: ellipse(0, 0, w / 2, d / 2),
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),
  planBoxSymbol({
    id: "lounge_ottoman",
    name: "Lounge chair and ottoman",
    aliases: ["lounge + ottoman", "躺椅腳凳", "躺椅脚凳"],
    description: "Plan-view lounge chair with ottoman.",
    category: "furniture",
    width: 80,
    depth: 140,
    extra: (_w, d) => [rect(-35, -d / 2, 70, 80, { rx: 4 }), rect(-30, d / 2 - 45, 60, 40, { rx: 3 })].join(""),
  }),
  planBoxSymbol({ id: "coffee_table_rect", name: "Rectangular coffee table", aliases: ["coffee table", "茶几", "長茶几"], description: "Plan-view rectangular coffee table.", category: "furniture", width: 110, depth: 60 }),
  defineSymbol({
    id: "coffee_table_round",
    name: "Round coffee table",
    aliases: ["round coffee table", "圓茶几", "圆茶几"],
    description: "Plan-view round coffee table.",
    view: "plan",
    category: "furniture",
    default_params: { diameter_cm: 80 },
    param_schema: { diameter_cm: dim(80, 40, 140, "Diameter.") },
    orientation_notes: "Insertion at table centre.",
    draw: (params) => {
      const dia = num(params, "diameter_cm");
      return { inner: circle(0, 0, dia / 2), bbox: bboxFromSize(-dia / 2 - 2, -dia / 2 - 2, dia + 4, dia + 4), dimensions_cm: { width: dia, depth: dia } };
    },
  }),
  planBoxSymbol({ id: "tv_console", name: "TV console", aliases: ["media console", "電視櫃", "电视柜"], description: "Plan-view TV console.", category: "furniture", width: 160, depth: 45, label: "TV" }),
  defineSymbol({
    id: "dining_table_round",
    name: "Round dining table",
    aliases: ["round dining table", "圓餐桌", "圆餐桌"],
    description: "Plan-view round dining table.",
    view: "plan",
    category: "furniture",
    default_params: { diameter_cm: 120, seats: 4 },
    param_schema: { diameter_cm: dim(120, 80, 200, "Diameter."), seats: { type: "integer", description: "Seat count.", default: 4, min: 2, max: 10 } },
    orientation_notes: "Insertion at table centre.",
    draw: (params) => {
      const dia = num(params, "diameter_cm");
      return { inner: circle(0, 0, dia / 2), bbox: bboxFromSize(-dia / 2 - 2, -dia / 2 - 2, dia + 4, dia + 4), dimensions_cm: { width: dia, depth: dia } };
    },
  }),
  defineSymbol({
    id: "dining_table_oval",
    name: "Oval dining table",
    aliases: ["oval table", "橢圓餐桌", "椭圆餐桌"],
    description: "Plan-view oval dining table.",
    view: "plan",
    category: "furniture",
    default_params: { width_cm: 180, depth_cm: 100 },
    param_schema: { width_cm: dim(180, 120, 280, "Length."), depth_cm: dim(100, 80, 140, "Width.") },
    orientation_notes: "Insertion at table centre. Long axis along X.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      return { inner: ellipse(0, 0, w / 2, d / 2), bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4), dimensions_cm: { width: w, depth: d } };
    },
  }),
  planBoxSymbol({
    id: "bar_counter",
    name: "Bar counter with stools",
    aliases: ["bar", "吧台", "酒吧台"],
    description: "Plan-view bar counter with stools.",
    category: "furniture",
    width: 180,
    depth: 90,
    extra: (w) => [rect(-w / 2, -20, w, 40), circle(-50, 30, 16), circle(0, 30, 16), circle(50, 30, 16)].join(""),
  }),
  defineSymbol({
    id: "desk_l",
    name: "L-shaped desk",
    aliases: ["L desk", "L型書桌", "L型书桌"],
    description: "Plan-view L-shaped desk.",
    view: "plan",
    category: "furniture",
    default_params: { width_cm: 160, depth_cm: 140, return_cm: 60 },
    param_schema: { width_cm: dim(160, 120, 240, "Main width."), depth_cm: dim(140, 100, 200, "Return depth."), return_cm: dim(60, 45, 80, "Return width.") },
    orientation_notes: "Insertion at bounding-box centre.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const r = num(params, "return_cm");
      return {
        inner: [rect(-w / 2, -d / 2, w, 70), rect(w / 2 - r, -d / 2, r, d)].join(""),
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),
  planBoxSymbol({ id: "desk_conference", name: "Conference desk", aliases: ["conference table", "會議桌", "会议桌"], description: "Plan-view conference table.", category: "furniture", width: 240, depth: 110 }),
  planBoxSymbol({
    id: "office_chair",
    name: "Office chair",
    aliases: ["task chair", "辦公椅", "办公椅"],
    description: "Plan-view office chair.",
    category: "furniture",
    width: 60,
    depth: 60,
    extra: () => [circle(0, 0, 22), line(-18, 18, 18, 18)].join(""),
  }),
  planBoxSymbol({
    id: "bookshelf",
    name: "Bookshelf",
    aliases: ["bookcase", "書架", "书架"],
    description: "Plan-view bookshelf.",
    category: "furniture",
    width: 90,
    depth: 35,
    extra: (w, d) => [line(-w / 2, 0, w / 2, 0), line(0, -d / 2, 0, d / 2)].join(""),
  }),
  planBoxSymbol({
    id: "wardrobe_sliding",
    name: "Sliding wardrobe",
    aliases: ["sliding closet", "推拉衣櫃", "推拉衣柜"],
    description: "Plan-view sliding-door wardrobe.",
    category: "furniture",
    width: 180,
    depth: 65,
    extra: (w, d) => [line(-10, d / 2 - 4, w / 2 - 6, d / 2 - 4), line(-w / 2 + 6, d / 2 - 8, 10, d / 2 - 8)].join(""),
    label: "WR",
  }),
  planBoxSymbol({
    id: "closet_walkin",
    name: "Walk-in closet module",
    aliases: ["walk-in closet", "更衣室", "步入式衣櫃", "步入式衣柜"],
    description: "Plan-view walk-in closet module with hanging rails.",
    category: "furniture",
    width: 180,
    depth: 180,
    extra: (w, d) => [line(-w / 2 + 10, -d / 2 + 30, w / 2 - 10, -d / 2 + 30), line(-w / 2 + 30, -d / 2 + 10, -w / 2 + 30, d / 2 - 10)].join(""),
  }),
  planBoxSymbol({ id: "piano_upright", name: "Upright piano", aliases: ["upright piano", "直立鋼琴", "立式钢琴"], description: "Plan-view upright piano.", category: "furniture", width: 150, depth: 65, label: "P" }),
  defineSymbol({
    id: "piano_grand",
    name: "Grand piano",
    aliases: ["grand piano", "平台鋼琴", "三角钢琴"],
    description: "Plan-view grand piano.",
    view: "plan",
    category: "furniture",
    default_params: { length_cm: 180, width_cm: 150 },
    param_schema: { length_cm: dim(180, 140, 280, "Length."), width_cm: dim(150, 140, 160, "Width.") },
    orientation_notes: "Insertion at piano centre. Keyboard faces −Y.",
    draw: (params) => {
      const l = num(params, "length_cm");
      const w = num(params, "width_cm");
      return {
        inner: [`<path d="M ${-w / 2} ${-l / 2} L ${w / 2} ${-l / 2} L ${w / 2} ${l / 4} Q ${w / 2} ${l / 2} 0 ${l / 2} Q ${-w / 2} ${l / 2} ${-w / 2} ${l / 4} Z" fill="none" stroke="#1a1a1a" stroke-width="1.4" />`, rect(-w / 2, -l / 2, w, 18)].join(""),
        bbox: bboxFromSize(-w / 2 - 2, -l / 2 - 2, w + 4, l + 4),
        dimensions_cm: { width: w, depth: l },
      };
    },
  }),
];

function sofaExtra(w: number, d: number): string {
  return [rect(-w / 2, -d / 2, w, 14, { fill: "#f4f4f4" }), rect(-w / 2, -d / 2, 12, d), rect(w / 2 - 12, -d / 2, 12, d)].join("");
}

void text;
void LW;
