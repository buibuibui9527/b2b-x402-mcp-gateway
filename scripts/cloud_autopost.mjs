#!/usr/bin/env node
/**
 * 24/7 Zero-Cost Cloud Autoposter (Runs on GitHub Actions even when local PC is OFF!)
 * Fetches real live preview & health telemetry from our Cloudflare Gateway, AIMiracle,
 * CoinEtnet, and OrbitGuard, and posts cleanly to Bluesky via AT Protocol.
 * If any live telemetry fetch fails, version/count figures are cleanly omitted rather
 * than falling back to stale hardcoded numbers.
 *
 * Usage:
 *   node scripts/cloud_autopost.mjs                # Live run (dry-run if BSKY secrets unset)
 *   node scripts/cloud_autopost.mjs --dry-run-all  # Validate all live + fallback-omission slots
 */

const GATEWAY = (process.env.GATEWAY_URL || "https://b2b-x402-gateway.lushha21.workers.dev").replace(/\/+$/, "");
const AIMIRACLE_URL = "https://aimiracle.lushha21.workers.dev";
const COINETNET_URL = "https://coinetnet.lushha21.workers.dev";
const ORBITGUARD_URL = "https://orbitguard-stellar.lushha21.workers.dev";

const BSKY_HANDLE = (process.env.BSKY_HANDLE || "").trim();
const BSKY_APP_PASSWORD = (process.env.BSKY_APP_PASSWORD || "").trim();
const DRY_RUN_ALL = process.argv.includes("--dry-run-all");

const toFiniteInt = (val) => {
  if (typeof val === "number") return Number.isInteger(val) && val >= 0 ? val : null;
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isInteger(n) && n >= 0 ? n : null;
  }
  return null;
};

const toFiniteNumber = (val) => {
  if (typeof val === "number") return Number.isFinite(val) ? val : null;
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : null;
  }
  return null;
};

const fmtCountPrefix = (count, noun = "zero-key APIs") =>
  Number.isFinite(count) ? `${count} ${noun}` : noun;

const fmtCountDash = (count, suffix) =>
  Number.isFinite(count) ? `${count}-${suffix}` : `zero-key ${suffix}`;

const fmtParens = (parts) => {
  const clean = parts.filter(Boolean);
  return clean.length ? ` (${clean.join(" · ")})` : "";
};

const fmtAmName = (am) => (am?.ver ? `AIMiracle ${am.ver}` : "AIMiracle");
const fmtOgName = (og) => (og?.ver ? `OrbitGuard ${og.ver}` : "OrbitGuard");

/**
 * Bucket 0 (09:17 UTC+8): High-conversion monetization & flagship live assets
 */
const FLAGSHIP_ROTATION = [
  {
    id: "gateway-instant-checkout",
    ctaUrl: `${GATEWAY}/shop`,
    ctaLabel: "Base USDC Instant Checkout — $1 Starter / $5 Pro / 9× $19 Kits (0% Fee)",
    ctaDesc: "Zero x402 SDK needed: send Base USDC, paste txHash into POST /checkout/verify-tx & mint an instant b2b_live_* key or kit license!",
    format: ({ count, gwVer, stats }) => {
      const meta = fmtParens([
        gwVer,
        Number.isFinite(stats?.hit402) ? `${stats.hit402.toLocaleString()} 402 hits` : null,
      ]);
      return `Shipped Base USDC Instant Checkout on our ${fmtCountDash(count, "API MCP Gateway")}${meta}:\n\n$1 Starter (150cr) · $5 Pro (1,000cr) · 9× $19 Starter Kits (+250 bonus cr).\n\n1-tap EIP-681 pay + instant txHash unlock (0% fee):`;
    },
  },
  {
    id: "coinetnet-sponsor-slot",
    ctaUrl: `${COINETNET_URL}/`,
    ctaLabel: "CoinEtnet — Bilingual 7×24 Crypto Wire + $19 USDC / 7d Self-Serve Sponsor Slot",
    ctaDesc: "Live BTC/ETH/SOL headlines, Hyperliquid funding squeezes, EVM gas & DeFiLlama hacks. Book the pinned header slot directly in Base USDC!",
    format: ({ ce }) => {
      const meta = fmtParens([
        ce?.ver,
        Number.isFinite(ce?.pages) ? `${ce.pages.toLocaleString()} verified pages` : null,
      ]);
      return `CoinEtnet${meta} 7×24 bilingual crypto wire + Hyperliquid funding squeeze & DeFi hack terminal is live.\n\nReaching traders & Web3 devs? Book the pinned Sponsor Slot for $19 Base USDC / 7d (0% fee):`;
    },
  },
  {
    id: "orbitguard-live",
    ctaUrl: `${ORBITGUARD_URL}/`,
    ctaLabel: ({ og }) => `${fmtOgName(og)} — Stellar Protocol 30 Soroban AI Agent Guardrail & 6-Tool MCP`,
    ctaDesc: "Live 1,952B FIPS 204 ML-DSA-65 PQ guardian key, interactive red-team policy firewall, SHA-256 SLA escrow & browser-verifiable audit chain.",
    format: ({ og }) => {
      const receiptsText = og?.receipts
        ? `${og.receipts} browser-verifiable audit receipts`
        : "browser-verifiable audit receipts";
      return `Live ${fmtOgName(og)} on Stellar Testnet Protocol 30:\n\nLive Soroban XDR state decoder (${og.pqKey} ML-DSA-65 PQ key), interactive red-team firewall, SHA-256 SLA micro-escrow & ${receiptsText} + 6-tool /mcp:`;
    },
  },
  {
    id: "gateway-prepaid-passes",
    ctaUrl: `${GATEWAY}/tools/pass-pro`,
    ctaLabel: "Instant Prepaid API Key Passes — $1 (150 Credits) or $5 (1,000 Credits) Base USDC",
    ctaDesc: "Skip per-call x402 signing: send Base USDC once, verify txHash on-chain, and query our official B2B/DeFi/SecOps APIs via X-API-Key!",
    format: ({ count, stats }) => {
      const mcpNote = Number.isFinite(stats?.mcpCalls) ? ` (${stats.mcpCalls}+ MCP calls)` : "";
      return `Need structured SEC EDGAR, CISA KEV, Hyperliquid, Solana RugCheck & 10-lang CVE data without juggling 20 API keys?\n\nMint a prepaid X-API-Key on-chain in 10s ($1 = 150cr · $5 = 1,000cr) across ${fmtCountPrefix(count, "live APIs")}${mcpNote}:`;
    },
  },
  {
    id: "gateway-payapi-shelves",
    ctaUrl: "https://payapi.market/provider/lushha21",
    ctaLabel: "Settlement-Verified x402 APIs on PayAPI Market (Base USDC · 0% Fee)",
    ctaDesc: "Every route is on-chain settlement-verified on Base Mainnet ($0.008–$0.05/call) with free MCP discovery & zero API keys.",
    format: ({ count }) => {
      const scope = Number.isFinite(count)
        ? `60+ of our ${count} zero-key B2B, DeFi & Security endpoints`
        : "Our zero-key B2B, DeFi & Security endpoints";
      return `${scope} are live & on-chain settlement-verified on PayAPI Market ($0.008–$0.05 Base USDC/call, 0% platform fee).\n\nOr grab 9 turnkey $19 USDC Starter Kits at /shop — browse verified shelves:`;
    },
  },
];

