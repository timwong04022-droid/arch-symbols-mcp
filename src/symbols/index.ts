import { annotationSymbols } from "./annotations.js";
import { axonometricSymbols } from "./axonometric.js";
import { circulationSymbols } from "./circulation.js";
import { extraCirculationSymbols } from "./circulation-extra.js";
import { doorSymbols } from "./doors.js";
import { extraDoorSymbols } from "./doors-extra.js";
import { elevationSymbols } from "./elevation.js";
import { extraFurnitureSymbols } from "./furniture-extra.js";
import { furnitureSymbols } from "./furniture.js";
import { kitchenSymbols } from "./kitchen.js";
import { mepSymbols } from "./mep.js";
import { officeSymbols } from "./office.js";
import { extraSanitarySymbols } from "./sanitary-extra.js";
import { sanitarySymbols } from "./sanitary.js";
import { extraSiteSymbols } from "./site-extra.js";
import { sectionSymbols } from "./section.js";
import { siteSymbols } from "./site.js";
import { structureSymbols } from "./structure.js";
import { extraWindowSymbols } from "./windows-extra.js";
import { windowSymbols } from "./windows.js";
import type { SymbolDefinition } from "../types.js";

export const BUILTIN_SYMBOLS: SymbolDefinition[] = [
  ...doorSymbols,
  ...extraDoorSymbols,
  ...windowSymbols,
  ...extraWindowSymbols,
  ...circulationSymbols,
  ...extraCirculationSymbols,
  ...sanitarySymbols,
  ...extraSanitarySymbols,
  ...kitchenSymbols,
  ...furnitureSymbols,
  ...extraFurnitureSymbols,
  ...officeSymbols,
  ...mepSymbols,
  ...structureSymbols,
  ...siteSymbols,
  ...extraSiteSymbols,
  ...annotationSymbols,
  ...elevationSymbols,
  ...sectionSymbols,
  ...axonometricSymbols,
];

export function builtinById(): Map<string, SymbolDefinition> {
  return new Map(BUILTIN_SYMBOLS.map((symbol) => [symbol.id, symbol]));
}
