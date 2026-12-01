/**
 * Quickstart: Query 39 Official B2B, DeFi & Security APIs via x402 Base USDC or Prepaid API Key.
 * Works with Coinbase AgentKit, x402-fetch, or any Node 18+ AI Agent.
 */
const BASE = "https://b2b-x402-gateway.lushha21.workers.dev";

// 1) Free live preview (zero signup, HTTP 200)
const preview = await fetch(`${BASE}/preview/hyperliquid-funding?coin=BTC`).then((r) => r.json());
console.log("Free preview:", preview.items?.[0]);

// 2) Paid full dataset with Prepaid API Key (minted via GET /v1/pass-starter or /v1/pass-pro)
const apiKey = process.env.B2B_X402_API_KEY;
if (apiKey) {
  const report = await fetch(`${BASE}/v1/report-token-risk?token=SOL`, {
    headers: { "X-API-Key": apiKey },
  }).then((r) => r.json());
  console.log("360 Token Risk Report:", report.items?.[0]?.succeededSources, "sources");
} else {
  // 3) Inspect x402 v2 payment challenge (compatible with @x402/fetch & Coinbase AgentKit)
  const challenge = await fetch(`${BASE}/v1/token-security-audit?chainId=8453&address=0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`);
  console.log("HTTP Status:", challenge.status, "PAYMENT-REQUIRED present:", Boolean(challenge.headers.get("PAYMENT-REQUIRED")));
}
