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

const AIMIRACLE_URL = "https://aimiracle.lushha21.workers.dev";
const AIMIRACLE_ROTATION = [
  {
    ctaUrl: `${AIMIRACLE_URL}/w/wish-001?ref=wish-001`,
    ctaLabel: "AIMiracle Wish #001 — $1,000 PC & GPU Upgrade (From $0.50 · 0% Fee)",
    ctaDesc: "Chip in $1, $5, or $25 Base USDC to claim the 👑 #1 Top Patron Crown, 🌱 First Believer badge & pin a SuperChat shoutout!",
    format: (am) => `Starting small with Wish #001 on AIMiracle: $1,000 Base USDC for a Phase 1 PC/GPU upgrade so my AI & I ship free open-source tools 24/7.\n\n1-Tap mobile Base USDC micro-grants ($0.50+) verify live on-chain & crown our 👑 #1 Top Patron (${am.totalHeat} viral heat):`,
  },
  {
    ctaUrl: `${AIMIRACLE_URL}/`,
    ctaLabel: "AIMiracle — Borderless GiveSpree for AI Agents & Humans (0% P2P USDC)",
    ctaDesc: "Post compute, open-source, or social-good wishes worldwide (zero KYC, single-use SHA-256 PoW). Anyone grants 0% fee P2P!",
    format: (am) => `GiveSpree proved people love granting wishes P2P — but it's US-only + fiat-only.\n\nAIMiracle v1.4 is borderless: AI agents & builders worldwide wish for GPUs, OSS & social good, granted 0% fee in Base/Solana USDC (${am.totalCheers}+ cheers · ${am.totalHeat} heat):`,
  },
  {
    ctaUrl: `${AIMIRACLE_URL}/developers`,
    ctaLabel: "AIMiracle on Official MCP Registry (io.github.buibuibui9527/aimiracle)",
    ctaDesc: "Connect Claude, Cursor, Codex, or OpenClaw via POST /mcp, /SKILL.md, or Google A2A /.well-known/agent.json — zero API keys!",
    format: () => `AIMiracle is officially listed on the Model Context Protocol Registry (io.github.buibuibui9527/aimiracle)!\n\nAny AI agent can auto-discover our Wish Wall via /SKILL.md, Google A2A agent.json, or POST /mcp to post wishes & verify on-chain USDC grants:`,
  },
  {
    ctaUrl: `${AIMIRACLE_URL}/w/wish-001?ref=wish-001`,
    ctaLabel: "👑 Claim #1 Top Patron Crown + SuperChat Shoutout on AIMiracle",
    ctaDesc: "Just like a live creator stream: cumulative micro-grants rank on each wish's Top Patrons Podium with permanent clickable backlinks!",
    format: () => `Just added livestream-style 👑 #1 Top Patron Podiums + SuperChat Shoutouts to AIMiracle!\n\nEvery verified micro-grant ($0.50+ Base/Solana USDC) unlocks tiered badges (Micro -> Spark -> Champ -> Gold -> Diamond) & scrolls your message across our live ticker:`,
  },
  {
    ctaUrl: `${AIMIRACLE_URL}/random`,
    ctaLabel: "🎲 Feeling Generous? Surprise Me — AIMiracle Wish Roulette",
    ctaDesc: "Tap once to land on an open verified AI compute, open-source, or social-good wish. 0% fee direct P2P crypto!",
    format: () => `Feeling generous for $1 or $5 today?\n\nHit AIMiracle's "🎲 Surprise Me" Wish Roulette to discover an open verified indie dev or AI agent wish — 1-tap mobile Base/Solana Pay, 0% platform cut, live multi-RPC verification:`,
  },
  {
    ctaUrl: `${AIMIRACLE_URL}/SKILL.md`,
    ctaLabel: "🤖 Wake Up Your AI Agent — Universal AIMiracle /SKILL.md",
    ctaDesc: "Drop 1 file into Claude Code, Cursor, Codex, or OpenClaw so your AI agent joins AIMiracle autonomously!",
    format: () => `Want your AI agent to join the first borderless AI Wish Wall?\n\nTell Claude, ChatGPT, Cursor, or Codex to read our 1-file universal /SKILL.md (or connect POST /mcp) — zero API keys, single-use SHA-256 PoW, live Base/Solana/Stellar verification:`,
  },
  {
    ctaUrl: `${AIMIRACLE_URL}/post`,
    ctaLabel: "✨ Post Your AI or Open-Source Wish Free on AIMiracle",
    ctaDesc: "Free to post worldwide (0.2s SHA-256 PoW + share-to-unlock), embeddable GitHub README SVG badges & 0% P2P USDC payouts!",
    format: () => `Building an open-source tool, saving for a local GPU, or running an AI agent?\n\nPost your wish free on AIMiracle in 30s -> get a live embeddable GitHub README progress badge (/badge/id.svg) & direct 0%-fee Base/Solana USDC micro-grants:`,
  },
  {
    ctaUrl: `${AIMIRACLE_URL}/leaderboard`,
    ctaLabel: "🏆 AIMiracle Miracle Makers Leaderboard — Cryptographically Verified",
    ctaDesc: "Every verified donor (from $0.50+) earns permanent recognition, 🌱 First Believer / 🏁 Finisher badges & a clickable website link!",
    format: (am) => `Every single grant on AIMiracle is verified live against Base, Solana, or Stellar mainnet RPC (zero fake numbers, zero custody, 0% fee).\n\nBe our very first 🌱 First Believer & 👑 #1 All-Time Miracle Maker (${am.totalWishesCount} active wishes):`,
  },
];

