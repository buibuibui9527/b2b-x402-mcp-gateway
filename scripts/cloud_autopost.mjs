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
  // 1. Live gateway health & endpoint count
  const health = await fetch(`${GATEWAY}/health`).then((r) => r.json());
  const count = health.paidEndpoints || health.endpoints || 53;
  console.log("Gateway health OK:", { ok: health.ok, count });

  // 2. Deterministic slot selection based on UTC day + hour (2 unique angles/day)
  const now = new Date();
  const slotIndex = (now.getUTCDate() * 2 + (now.getUTCHours() >= 12 ? 1 : 0)) % ROTATION.length;
  const pick = ROTATION[slotIndex];

  const preview = await fetch(`${GATEWAY}/preview/${pick.slug}`).then((r) => r.json());
  const text = pick.format(preview, count);
  console.log("Prepared post:", { slug: pick.slug, length: text.length, text });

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
