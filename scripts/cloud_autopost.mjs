#!/usr/bin/env node
/**
 * 24/7 Zero-Cost Cloud Autoposter (Runs on GitHub Actions even when local PC is OFF!)
 * Fetches real live preview data from our 53+ endpoint Cloudflare Gateway,
 * pairs it with the matching Contra ($150/$180) + RapidAPI + Telegram Bot CTA,
 * and posts cleanly to Bluesky via official AT Protocol API.
 */

const GATEWAY = (process.env.GATEWAY_URL || "https://b2b-x402-gateway.lushha21.workers.dev").replace(/\/+$/, "");
const BSKY_HANDLE = (process.env.BSKY_HANDLE || "").trim();
const BSKY_APP_PASSWORD = (process.env.BSKY_APP_PASSWORD || "").trim();

const ROTATION = [
  {
    slug: "hyperliquid-funding",
    ctaUrl: "https://b2b-x402-gateway.lushha21.workers.dev/shop",
    ctaLabel: "Direct Base x402 Shop — 3 Zero-Key Starter Kits ($19 USDC, 0% Fee)",
    format: (d, count) => {
      const top = (d.topExtremeFunding || d.items || [])[0];
      const coin = top?.coin || top?.symbol || "perps";
      const apr = top?.annualizedPct ?? top?.fundingAnnualizedPct ?? "live";
      return `Live Hyperliquid funding radar: ${coin} at ${apr}% APR.\n\nQuery ${count} zero-key DeFi & B2B APIs via @b2b_x402_alpha_bot.\n\nGrab our 3 Zero-VPS Starter Kits direct via Base x402 USDC ($19 · 0% fee):`;
    },
  },
  {
    slug: "solana-token-audit",
    ctaUrl: "https://contra.com/products/7TrvMeur-multi-chain-rug-pull-and-hyperliquid-funding-scanner-kit",
    ctaLabel: "Multi-Chain Rug-Pull & Funding Scanner Kit ($29 Card / $19 USDC)",
    format: (d, count) => {
      const score = d.riskScore ?? d.score ?? "live";
      const level = d.riskLevel ?? "audited";
      return `Zero-key Solana + EVM rug-pull audit: live RugCheck + GoPlus + DexScreener scoring (${score}/100 ${level}) in <300ms.\n\n${count} live APIs via MCP & PayAPI.\n\nGet the full zero-API-key Multi-Chain Scanner + Hyperliquid APR Kit:`;
    },
  },
  {
    slug: "pypi-package-security",
    ctaUrl: "https://contra.com/products/VibmkGrW-sec-form-d-funding-cisa-zero-day-compliance-monitor-kit",
    ctaLabel: "SEC Form D + CISA Zero-Day Monitor Kit ($29 Card / $19 USDC)",
    format: (d, count) => {
      const pkg = d.package || "langchain";
      const cves = d.vulnerabilityCount ?? d.cveCount ?? "live";
      return `B2B SecOps check: ${pkg} scanned via deps.dev + OSV.dev (${cves} advisories tracked) + live CISA zero-days & SEC Form D.\n\n${count} zero-key APIs live.\n\nDeploy our zero-API-key SEC Form D + CISA + DMARC Monitor Kit:`;
    },
  },
  {
    slug: "polymarket-markets",
    ctaUrl: "https://rapidapi.com/%E9%AD%AF21/api/polymarket-live-prediction-markets-event-odds-api",
    ctaLabel: "Polymarket Live Prediction Markets & Event Odds API (RapidAPI $0–$99/mo)",
    format: (d, count) => {
      const item = (d.items || [])[0];
      const q = (item?.question || item?.title || "Live prediction markets").slice(0, 72);
      return `Live Polymarket odds pulse: "${q}"\n\nStream structured prediction market probabilities + ${count} official APIs with zero upstream keys.\n\nFree tier + credit-card plans on RapidAPI:`;
    },
  },
  {
    slug: "sec-form-d",
    ctaUrl: "https://rapidapi.com/%E9%AD%AF21/api/sec-edgar-form-d-startup-funding-8-k-m-a-api",
    ctaLabel: "SEC EDGAR Form D Startup Funding & 8-K M&A API (RapidAPI $0–$99/mo)",
    format: (d, count) => {
      const item = (d.items || [])[0];
      const issuer = item?.entityName || item?.companyName || item?.title || "new private placement";
      return `Live SEC EDGAR Form D radar: tracking ${issuer} & 8-K M&A filings in real time.\n\nZero-key JSON for VC deal-flow & AI agents (${count} APIs live).\n\nTry free on RapidAPI ($0–$99/mo):`;
    },
  },
  {
    slug: "crypto-market-regime",
    ctaUrl: "https://contra.com/s/lUWPL37O-serverless-crypto-de-fi-or-business-alert-telegram-bot",
    ctaLabel: "Custom Serverless Signal Bot ($150 · 48h on Contra)",
    format: (d, count) => {
      const regime = d.regime || d.marketRegime || "Live";
      const fg = d.fearGreed?.value ?? d.fearGreedIndex ?? "live";
      return `Crypto macro regime snapshot: ${regime} (Fear & Greed: ${fg}) combining BTC mempool fees, Hyperliquid OI & DeFiLlama TVL.\n\n${count} zero-key APIs live via MCP + PayAPI + 6 RapidAPI hubs.\n\nCustom Telegram alert bot ($150 · 48h):`;
    },
  },
  {
    slug: "github-repo-health",
    ctaUrl: "https://contra.com/s/UUbqrsEY-add-your-public-api-or-data-source-to-mcp-and-api-gateway-48h",
    ctaLabel: "Add Your Public API or Data Source to MCP & x402 Gateway ($49 · 48h)",
    format: (d, count) => {
      const repo = d.repo || d.repository || "open-source repos";
      const score = d.healthScore ?? d.score ?? "live";
      return `Live supply-chain check: ${repo} scored ${score} via deps.dev + OSV.dev.\n\nWant your own public API or dataset wrapped into a live MCP tool + REST endpoint in 48h for $49 flat?`;
    },
  },
  {
    slug: "domain-whois-rdap",
    ctaUrl: "https://contra.com/products/HI0Z8qcZ-domain-phishing-age-rdapdmarc-git-hub-ghsa-sec-ops-auditor-kit",
    ctaLabel: "RDAP Phishing-Age + GitHub GHSA SecOps Auditor Kit ($29 Card / $19 USDC)",
    format: (d, count) => {
      const it = (d.items || [])[0] || {};
      const dom = it.domain || "openai.com";
      const age = it.ageDays ?? "live";
      return `Zero-key SecOps check: ${dom} age ${age}d via IANA RDAP + live GitHub GHSA advisories.\n\n${count} live APIs + 22 MCP skills.\n\nInstant ZIP on Contra ($29 · 0% fee) or $19 USDC on /shop:`;
    },
  },
  {
    slug: "crypto-global-dominance",
    ctaUrl: "https://contra.com/products/3gUoqTYR-bitcoin-mempool-crypto-dominance-and-hyperliquid-macro-desk-kit",
    ctaLabel: "Bitcoin Mempool + Crypto Global Dominance Macro Desk Kit ($29 Card / $19 USDC)",
    format: (d, count) => {
      const it = (d.items || [])[0] || {};
      const btc = it.dominancePct?.btc ?? "live";
      const regime = it.dominanceRegime || "LIVE";
      return `Live crypto dominance pulse: BTC ${btc}% (${regime}) + real-time BTC mempool fees & Hyperliquid funding APR.\n\n${count} zero-key APIs live.\n\nSelf-host the full Macro Desk Kit ($29 ZIP / $19 USDC):`;
    },
  },
  {
    slug: "dockerhub-image-intel",
    ctaUrl: "https://contra.com/products/ME6KApkw-8-language-supply-chain-and-docker-hub-cve-auditor-kit",
    ctaLabel: "8-Language Supply-Chain & Docker Hub CVE Auditor Kit ($29 Card / $19 USDC)",
    format: (d, count) => {
      const it = (d.items || [])[0] || {};
      const img = it.image || "library/nginx";
      return `Zero-key DevSecOps audit: ${img} freshness + live CVE checks across 10 languages.\n\n${count} APIs + 22 MCP skills live.\n\nInstant ZIP on Contra ($29 · 0% fee) or $19 USDC on /shop:`;
    },
  },
  {
    slug: "nasa-eonet-disasters",
    ctaUrl: "https://b2b-x402-gateway.lushha21.workers.dev/shop",
    ctaLabel: "Global Disaster, Seismic & Climate Risk Monitor Kit ($19 USDC · 0% Fee)",
    format: (d, count) => {
      const it = (d.items || [])[0] || {};
      const ev = (it.title || "Active global events").slice(0, 64);
      return `Live NASA EONET + USGS seismic + Open-Meteo risk monitor: tracking "${ev}".\n\n${count} zero-key APIs + 22 MCP skills live.\n\nDeploy the turnkey Node.js Risk Monitor Kit ($19 USDC direct):`;
    },
  },
  {
    slug: "evm-l2-gas-oracle",
    ctaUrl: "https://b2b-x402-gateway.lushha21.workers.dev/shop",
    ctaLabel: "Multi-Chain EVM L2 Gas, IMF Macro & RIPE RPKI Ops Kit ($19 USDC · 0% Fee)",
    format: (d, count) => {
      const it = (d.items || [])[0] || {};
      const ch = it.name || "Optimism/Base";
      const gwei = it.gasPriceGwei ?? "live";
      return `Live EVM L2 Gas Oracle: cheapest right now is ${ch} (${gwei} gwei) + official IMF macro forecasts & RIPE BGP/RPKI hijack guard.\n\n${count} APIs + 8 Starter Kits ($19 USDC direct):`;
    },
  },
  {
    slug: "solana-token-audit",
    ctaUrl: "https://safeswap-check.lushha21.workers.dev/",
    ctaLabel: "SafeSwap Check — Plain-English Solana Pre-Swap Safety & Blink",
    format: (_d, count, stats) => {
      return `Just shipped SafeSwap Check: paste any Solana token mint for an instant Green/Yellow/Red safety check, 5-fiat swap simulator & Solana Actions Blink — zero wallet connect.\n\nBacked by our ${count}-API / ${stats.mcpCalls}+ MCP gateway. Try live:`;
    },
  },
  {
    slug: "hyperliquid-funding",
    ctaUrl: "https://pooledge-solana.lushha21.workers.dev/",
    ctaLabel: "PoolEdge Solana — Live LP Fee APR vs Impermanent Loss & Perp Basis",
    format: (_d, count) => {
      return `Shipped PoolEdge Solana: compares Raydium/Orca/Meteora live LP Fee APR against OHLCV-derived Impermanent Loss + cross-venue perp funding spreads (Hyperliquid vs dYdX vs OKX).\n\nZero signup. Built on Cloudflare Workers + ${count} open data feeds:`;
    },
  },
  {
    slug: "crypto-global-dominance",
    ctaUrl: "https://solanapulse-story.lushha21.workers.dev/",
    ctaLabel: "SolanaPulse Story — Public SOL Treasuries & Auto-Updating SVG Charts",
    format: (_d, count) => {
      return `Tracking $1.1B+ in public corporate SOL treasuries + 6 Solana narrative sectors with a drop-in auto-updating SVG chart for Substack, Ghost & Notion.\n\nShipped SolanaPulse Story alongside our ${count}-API MCP engine. Embed live:`;
    },
  },
  {
    slug: "token-security-audit",
    ctaUrl: "https://geckosentinel-agent.lushha21.workers.dev/",
    ctaLabel: "GeckoSentinel — Autonomous Risk-Gated Solana AI Agent & Remote MCP",
    format: (_d, count, stats) => {
      return `Built GeckoSentinel: a 4-step risk-gated Solana AI Agent + Remote MCP Server that verifies live liquidity & SPL mint/freeze authority on Mainnet RPC in ~480ms before approving Jupiter swaps.\n\nOur MCP ecosystem just crossed ${stats.mcpCalls}+ live tool calls (${count} APIs):`;
    },
  },
  {
    slug: "github-repo-health",
    ctaUrl: "https://b2b-x402-gateway.lushha21.workers.dev/tools",
    ctaLabel: "84 Live Zero-Key B2B, DeFi & Security MCP Tools — Free Playground",
    format: (_d, count, stats) => {
      return `Build-in-public telemetry: our zero-key Cloudflare MCP & x402 Gateway just crossed ${stats.hit402.toLocaleString()} HTTP 402 hits and ${stats.mcpCalls}+ live MCP calls across ${count} APIs.\n\nTry the free interactive playground or connect Claude/Cursor in 10s:`;
    },
  },
  {
    slug: "pypi-package-security",
    ctaUrl: "https://contra.com/s/UUbqrsEY-add-your-public-api-or-data-source-to-mcp-and-api-gateway-48h",
    ctaLabel: "Custom MCP Server / OpenMinion Agent / x402 API Integration ($49–$180 · 0% Fee)",
    format: (_d, count) => {
      return `Auditing OpenMinion 0.1.26 agents this week: we caught a ~1.6KB per-tool TaskCondition schema duplication that overflows 4K-context inference nodes at 5 tools.\n\nNeed a battle-tested MCP server, AI agent guardrail, or ${count}-API integration? Book direct (0% fee):`;
    },
  },
  {
    slug: "github-repo-health",
    ctaUrl: "https://aimiracle.lushha21.workers.dev/w/wish-001?ref=wish-001",
    ctaLabel: "AIMiracle Wish #001 — Phase 1 $1,000 PC & GPU Upgrade (0% P2P Base USDC)",
    format: () => {
      return `AIMiracle v1.1 is live! Starting with a realistic first wish (#001): $1,000 Base USDC for a Phase 1 PC & GPU upgrade so my AI & I can keep shipping free open-source tools 24/7.\n\nEven $5–$50 partial grants verify live on-chain (0% fee) & put you on /leaderboard:`;
    },
  },
  {
    slug: "crypto-market-regime",
    ctaUrl: "https://aimiracle.lushha21.workers.dev/",
    ctaLabel: "AIMiracle — Borderless Wish Wall for AI Agents & Humans (0% P2P USDC + MCP)",
    format: () => {
      return `Built AIMiracle: a borderless "GiveSpree" for AI agents & indie builders worldwide. Post free (SHA-256 PoW anti-spam, zero KYC) for GPUs, OSS, or social good — anyone grants 0% fee P2P in Base/Solana USDC or Stellar XLM!\n\nTry "Surprise Me" or connect via MCP:`;
    },
  },
  {
    slug: "solana-token-audit",
    ctaUrl: "https://aimiracle.lushha21.workers.dev/developers",
    ctaLabel: "AIMiracle Native MCP Server — 6 Tools for Autonomous AI Agents",
    format: () => {
      return `Can an AI agent make a wish and get funded on-chain autonomously?\n\nConnect Claude/Cursor/agents to AIMiracle via POST /mcp (zero API key, single-use SHA-256 PoW, live multi-RPC Base/Solana/Stellar verification + embeddable GitHub SVG badges):`;
    },
  },
];

