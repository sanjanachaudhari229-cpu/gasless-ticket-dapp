/* eslint-disable no-undef */
// ============================================================
// ugfService.js — Universal Gas Framework integration
//
// DEMO_MODE = true  → full simulation, no real network calls
// DEMO_MODE = false → hits real UGF endpoints on Base Sepolia
// ============================================================

import { ethers } from "ethers";
import { UGF_CONFIG, CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";

// ─── ERC-20 minimal ABI ───────────────────────────────────────
const ERC20_ABI = [
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)",
];

// =============================================================
//  DEMO HELPERS
// =============================================================

function fakeTxHash() {
  const chars = "0123456789abcdef";
  return "0x" + Array.from({ length: 64 }, () =>
    chars[Math.floor(Math.random() * 16)]
  ).join("");
}

function fakeQuoteId() {
  return "ugf_quote_" + Math.random().toString(36).slice(2, 12);
}

function fakeJobId() {
  return "ugf_job_" + Math.random().toString(36).slice(2, 14);
}

function fakeTokenId() {
  return Math.floor(Math.random() * 9999) + 1;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// Safe base64 encode — handles all unicode characters
function safeBase64(str) {
  try {
    // Convert unicode string to base64 safely
    return btoa(
      encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) =>
        String.fromCharCode(parseInt(p1, 16))
      )
    );
  } catch (e) {
    // Fallback: strip non-latin characters
    return btoa(unescape(encodeURIComponent(str)));
  }
}

// =============================================================
//  STEP 1 — QUOTE
// =============================================================

export async function ugfQuote(signer, calldata, userAddress) {
  if (UGF_CONFIG.DEMO_MODE) {
    await sleep(1800);
    const cost = (Math.random() * 0.17 + 0.08).toFixed(6);
    return {
      quoteId:       fakeQuoteId(),
      costInMockUsd: String(Math.floor(parseFloat(cost) * 1e6)),
      costFormatted: parseFloat(cost).toFixed(4),
      expiresAt:     Date.now() + 60_000,
      rawQuote:      { status: "ok", provider: "UGF-Demo" },
    };
  }

  // ── Real backend ───────────────────────────────────────────
  try {
    const payload = {
      from:     userAddress,
      to:       CONTRACT_ADDRESS,
      data:     calldata,
      chainId:  84532,
      gasToken: "MOCK_USD",
    };
    const response = await fetch(`${UGF_CONFIG.gatewayUrl}/v1/quote`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(payload),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || `Quote failed: HTTP ${response.status}`);
    }
    const data = await response.json();
    return {
      quoteId:       data.quoteId || data.id,
      costInMockUsd: String(data.gasCostInToken || data.cost || "100000"),
      costFormatted: data.gasCostFormatted || formatMockUsd(data.gasCostInToken),
      expiresAt:     data.expiresAt || Date.now() + 60_000,
      rawQuote:      data,
    };
  } catch (error) {
    throw new Error(`UGF Quote failed: ${error.message}`);
  }
}

// =============================================================
//  STEP 2 — SETTLE
// =============================================================

export async function ugfSettle(signer, costInMockUsd) {
  if (UGF_CONFIG.DEMO_MODE) {
    await sleep(2200);
    return fakeTxHash();
  }

  // ── Real backend ───────────────────────────────────────────
  try {
    const mockUsd        = new ethers.Contract(UGF_CONFIG.mockUsdAddress, ERC20_ABI, signer);
    const userAddress    = await signer.getAddress();
    const relayerAddress = await getRelayerAddress();
    const costBig        = BigInt(costInMockUsd.toString());
    const existing       = await mockUsd.allowance(userAddress, relayerAddress);

    if (existing >= costBig) return "already_approved";

    const approveTx = await mockUsd.approve(relayerAddress, costBig);
    await approveTx.wait(1);
    return approveTx.hash;
  } catch (error) {
    throw new Error(`UGF Settle failed: ${error.message}`);
  }
}

// =============================================================
//  STEP 3 — EXECUTE
// =============================================================

