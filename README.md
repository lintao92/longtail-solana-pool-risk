# LongTail — Solana Pool Risk & LP Planner

Built for the Superteam × CoinGecko **Long Tail** hackathon (Trading & Financial Markets track).

Long-tail Solana pools advertise huge APRs on thin liquidity. LongTail scores every
trending/new Solana pool on reserve depth, volume churn, volatility and pool age into a
LOW / MEDIUM / HIGH / EXTREME risk tier, then lets you plan an LP position (range,
estimated fees, impermanent loss at ±50%) before committing capital.

![Dashboard](screenshots/1-dashboard.png)
![LP planner](screenshots/2-planner.png)

## Run

```bash
cp .env.example .env   # add your CoinGecko Analyst/Pro key
COINGECKO_PRO_API_KEY=your_key npm start
# http://localhost:4173
```

No dependencies. Node 18+. Without a key the app serves a labeled snapshot of real
CoinGecko data captured 2026-12-10, so the demo never renders empty.

## CoinGecko usage

Server-side only (`server.js`, key from `COINGECKO_PRO_API_KEY`, header `x-cg-pro-api-key`,
base `https://pro-api.coingecko.com/api/v3`), cached 60s:

- `GET /onchain/networks/solana/trending_pools?include=base_token,quote_token,dex`
- `GET /onchain/networks/solana/new_pools?include=base_token,quote_token,dex`

Fields used: reserve_in_usd, volume_usd, price_change_percentage, transactions,
pool_created_at, base_token_price_usd, fdv_usd. Attribution in the page footer:
"Market & onchain data powered by CoinGecko API".

## Solana usage

- All pools are Solana DEX pools (Raydium / Orca / Meteora / PumpSwap etc. via CoinGecko onchain).
- Read-only wallet connect via injected `window.solana` (Phantom-compatible), never signs.
- SOL balance via Solana mainnet JSON-RPC `getBalance` (also for a pasted address).

## Risk model

Score 0–100 (higher = riskier): liquidity depth 35 · volume/liquidity churn 25 ·
|Δ1h| + |Δ6h| volatility 25 · pool age 15. Tiers: <35 LOW, <55 MEDIUM, <75 HIGH, else EXTREME.
IL uses 2√r/(1+r)−1 vs holding. Screening aid only, not financial advice.