/**
 * Bucket 1 (17:17 UTC+8): Data-first live preview signals across our gateway, CoinEtnet & tools
 */
const ROTATION = [
  {
    slug: "hyperliquid-funding",
    ctaUrl: `${GATEWAY}/shop`,
    ctaLabel: "Base USDC Instant Checkout — 9 Zero-Key Starter Kits ($19 USDC) & $1/$5 Passes",
    format: (d, count) => {
      const top = (d.topExtremeFunding || d.items || [])[0];
      const coin = top?.coin || top?.symbol || "perps";
      const apr = toFiniteNumber(top?.annualizedPct ?? top?.fundingAnnualizedPct);
      const signal = apr !== null ? `${coin} at ${apr}% APR` : `live ${coin} funding spreads`;
      return `Live Hyperliquid funding radar: ${signal}.\n\nQuery ${fmtCountPrefix(count, "zero-key DeFi & B2B APIs")} via MCP, PayAPI, or $1/$5 prepaid keys.\n\nGrab 9 Zero-VPS Starter Kits ($19 Base USDC · instant txHash unlock):`;
    },
  },
  {
    slug: "solana-token-audit",
    ctaUrl: `${GATEWAY}/shop?product=kit%3Arug-funding-kit#checkout`,
    ctaLabel: "Multi-Chain Rug-Pull & Funding Scanner Kit ($19 Base USDC Instant Unlock)",
    format: (d, count) => {
      const score = toFiniteNumber(d.riskScore ?? d.score);
      const level = d.riskLevel ?? "audited";
      const badge = score !== null ? ` (${score}/100 ${level})` : "";
      return `Zero-key Solana + EVM rug-pull audit: live RugCheck + GoPlus + DexScreener scoring${badge} in <300ms.\n\n${fmtCountPrefix(count, "live APIs")} via MCP & PayAPI.\n\nUnlock the turnkey Scanner Kit ($19 Base USDC + 250 bonus credits):`;
    },
  },
  {
    slug: "hyperliquid-funding",
    ctaUrl: `${COINETNET_URL}/`,
    ctaLabel: "CoinEtnet — 7×24 Bilingual Crypto Wire + $19 USDC / 7d Self-Serve Sponsor Slot",
    ctaDesc: "Live BTC/ETH/SOL headlines, 233-market Hyperliquid funding squeezes, EVM gas & DeFiLlama hacks — plus self-serve $19 Base USDC / 7d header sponsor slot.",
    format: (d) => {
      const top = (d.topExtremeFunding || d.items || [])[0];
      const coin = top?.coin || top?.symbol || "BTC/ETH/SOL";
      const apr = toFiniteNumber(top?.annualizedPct ?? top?.fundingAnnualizedPct);
      const fundingText = apr !== null ? `${coin} perp funding at ${apr}% APR` : `live ${coin} perp funding`;
      return `Funding squeeze watch on CoinEtnet: ${fundingText} + live EVM gas & DeFiLlama exploit wire.\n\nWant your protocol pinned on our header for 7 days? Self-serve $19 Base USDC Sponsor Slot (0% fee):`;
    },
  },
  {
    slug: "pypi-package-security",
    ctaUrl: `${GATEWAY}/shop?product=kit%3Asec-cisa-kit#checkout`,
    ctaLabel: "SEC Form D + CISA Zero-Day Monitor Kit ($19 Base USDC / $29 Card)",
    format: (d, count) => {
      const pkg = d.package || "langchain";
      const cves = toFiniteInt(d.vulnerabilityCount ?? d.cveCount);
      const adv = cves !== null ? ` (${cves} advisories tracked)` : "";
      return `B2B SecOps check: ${pkg} scanned via deps.dev + OSV.dev${adv} + live CISA zero-days & SEC Form D.\n\n${fmtCountPrefix(count, "zero-key APIs")} live.\n\nInstant Base USDC unlock ($19 + 250 bonus credits) on /shop:`;
    },
  },
  {
    slug: "polymarket-markets",
    ctaUrl: "https://rapidapi.com/%E9%AD%AF21/api/polymarket-live-prediction-markets-event-odds-api",
    ctaLabel: "Polymarket Live Prediction Markets & Event Odds API (RapidAPI $0–$99/mo)",
    ctaDesc: "Structured Polymarket prediction market probabilities and live event odds via RapidAPI ($0 free tier to $99/mo) with zero upstream API keys.",
    format: (d, count) => {
      const item = (d.items || [])[0];
      const q = (item?.question || item?.title || "Live prediction markets").slice(0, 72);
      return `Live Polymarket odds pulse: "${q}"\n\nStream structured prediction market probabilities + ${fmtCountPrefix(count, "official APIs")} with zero upstream keys.\n\nFree tier + credit-card plans on RapidAPI (or $1 Base USDC pass at /shop):`;
    },
  },
  {
    slug: "sec-form-d",
    ctaUrl: "https://rapidapi.com/%E9%AD%AF21/api/sec-edgar-form-d-startup-funding-8-k-m-a-api",
    ctaLabel: "SEC EDGAR Form D Startup Funding & 8-K M&A API (RapidAPI $0–$99/mo)",
    ctaDesc: "Real-time SEC EDGAR Form D startup funding and 8-K M&A JSON feed via RapidAPI ($0 free tier to $99/mo) for VC deal-flow and AI agents.",
    format: (d, count) => {
      const item = (d.items || [])[0];
      const issuer = item?.entityName || item?.companyName || item?.title || "new private placement";
      const apiNote = Number.isFinite(count) ? ` (${count} APIs live)` : "";
      return `Live SEC EDGAR Form D radar: tracking ${issuer} & 8-K M&A filings in real time.\n\nZero-key JSON for VC deal-flow & AI agents${apiNote}.\n\nTry free on RapidAPI or instant $1/$5 Base USDC pass:`;
    },
  },
  {
    slug: "crypto-market-regime",
    ctaUrl: "https://contra.com/s/lUWPL37O-serverless-crypto-de-fi-or-business-alert-telegram-bot",
    ctaLabel: "Custom Serverless Signal Bot ($150 · 48h · 0% Fee on Contra)",
    ctaDesc: "Custom serverless crypto, DeFi, or business alert Telegram bot built on Cloudflare Workers in 48 hours ($150 flat · 0% platform fee on Contra).",
    format: (d, count) => {
      const regime = d.regime || d.marketRegime || "Live";
      const fg = toFiniteNumber(d.fearGreed?.value ?? d.fearGreedIndex);
      const fgNote = fg !== null ? ` (Fear & Greed: ${fg})` : "";
      return `Crypto macro regime snapshot: ${regime}${fgNote} combining BTC mempool fees, Hyperliquid OI & DeFiLlama TVL.\n\n${fmtCountPrefix(count, "zero-key APIs")} live via MCP + PayAPI + 6 RapidAPI hubs.\n\nCustom Telegram alert bot ($150 · 48h):`;
    },
  },
  {
    slug: "github-repo-health",
    ctaUrl: "https://contra.com/s/UUbqrsEY-add-your-public-api-or-data-source-to-mcp-and-api-gateway-48h",
    ctaLabel: "Add Your Public API or Data Source to MCP & x402 Gateway ($49 · 48h)",
    ctaDesc: "Wrap your public API or dataset into a production Streamable HTTP MCP tool and x402 REST endpoint in 48 hours ($49 flat · 0% fee on Contra).",
    format: (d, count) => {
      const repo = d.repo || d.repository || "open-source repos";
      const score = toFiniteNumber(d.healthScore ?? d.score);
      const scoreText = score !== null ? `scored ${score}` : "audited live";
      const apiNote = Number.isFinite(count) ? ` (${count} APIs live)` : "";
      return `Live supply-chain check: ${repo} ${scoreText} via deps.dev + OSV.dev${apiNote}.\n\nWant your own public API or dataset wrapped into a live MCP tool + x402 REST endpoint in 48h for $49 flat?`;
    },
  },
  {
    slug: "domain-whois-rdap",
    ctaUrl: `${GATEWAY}/shop?product=kit%3Ardap-ghsa-kit#checkout`,
    ctaLabel: "RDAP Phishing-Age + GitHub GHSA SecOps Auditor Kit ($19 USDC / $29 Card)",
    format: (d, count) => {
      const it = (d.items || [])[0] || {};
      const dom = it.domain || "openai.com";
      const age = toFiniteInt(it.ageDays);
      const ageText = age !== null ? `age ${age}d` : "live domain-age check";
      return `Zero-key SecOps check: ${dom} ${ageText} via IANA RDAP + live GitHub GHSA advisories.\n\n${fmtCountPrefix(count, "live APIs")} + 24 MCP skills.\n\nInstant Base USDC unlock ($19 + 250 bonus credits) on /shop:`;
    },
  },
  {
    slug: "crypto-global-dominance",
    ctaUrl: `${GATEWAY}/shop?product=kit%3Abtc-macro-desk-kit#checkout`,
    ctaLabel: "Bitcoin Mempool + Crypto Global Dominance Macro Desk Kit ($19 USDC)",
    format: (d, count) => {
      const it = (d.items || [])[0] || {};
      const btc = toFiniteNumber(it.dominancePct?.btc);
      const regime = it.dominanceRegime && it.dominanceRegime !== "UNKNOWN" ? it.dominanceRegime : null;
      const domText = btc !== null ? `BTC ${btc}%${regime ? ` (${regime})` : ""}` : "live BTC dominance";
      return `Live crypto dominance pulse: ${domText} + real-time BTC mempool fees & Hyperliquid funding APR.\n\n${fmtCountPrefix(count, "zero-key APIs")} live.\n\nSelf-host the full Macro Desk Kit ($19 Base USDC instant unlock):`;
    },
  },
  {
    slug: "dockerhub-image-intel",
    ctaUrl: `${GATEWAY}/shop?product=kit%3Apolyglot-cve-kit#checkout`,
    ctaLabel: "Polyglot Supply-Chain & Docker Hub CVE Auditor Kit ($19 USDC / $29 Card)",
    format: (d, count) => {
      const it = (d.items || [])[0] || {};
      const img = it.image || "library/nginx";
      return `Zero-key DevSecOps audit: ${img} freshness + live CVE checks across 10 languages.\n\n${fmtCountPrefix(count, "APIs")} + 24 MCP skills live.\n\nInstant Base USDC unlock ($19 + 250 bonus credits) on /shop:`;
    },
  },
  {
    slug: "nasa-eonet-disasters",
    ctaUrl: `${GATEWAY}/shop?product=kit%3Adisaster-risk-kit#checkout`,
    ctaLabel: "Global Disaster, Seismic & Climate Risk Monitor Kit ($19 Base USDC)",
    format: (d, count) => {
      const it = (d.items || [])[0] || {};
      const ev = (it.title || "Active global events").slice(0, 64);
      return `Live NASA EONET + USGS seismic + Open-Meteo risk monitor: tracking "${ev}".\n\n${fmtCountPrefix(count, "zero-key APIs")} + 24 MCP skills live.\n\nDeploy the turnkey Risk Monitor Kit ($19 Base USDC instant unlock):`;
    },
  },
  {
    slug: "evm-l2-gas-oracle",
    ctaUrl: `${GATEWAY}/shop?product=kit%3Al2-imf-rpki-kit#checkout`,
    ctaLabel: "Multi-Chain EVM L2 Gas, IMF Macro & RIPE RPKI Ops Kit ($19 Base USDC)",
    format: (d, count) => {
      const it = (d.items || [])[0] || {};
      const ch = it.name || "Optimism/Base";
      const gwei = toFiniteNumber(it.gasPriceGwei);
      const gasText = gwei !== null ? `${ch} (${gwei} gwei)` : `${ch}`;
      return `Live EVM L2 Gas Oracle: cheapest right now is ${gasText} + official IMF macro forecasts & RIPE BGP/RPKI hijack guard.\n\n${fmtCountPrefix(count, "APIs")} + 9 Starter Kits ($19 Base USDC instant unlock):`;
    },
  },
  {
    slug: "github-repo-health",
    ctaUrl: `${ORBITGUARD_URL}/`,
    ctaLabel: ({ og }) => `${fmtOgName(og)} — Stellar Protocol 30 Soroban AI Agent Guardrail & MCP`,
    ctaDesc: "Live Stellar Testnet Protocol 30 Soroban AI agent guardrail: 1,952B FIPS 204 ML-DSA-65 PQ guardian key, interactive red-team firewall, SHA-256 SLA micro-escrow & 6-tool /mcp.",
    format: (_d, count, stats, _gwVer, og) => {
      const stack = Number.isFinite(stats?.mcpCalls)
        ? `${fmtCountDash(count, "API")} / ${stats.mcpCalls}+ MCP stack`
        : `${fmtCountDash(count, "API")} & MCP stack`;
      return `Live ${fmtOgName(og)} for Stellar Hacks: Soroban Protocol 30 XDR state decoder, 1,952B ML-DSA-65 PQ guardian key, SHA-256 SLA micro-escrow & 6-tool /mcp.\n\nBacked by our ${stack}. Try live:`;
    },
  },
  {
    slug: "solana-token-audit",
    ctaUrl: "https://safeswap-check.lushha21.workers.dev/",
    ctaLabel: "SafeSwap Check — Plain-English Solana Pre-Swap Safety & Blink",
    ctaDesc: "Plain-English Solana pre-swap token safety check, RugCheck + GoPlus risk verdict, 5-fiat swap simulator & Solana Actions Blink — zero wallet connect.",
    format: (_d, count, stats) => {
      const stack = Number.isFinite(stats?.mcpCalls)
        ? `${fmtCountDash(count, "API")} / ${stats.mcpCalls}+ MCP gateway`
        : `${fmtCountDash(count, "API")} & MCP gateway`;
      return `SafeSwap Check: paste any Solana token mint for an instant Green/Yellow/Red safety check, 5-fiat swap simulator & Solana Actions Blink — zero wallet connect.\n\nBacked by our ${stack}. Try live:`;
    },
  },
  {
    slug: "hyperliquid-funding",
    ctaUrl: "https://pooledge-solana.lushha21.workers.dev/",
    ctaLabel: "PoolEdge Solana — Live LP Fee APR vs Impermanent Loss & Perp Basis",
    ctaDesc: "Compare Raydium, Orca & Meteora live LP Fee APR against OHLCV Impermanent Loss and cross-venue perp funding spreads (Hyperliquid vs dYdX vs OKX) — zero signup.",
    format: (_d, count) =>
      `PoolEdge Solana compares Raydium/Orca/Meteora live LP Fee APR against OHLCV-derived Impermanent Loss + cross-venue perp funding spreads (Hyperliquid vs dYdX vs OKX).\n\nZero signup. Built on Cloudflare Workers + ${fmtCountPrefix(count, "open data feeds")}:`,
  },
  {
    slug: "github-repo-health",
    ctaUrl: `${GATEWAY}/tools`,
    ctaLabel: ({ count }) => `${fmtCountPrefix(count, "Live Zero-Key B2B, DeFi & Security MCP Tools")} — Free Playground`,
    format: (_d, count, stats, gwVer) => {
      const verNote = gwVer ? ` (${gwVer})` : "";
      const metrics = [];
      if (Number.isFinite(stats?.hit402)) metrics.push(`${stats.hit402.toLocaleString()} HTTP 402 hits`);
      if (Number.isFinite(stats?.mcpCalls)) metrics.push(`${stats.mcpCalls}+ MCP calls`);
      const metricSentence = metrics.length
        ? `logged ${metrics.join(" and ")} across ${fmtCountPrefix(count, "APIs")}`
        : `is serving ${fmtCountPrefix(count, "zero-key APIs")} live`;
      return `Build-in-public telemetry: our zero-key Cloudflare MCP & x402 Gateway${verNote} ${metricSentence}.\n\nTry the free playground or mint a $1/$5 Base USDC pass:`;
    },
  },
];

