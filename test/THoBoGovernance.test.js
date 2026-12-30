const { expect } = require("chai");
const { ethers, network } = require("hardhat");

const OWNER_ADDRESS = "0xDd92559E95BAcB66f8a5f983199C40142Da56E27";

describe("THoBoGovernance", function () {
  let governance, thoboCoin, owner, addr1;

  beforeEach(async function () {
    const [deployer, user] = await ethers.getSigners();
    addr1 = user;

    await network.provider.send("hardhat_impersonateAccount", [OWNER_ADDRESS]);
    await network.provider.send("hardhat_setBalance", [
      OWNER_ADDRESS,
      "0x8ac7230489e80000"
    ]);
    owner = await ethers.getSigner(OWNER_ADDRESS);

    const THoBoCoin = await ethers.getContractFactory("THoBoCoin");
    thoboCoin = await THoBoCoin.deploy();
    await thoboCoin.waitForDeployment();

    const THoBoGovernance = await ethers.getContractFactory("THoBoGovernance");
    governance = await THoBoGovernance.deploy(await thoboCoin.getAddress());
    await governance.waitForDeployment();

    await thoboCoin.connect(owner).transfer(addr1.address, ethers.parseEther("10000"));
  });

  it("creates a proposal and records a vote", async function () {
    await governance.connect(addr1).createProposal(0, "Test Proposal", "Description");
    await governance.connect(addr1).vote(1, true);

    const proposal = await governance.getProposal(1);
    expect(proposal.votesFor).to.equal(ethers.parseEther("10000"));
  });
});
