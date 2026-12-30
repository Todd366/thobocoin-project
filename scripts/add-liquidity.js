const hre = require("hardhat");
const { ethers } = hre;

// PancakeSwap Router addresses
const PANCAKESWAP_ROUTER_MAINNET = "0x10ED43C718714eb63d5aA57B78B54704E256024E";
const PANCAKESWAP_ROUTER_TESTNET = "0xD99D1c33F9fC3444f8101754aBC46c52416550D1";

// Router ABI (minimal)
const ROUTER_ABI = [
  "function addLiquidityETH(address token, uint amountTokenDesired, uint amountTokenMin, uint amountETHMin, address to, uint deadline) payable returns (uint amountToken, uint amountETH, uint liquidity)"
];

async function main() {
  console.log("Adding liquidity to PancakeSwap...\n");

  const [deployer] = await ethers.getSigners();
  const deployerAddress = await deployer.getAddress();
  const nativeBalance = await ethers.provider.getBalance(deployerAddress);
  console.log("Account:", deployerAddress);
  console.log("Balance:", ethers.formatEther(nativeBalance), "BNB\n");

  const isMainnet = hre.network.name === "bscMainnet";
  const routerAddress = isMainnet ? PANCAKESWAP_ROUTER_MAINNET : PANCAKESWAP_ROUTER_TESTNET;

  const fs = require("fs");
  const deploymentFiles = fs.readdirSync("./deployments")
    .filter((file) => file.includes(hre.network.name))
    .sort()
    .reverse();

  if (deploymentFiles.length === 0) {
    throw new Error("No deployment found for this network.");
  }

  const deploymentInfo = JSON.parse(
    fs.readFileSync(`./deployments/${deploymentFiles[0]}`, "utf8")
  );
  const thoboCoinAddress = deploymentInfo.contracts.THoBoCoin.address;
  console.log("THoBoCoin address:", thoboCoinAddress);

  const thoboCoin = await ethers.getContractAt("THoBoCoin", thoboCoinAddress);
  const tokenAmount = ethers.parseEther("10000");
  const nativeAmount = ethers.parseEther("1");

  const tokenBalance = await thoboCoin.balanceOf(deployerAddress);
  const currentNativeBalance = await ethers.provider.getBalance(deployerAddress);

  if (tokenBalance < tokenAmount) {
    throw new Error("Insufficient THB balance.");
  }
  if (currentNativeBalance < nativeAmount + ethers.parseEther("0.01")) {
    throw new Error("Insufficient BNB balance.");
  }

  const router = new ethers.Contract(routerAddress, ROUTER_ABI, deployer);
  const approveTx = await thoboCoin.approve(routerAddress, tokenAmount);
  await approveTx.wait();

  const deadline = Math.floor(Date.now() / 1000) + 60 * 20;
  const addLiquidityTx = await router.addLiquidityETH(
    thoboCoinAddress,
    tokenAmount,
    tokenAmount * 95n / 100n,
    nativeAmount * 95n / 100n,
    deployerAddress,
    deadline,
    { value: nativeAmount }
  );

  console.log("Transaction hash:", addLiquidityTx.hash);
  const receipt = await addLiquidityTx.wait();
  console.log("Liquidity added in block:", receipt.blockNumber);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
