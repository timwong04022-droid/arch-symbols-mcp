import assert from "node:assert/strict";
import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const serverJs = join(root, "dist", "index.js");

function send(child: ChildProcessWithoutNullStreams, message: unknown): void {
  child.stdin.write(`${JSON.stringify(message)}\n`);
}

function readMessages(child: ChildProcessWithoutNullStreams, count: number, timeoutMs = 8000): Promise<unknown[]> {
  return new Promise((resolve, reject) => {
    const messages: unknown[] = [];
    let buffer = "";
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error(`Timed out waiting for ${count} MCP messages. Got ${messages.length}. Buffer: ${buffer}`));
    }, timeoutMs);

    const onData = (chunk: Buffer) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        messages.push(JSON.parse(trimmed));
        if (messages.length >= count) {
          cleanup();
          resolve(messages);
          return;
        }
      }
    };

    const onError = (error: Error) => {
      cleanup();
      reject(error);
    };

    const cleanup = () => {
      clearTimeout(timer);
      child.stdout.off("data", onData);
      child.off("error", onError);
    };

    child.stdout.on("data", onData);
    child.on("error", onError);
  });
}

describe("stdio MCP handshake", () => {
  it("initializes, lists tools, and calls list_categories / get_symbol", async () => {
    const child = spawn(process.execPath, [serverJs], {
      stdio: ["pipe", "pipe", "pipe"],
    });

    try {
      const pending = readMessages(child, 4);
      send(child, {
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2024-11-05",
          capabilities: {},
          clientInfo: { name: "arch-symbols-smoke", version: "1.0.0" },
        },
      });
      send(child, { jsonrpc: "2.0", method: "notifications/initialized" });
      send(child, { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} });
      send(child, {
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: { name: "list_categories", arguments: {} },
      });
      send(child, {
        jsonrpc: "2.0",
        id: 4,
        method: "tools/call",
        params: { name: "get_symbol", arguments: { id: "door_single", params: { width_cm: 80 } } },
      });

      const messages = (await pending) as Array<{ id?: number; result?: any; error?: unknown }>;
      const byId = new Map(messages.filter((msg) => msg.id != null).map((msg) => [msg.id, msg]));

      const init = byId.get(1);
      assert.ok(init?.result, `initialize failed: ${JSON.stringify(init)}`);
      assert.equal(init.result.serverInfo.name, "arch-symbols-mcp");

      const listed = byId.get(2);
      const tools = (listed?.result?.tools ?? []) as Array<{
        name: string;
        annotations?: {
          readOnlyHint?: boolean;
          destructiveHint?: boolean;
          idempotentHint?: boolean;
          openWorldHint?: boolean;
        };
        inputSchema?: { properties?: Record<string, { description?: string }> };
      }>;
      const toolNames = tools.map((tool) => tool.name).sort();
      assert.deepEqual(toolNames, ["compose_svg", "get_symbol", "list_categories", "search_symbols"]);
      for (const tool of tools) {
        assert.deepEqual(tool.annotations, {
          readOnlyHint: true,
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: false,
        });
        for (const [prop, schema] of Object.entries(tool.inputSchema?.properties ?? {})) {
          assert.ok(schema.description && schema.description.length > 0, `${tool.name}.${prop} should have a description`);
        }
      }

      const categories = byId.get(3);
      const categoryText = categories?.result?.content?.[0]?.text as string;
      const categoryJson = JSON.parse(categoryText);
      assert.ok(categoryJson.totals.builtin >= 180);

      const symbol = byId.get(4);
      const symbolJson = JSON.parse(symbol?.result?.content?.[0]?.text as string);
      assert.equal(symbolJson.id, "door_single");
      assert.equal(symbolJson.params.width_cm, 80);
      assert.match(symbolJson.svg, /<svg/);
    } finally {
      child.kill();
    }
  });
});
