import { circulationSymbols } from "./circulation.js";
import { doorSymbols } from "./doors.js";
import { furnitureSymbols } from "./furniture.js";
import { sanitarySymbols } from "./sanitary.js";
import { siteSymbols } from "./site.js";
import { structureSymbols } from "./structure.js";
import { windowSymbols } from "./windows.js";
import type { SymbolDefinition } from "../types.js";

export const BUILTIN_SYMBOLS: SymbolDefinition[] = [
  ...doorSymbols,
  ...windowSymbols,
  ...circulationSymbols,
  ...sanitarySymbols,
  ...furnitureSymbols,
  ...structureSymbols,
  ...siteSymbols,
];

export function builtinById(): Map<string, SymbolDefinition> {
  return new Map(BUILTIN_SYMBOLS.map((symbol) => [symbol.id, symbol]));
}