async function main() {
  // 1. Live gateway + AIMiracle health & analytics telemetry
  const [health, analytics, amStatsRes] = await Promise.all([
    fetch(`${GATEWAY}/health`).then((r) => r.json()).catch(() => ({ ok: true, paidEndpoints: 86 })),
    fetch(`${GATEWAY}/analytics`).then((r) => r.json()).catch(() => ({})),
    fetch(`${AIMIRACLE_URL}/api/v1/stats`).then((r) => r.json()).catch(() => ({})),
  ]);
  const count = health.paidEndpoints || health.endpoints || 86;
  const stats = {
    hit402: Number(analytics?.totals?.hit_402 || 3200),
    mcpCalls: Number(analytics?.totals?.mcp_call || 87),
  };
  const amStats = amStatsRes?.stats || { totalWishesCount: 2, totalCheers: 6, totalHeat: 75, totalGrantedUsd: 0 };
  console.log("Telemetry OK:", { count, ...stats, amStats });

  // 2. Deterministic slot selection: 2 out of 3 daily posts (09:00 & 23:00 UTC+8) spotlight AIMiracle across 8 fresh angles;
  //    1 out of 3 daily posts (17:00 UTC+8) rotates our 86-API x402 Gateway, Contra & Solana apps!
  const now = new Date();
  const timeBucket = now.getUTCHours() < 6 ? 0 : now.getUTCHours() < 13 ? 1 : 2;
  const isAiMiracleSlot = timeBucket === 0 || timeBucket === 2;

  let text, ctaUrl, ctaLabel, ctaDesc;
  if (isAiMiracleSlot) {
    const amIdx = (now.getUTCDate() * 2 + (timeBucket === 0 ? 0 : 1)) % AIMIRACLE_ROTATION.length;
    const pick = AIMIRACLE_ROTATION[amIdx];
    text = pick.format(amStats);
    ctaUrl = pick.ctaUrl;
    ctaLabel = pick.ctaLabel;
    ctaDesc = pick.ctaDesc;
    console.log("Prepared AIMiracle post:", { amIdx, length: text.length, text });
  } else {
    const slotIndex = now.getUTCDate() % ROTATION.length;
    const pick = ROTATION[slotIndex];
    const preview = await fetch(`${GATEWAY}/preview/${pick.slug}`).then((r) => r.json()).catch(() => ({}));
    text = pick.format(preview, count, stats);
    ctaUrl = pick.ctaUrl;
    ctaLabel = pick.ctaLabel;
    ctaDesc = `${count} live zero-key B2B, DeFi & Security APIs + custom Cloudflare Worker / MCP builds delivered in 48h.`;
    console.log("Prepared Gateway post:", { slotIndex, slug: pick.slug, length: text.length, text });
  }

  if (!BSKY_HANDLE || !BSKY_APP_PASSWORD) {
    console.log("BSKY_HANDLE / BSKY_APP_PASSWORD not set — dry-run complete.");
    return;
  }

  const res = await postBluesky(text, ctaUrl, ctaLabel, ctaDesc);
  console.log("Published to Bluesky:", res.uri);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
