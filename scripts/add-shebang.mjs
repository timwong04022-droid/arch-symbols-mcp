import { chmodSync, readFileSync, writeFileSync } from "node:fs";

const file = new URL("../dist/index.js", import.meta.url);
const body = readFileSync(file, "utf8");
const next = body.startsWith("#!") ? body : `#!/usr/bin/env node\n${body}`;
writeFileSync(file, next);
chmodSync(file, 0o755);
