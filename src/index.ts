import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { HELP_TEXT, parseCli } from "./cli.js";
import { resolveLocalDir } from "./local.js";
import { SymbolRegistry } from "./registry.js";
import { createServer } from "./server.js";

async function main(): Promise<void> {
  const cli = parseCli(process.argv.slice(2));
  if (cli.help) {
    process.stderr.write(HELP_TEXT);
    return;
  }
  if (cli.version) {
    process.stderr.write("arch-symbols-mcp 1.0.0\n");
    return;
  }

  const localDir = resolveLocalDir(cli.localDir);
  const registry = new SymbolRegistry(localDir);
  if (localDir) {
    console.error(`arch-symbols-mcp: loaded local symbols from ${localDir}`);
  }

  const server = createServer(registry);
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("arch-symbols-mcp running on stdio");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
