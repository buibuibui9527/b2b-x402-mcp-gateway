"""
CrewAI Custom Tool Example wrapping the B2B x402 Intelligence Gateway (Free Preview + Paid Full Feeds).
"""
import os
import requests

BASE_URL = "https://b2b-x402-gateway.lushha21.workers.dev"

def query_b2b_intelligence(slug: str, params: dict | None = None) -> dict:
    """Call any of 39 official B2B/DeFi/Security tools (uses X-API-Key if set, else free /preview)."""
    api_key = os.getenv("B2B_X402_API_KEY", "")
    if api_key:
        r = requests.get(f"{BASE_URL}/v1/{slug}", params=params or {}, headers={"X-API-Key": api_key}, timeout=20)
    else:
        r = requests.get(f"{BASE_URL}/preview/{slug}", params=params or {}, timeout=20)
    r.raise_for_status()
    return r.json()

if __name__ == "__main__":
    print(query_b2b_intelligence("domain-security-dns", {"domain": "github.com"}))
