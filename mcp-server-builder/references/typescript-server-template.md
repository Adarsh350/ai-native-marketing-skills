# TypeScript MCP Server Template

```ts
import { FastMCP } from "fastmcp";

const server = new FastMCP({ name: "my-server" });

server.tool(
  "list_items",
  "List items from upstream service",
  async (input) => {
    return {
      content: [{ type: "text", text: JSON.stringify({ status: "todo", input }) }],
    };
  }
);

server.run();
```

## TypeScript SDK 2.5.0 notes (2026-12-08)

Source: https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/v2.5.0

- **OpenTelemetry (opt-in):** pass `openTelemetry: true` on `Client`, `Server` or `McpServer` for spans and duration metrics, with trace context in `_meta`. Off by default; span names are experimental. A custom `logger` option is also available, so stderr is not the only logging path.
- **structuredContent-only results:** a result with `structuredContent` and no `content` now gets a text block containing the serialized JSON (as the spec recommends). Return `content: []` to keep the old behavior. Check any client that parses `content`.
- **`x-mcp-header` validation:** parameters must be scalar and within the safe integer range. Objects, arrays and unsafe integers are rejected with HTTP 400 and error `-32020` (extends the 2.4.0 number-typed rule).
- **Experimental `extensions` option:** takes `{id, setup(ctx)}` objects to advertise capabilities, handle custom methods and add middleware. The API may change in a minor release; keep it optional.
