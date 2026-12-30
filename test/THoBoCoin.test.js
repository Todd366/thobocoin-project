const { expect } = require("chai");
const { ethers, network } = require("hardhat");

const OWNER_ADDRESS = "0xDd92559E95BAcB66f8a5f983199C40142Da56E27";
const INITIAL_SUPPLY = ethers.parseEther("1000000000");

describe("THoBoCoin Ecosystem", function () {
  let thoboCoin, roomRegistry, governance;
  let owner, deployer, addr1, addr2;

  beforeEach(async function () {
    [deployer, addr1, addr2] = await ethers.getSigners();

    await network.provider.send("hardhat_impersonateAccount", [OWNER_ADDRESS]);
    await network.provider.send("hardhat_setBalance", [
      OWNER_ADDRESS,
      "0x8ac7230489e80000"
    ]);
    owner = await ethers.getSigner(OWNER_ADDRESS);

    const THoBoCoin = await ethers.getContractFactory("THoBoCoin");
    thoboCoin = await THoBoCoin.deploy();
    await thoboCoin.waitForDeployment();

    const BSTMRoomRegistry = await ethers.getContractFactory("BSTMRoomRegistry");
    roomRegistry = await BSTMRoomRegistry.deploy(await thoboCoin.getAddress());
    await roomRegistry.waitForDeployment();

    const THoBoGovernance = await ethers.getContractFactory("THoBoGovernance");
    governance = await THoBoGovernance.deploy(await thoboCoin.getAddress());
    await governance.waitForDeployment();
  });

  describe("THoBoCoin", function () {
    it("has the correct initial supply", async function () {
      expect(await thoboCoin.totalSupply()).to.equal(INITIAL_SUPPLY);
    });

    it("assigns the total supply to the configured owner", async function () {
      expect(await thoboCoin.balanceOf(OWNER_ADDRESS)).to.equal(INITIAL_SUPPLY);
    });

    it("has the correct name and symbol", async function () {
      expect(await thoboCoin.name()).to.equal("THoBoCoin");
      expect(await thoboCoin.symbol()).to.equal("THB");
    });

    it("allows transfers", async function () {
      const amount = ethers.parseEther("1000");
      await thoboCoin.connect(owner).transfer(addr1.address, amount);
      expect(await thoboCoin.balanceOf(addr1.address)).to.equal(amount);
    });

    it("allows token holders to burn their own tokens", async function () {
      const burnAmount = ethers.parseEther("1000");
      await thoboCoin.connect(owner).burn(burnAmount);
      expect(await thoboCoin.totalSupply()).to.equal(INITIAL_SUPPLY - burnAmount);
    });
  });

  describe("Staking", function () {
    beforeEach(async function () {
      const amount = ethers.parseEther("10000");
      await thoboCoin.connect(owner).transfer(addr1.address, amount);
    });

    it("records a user's stake", async function () {
      const stakeAmount = ethers.parseEther("1000");
      await thoboCoin.connect(addr1).stake(stakeAmount, 86400);

      const stakeInfo = await thoboCoin.stakes(addr1.address);
      expect(stakeInfo.amount).to.equal(stakeAmount);
    });

    it("allows unstaking after the lock period", async function () {
      const stakeAmount = ethers.parseEther("1000");
      await thoboCoin.connect(addr1).stake(stakeAmount, 0);
      await thoboCoin.connect(addr1).unstake();

      const stakeInfo = await thoboCoin.stakes(addr1.address);
      expect(stakeInfo.amount).to.equal(0n);
      expect(await thoboCoin.balanceOf(addr1.address)).to.equal(ethers.parseEther("10000"));
    });
  });

  describe("BSTMRoomRegistry", function () {
    it("creates a room", async function () {
      await roomRegistry.createRoom("FlowLedger", "Tracking system", addr1.address);

      const room = await roomRegistry.getRoom(1);
      expect(room.name).to.equal("FlowLedger");
      expect(room.manager).to.equal(addr1.address);
    });

    it("does not exceed the maximum room count", async function () {
      for (let i = 0; i < 63; i++) {
        await roomRegistry.createRoom(`Room ${i}`, "Description", addr1.address);
      }

      await expect(
        roomRegistry.createRoom("Extra Room", "Description", addr1.address)
      ).to.be.revertedWith("Maximum rooms reached");
    });
  });

  describe("THoBoGovernance", function () {
    beforeEach(async function () {
      const amount = ethers.parseEther("20000");
      await thoboCoin.connect(owner).transfer(addr1.address, amount);
    });

    it("creates a proposal", async function () {
      await governance.connect(addr1).createProposal(
        0,
        "Add New BSTM Room",
        "Proposal to add a new room"
      );

      const proposal = await governance.getProposal(1);
      expect(proposal.title).to.equal("Add New BSTM Room");
    });

    it("allows voting on a proposal", async function () {
      await governance.connect(addr1).createProposal(
        0,
        "Add New BSTM Room",
        "Proposal"
      );

      const voteAmount = ethers.parseEther("10000");
      await thoboCoin.connect(addr1).transfer(addr2.address, voteAmount);
      await governance.connect(addr2).vote(1, true);

      const proposal = await governance.getProposal(1);
      expect(proposal.votesFor).to.equal(voteAmount);
    });
  });
});
