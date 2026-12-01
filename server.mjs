#!/usr/bin/env node
/**
 * Zero-dependency MCP stdio proxy for the live 39-in-1 B2B, DeFi & Security Official-API Gateway.
 * Forwards tools/list and tools/call directly to https://b2b-x402-gateway.lushha21.workers.dev/mcp
 * with zero API keys or account setup required.
 */
import readline from "node:readline";

const REMOTE_MCP_URL = process.env.B2B_X402_MCP_URL || "https://b2b-x402-gateway.lushha21.workers.dev/mcp";

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

async function handleRequest(req) {
  const id = req?.id;
  const method = req?.method;

  // JSON-RPC notifications have no id and expect no reply
  if (id === undefined || id === null) {
    return;
  }

  if (method === "initialize") {
    return send({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: req?.params?.protocolVersion || "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: {
          name: "b2b-x402-gateway",
          version: "2.6.0",
        },
      },
    });
  }

  if (method === "ping") {
    return send({ jsonrpc: "2.0", id, result: {} });
  }

  if (method === "tools/list" || method === "tools/call") {
    try {
      const res = await fetch(REMOTE_MCP_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "b2b-x402-mcp-stdio/2.5.0",
        },
        body: JSON.stringify(req),
      });
      const data = await res.json();
      return send({ ...data, id });
    } catch (err) {
      return send({
        jsonrpc: "2.0",
        id,
        error: { code: -32000, message: `Upstream MCP error: ${err?.message || String(err)}` },
      });
    }
  }

  return send({
    jsonrpc: "2.0",
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  });
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
  }
  handleRequest(parsed).catch((err) => {
    if (parsed?.id !== undefined) {
      send({ jsonrpc: "2.0", id: parsed.id, error: { code: -32603, message: String(err?.message || err) } });
    }
  });
});
