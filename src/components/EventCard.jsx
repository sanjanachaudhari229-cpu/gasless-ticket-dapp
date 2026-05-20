// ============================================================
// components/EventCard.jsx
// Displays a single event with a "Get Ticket" button.
// Shows UGF progress states inline.
// ============================================================

import React from "react";
import { STEPS } from "../hooks/useMintTicket";

export default function EventCard({
  event,
  onMint,
  mintState,  // { step, quote, progress, error } — null if not this card
  walletConnected,
}) {
  // Determine if this card is in a loading state
  const isActive  = mintState !== null;
  const isLoading = isActive && mintState.isLoading;
  const isSuccess = isActive && mintState.step === STEPS.SUCCESS;
  const isFailed  = isActive && mintState.step === STEPS.FAILED;

  return (
    <div
      className={`
        relative rounded-2xl overflow-hidden border transition-all duration-300 group
        ${isSuccess
          ? "border-brand-400/60 shadow-xl shadow-brand-500/20"
          : "border-dark-400 hover:border-brand-500/30 hover:shadow-lg hover:shadow-brand-500/10"
        }
        bg-dark-700
      `}
    >
      {/* ── Glow overlay on hover ──────────────────────────── */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-500/5 to-transparent" />
      </div>

      {/* ── Event image ───────────────────────────────────── */}
      <div className="relative h-48 overflow-hidden bg-dark-600">
        {/* Placeholder gradient image */}
        <div
          className="absolute inset-0"
          style={{ background: event.gradient }}
        />
        {/* Event icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-6xl drop-shadow-2xl" style={{ filter: "drop-shadow(0 0 20px rgba(0,0,0,0.5))" }}>
            {event.icon}
          </span>
        </div>
        {/* Category pill */}
        <div className="absolute top-3 left-3">
          <span className="font-mono text-xs px-2 py-1 rounded-lg bg-dark-900/70 backdrop-blur-sm text-brand-300 border border-brand-500/20">
            {event.category}
          </span>
        </div>
        {/* Token count */}
        <div className="absolute top-3 right-3">
          <span className="font-mono text-xs px-2 py-1 rounded-lg bg-dark-900/70 backdrop-blur-sm text-slate-400 border border-dark-400/40">
            {event.seats} seats left
          </span>
        </div>

        {/* Success shimmer overlay */}
        {isSuccess && (
          <div className="absolute inset-0 bg-brand-500/20 animate-pulse-slow" />
        )}
      </div>

      {/* ── Card body ─────────────────────────────────────── */}
      <div className="p-5">
        {/* Event name & date */}
        <div className="mb-3">
          <h3 className="font-display font-bold text-white text-xl leading-tight">
            {event.name}
          </h3>
          <p className="text-slate-400 text-sm mt-1 font-body">
            {event.description}
          </p>
        </div>

        {/* Event details row */}
        <div className="flex items-center gap-4 mb-4 text-xs text-slate-500 font-mono">
          <span>📅 {event.date}</span>
          <span>📍 {event.location}</span>
        </div>

        {/* ── UGF progress display ───────────────────────── */}
        {isActive && (
          <div className="mb-4 rounded-xl bg-dark-600 border border-dark-400/50 p-3">
            {/* Progress steps indicator */}
            <UGFStepIndicator step={mintState.step} />

            {/* Status message */}
            <p className="font-mono text-xs text-slate-300 mt-2 text-center">
              {mintState.progress || "Processing..."}
            </p>

            {/* Quote cost */}
            {mintState.quote && mintState.step !== STEPS.SUCCESS && (
              <p className="font-mono text-xs text-brand-400 mt-1 text-center">
                Gas cost: {mintState.quote.costFormatted} Mock USD
              </p>
            )}

            {/* Error */}
            {isFailed && (
              <p className="font-mono text-xs text-red-400 mt-1 text-center break-all">
                ⚠ {mintState.error}
              </p>
            )}
          </div>
        )}

        {/* ── Success state ─────────────────────────────── */}
        {isSuccess ? (
          <SuccessBanner txHash={mintState.txHash} tokenId={mintState.tokenId} />
        ) : (
          /* ── Get Ticket button ─────────────────────── */
          <button
            onClick={() => onMint(event)}
            disabled={!walletConnected || isLoading}
            className={`
              w-full py-3 px-4 rounded-xl font-display font-semibold text-sm
              transition-all duration-200 active:scale-95
              ${!walletConnected
                ? "bg-dark-500 text-slate-500 cursor-not-allowed border border-dark-400"
                : isLoading
                ? "bg-brand-500/30 text-brand-300 cursor-not-allowed border border-brand-500/30"
                : "bg-brand-500 text-dark-900 hover:bg-brand-400 shadow-lg shadow-brand-500/25 border border-brand-400/0"
              }
            `}
          >
            {!walletConnected ? (
              "Connect wallet first"
            ) : isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-brand-300 border-t-transparent rounded-full animate-spin" />
                Processing...
              </span>
            ) : isFailed ? (
              "Retry — Get Ticket"
            ) : (
              <span className="flex items-center justify-center gap-2">
                <span>🎫</span>
                Get Ticket — No ETH Required
              </span>
            )}
          </button>
        )}

        {/* ── "No ETH needed" badge ─────────────────────── */}
        {!isSuccess && (
          <div className="flex items-center justify-center gap-2 mt-3">
            <div className="w-1.5 h-1.5 bg-brand-400 rounded-full" />
            <span className="font-mono text-xs text-slate-500">
              Gas paid in Mock USD · No ETH required
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// ── UGF 4-step progress indicator ─────────────────────────────
function UGFStepIndicator({ step }) {
  const steps = [
    { id: STEPS.QUOTING,    label: "Quote"   },
    { id: STEPS.SETTLING,   label: "Approve" },
    { id: STEPS.EXECUTING,  label: "Relay"   },
    { id: STEPS.CONFIRMING, label: "Confirm" },
  ];

  const stepOrder = [
    STEPS.QUOTING,
    STEPS.SETTLING,
    STEPS.EXECUTING,
    STEPS.CONFIRMING,
    STEPS.SUCCESS,
  ];

  const currentIndex = stepOrder.indexOf(step);

  return (
    <div className="flex items-center justify-center gap-1">
      {steps.map((s, i) => {
        const isCompleted = currentIndex > i;
        const isCurrent   = stepOrder[currentIndex] === s.id;

        return (
          <React.Fragment key={s.id}>
            <div className="flex flex-col items-center gap-0.5">
              <div
                className={`
                  w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono transition-all
                  ${isCompleted
                    ? "bg-brand-500 text-dark-900"
                    : isCurrent
                    ? "bg-brand-500/30 border border-brand-400 text-brand-300 animate-pulse"
                    : "bg-dark-500 border border-dark-400 text-slate-600"
                  }
                `}
              >
                {isCompleted ? "✓" : i + 1}
              </div>
              <span className={`text-[9px] font-mono ${isCurrent ? "text-brand-400" : isCompleted ? "text-brand-600" : "text-slate-600"}`}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`h-px w-6 mb-4 transition-colors ${isCompleted ? "bg-brand-500" : "bg-dark-400"}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ── Success banner shown after mint ───────────────────────────
function SuccessBanner({ txHash, tokenId }) {
  const explorerUrl = txHash
    ? `https://sepolia.basescan.org/tx/${txHash}`
    : null;

  return (
    <div className="rounded-xl bg-brand-500/10 border border-brand-500/30 p-4 animate-slide-up">
      {/* Animated checkmark */}
      <div className="flex justify-center mb-2">
        <div className="w-12 h-12 rounded-full bg-brand-500/20 border-2 border-brand-400 flex items-center justify-center animate-bounce-in">
          <span className="text-2xl">✓</span>
        </div>
      </div>

      <p className="font-display font-bold text-brand-300 text-center text-sm mb-1">
        Ticket Minted! 🎉
      </p>

      {tokenId && (
        <p className="font-mono text-xs text-slate-400 text-center mb-2">
          Token ID: #{tokenId}
        </p>
      )}

      {explorerUrl && (
        <a
          href={explorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1 font-mono text-xs text-brand-400 hover:text-brand-300 transition-colors"
        >
          View on BaseScan ↗
        </a>
      )}
    </div>
  );
}
