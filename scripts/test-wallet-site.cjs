const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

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
assert.match(html, /switchingNetwork=true/);
assert.match(html, /if\(!switchingNetwork\)location\.reload\(\)/);
assert.match(html, /wallet_watchAsset/);
assert.match(html, /testnet\.bscscan\.com/);
assert.match(html, /await tx\.wait\(\)/);
assert.match(html, /balance\.lt\(amount\)/);
assert.match(html, /aria-live="polite"/);
assert.match(html, /the two balances are separate/);
assert.match(html, /<label for="to">/);
assert.match(html, /<label for="amt">/);
assert.doesNotMatch(html, /<input[^>]*(?:private.?key|seed.?phrase|mnemonic)/i);

console.log("THB wallet static checks passed.");
