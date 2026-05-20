// ============================================================
// hooks/useMintTicket.js
// Orchestrates the full UGF gasless mint flow:
//   Quote → Settle (approve) → Execute → Confirm
// ============================================================

import { useState, useCallback } from "react";
import {
  ugfQuote,
  ugfSettle,
  ugfExecute,
  ugfConfirm,
  encodeMintCalldata,
  buildTokenURI,
} from "../ugf/ugfService";

// ── Step labels shown in UI ───────────────────────────────────
export const STEPS = {
  IDLE:     "idle",
  QUOTING:  "quoting",   // Step 1 — fetching gas quote
  SETTLING: "settling",  // Step 2 — user approves Mock USD
  EXECUTING:"executing", // Step 3 — UGF relays tx on-chain
  CONFIRMING:"confirming",// Step 4 — polling for confirmation
  SUCCESS:  "success",
  FAILED:   "failed",
};

export function useMintTicket() {
  const [step,      setStep]      = useState(STEPS.IDLE);
  const [quote,     setQuote]     = useState(null);    // UGF quote object
  const [txHash,    setTxHash]    = useState(null);    // final tx hash
  const [tokenId,   setTokenId]   = useState(null);    // minted NFT id
  const [error,     setError]     = useState(null);
  const [progress,  setProgress]  = useState("");      // human-readable status

  // ── Reset state ──────────────────────────────────────────────
  const reset = useCallback(() => {
    setStep(STEPS.IDLE);
    setQuote(null);
    setTxHash(null);
    setTokenId(null);
    setError(null);
    setProgress("");
  }, []);

  // ── Main mint function ───────────────────────────────────────
  /**
   * @param {object} signer     - ethers.js signer from MetaMask
   * @param {string} userAddress
   * @param {object} event      - { name, description, imageUrl }
   */
  const mint = useCallback(async (signer, userAddress, event) => {
    reset();
    setError(null);

    try {
      // ── 1. Build calldata ──────────────────────────────────
      const tokenURI = buildTokenURI(
        event.name,
        event.description,
        event.imageUrl
      );
      const calldata = encodeMintCalldata(userAddress, event.name, tokenURI);

      // ── STEP 1: QUOTE ──────────────────────────────────────
      setStep(STEPS.QUOTING);
      setProgress("Fetching gas quote from UGF...");

      const quoteResult = await ugfQuote(signer, calldata, userAddress);
      setQuote(quoteResult);
      setProgress(`Gas cost: ${quoteResult.costFormatted} Mock USD`);

      // Small UX pause so user can see the quote
      await sleep(800);

      // ── STEP 2: SETTLE (approve Mock USD payment) ──────────
      setStep(STEPS.SETTLING);
      setProgress("Approving Mock USD payment... (check MetaMask)");

      await ugfSettle(signer, quoteResult.costInMockUsd);
      setProgress("Mock USD approved ✓");
      await sleep(600);

      // ── STEP 3: EXECUTE (relay tx via UGF) ────────────────
      setStep(STEPS.EXECUTING);
      setProgress("Sending transaction via UGF relayer...");

      const { jobId, txHash: earlyHash } = await ugfExecute(
        signer,
        quoteResult.quoteId,
        calldata,
        userAddress
      );
      if (earlyHash) setTxHash(earlyHash);
      setProgress("Transaction submitted to relayer ✓");

      // ── STEP 4: CONFIRM (wait for on-chain) ───────────────
      setStep(STEPS.CONFIRMING);
      setProgress("Waiting for on-chain confirmation...");

      const confirmation = await ugfConfirm(
        jobId,
        ({ status, attempt }) => {
          setProgress(
            `Confirming on Base Sepolia... (attempt ${attempt + 1})`
          );
        }
      );

      setTxHash(confirmation.txHash);
      setTokenId(confirmation.tokenId);
      setStep(STEPS.SUCCESS);
      setProgress("Ticket minted successfully! 🎉");

    } catch (err) {
      setStep(STEPS.FAILED);
      setError(err.message || "Something went wrong");
      setProgress("");
    }
  }, [reset]);

  return {
    step,
    quote,
    txHash,
    tokenId,
    error,
    progress,
    mint,
    reset,
    isLoading: [
      STEPS.QUOTING,
      STEPS.SETTLING,
      STEPS.EXECUTING,
      STEPS.CONFIRMING,
    ].includes(step),
  };
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
