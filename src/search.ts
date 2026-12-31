import { compactSymbol, type SymbolRegistry } from "./registry.js";
import type { CompactSymbol, SymbolSource, SymbolView } from "./types.js";

export interface SearchQuery {
  query?: string;
  category?: string;
  view?: SymbolView;
  source?: SymbolSource | "all";
  limit?: number;
}

const SYNONYMS: Record<string, string[]> = {
  people: ["person", "figure", "human"],
  person: ["figure", "human", "people"],
  human: ["figure", "person"],
  axon: ["axonometric", "isometric", "iso"],
  axonometric: ["isometric", "iso", "axon"],
  isometric: ["iso", "axonometric"],
  couch: ["sofa"],
  wc: ["toilet"],
  lavatory: ["toilet", "washbasin", "sink"],
  fridge: ["refrigerator"],
  refrigerator: ["fridge"],
  tub: ["bathtub"],
  bike: ["bicycle"],
  bicycle: ["bike"],
  staircase: ["stair"],
  loo: ["toilet"],
  洗手間: ["toilet"],
  loveseat: ["sofa_2", "2 seat sofa", "sofa"],
  "love seat": ["sofa_2", "2 seat sofa", "sofa"],
  television: ["tv_console", "tv"],
  telly: ["tv_console", "tv"],
  書櫃: ["bookshelf"],
  书柜: ["bookshelf"],
  書枱: ["desk"],
  花灑: ["shower"],
  花洒: ["shower"],
  厕所: ["toilet"],
  廁所: ["toilet"],
  尿兜: ["urinal"],
  飯枱: ["dining_table", "dining table"],
  斜道: ["ramp"],
  碌架床: ["bed_bunk", "bunk"],
  焗爐: ["wall_oven", "wall oven"],
  焗炉: ["wall_oven", "wall oven"],
  儲物櫃: ["cupboard", "pantry"],
  储物柜: ["cupboard", "pantry"],
  pillar: ["column"],
  steps: ["stair"],
  doorway: ["door"],
  scalebar: ["scale_bar", "scale bar"],
};

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function haystack(symbol: { id: string; name: string; aliases: string[]; description: string; category: string; view: string }): string {
  return [symbol.id, symbol.name, symbol.category, symbol.view, symbol.description, ...symbol.aliases].join(" ").toLowerCase();
}

function queryTerms(query: string): string[] {
  const q = normalize(query);
  if (!q) return [];
  const terms = new Set<string>([q, ...(SYNONYMS[q] ?? [])]);
  for (const part of q.split(/\s+/).filter(Boolean)) {
    terms.add(part);
    for (const synonym of SYNONYMS[part] ?? []) terms.add(synonym);
  }
  return [...terms];
}

function matchesQuery(symbol: { id: string; name: string; aliases: string[]; description: string; category: string; view: string }, query: string): boolean {
  const hay = haystack(symbol);
  const q = normalize(query);
  if (!q) return true;
  if (hay.includes(q)) return true;
  const synonyms = SYNONYMS[q] ?? [];
  if (synonyms.some((term) => hay.includes(term))) return true;
  const parts = q.split(/\s+/).filter(Boolean);
  if (parts.length > 1) {
    return parts.every((part) => hay.includes(part) || (SYNONYMS[part] ?? []).some((term) => hay.includes(term)));
  }
  return false;
}

function score(symbol: { id: string; name: string; aliases: string[]; view: string }, query: string): number {
  const q = normalize(query);
  if (!q) return 1;
  const terms = queryTerms(query);
  if (symbol.id.toLowerCase() === q) return 100;
  if (symbol.aliases.some((alias) => alias.toLowerCase() === q)) return 90;
  if (symbol.name.toLowerCase() === q) return 80;
  if (symbol.id.toLowerCase().startsWith(q)) return 70;
  if (symbol.aliases.some((alias) => terms.some((term) => alias.toLowerCase() === term || alias.toLowerCase().includes(term)))) return 60;
  if (terms.some((term) => symbol.name.toLowerCase().includes(term))) return 50;
  if (terms.some((term) => symbol.view.toLowerCase() === term || symbol.id.toLowerCase().includes(term))) return 40;
  return 10;
}

export function searchSymbols(registry: SymbolRegistry, input: SearchQuery): CompactSymbol[] {
  const source = input.source ?? "all";
  const query = input.query?.trim() ?? "";
  const limit = Math.min(Math.max(input.limit ?? 25, 1), 100);

  const matches = registry
    .filter(source)
    .filter((symbol) => (input.category ? symbol.category === input.category : true))
    .filter((symbol) => (input.view ? symbol.view === input.view : true))
    .filter((symbol) => (query ? matchesQuery(symbol, query) : true))
    .sort((a, b) => score(b, query) - score(a, query) || a.id.localeCompare(b.id))
    .slice(0, limit)
    .map(compactSymbol);

  return matches;
}
