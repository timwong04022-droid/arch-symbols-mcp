import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { composeSvg } from "../src/compose.js";
import { listCategories, renderSymbol, SymbolRegistry } from "../src/registry.js";
import { searchSymbols } from "../src/search.js";
import { isWellFormedSvg } from "../src/xml.js";

const localDir = join(dirname(fileURLToPath(import.meta.url)), "..", "fixtures", "local-symbols");

describe("local SVG folder hook", () => {
  const registry = new SymbolRegistry(localDir);

  it("loads manifest and loose SVG files as local symbols", () => {
    const planter = registry.get("local_planter");
    const bench = registry.get("bench");
    assert.ok(planter);
    assert.ok(bench);
    assert.equal(planter?.source, "local");
    assert.equal(planter?.attribution, "arch-symbols-mcp test fixture");
    assert.equal(bench?.source, "local");

    const overview = listCategories(registry);
    assert.ok(overview.totals.local >= 2);
    assert.ok(overview.totals.builtin >= 30);

    const hits = searchSymbols(registry, { query: "花槽", source: "local" });
    assert.equal(hits[0]?.id, "local_planter");

    const rendered = renderSymbol(registry, "local_planter");
    const check = isWellFormedSvg(rendered.svg);
    assert.equal(check.ok, true, check.reason);
    assert.match(rendered.svg, /<rect /);
  });

  it("composes local symbols alongside built-ins", () => {
    const result = composeSvg(registry, {
      symbols: [
        { id: "local_planter", x: 40, y: 40 },
        { id: "bench", x: 120, y: 40 },
        { id: "tree_plan", x: 220, y: 80, params: { canopy_cm: 120 } },
      ],
    });
    const check = isWellFormedSvg(result.svg);
    assert.equal(check.ok, true, check.reason);
    assert.match(result.svg, /data-symbol="local_planter"/);
    assert.match(result.svg, /data-symbol="bench"/);
  });

  it("scales local SVG symbols to manifest dimensions_cm", async () => {
    const { mkdtempSync, rmSync, writeFileSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const dir = mkdtempSync(join(tmpdir(), "arch-symbols-local-"));
    try {
      writeFileSync(
        join(dir, "mm-table.svg"),
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600"><rect x="0" y="0" width="1200" height="600" stroke="#111"/></svg>`,
      );
      writeFileSync(
        join(dir, "manifest.json"),
        JSON.stringify({
          symbols: [
            {
              id: "scaled_table",
              file: "mm-table.svg",
              name: "Scaled Table",
              dimensions_cm: { width: 120, depth: 60 },
              insertion_point: { x: 60, y: 30 },
            },
          ],
        }),
      );
      const customRegistry = new SymbolRegistry(dir);
      const { rendered, svg } = renderSymbol(customRegistry, "scaled_table");
      assert.equal(rendered.dimensions_cm.width, 120);
      assert.equal(rendered.dimensions_cm.depth, 60);
      assert.equal(rendered.bbox.minX, -60);
      assert.equal(rendered.bbox.maxX, 60);
      assert.equal(rendered.bbox.minY, -30);
      assert.equal(rendered.bbox.maxY, 30);
      assert.match(svg, /width="120" height="60" viewBox="0 0 1200 600"/);
      assert.equal(isWellFormedSvg(svg).ok, true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
