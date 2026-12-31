import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SymbolRegistry } from "../src/registry.js";
import { searchSymbols } from "../src/search.js";

describe("search_symbols", () => {
  const registry = new SymbolRegistry();

  it("finds symbols by English id, name, and alias", () => {
    const byId = searchSymbols(registry, { query: "door_sliding" });
    assert.equal(byId[0]?.id, "door_sliding");

    const byName = searchSymbols(registry, { query: "north arrow" });
    assert.ok(byName.some((hit) => hit.id === "north_arrow"));
  });

  it("finds symbols by Traditional and Simplified Chinese aliases", () => {
    const toilet = searchSymbols(registry, { query: "馬桶" });
    assert.ok(toilet.some((hit) => hit.id === "toilet"));

    const toiletHans = searchSymbols(registry, { query: "马桶" });
    assert.ok(toiletHans.some((hit) => hit.id === "toilet"));

    const stair = searchSymbols(registry, { query: "樓梯" });
    assert.ok(stair.some((hit) => hit.id.startsWith("stair_")));

    const north = searchSymbols(registry, { query: "指北針" });
    assert.ok(north.some((hit) => hit.id === "north_arrow"));

    const sliding = searchSymbols(registry, { query: "推拉門" });
    assert.ok(sliding.some((hit) => hit.id === "door_sliding"));
  });

  it("finds common English synonyms and axonometric shorthand", () => {
    const people = searchSymbols(registry, { query: "people" });
    assert.ok(people.some((hit) => hit.id === "figure_standing" || hit.id === "scale_figure_elevation"));

    const couch = searchSymbols(registry, { query: "couch" });
    assert.ok(couch.some((hit) => hit.id.startsWith("sofa")));

    const axon = searchSymbols(registry, { query: "axon" });
    assert.ok(axon.length >= 1);
    assert.ok(axon.every((hit) => hit.view === "axonometric" || hit.id.includes("iso") || hit.aliases.some((alias) => /axon|iso/i.test(alias))));

    const fridge = searchSymbols(registry, { query: "refrigerator" });
    assert.ok(fridge.some((hit) => hit.id.startsWith("fridge")));
  });

  it("finds existing symbols from common names that previously missed", () => {
    const staircase = searchSymbols(registry, { query: "staircase" });
    assert.ok(staircase.some((hit) => hit.id.startsWith("stair_")));

    const loo = searchSymbols(registry, { query: "loo" });
    assert.ok(loo.some((hit) => hit.id === "toilet" || hit.id.startsWith("toilet_")));

    const washroom = searchSymbols(registry, { query: "洗手間" });
    assert.ok(washroom.some((hit) => hit.id === "toilet" || hit.id.startsWith("toilet_")));

    const loveseat = searchSymbols(registry, { query: "loveseat" });
    assert.ok(loveseat.some((hit) => hit.id === "sofa_2" || hit.id === "sofa"));

    const loveSeat = searchSymbols(registry, { query: "love seat" });
    assert.ok(loveSeat.some((hit) => hit.id === "sofa_2" || hit.id === "sofa"));
  });

  it("finds existing symbols from additional missed common names", () => {
    const television = searchSymbols(registry, { query: "television" });
    assert.ok(television.some((hit) => hit.id === "tv_console"));

    const telly = searchSymbols(registry, { query: "telly" });
    assert.ok(telly.some((hit) => hit.id === "tv_console"));

    const bookshelfHant = searchSymbols(registry, { query: "書櫃" });
    assert.ok(bookshelfHant.some((hit) => hit.id === "bookshelf"));

    const bookshelfHans = searchSymbols(registry, { query: "书柜" });
    assert.ok(bookshelfHans.some((hit) => hit.id === "bookshelf"));

    const deskYue = searchSymbols(registry, { query: "書枱" });
    assert.ok(deskYue.some((hit) => hit.id === "desk"));

    const showerHant = searchSymbols(registry, { query: "花灑" });
    assert.ok(showerHant.some((hit) => hit.id === "shower"));

    const showerHans = searchSymbols(registry, { query: "花洒" });
    assert.ok(showerHans.some((hit) => hit.id === "shower"));

    const toiletHans = searchSymbols(registry, { query: "厕所" });
    assert.ok(toiletHans.some((hit) => hit.id === "toilet"));

    const toiletHant = searchSymbols(registry, { query: "廁所" });
    assert.ok(toiletHant.some((hit) => hit.id === "toilet"));

    const urinal = searchSymbols(registry, { query: "尿兜" });
    assert.ok(urinal.some((hit) => hit.id === "urinal"));

    const pillar = searchSymbols(registry, { query: "pillar" });
    assert.ok(pillar.some((hit) => hit.id.startsWith("column_")));

    const steps = searchSymbols(registry, { query: "steps" });
    assert.ok(steps.some((hit) => hit.id.startsWith("stair_")));

    const doorway = searchSymbols(registry, { query: "doorway" });
    assert.ok(doorway.some((hit) => hit.id.startsWith("door_")));

    const scalebar = searchSymbols(registry, { query: "scalebar" });
    assert.ok(scalebar.some((hit) => hit.id === "scale_bar"));
  });

  it("finds cupboard, microwave, and fireplace by English and Chinese aliases", () => {
    const cupboard = searchSymbols(registry, { query: "cupboard" });
    assert.ok(cupboard.some((hit) => hit.id === "cupboard"));

    const cupboardHant = searchSymbols(registry, { query: "碗櫃" });
    assert.ok(cupboardHant.some((hit) => hit.id === "cupboard"));

    const cupboardHans = searchSymbols(registry, { query: "碗柜" });
    assert.ok(cupboardHans.some((hit) => hit.id === "cupboard"));

    const microwave = searchSymbols(registry, { query: "microwave" });
    assert.ok(microwave.some((hit) => hit.id === "microwave"));

    const microwaveHant = searchSymbols(registry, { query: "微波爐" });
    assert.ok(microwaveHant.some((hit) => hit.id === "microwave"));

    const microwaveHans = searchSymbols(registry, { query: "微波炉" });
    assert.ok(microwaveHans.some((hit) => hit.id === "microwave"));

    const fireplace = searchSymbols(registry, { query: "fireplace" });
    assert.ok(fireplace.some((hit) => hit.id === "fireplace"));

    const fireplaceHant = searchSymbols(registry, { query: "壁爐" });
    assert.ok(fireplaceHant.some((hit) => hit.id === "fireplace"));

    const fireplaceHans = searchSymbols(registry, { query: "壁炉" });
    assert.ok(fireplaceHans.some((hit) => hit.id === "fireplace"));
  });

  it("finds existing symbols from common Cantonese names", () => {
    const diningTable = searchSymbols(registry, { query: "飯枱" });
    assert.ok(diningTable.some((hit) => hit.id === "dining_table"));

    const ramp = searchSymbols(registry, { query: "斜道" });
    assert.ok(ramp.some((hit) => hit.id === "ramp"));

    const bunk = searchSymbols(registry, { query: "碌架床" });
    assert.ok(bunk.some((hit) => hit.id === "bed_bunk"));

    const ovenHant = searchSymbols(registry, { query: "焗爐" });
    assert.ok(ovenHant.some((hit) => hit.id === "wall_oven"));

    const ovenHans = searchSymbols(registry, { query: "焗炉" });
    assert.ok(ovenHans.some((hit) => hit.id === "wall_oven"));

    const storageHant = searchSymbols(registry, { query: "儲物櫃" });
    assert.ok(storageHant.some((hit) => hit.id === "cupboard" || hit.id === "pantry"));

    const storageHans = searchSymbols(registry, { query: "储物柜" });
    assert.ok(storageHans.some((hit) => hit.id === "cupboard" || hit.id === "pantry"));
  });

  it("filters by category, view, and source", () => {
    const doors = searchSymbols(registry, { category: "doors", source: "builtin" });
    assert.ok(doors.length >= 6);
    assert.ok(doors.every((hit) => hit.category === "doors"));

    const elevation = searchSymbols(registry, { view: "elevation" });
    assert.ok(elevation.every((hit) => hit.view === "elevation"));
    assert.ok(elevation.some((hit) => hit.id === "scale_figure_elevation"));

    const axon = searchSymbols(registry, { view: "axonometric", query: "軸測" });
    assert.ok(axon.length >= 1);
    assert.ok(axon.every((hit) => hit.view === "axonometric"));
  });
});