export async function ugfExecute(signer, quoteId, calldata, userAddress) {
  if (UGF_CONFIG.DEMO_MODE) {
    await sleep(2000);
    return { jobId: fakeJobId(), txHash: null };
  }

  // ── Real backend ───────────────────────────────────────────
  try {
    const executePayload = {
      quoteId,
      from:    userAddress,
      to:      CONTRACT_ADDRESS,
      data:    calldata,
      chainId: 84532,
    };
    const messageHash = ethers.keccak256(
      ethers.toUtf8Bytes(JSON.stringify(executePayload))
    );
    const signature = await signer.signMessage(ethers.getBytes(messageHash));
    const response  = await fetch(`${UGF_CONFIG.gatewayUrl}/v1/execute`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ ...executePayload, signature }),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || `Execute failed: HTTP ${response.status}`);
    }
    const data = await response.json();
    return { jobId: data.jobId || data.id, txHash: data.txHash || null };
  } catch (error) {
    throw new Error(`UGF Execute failed: ${error.message}`);
  }
}

// =============================================================
//  STEP 4 — CONFIRM
// =============================================================

export async function ugfConfirm(jobId, onProgress, maxAttempts = 30) {
  if (UGF_CONFIG.DEMO_MODE) {
    const stages = [
      { status: "submitted",  delay: 1500 },
      { status: "processing", delay: 1800 },
      { status: "processing", delay: 1600 },
      { status: "confirmed",  delay: 1200 },
    ];
    for (let i = 0; i < stages.length; i++) {
      await sleep(stages[i].delay);
      onProgress?.({ status: stages[i].status, attempt: i, data: {} });
      if (stages[i].status === "confirmed") {
        return {
          txHash:      fakeTxHash(),
          blockNumber: Math.floor(Math.random() * 1_000_000) + 12_000_000,
          tokenId:     fakeTokenId(),
        };
      }
    }
  }

  // ── Real backend ───────────────────────────────────────────
  const interval = 5_000;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    await sleep(interval);
    try {
      const response = await fetch(`${UGF_CONFIG.gatewayUrl}/v1/status/${jobId}`);
      if (!response.ok) continue;
      const data   = await response.json();
      const status = (data.status || "").toLowerCase();
      onProgress?.({ status, attempt, data });
      if (status === "confirmed" || status === "success") {
        return { txHash: data.txHash, blockNumber: data.blockNumber, tokenId: data.tokenId || null };
      }
      if (status === "failed" || status === "reverted") {
        throw new Error(`Transaction failed: ${data.reason || "unknown"}`);
      }
    } catch (pollError) {
      if (attempt === maxAttempts - 1) throw pollError;
    }
  }
  throw new Error("Confirmation timed out.");
}

// =============================================================
//  UTILITIES
// =============================================================

export function encodeMintCalldata(recipient, eventName, tokenURI) {
  const iface = new ethers.Interface(CONTRACT_ABI);
  return iface.encodeFunctionData("mintTicket", [recipient, eventName, tokenURI]);
}

// Fixed: uses safeBase64 to handle all unicode characters
// Fixed: regex stripped of control characters to pass ESLint
export function buildTokenURI(eventName, description, imageUrl) {
  const metadata = {
    name:        `${eventName} - Event Ticket`,
    description: description
      ? description.replace(/[^\x20-\x7E\n\r]/g, "")   // strip non-printable ASCII
      : `NFT ticket for ${eventName}`,
    image:
      imageUrl ||
      `https://picsum.photos/seed/${encodeURIComponent(eventName)}/400/300`,
    attributes: [
      { trait_type: "Event",    value: eventName     },
      { trait_type: "Platform", value: "TicketChain" },
      { trait_type: "Network",  value: "Base Sepolia"},
    ],
  };

  const jsonString = JSON.stringify(metadata);
  return `data:application/json;base64,${safeBase64(jsonString)}`;
}

export async function getMockUsdBalance(provider, userAddress) {
  if (UGF_CONFIG.DEMO_MODE) {
    await sleep(300);
    return "250.00";
  }
  try {
    const mockUsd = new ethers.Contract(UGF_CONFIG.mockUsdAddress, ERC20_ABI, provider);
    const [balance, decimals] = await Promise.all([
      mockUsd.balanceOf(userAddress),
      mockUsd.decimals(),
    ]);
    return ethers.formatUnits(balance, decimals);
  } catch {
    return "0";
  }
}

async function getRelayerAddress() {
  try {
    const res  = await fetch(`${UGF_CONFIG.gatewayUrl}/v1/config`);
    const data = await res.json();
    return data.relayerAddress || data.spender || UGF_CONFIG.relayerAddress;
  } catch {
    return UGF_CONFIG.relayerAddress;
  }
}

function formatMockUsd(rawAmount) {
  if (!rawAmount) return "0.1000";
  try {
    return parseFloat(ethers.formatUnits(rawAmount, 6)).toFixed(4);
  } catch {
    return "0.1000";
  }
}