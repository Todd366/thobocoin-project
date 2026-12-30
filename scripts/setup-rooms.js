const hre = require("hardhat");
const fs = require("fs");

const INITIAL_ROOMS = [
  { name: "FlowLedger", description: "Goods tracking and inventory management system" },
  { name: "BSTM Marketplace", description: "Decentralized commerce platform" },
  { name: "Analytics Hub", description: "Business intelligence and data insights" },
  { name: "Service Platform", description: "Operations management and service delivery" },
  { name: "Community Portal", description: "Social engagement and community building" },
  { name: "Payment Gateway", description: "Transaction processing and settlements" },
  { name: "Reputation System", description: "Trust scoring and verification" },
  { name: "Document Vault", description: "Secure document storage and sharing" },
  { name: "Task Manager", description: "Project and task coordination" },
  { name: "Training Center", description: "Skills development and education platform" }
];

async function main() {
  console.log("Setting up BSTM Rooms...\n");

  const [deployer] = await hre.ethers.getSigners();
  const deployerAddress = await deployer.getAddress();
  console.log("Account:", deployerAddress);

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
  const registryAddress = deploymentInfo.contracts.BSTMRoomRegistry.address;
  const registry = await hre.ethers.getContractAt("BSTMRoomRegistry", registryAddress);

  const createdRooms = [];
  for (const [index, room] of INITIAL_ROOMS.entries()) {
    console.log(`[${index + 1}/${INITIAL_ROOMS.length}] Creating: ${room.name}`);
    const tx = await registry.createRoom(room.name, room.description, deployerAddress);
    const receipt = await tx.wait();

    let roomId = null;
    for (const log of receipt.logs) {
      try {
        const parsed = registry.interface.parseLog(log);
        if (parsed && parsed.name === "RoomCreated") {
          roomId = parsed.args.roomId.toString();
          break;
        }
      } catch {
        // Ignore logs emitted by other contracts.
      }
    }

    createdRooms.push({ id: roomId, name: room.name, description: room.description });
    console.log("Room ID:", roomId || "event not found");
  }

  console.log("Created rooms:", createdRooms.length);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
