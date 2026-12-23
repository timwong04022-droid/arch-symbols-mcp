export interface CliOptions {
  localDir?: string;
  help: boolean;
  version: boolean;
}

export function parseCli(argv: string[]): CliOptions {
  const options: CliOptions = { help: false, version: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--version" || arg === "-v") {
      options.version = true;
    } else if (arg === "--local-dir") {
      const value = argv[i + 1];
      if (!value || value.startsWith("-")) {
        throw new Error("--local-dir requires a directory path.");
      }
      options.localDir = value;
      i += 1;
    } else if (arg.startsWith("--local-dir=")) {
      options.localDir = arg.slice("--local-dir=".length);
    } else if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return options;
}

export const HELP_TEXT = `arch-symbols-mcp — parametric architectural symbols MCP server

Usage:
  arch-symbols-mcp [--local-dir <path>]

Options:
  --local-dir <path>   Load user-supplied SVG symbols from a folder
  -h, --help           Show this help
  -v, --version        Show version

Environment:
  ARCH_SYMBOLS_LOCAL_DIR   Same as --local-dir when the flag is omitted

The server speaks MCP over stdio. Log messages go to stderr.
Point Cursor, Claude Desktop, VS Code, or another MCP client at this command.
See README.md for client JSON and a first-session workflow.
`;
