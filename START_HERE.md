# 🎯 START HERE - THoBoCoin Project

Welcome! This repository contains the THoBoCoin token project and a BNB Smart Chain Testnet wallet. It is not a production-ready commercial or mainnet release.

## Current Status

- Testnet only: BNB Smart Chain Testnet, chain ID 97.
- The supported wallet interface is `site/index.html`.
- THB test tokens have no monetary value.
- The wallet balance is separate from the Digital Mall database balance.
- Key rotation, API-key rotation, written legal classification, and the two-phone transfer test remain outstanding.

## 📦 What's Inside

This repository contains:
- Smart contracts (Solidity) for BEP-20 token
- Frontend dashboard (Web3 interface)
- Deployment scripts (automated)
- Automated contract tests and static wallet checks; real two-phone acceptance is still pending
- Project documentation

## 🚀 Quick Links

**Read First:**
- [Project Overview](PROJECT_OVERVIEW.md) - High-level summary
- [Whitepaper](docs/WHITEPAPER.md) - Complete vision
- [Quick Start Guide](docs/QUICKSTART.md) - Deploy in 15 minutes

**Smart Contracts:**
- [THoBoCoin.sol](contracts/THoBoCoin.sol) - Main token contract
- [BSTMRoomRegistry.sol](contracts/BSTMRoomRegistry.sol) - Ecosystem management
- [THoBoGovernance.sol](contracts/THoBoGovernance.sol) - Governance system

**For Developers:**
- [README.md](README.md) - Technical documentation
- [Deployment Checklist](docs/DEPLOYMENT_CHECKLIST.md) - Launch guide

## ⚡ Quick Start

```bash
# Install dependencies
npm install

# Run tests
npm test

# Deploy to testnet
npm run deploy:testnet
📞 Support
Telegram: https://t.me/Todd366Bot
Website: https://bstm-x.vercel.app/
