import { planBoxSymbol } from "./helpers.js";
import { circle, rect } from "../svg.js";

function cluster(id: string, name: string, aliases: string[], count: number, width: number, depth: number) {
  return planBoxSymbol({
    id,
    name,
    aliases,
    description: `Plan-view ${name.toLowerCase()}.`,
    category: "office",
    width,
    depth,
    extra: (w, d) => {
      const cols = count <= 2 ? count : count / 2;
      const rows = count <= 2 ? 1 : 2;
      const cw = w / cols;
      const ch = d / rows;
      const parts: string[] = [];
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          parts.push(rect(-w / 2 + c * cw + 4, -d / 2 + r * ch + 4, cw - 8, ch - 8));
        }
      }
      return parts.join("");
    },
  });
}

export const officeSymbols = [
  cluster("workstation_2", "Two-person workstation", ["2 workstation", "雙人工作站", "双人工作站"], 2, 160, 80),
  cluster("workstation_4", "Four-person workstation", ["4 workstation", "四人工作站"], 4, 160, 160),
  cluster("workstation_6", "Six-person workstation", ["6 workstation", "六人工作站"], 6, 240, 160),
  planBoxSymbol({ id: "reception_desk", name: "Reception desk", aliases: ["reception", "接待櫃台", "接待台"], description: "Plan-view reception desk.", category: "office", width: 180, depth: 80, label: "REC" }),
  planBoxSymbol({
    id: "cafe_2top",
    name: "Cafe 2-top",
    aliases: ["cafe table for two", "咖啡座雙人桌", "咖啡座双人桌"],
    description: "Plan-view cafe table for two.",
    category: "hospitality",
    width: 70,
    depth: 110,
    extra: () => [circle(0, 0, 28), rect(-16, -48, 32, 28, { rx: 3 }), rect(-16, 20, 32, 28, { rx: 3 })].join(""),
  }),
  planBoxSymbol({
    id: "cafe_4top",
    name: "Cafe 4-top",
    aliases: ["cafe table for four", "咖啡座四人桌"],
    description: "Plan-view cafe table for four.",
    category: "hospitality",
    width: 120,
    depth: 120,
    extra: () => [rect(-30, -30, 60, 60), rect(-16, -58, 32, 24, { rx: 3 }), rect(-16, 34, 32, 24, { rx: 3 }), rect(-58, -16, 24, 32, { rx: 3 }), rect(34, -16, 24, 32, { rx: 3 })].join(""),
  }),
  planBoxSymbol({
    id: "booth_seating",
    name: "Booth seating",
    aliases: ["booth", "卡座", "火車座", "火车座"],
    description: "Plan-view restaurant booth.",
    category: "hospitality",
    width: 140,
    depth: 120,
    extra: (w, d) => [rect(-w / 2, -d / 2, w, 28), rect(-w / 2, d / 2 - 28, w, 28), rect(-30, -16, 60, 32)].join(""),
  }),
  planBoxSymbol({ id: "retail_rack", name: "Retail rack", aliases: ["display rack", "貨架", "货架", "展示架"], description: "Plan-view retail display rack.", category: "retail", width: 120, depth: 50 }),
  planBoxSymbol({ id: "checkout_counter", name: "Checkout counter", aliases: ["cashier", "收銀台", "收银台"], description: "Plan-view checkout counter.", category: "retail", width: 160, depth: 70, label: "POS" }),
  planBoxSymbol({
    id: "treadmill",
    name: "Treadmill",
    aliases: ["treadmill", "跑步機", "跑步机"],
    description: "Plan-view gym treadmill.",
    category: "gym",
    width: 80,
    depth: 180,
    extra: (w, d) => rect(-w / 2 + 8, -d / 2 + 20, w - 16, d - 36),
  }),
  planBoxSymbol({
    id: "exercise_bike",
    name: "Exercise bike",
    aliases: ["spin bike", "健身車", "健身车"],
    description: "Plan-view exercise bike.",
    category: "gym",
    width: 55,
    depth: 110,
    extra: () => [circle(0, -30, 16), circle(0, 30, 16), rect(-10, -20, 20, 40)].join(""),
  }),
];