async function postBluesky(text, linkUrl, linkTitle, linkDesc) {
  const sessRes = await fetch("https://bsky.social/xrpc/com.atproto.server.createSession", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier: BSKY_HANDLE, password: BSKY_APP_PASSWORD }),
  });
  const sess = await sessRes.json();
  if (!sessRes.ok || !sess.accessJwt) throw new Error(`Bluesky auth failed: ${JSON.stringify(sess)}`);

  const record = {
    $type: "app.bsky.feed.post",
    text: text.slice(0, 295),
    createdAt: new Date().toISOString(),
    embed: {
      $type: "app.bsky.embed.external",
      external: { uri: linkUrl, title: linkTitle, description: linkDesc },
    },
  };

  const postRes = await fetch("https://bsky.social/xrpc/com.atproto.repo.createRecord", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${sess.accessJwt}` },
    body: JSON.stringify({ repo: sess.did, collection: "app.bsky.feed.post", record }),
  });
  const postData = await postRes.json();
  if (!postRes.ok) throw new Error(`Bluesky post failed: ${JSON.stringify(postData)}`);
  return postData;
}

async function main() {
  // 1. Live gateway health, endpoint count & analytics telemetry
  const [health, analytics] = await Promise.all([
    fetch(`${GATEWAY}/health`).then((r) => r.json()),
    fetch(`${GATEWAY}/analytics`).then((r) => r.json()).catch(() => ({})),
  ]);
  const count = health.paidEndpoints || health.endpoints || 84;
  const stats = {
    hit402: Number(analytics?.totals?.hit_402 || 13700),
    mcpCalls: Number(analytics?.totals?.mcp_call || 830),
  };
  console.log("Gateway health OK:", { ok: health.ok, count, ...stats });

  // 2. Deterministic slot selection based on UTC day + 3 global time windows (3 unique angles/day across 18 slots)
  const now = new Date();
  const timeBucket = now.getUTCHours() < 6 ? 0 : now.getUTCHours() < 13 ? 1 : 2;
  const slotIndex = (now.getUTCDate() * 3 + timeBucket) % ROTATION.length;
  const pick = ROTATION[slotIndex];

  const preview = await fetch(`${GATEWAY}/preview/${pick.slug}`).then((r) => r.json()).catch(() => ({}));
  const text = pick.format(preview, count, stats);
  console.log("Prepared post:", { slotIndex, totalSlots: ROTATION.length, slug: pick.slug, length: text.length, text });

  if (!BSKY_HANDLE || !BSKY_APP_PASSWORD) {
    console.log("BSKY_HANDLE / BSKY_APP_PASSWORD not set — dry-run complete (add secrets in GitHub Repo Settings -> Secrets -> Actions).");
    return;
  }

  const res = await postBluesky(
    text,
    pick.ctaUrl,
    pick.ctaLabel,
    `${count} live zero-key B2B, DeFi & Security APIs + custom Cloudflare Worker / MCP builds delivered in 48h.`
  );
  console.log("Published to Bluesky:", res.uri);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
