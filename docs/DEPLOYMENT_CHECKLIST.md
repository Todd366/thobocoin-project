# THoBoCoin Deployment Checklist

**Release gate — 30 December 2026:** This checklist is not authorization to deploy. THoBoCoin is currently testnet-only. Do not attempt a mainnet deployment or offer THB for sale or exchange until the exposed-wallet issue is addressed and written legal classification is obtained.

The current Hardhat configuration defines BSC Testnet only. A `bscMainnet` network is not configured. The `deploy:mainnet` package script is retained but is not a usable or approved launch path.

Before any commercial/mainnet decision, record evidence for:
- Replacement wallet creation and migration plan for the previously exposed deployment wallet.
- API-key rotation and a decision on Git-history cleanup.
- Verified contract source and an independent security review decision.
- A successful two-phone send/receive test on testnet.
- Clear user notice that testnet THB has no monetary value and is separate from Digital Mall database balances.
- Written legal classification before any sale or exchange.
- Public access, support, privacy notice, terms, backup/recovery, and rollback arrangements.

---

Complete checklist for a future, separately authorized launch.