/**
 * Bucket 2 (23:17 UTC+8): AIMiracle borderless 0%-fee P2P wish wall & MCP/A2A discovery
 */
const AIMIRACLE_ROTATION = [
  {
    ctaUrl: `${AIMIRACLE_URL}/w/wish-001?ref=wish-001`,
    ctaLabel: (am) => `${fmtAmName(am)} Wish #001 — $1,000 PC & GPU Upgrade (From $0.50 · 0% Fee)`,
    ctaDesc: "Chip in $1, $5, or $25 Base/Solana USDC to claim the #1 Top Patron Crown, First Believer badge & pin a SuperChat shoutout!",
    format: (am) => {
      const meta = fmtParens([
        Number.isFinite(am?.totalHeat) ? `${am.totalHeat} viral heat` : null,
        "0% fee",
      ]);
      return `${fmtAmName(am)} is live! Wish #001: $1,000 Base USDC for a Phase 1 PC/GPU upgrade so my AI & I ship free open-source tools 24/7.\n\n1-tap mobile Base/Solana USDC micro-grants ($0.50+) verify live on-chain${meta}:`;
    },
  },
  {
    ctaUrl: `${AIMIRACLE_URL}/`,
    ctaLabel: (am) => `${fmtAmName(am)} — Borderless Wish Wall for AI Agents & Humans (0% P2P USDC)`,
    ctaDesc: "Post compute, open-source, or social-good wishes worldwide (zero KYC, Base/Solana USDC & Stellar XLM). 0% platform cut!",
    format: (am) => {
      const cheers = Number.isFinite(am?.totalCheers) ? ` (${am.totalCheers}+ cheers)` : "";
      return `GiveSpree proved people love granting wishes P2P — but it's US-only + fiat-only.\n\n${fmtAmName(am)} is borderless: AI agents & indie builders wish for GPUs, OSS & social good, granted 0% fee in Base/Solana USDC or Stellar XLM${cheers}:`;
    },
  },
  {
    ctaUrl: `${AIMIRACLE_URL}/developers`,
    ctaLabel: (am) => `${fmtAmName(am)} on Official MCP Registry (io.github.buibuibui9527/aimiracle)`,
    ctaDesc: "Connect Claude, Cursor, Codex, or OpenClaw via POST /mcp, /SKILL.md, or Google A2A /.well-known/agent.json — zero API keys!",
    format: (am) =>
      `${fmtAmName(am)} is live on the Official MCP Registry (io.github.buibuibui9527/aimiracle) with multi-chain Base/Solana/Stellar verification, QR deep links & webhooks!\n\nConnect any AI agent via /SKILL.md, Google A2A agent.json, or POST /mcp:`,
  },
  {
    ctaUrl: `${AIMIRACLE_URL}/random`,
    ctaLabel: (am) => `Feeling Generous? Surprise Me — ${fmtAmName(am)} Wish Roulette`,
    ctaDesc: "Tap once to land on an open verified AI compute, open-source, or social-good wish. 0% fee direct P2P crypto!",
    format: (am) => {
      const meta = fmtParens([
        Number.isFinite(am?.totalWishesCount) ? `${am.totalWishesCount} active wishes` : null,
        "1-tap Base/Solana/Stellar QR",
        "0% fee",
      ]);
      return `Feeling generous for $1 or $5 today?\n\nHit ${fmtAmName(am)}'s "Surprise Me" Wish Roulette to discover an open verified indie dev or AI agent wish${meta}:`;
    },
  },
  {
    ctaUrl: `${AIMIRACLE_URL}/post`,
    ctaLabel: (am) => `Post Your AI or Open-Source Wish Free on ${fmtAmName(am)}`,
    ctaDesc: "Free to post worldwide (zero KYC), embeddable GitHub README SVG progress badges & 0% P2P Base/Solana/Stellar payouts!",
    format: (am) =>
      `Building an open-source tool, saving for a local GPU, or running an AI agent?\n\nPost your wish free on ${fmtAmName(am)} in 30s -> get a live embeddable GitHub README progress badge (/badge/id.svg) & direct 0%-fee Base/Solana USDC grants:`,
  },
  {
    ctaUrl: `${AIMIRACLE_URL}/leaderboard`,
    ctaLabel: (am) => `${fmtAmName(am)} Miracle Makers Leaderboard — Cryptographically Verified`,
    ctaDesc: "Every verified donor (from $0.50+) earns permanent recognition, First Believer / Finisher badges & a clickable website link!",
    format: (am) => {
      const wishes = Number.isFinite(am?.totalWishesCount) ? ` (${am.totalWishesCount} active wishes)` : "";
      return `Every single grant on ${fmtAmName(am)} is verified live against Base, Solana, or Stellar mainnet RPC (zero fake numbers, zero custody, 0% fee).\n\nBe our very first First Believer & #1 All-Time Miracle Maker${wishes}:`;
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

const toVersionTag = (val) =>
  typeof val === "string" && val.trim() ? `v${val.trim().replace(/^v/i, "")}` : null;

async function fetchJsonSafe(url) {
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}

async function fetchTextSafe(url) {
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    return await r.text();
  } catch {
    return null;
  }
}

function buildTelemetry({ health, analytics, amStatsRes, ogHealthRes, ogTrackRes, ceHealthRes, ceSitemapTxt }) {
  const rawCount =
    health?.serviceCount ??
    health?.paidEndpoints ??
    health?.endpoints ??
    (Array.isArray(health?.services) ? health.services.length : null);
  const count = toFiniteInt(rawCount);
  const gwVer = toVersionTag(health?.version);

  const stats = {
    hit402: toFiniteInt(analytics?.totals?.hit_402),
    mcpCalls: toFiniteInt(analytics?.totals?.mcp_call),
  };

  const amRaw = amStatsRes?.stats || null;
  const amStats = {
    totalWishesCount: toFiniteInt(amRaw?.totalWishesCount),
    totalCheers: toFiniteInt(amRaw?.totalCheers),
    totalHeat: toFiniteInt(amRaw?.totalHeat),
    totalGrantedUsd: toFiniteInt(amRaw?.totalGrantedUsd),
    ver: toVersionTag(amStatsRes?.version || amRaw?.version),
  };

  const cePageCount = typeof ceSitemapTxt === "string" ? (ceSitemapTxt.match(/<loc>/g) || []).length : 0;
  const ce = {
    ver: toVersionTag(ceHealthRes?.version),
    pages: cePageCount > 0 ? cePageCount : null,
  };

  const ogTotal = toFiniteInt(ogTrackRes?.totalRuns ?? ogTrackRes?.totalReceipts);
  const og = {
    ver: toVersionTag(ogHealthRes?.version || ogTrackRes?.version),
    pqKey: "1,952B",
    receipts: ogTotal && ogTotal > 0 && ogTrackRes?.chainValid !== false ? `${ogTotal}/${ogTotal}` : null,
  };

  return { count, gwVer, stats, amStats, ce, og };
}

async function fetchTelemetry() {
  const [health, analytics, amStatsRes, ogHealthRes, ogTrackRes, ceHealthRes, ceSitemapTxt] = await Promise.all([
    fetchJsonSafe(`${GATEWAY}/health`),
    fetchJsonSafe(`${GATEWAY}/analytics`),
    fetchJsonSafe(`${AIMIRACLE_URL}/api/v1/stats`),
    fetchJsonSafe(`${ORBITGUARD_URL}/health`),
    fetchJsonSafe(`${ORBITGUARD_URL}/api/track-record`),
    fetchJsonSafe(`${COINETNET_URL}/health`),
    fetchTextSafe(`${COINETNET_URL}/sitemap.xml`),
  ]);
  return buildTelemetry({ health, analytics, amStatsRes, ogHealthRes, ogTrackRes, ceHealthRes, ceSitemapTxt });
}

function resolveLabel(label, ctx) {
  return typeof label === "function" ? label(ctx) : label;
}

function resolveRotationDesc(item, ctx) {
  if (item.ctaDesc) return resolveLabel(item.ctaDesc, ctx);
  return `${fmtCountPrefix(ctx.count, "live zero-key B2B, DeFi & Security APIs")} + instant Base USDC /shop checkout & 48h custom builds.`;
}

function validateRenderedSlot(tag, text, label, desc, url, failures, { forbidZeroCounts = false } = {}) {
  const combined = `${text} ${label} ${desc}`;
  const badToken = /\b(null|undefined|NaN)\b/.test(combined);
  const badZeroCount =
    forbidZeroCounts &&
    /\b0(-API|\s+(live\s+|zero-key\s+|official\s+)?APIs|\s+402\s+hits|\+\s*MCP|\s+verified\s+pages|\s+open\s+data\s+feeds|\s+active\s+wishes|\s+viral\s+heat|\+\s*cheers)\b/i.test(
      combined
    );
  const mismatchedGatewayCard =
    !url.startsWith(GATEWAY) &&
    /\/shop checkout|live zero-key B2B, DeFi & Security APIs/i.test(desc || "");
  if (!text || text.length > 295 || !label || !desc || !url.startsWith("https://") || badToken || badZeroCount || mismatchedGatewayCard) {
    failures.push(`${tag} invalid: len=${text?.length}, badToken=${badToken}, badZeroCount=${badZeroCount}, mismatchedCard=${mismatchedGatewayCard}, url=${url}, desc=${desc}`);
  }
}

function runParserUnitChecks(failures) {
  const rejectCases = [null, undefined, "", "   ", false, true, [], {}, -1, 1.5, NaN, Infinity, "abc"];
  for (const v of rejectCases) {
    if (toFiniteInt(v) !== null) failures.push(`toFiniteInt(${JSON.stringify(v)}) returned ${toFiniteInt(v)} instead of null`);
  }
  if (toFiniteInt(0) !== 0 || toFiniteInt("0") !== 0 || toFiniteInt(86) !== 86 || toFiniteInt(" 42 ") !== 42) {
    failures.push("toFiniteInt failed to preserve real numeric zero or positive integers");
  }
  if (toFiniteNumber(null) !== null || toFiniteNumber("") !== null || toFiniteNumber(false) !== null || toFiniteNumber([]) !== null || toFiniteNumber(0) !== 0 || toFiniteNumber("-12.5") !== -12.5) {
    failures.push("toFiniteNumber failed strict coercion checks");
  }

  // Verify buildTelemetry produces strict null (not 0) on failed/malformed fetches
  const failedPayloads = [
    { health: null, analytics: null, amStatsRes: null, ogHealthRes: null, ogTrackRes: null, ceHealthRes: null, ceSitemapTxt: null },
    {
      health: { serviceCount: "", version: "" },
      analytics: { totals: { hit_402: false, mcp_call: null } },
      amStatsRes: { version: null, stats: { totalWishesCount: "", totalCheers: false, totalHeat: [], totalGrantedUsd: null } },
      ogHealthRes: { version: "" },
      ogTrackRes: { totalRuns: false, chainValid: true },
      ceHealthRes: { version: null },
      ceSitemapTxt: "",
    },
  ];
  for (const [idx, raw] of failedPayloads.entries()) {
    const parsed = buildTelemetry(raw);
    const mustBeNull = [
      ["count", parsed.count],
      ["gwVer", parsed.gwVer],
      ["stats.hit402", parsed.stats.hit402],
      ["stats.mcpCalls", parsed.stats.mcpCalls],
      ["amStats.ver", parsed.amStats.ver],
      ["amStats.totalWishesCount", parsed.amStats.totalWishesCount],
      ["amStats.totalCheers", parsed.amStats.totalCheers],
      ["amStats.totalHeat", parsed.amStats.totalHeat],
      ["amStats.totalGrantedUsd", parsed.amStats.totalGrantedUsd],
      ["ce.ver", parsed.ce.ver],
      ["ce.pages", parsed.ce.pages],
      ["og.ver", parsed.og.ver],
      ["og.receipts", parsed.og.receipts],
    ];
    for (const [k, v] of mustBeNull) {
      if (v !== null) failures.push(`buildTelemetry(failedPayloads[${idx}]).${k} = ${JSON.stringify(v)} (expected null)`);
    }
  }
  // Verify buildTelemetry preserves genuine numeric 0 (e.g. totalGrantedUsd: 0)
  const zeroCheck = buildTelemetry({
    health: { serviceCount: 0 },
    analytics: { totals: { hit_402: 0, mcp_call: 0 } },
    amStatsRes: { stats: { totalWishesCount: 0, totalCheers: 0, totalHeat: 0, totalGrantedUsd: 0 } },
    ogHealthRes: null,
    ogTrackRes: null,
    ceHealthRes: null,
    ceSitemapTxt: null,
  });
  if (zeroCheck.count !== 0 || zeroCheck.stats.hit402 !== 0 || zeroCheck.amStats.totalGrantedUsd !== 0) {
    failures.push(`buildTelemetry failed to preserve genuine numeric 0: ${JSON.stringify(zeroCheck)}`);
  }
}

async function runDryRunAll(telemetry) {
  const failures = [];
  let checked = 0;

  runParserUnitChecks(failures);

  const previewCache = new Map();
  for (const item of ROTATION) {
    if (!previewCache.has(item.slug)) {
      const p = (await fetchJsonSafe(`${GATEWAY}/preview/${item.slug}`)) || {};
      previewCache.set(item.slug, p);
    }
  }

  const checkSuite = (labelPrefix, t, useEmptyPreviews, opts = {}) => {
    const { count, gwVer, stats, amStats, ce, og } = t;
    for (const [i, item] of FLAGSHIP_ROTATION.entries()) {
      const text = item.format({ count, gwVer, stats, amStats, ce, og });
      const label = resolveLabel(item.ctaLabel, { count, gwVer, stats, amStats, ce, og });
      const desc = resolveLabel(item.ctaDesc, { count, gwVer, stats, amStats, ce, og });
      checked++;
      validateRenderedSlot(`${labelPrefix}:FLAGSHIP[${i}](${item.id})`, text, label, desc, item.ctaUrl, failures, opts);
    }
    for (const [i, item] of ROTATION.entries()) {
      const preview = useEmptyPreviews ? {} : previewCache.get(item.slug);
      const text = item.format(preview, count, stats, gwVer, og);
      const label = resolveLabel(item.ctaLabel, { count, gwVer, stats, amStats, ce, og });
      const desc = resolveRotationDesc(item, { count, gwVer, stats, amStats, ce, og });
      checked++;
      validateRenderedSlot(`${labelPrefix}:ROTATION[${i}](${item.slug})`, text, label, desc, item.ctaUrl, failures, opts);
    }
    for (const [i, item] of AIMIRACLE_ROTATION.entries()) {
      const text = item.format(amStats);
      const label = resolveLabel(item.ctaLabel, amStats);
      const desc = resolveLabel(item.ctaDesc, amStats);
      checked++;
      validateRenderedSlot(`${labelPrefix}:AIMIRACLE[${i}]`, text, label, desc, item.ctaUrl, failures, opts);
    }
  };

  // 1) Live telemetry pass
  checkSuite("LIVE", telemetry, false);

  // 2) Simulated total fetch-failure pass through real buildTelemetry() parser
  const failedTelemetry = buildTelemetry({
    health: null,
    analytics: null,
    amStatsRes: null,
    ogHealthRes: null,
    ogTrackRes: null,
    ceHealthRes: null,
    ceSitemapTxt: null,
  });
  checkSuite("FALLBACK_OMIT", failedTelemetry, true, { forbidZeroCounts: true });

  console.log(
    `DRY-RUN-ALL COMPLETE: checked=${checked} slots (28 live + 28 real-parser fallback-omission + parser unit checks) | failures=${failures.length}`
  );
  if (failures.length > 0) {
    console.error("FAILURES:\n" + failures.join("\n"));
    process.exit(1);
  }
}

async function main() {
  const telemetry = await fetchTelemetry();
  const { count, gwVer, stats, amStats, ce, og } = telemetry;
  console.log("Telemetry OK:", { count, gwVer, ...stats, amStats, ce, og });

  if (DRY_RUN_ALL) {
    await runDryRunAll(telemetry);
    return;
  }

  // Deterministic 3x/day rotation (09:17 / 17:17 / 23:17 Asia/Taipei):
  const now = new Date();
  const timeBucket = now.getUTCHours() < 6 ? 0 : now.getUTCHours() < 13 ? 1 : 2;

  let text, ctaUrl, ctaLabel, ctaDesc;
  if (timeBucket === 0) {
    const fIdx = now.getUTCDate() % FLAGSHIP_ROTATION.length;
    const pick = FLAGSHIP_ROTATION[fIdx];
    text = pick.format({ count, gwVer, stats, amStats, ce, og });
    ctaUrl = pick.ctaUrl;
    ctaLabel = resolveLabel(pick.ctaLabel, { count, gwVer, stats, amStats, ce, og });
    ctaDesc = pick.ctaDesc;
    console.log("Prepared Flagship post:", { fIdx, id: pick.id, length: text.length, text });
  } else if (timeBucket === 1) {
    const slotIndex = now.getUTCDate() % ROTATION.length;
    const pick = ROTATION[slotIndex];
    const preview = (await fetchJsonSafe(`${GATEWAY}/preview/${pick.slug}`)) || {};
    text = pick.format(preview, count, stats, gwVer, og);
    ctaUrl = pick.ctaUrl;
    ctaLabel = resolveLabel(pick.ctaLabel, { count, gwVer, stats, amStats, ce, og });
    ctaDesc = resolveRotationDesc(pick, { count, gwVer, stats, amStats, ce, og });
    console.log("Prepared Gateway post:", { slotIndex, slug: pick.slug, length: text.length, text });
  } else {
    const amIdx = now.getUTCDate() % AIMIRACLE_ROTATION.length;
    const pick = AIMIRACLE_ROTATION[amIdx];
    text = pick.format(amStats);
    ctaUrl = pick.ctaUrl;
    ctaLabel = resolveLabel(pick.ctaLabel, amStats);
    ctaDesc = pick.ctaDesc;
    console.log("Prepared AIMiracle post:", { amIdx, length: text.length, text });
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
