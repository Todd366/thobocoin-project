# THoBoCoin - BSTM Ecosystem Token

Status: BSC Testnet only — not a commercial or mainnet release. 

![License](https://img.shields.io/badge/License-MIT-green)
![Network](https://img.shields.io/badge/Network-BSC-yellow)

THoBoCoin (THB) token and wallet project. The supported wallet interface is `site/index.html`; this repository is not a commercial or mainnet release.

## Current wallet status

- Network: BNB Smart Chain Testnet, chain ID 97.
- Token contract: `0xaf2f749ea89b3aa9a2d2028dba4004cb3c615628` ([verified source](https://testnet.bscscan.com/address/0xaf2f749ea89b3aa9a2d2028dba4004cb3c615628#code)).
- The wallet connects, reads balances, sends THB, displays a receive address, supports token import, and links to BscScan transaction history.
- The chain wallet balance is separate from the Digital Mall database balance.
- THB on this network is a test token with no monetary value. No sale, exchange, or mainnet launch before written legal classification.
- The required two-phone send/receive acceptance test is still outstanding.
- Deployment private key and API credentials were previously exposed. The current branch removes the hardcoded deployment key from the config, but rotation, asset/ownership migration, API-key rotation, and Git-history cleanup remain outstanding. Never commit or share wallet secrets.

## 🚀 Features

- **Fixed Supply**: 1 billion THB
- **0% Transfer Tax**: Frictionless transfers
- **Staking System**: Flexible lock periods
- **Governance**: Community voting
- **63 Room Ecosystem**: Multi-source liquidity

## 📦 Project Structure
thobocoin-project/
├── contracts/          # Smart contracts
├── scripts/           # Deployment scripts
├── docs/              # Documentation
├── frontend/          # Web interface
└── test/              # Test suite
## ⚡ Quick Start

```bash
# Install
npm install

# Test
npm test

# Deploy to testnet
npm run deploy:testnet

# Validate and build the wallet
npm run test:wallet
npm run build
```

## 📚 Documentation
- [Quick Start Guide](docs/QUICKSTART.md)
- [Whitepaper](docs/WHITEPAPER.md)
- [Deployment Checklist](docs/DEPLOYMENT_CHECKLIST.md)
🔗 BSTM Links
Telegram: https://t.me/Todd366Bot
Website: https://bstm-x.vercel.app/
FlowLedger: https://bstm-flowledger-92bt.vercel.app/
📄 License
MIT License - see LICENSE file
⚠️ Disclaimer
Cryptocurrency investments carry risk. DYOR (Do Your Own Research).
