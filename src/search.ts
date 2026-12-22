import { compactSymbol, type SymbolRegistry } from "./registry.js";
import type { CompactSymbol, SymbolSource, SymbolView } from "./types.js";

export interface SearchQuery {
  query?: string;
  category?: string;
  view?: SymbolView;
  source?: SymbolSource | "all";
  limit?: number;
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function haystack(symbol: { id: string; name: string; aliases: string[]; description: string; category: string }): string {
  return [symbol.id, symbol.name, symbol.category, symbol.description, ...symbol.aliases].join(" ").toLowerCase();
}

function score(symbol: { id: string; name: string; aliases: string[] }, query: string): number {
  const q = normalize(query);
  if (!q) return 1;
  if (symbol.id.toLowerCase() === q) return 100;
  if (symbol.aliases.some((alias) => alias.toLowerCase() === q)) return 90;
  if (symbol.name.toLowerCase() === q) return 80;
  if (symbol.id.toLowerCase().startsWith(q)) return 70;
  if (symbol.aliases.some((alias) => alias.toLowerCase().includes(q))) return 60;
  if (symbol.name.toLowerCase().includes(q)) return 50;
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
    .filter((symbol) => (query ? haystack(symbol).includes(normalize(query)) : true))
    .sort((a, b) => score(b, query) - score(a, query) || a.id.localeCompare(b.id))
    .slice(0, limit)
    .map(compactSymbol);

  return matches;
}
