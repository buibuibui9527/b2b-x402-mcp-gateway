"""
RapidAPI Credit-Card Subscription Quickstart (No Crypto Wallet Required).
Subscribe Free ($0), Pro ($9), Ultra ($29), or Mega ($99) at:
https://rapidapi.com/%E9%AD%AF21/api/b2b-x402-intelligence-gateway
"""
import os
import requests

RAPIDAPI_KEY = os.environ["RAPIDAPI_KEY"]
HOST = "b2b-x402-intelligence-gateway.p.rapidapi.com"

res = requests.get(
    f"https://{HOST}/v1/coingecko-trending",
    headers={
        "x-rapidapi-key": RAPIDAPI_KEY,
        "x-rapidapi-host": HOST,
    },
    timeout=20,
)
res.raise_for_status()
print(res.json())
