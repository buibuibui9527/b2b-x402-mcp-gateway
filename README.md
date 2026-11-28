# B2B, DeFi & Security Intelligence MCP Server (27-in-1 Official APIs + x402 Base USDC)

[![Live Hub](https://img.shields.io/badge/Live%20Lookup%20Hub-Free%20Browser%20Preview-0ea5e9)](https://b2b-x402-gateway.lushha21.workers.dev/)
[![x402scan Verified](https://img.shields.io/badge/x402scan-Base%20USDC%20Verified-10b981)](https://www.x402scan.com/server/977ece75-7bd8-410f-82b6-82b86fd608f0)
[![MCP Remote](https://img.shields.io/badge/MCP-Streamable%20HTTP%20(27%20Tools)-8b5cf6)](https://b2b-x402-gateway.lushha21.workers.dev/.well-known/mcp/server-card.json)
[![Apify Store](https://img.shields.io/badge/Apify%20Store-Bulk%20Actors-f59e0b)](https://apify.com/shaochen1491)

> **Zero signup. Zero API keys. Zero subscriptions.**  
> Query **27 live official public B2B, government, cybersecurity, academic, and DeFi intelligence endpoints** (plus 4 high-value composite intelligence bundles) directly via **Remote MCP**, **OpenAPI 3.1**, **Free Browser Tools**, or **x402 v2 Base Mainnet USDC micropayments** (`$0.008–$0.050/call`).

---

## Quick Connect (Claude Desktop / Cursor / Windsurf / Any MCP Client)

Add this Streamable HTTP Remote MCP server to your MCP config — no local install or API key needed:

```json
{
  "mcpServers": {
    "b2b-x402-gateway": {
      "url": "https://b2b-x402-gateway.lushha21.workers.dev/mcp"
    }
  }
}
```

### Discovery Endpoints for Autonomous AI Agents
| Standard | Live URL |
| :--- | :--- |
| **Interactive Free Lookup Hub** | https://b2b-x402-gateway.lushha21.workers.dev/ |
| **AI Agent Integration & Comparison Guide** | https://b2b-x402-gateway.lushha21.workers.dev/agents |
| **Remote MCP Endpoint (JSON-RPC)** | `POST https://b2b-x402-gateway.lushha21.workers.dev/mcp` |
| **MCP Server Card** | https://b2b-x402-gateway.lushha21.workers.dev/.well-known/mcp/server-card.json |
| **Google A2A Agent Card** | https://b2b-x402-gateway.lushha21.workers.dev/.well-known/agent-card.json |
| **OpenAPI 3.1 Specification** | https://b2b-x402-gateway.lushha21.workers.dev/openapi.json |
| **x402 v2 Discovery Manifest** | https://b2b-x402-gateway.lushha21.workers.dev/.well-known/x402 |
| **LLM Full Technical Manual** | https://b2b-x402-gateway.lushha21.workers.dev/llms-full.txt |

---

## All 27 Live Tools & Official Data Sources

### Composite Intelligence Bundles (High-Value Multi-Source Briefings)
| Tool / Slug | Combined Official Sources | x402 Price (Base USDC) | Free Browser Tool |
| :--- | :--- | :--- | :--- |
| `bundle-vc-deal-flow` | SEC Form D + GitHub Breakout + HN Hiring | `$0.050` | [Try Free](https://b2b-x402-gateway.lushha21.workers.dev/tools/bundle-vc-deal-flow) |
| `bundle-cyber-risk` | CISA KEV + OSV.dev CVEs + SEC 8-K | `$0.045` | [Try Free](https://b2b-x402-gateway.lushha21.workers.dev/tools/bundle-cyber-risk) |
| `bundle-defi-macro` | DeFiLlama Chains + Stablecoins + DexScreener | `$0.045` | [Try Free](https://b2b-x402-gateway.lushha21.workers.dev/tools/bundle-defi-macro) |
| `bundle-gov-procurement` | EU TED Tenders + World Bank + Federal Register | `$0.045` | [Try Free](https://b2b-x402-gateway.lushha21.workers.dev/tools/bundle-gov-procurement) |

### Individual Official-API Tools (23 Live Endpoints)
- **Finance & DeFi**: `sec-form-d`, `sec-8k`, `gleif-lei`, `fdic-banks`, `defillama-chains`, `defillama-stablecoins`, `dexscreener-pairs`
- **Security & Compliance**: `cisa-kev`, `osv-vulns`, `openfda-recalls`, `nhtsa-recalls`
- **B2B, GovTech & Healthcare**: `eu-ted-tenders`, `worldbank-projects`, `federal-register`, `clinical-trials`, `npi-healthcare`, `hn-hiring`, `remote-tech-jobs`, `noaa-weather-alerts`
- **Developer Tools & AI Research**: `github-breakout`, `npm-packages`, `arxiv-ai`, `crossref-works`

---

## Free Preview vs. Full x402 Paid Request

```bash
# 1) Free live 1-record preview (HTTP 200, zero auth)
curl "https://b2b-x402-gateway.lushha21.workers.dev/preview/sec-form-d"

# 2) Full dataset via x402 v2 Base Mainnet USDC (returns HTTP 402 + PAYMENT-REQUIRED header)
curl -i "https://b2b-x402-gateway.lushha21.workers.dev/v1/sec-form-d?maxItems=10&daysBack=7"

# 3) List all 27 Remote MCP tools
curl -X POST "https://b2b-x402-gateway.lushha21.workers.dev/mcp" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## License
MIT
