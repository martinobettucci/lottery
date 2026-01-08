# Simulation Install and Run Guide

This guide shows how to run the raffle simulation locally (blockchain + web UI).

## Prerequisites
- Node.js 18+ and npm
- Foundry (for `anvil` and `forge`)

## Local Quick Start (Anvil + Foundry + Next.js)

### 1) Start a local chain
```bash
anvil
```

### 2) Deploy the smart contract
```bash
cd blockchain
cp .env.example .env
make deploy
```
`make deploy` prints the deployed contract address. You will need it in the web app env.

### 3) Configure the web app environment
```bash
cd ../web-app
cp .env.example .env
```
Edit `web-app/.env` with:
- `NEXT_PUBLIC_RPC_URL` (match your `anvil` URL, usually `http://127.0.0.1:8545`)
- `NEXT_PUBLIC_CONTRACT_ADDRESS` (from the deploy step)
- `PRIVATE_KEY` (the deployer key, default `anvil` key works for local use)

### 4) Install dependencies and run the web app
```bash
npm install
npm run dev
```

### 5) Create a raffle (writes on-chain)
```bash
curl -X POST http://localhost:3000/api/raffle \
  -H "Content-Type: application/json" \
  -d @mock/raffleRequest.json
```
You can also open `web-app/mock/createRaffle.http` in VS Code and send it from the REST client.

### 6) Open the simulation
Use the same raffle name and participant IDs that were submitted in step 5.

Example URL (already URL-encoded):
```text
http://localhost:3000/?name=Raffle3&participants=%7B%22ed192842a2fc%22%3A%22Alice%22%2C%2297026271dcda%22%3A%22Bob%22%2C%22955807affbfd%22%3A%22Charlie%22%2C%22d7429a0bc1a6%22%3A%22David%22%2C%22d1c539b45af9%22%3A%22Eve%22%7D
```

Optional query param:
- `duration` (seconds) to override the default simulation length.

## Notes
- The `participants` query param is a URL-encoded JSON object mapping `participantId -> displayName`.
- The participant IDs must be 12-character hex strings and must match the IDs used when creating the raffle.
- If the page stays on the loading screen, check the browser console for missing env vars or contract errors.
