const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

async function main() {
  const html = fs.readFileSync(path.join(__dirname, "..", "site", "index.html"), "utf8");
  const inlineScripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
    .map((match) => match[1].trim())
    .filter(Boolean);

  assert.equal(inlineScripts.length, 1, "Expected one inline wallet script");
  new vm.Script(inlineScripts[0], { filename: "site/index.html" });

  assert.match(html, /const T="0xaf2f749ea89b3aa9a2d2028dba4004cb3c615628"/);
  assert.match(html, /CHAIN_ID=97/);
  assert.match(html, /function balanceOf\(address\)/);
  assert.match(html, /function transfer\(address,uint256\)/);
  assert.match(html, /eth_requestAccounts/);
  assert.match(html, /wallet_switchEthereumChain/);
  assert.match(html, /Number\.parseInt\(chainId,16\)===CHAIN_ID/);
  assert.match(html, /wallet_watchAsset/);
  assert.match(html, /testnet\.bscscan\.com/);
  assert.match(html, /await tx\.wait\(\)/);
  assert.match(html, /balance\.lt\(amount\)/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /the two balances are separate/);
  assert.match(html, /<label for="to">/);
  assert.match(html, /<label for="amt">/);
  assert.doesNotMatch(html, /<input[^>]*(?:private.?key|seed.?phrase|mnemonic)/i);

  const elements = new Map();
  const getElement = (id) => {
    if (!elements.has(id)) {
      elements.set(id, {
        id,
        hidden: false,
        disabled: false,
        value: "",
        textContent: "",
        href: "",
        listeners: {},
        addEventListener(event, handler) {
          this.listeners[event] = handler;
        }
      });
    }
    return elements.get(id);
  };

  const account = "0x1111111111111111111111111111111111111111";
  const recipient = "0x2222222222222222222222222222222222222222";
  const tokenAddress = "0xaf2f749ea89b3aa9a2d2028dba4004cb3c615628";
  const scale = 10n ** 18n;
  let chainId = 1;
  let tokenBalance = 1000n * scale;
  let reloadCount = 0;
  let copiedText = "";
  const providerEvents = {};

  class MockBigNumber {
    constructor(value) { this.value = BigInt(value); }
    lt(other) { return this.value < (other instanceof MockBigNumber ? other.value : BigInt(other)); }
    lte(other) { return this.value <= (other instanceof MockBigNumber ? other.value : BigInt(other)); }
  }

  const parseUnits = (value, decimals) => {
    if (typeof value !== "string" || !/^\d+(?:\.\d*)?$/.test(value)) {
      throw new Error("invalid decimal value");
    }
    const [whole, fraction = ""] = value.split(".");
    if (fraction.length > decimals) throw new Error("too many decimal places");
    const padded = (fraction + "0".repeat(decimals)).slice(0, decimals);
    return new MockBigNumber(BigInt(whole) * (10n ** BigInt(decimals)) + BigInt(padded || "0"));
  };

  const formatUnits = (value, decimals) => {
    const raw = value.value;
    const unit = 10n ** BigInt(decimals);
    const whole = (raw / unit).toString();
    const fraction = (raw % unit).toString().padStart(decimals, "0").replace(/0+$/, "");
    return fraction ? whole + "." + fraction : whole;
  };

  const mockEthereum = {
    async request({ method, params }) {
      if (method === "eth_requestAccounts") return [account];
      if (method === "wallet_switchEthereumChain") {
        const requested = Number.parseInt(params[0].chainId, 16);
        if (chainId !== requested) {
          chainId = requested;
          providerEvents.chainChanged?.("0x" + requested.toString(16));
        }
        return null;
      }
      if (method === "wallet_addEthereumChain") {
        chainId = Number.parseInt(params[0].chainId, 16);
        providerEvents.chainChanged?.("0x" + chainId.toString(16));
        return null;
      }
      if (method === "wallet_watchAsset") return true;
      throw new Error("Unexpected wallet method: " + method);
    },
    on(event, handler) { providerEvents[event] = handler; }
  };

  class MockWeb3Provider {
    async getNetwork() { return { chainId }; }
    async getCode(address) {
      assert.equal(address, tokenAddress);
      return "0x60006000";
    }
    async getBalance() { return new MockBigNumber(scale / 10n); }
    getSigner() { return { address: account }; }
  }

  class MockContract {
    constructor(address) {
      assert.equal(address, tokenAddress);
    }
    async symbol() { return "THB"; }
    async decimals() { return 18; }
    async balanceOf() { return new MockBigNumber(tokenBalance); }
    async transfer(to, amount) {
      assert.equal(to, recipient);
      tokenBalance -= amount.value;
      return {
        hash: "0x" + "a".repeat(64),
        async wait() { return { status: 1 }; }
      };
    }
  }

  const mockEthers = {
    utils: {
      getAddress: (address) => address,
      isAddress: (address) => /^0x[a-fA-F0-9]{40}$/.test(address),
      parseUnits,
      formatUnits,
      formatEther: (value) => formatUnits(value, 18),
      commify: (value) => {
        const [whole, fraction] = value.split(".");
        const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        return fraction ? grouped + "." + fraction : grouped;
      }
    },
    providers: { Web3Provider: MockWeb3Provider },
    Contract: MockContract
  };

  const context = {
    window: { ethereum: mockEthereum },
    document: { getElementById: getElement },
    navigator: { clipboard: { async writeText(value) { copiedText = value; } } },
    location: { host: "wallet.example.test", reload() { reloadCount += 1; } },
    ethers: mockEthers,
    confirm: () => true,
    console,
    Number,
    Error
  };

  vm.runInNewContext(inlineScripts[0], context, { filename: "site/index.html" });

  await context.connect();
  assert.equal(getElement("app").hidden, false, "Wallet panel should open after connection");
  assert.equal(getElement("con").hidden, true, "Connect button should hide after connection");
  assert.equal(getElement("bal").textContent, "1,000", "Connected balance should display");
  assert.equal(getElement("hist").href, "https://testnet.bscscan.com/token/" + tokenAddress + "?a=" + account);
  assert.equal(reloadCount, 0, "The app must not reload during its own network switch");

  providerEvents.chainChanged("0x61");
  assert.equal(reloadCount, 0, "Switching to the target testnet should not reload the wallet");

  getElement("to").value = recipient;
  getElement("amt").value = "10";
  await getElement("send").listeners.click();
  assert.equal(tokenBalance, 990n * scale, "A confirmed transfer should update the mocked balance");
  assert.equal(getElement("bal").textContent, "990", "The updated balance should be rendered");
  assert.equal(getElement("txlink").hidden, false, "A transaction link should be shown");
  assert.match(getElement("txlink").href, /testnet\.bscscan\.com\/tx\/0x/);
  assert.equal(getElement("msg").textContent, "Transfer confirmed on BNB Smart Chain Testnet.");

  getElement("to").value = "not-an-address";
  getElement("amt").value = "1";
  await getElement("send").listeners.click();
  assert.equal(getElement("msg").textContent, "Enter a valid recipient address.");

  getElement("to").value = recipient;
  getElement("amt").value = "0";
  await getElement("send").listeners.click();
  assert.equal(getElement("msg").textContent, "Enter an amount above zero.");

  getElement("amt").value = "1000";
  await getElement("send").listeners.click();
  assert.equal(getElement("msg").textContent, "Insufficient THB balance.");
  assert.equal(tokenBalance, 990n * scale, "An insufficient-balance attempt must not transfer tokens");

  await getElement("copy").listeners.click();
  assert.equal(copiedText, account, "Receive action should copy the connected address");

  await getElement("add").listeners.click();
  assert.equal(getElement("msg").textContent, "THB token request sent to your wallet.");

  chainId = 56;
  providerEvents.chainChanged("0x38");
  assert.equal(reloadCount, 1, "An external network change should reload the wallet");

  console.log("THB wallet static and mocked-flow checks passed.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
