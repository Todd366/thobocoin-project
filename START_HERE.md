# THoBoCoin Wallet — Start Here

THoBoCoin is currently **testnet-only**. Do not treat this repository as a commercial or mainnet release.

1. Read [README.md](README.md) for the current verified scope and release blockers.
2. The supported wallet interface is [site/index.html](site/index.html).
3. The deployed testnet contract source is [verified on BscScan](https://testnet.bscscan.com/address/0xaf2f749ea89b3aa9a2d2028dba4004cb3c615628#code).
4. Run the checks:

```bash
npm install
npm test
npm run test:wallet
npm run build
```

The wallet supports connection, balance display, sending, receiving, token import, and an external BscScan history link. It uses BNB Smart Chain Testnet (chain ID 97); testnet THB has no monetary value.

The wallet and Digital Mall database balances are separate. The exposed deployment key and API credentials still require rotation. A real two-phone transfer test and written legal classification are also outstanding.

Never share a private key or recovery phrase.
