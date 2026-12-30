require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
const config = {
  solidity: {
    version: "0.8.19",
    settings: {
      optimizer: { enabled: true, runs: 200 }
    }
  },
  networks: {
    bscTestnet: {
      // Public fallback is for read-only/test use. Set BSC_TESTNET_RPC for deployment.
      url: process.env.BSC_TESTNET_RPC || "https://data-seed-prebsc-1-s1.binance.org:8545",
      chainId: 97,
      // Never commit a private key. Set PRIVATE_KEY in the local environment.
      // An empty account list intentionally prevents signing/deployment without a configured key.
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      gas: 2100000,
      gasPrice: 10000000000
    }
  }
};

module.exports = config;
