"""
LangChain / Python MCP Client Quickstart for B2B x402 Intelligence Gateway (39 Live Official APIs).
Zero upstream API keys required.
"""
import requests

MCP_URL = "https://b2b-x402-gateway.lushha21.workers.dev/mcp"

# Discover all 39 live tools dynamically via Streamable HTTP MCP
resp = requests.post(
    MCP_URL,
    json={"jsonrpc": "2.0", "id": 1, "method": "tools/list"},
    timeout=15,
).json()

tools = resp["result"]["tools"]
print(f"Discovered {len(tools)} live MCP tools:")
for t in tools[:5]:
    print(f" - {t['name']}: {t['description'][:90]}...")
