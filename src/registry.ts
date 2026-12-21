import { loadLocalSymbols } from "./local.js";
import { resolveParams } from "./params.js";
import { standaloneSvg } from "./svg.js";
import { BUILTIN_SYMBOLS } from "./symbols/index.js";
import type { CompactSymbol, SymbolDefinition, SymbolRender, SymbolSource } from "./types.js";

export class SymbolRegistry {
  private readonly symbols = new Map<string, SymbolDefinition>();

  constructor(localDir?: string) {
    for (const symbol of BUILTIN_SYMBOLS) {
      this.symbols.set(symbol.id, symbol);
    }
    if (localDir) {
      try {
        for (const symbol of loadLocalSymbols(localDir)) {
          if (this.symbols.has(symbol.id)) {
            console.error(`arch-symbols-mcp: local symbol id "${symbol.id}" collides with a built-in id; prefixing local:`);
            const renamed = { ...symbol, id: `local_${symbol.id}` };
            this.symbols.set(renamed.id, renamed);
          } else {
            this.symbols.set(symbol.id, symbol);
          }
        }
      } catch (error) {
        console.error(`arch-symbols-mcp: failed to load local symbols: ${(error as Error).message}`);
      }
    }
  }

  all(): SymbolDefinition[] {
    return [...this.symbols.values()];
  }

  get(id: string): SymbolDefinition | undefined {
    return this.symbols.get(id);
  }

  require(id: string): SymbolDefinition {
    const symbol = this.symbols.get(id);
    if (!symbol) {
      throw new Error(`Unknown symbol id "${id}". Use search_symbols to find a valid id.`);
    }
    return symbol;
  }

  filter(source: SymbolSource | "all" = "all"): SymbolDefinition[] {
    if (source === "all") return this.all();
    return this.all().filter((symbol) => symbol.source === source);
  }
}

export function compactSymbol(symbol: SymbolDefinition): CompactSymbol {
  return {
    id: symbol.id,
    name: symbol.name,
    aliases: symbol.aliases,
    description: symbol.description,
    view: symbol.view,
    category: symbol.category,
    source: symbol.source,
    dimensions_cm: symbol.dimensions_cm,
    insertion_point: symbol.insertion_point,
    default_params: symbol.default_params,
  };
}

export function renderSymbol(
  registry: SymbolRegistry,
  id: string,
  params?: Record<string, unknown>,
): {
  symbol: SymbolDefinition;
  rendered: SymbolRender;
  svg: string;
} {
  const symbol = registry.require(id);
  const rendered =
    symbol.source === "local"
      ? symbol.render({})
      : symbol.render(resolveParams(symbol.param_schema, symbol.default_params, params));
  const svg = standaloneSvg({
    inner: rendered.inner,
    bbox: rendered.bbox,
    title: `${symbol.name} (${symbol.id})`,
  });
  return { symbol, rendered, svg };
}

export function listCategories(registry: SymbolRegistry) {
  const categories = new Map<
    string,
    { category: string; views: Record<string, number>; builtin: number; local: number; total: number }
  >();
  const views: Record<string, number> = { plan: 0, elevation: 0, section: 0, axonometric: 0, annotation: 0 };

  for (const symbol of registry.all()) {
    views[symbol.view] = (views[symbol.view] ?? 0) + 1;
    const current = categories.get(symbol.category) ?? {
      category: symbol.category,
      views: {},
      builtin: 0,
      local: 0,
      total: 0,
    };
    current.views[symbol.view] = (current.views[symbol.view] ?? 0) + 1;
    current[symbol.source] += 1;
    current.total += 1;
    categories.set(symbol.category, current);
  }

  return {
    units: "1 SVG unit = 1 cm",
    insertion: "Each symbol is drawn about insertion point (0, 0).",
    totals: {
      builtin: registry.filter("builtin").length,
      local: registry.filter("local").length,
      all: registry.all().length,
    },
    views,
    categories: [...categories.values()].sort((a, b) => a.category.localeCompare(b.category)),
  };
}
