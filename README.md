# THoBoCoin (THB) Wallet

**Current state:** BNB Smart Chain Testnet only. This is not a commercial or mainnet release.

The supported wallet interface is `site/index.html`. The Vercel project is configured to serve the `site/` directory.

- **Network:** BNB Smart Chain Testnet, chain ID `97`
- **Token contract:** `0xaf2f749ea89b3aa9a2d2028dba4004cb3c615628`
- **Verified contract source:** [BscScan testnet source](https://testnet.bscscan.com/address/0xaf2f749ea89b3aa9a2d2028dba4004cb3c615628#code)

## Wallet functions

- Connect a self-custody browser wallet.
- Read the connected address's THB balance.
- Send THB and wait for transaction confirmation.
- Display the receiving address and copy it.
- Request that the wallet add THB as a token.
- Open the connected address's on-chain transaction history on BscScan.

The wallet does not receive or store private keys or recovery phrases. Transactions are signed by the user's wallet provider.

## Important boundaries

- Testnet THB has no monetary value.
- This wallet is **not connected** to the Digital Mall database balance. The two balances are separate.
- Transaction history opens on BscScan; the wallet does not currently provide an in-app transaction list.
- The wallet interface does not offer staking, burning, or vesting controls.
- No THB sale, exchange, paid signal, or mainnet launch is authorized before written legal classification.
- The required two-phone send/receive acceptance test has not yet been completed.

## Security status

A deployment private key and API credentials were previously exposed in repository history. The current working branch removes the hardcoded deployment key from the Hardhat configuration, but that does **not** rotate the exposed key or erase Git history.

Still outstanding: replacement wallet creation, migration of the old wallet's assets and ownership where possible, API-key rotation, and a documented decision on Git-history cleanup. Never put a private key or recovery phrase in GitHub, this repository, or ChatGPT.

## Development and checks

```bash
npm install
npm test
npm run test:wallet
npm run build
npm run dev
```

- `npm test` runs the local contract tests.
- `npm run test:wallet` checks the static wallet script and key UI requirements.
- `npm run build` builds the static wallet from `site/`.
- `npm run dev` serves the same `site/` wallet locally.

The root React/debug files are retained as legacy development material; they are not the wallet interface served by the current Vercel configuration.

## Release status

No production deployment was made from the current working branch. Mainnet configuration, key rotation, written legal classification, public-access verification, and the real two-phone acceptance test remain outstanding.
