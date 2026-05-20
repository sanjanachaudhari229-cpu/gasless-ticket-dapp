// ============================================================
// components/WalletPrompt.jsx
// Full-page prompt when wallet is not connected
// ============================================================

import React from "react";

export default function WalletPrompt({ onConnect, connecting, error, isMetaMaskInstalled }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      {/* Floating ticket animation */}
      <div className="relative mb-8 animate-float">
        <div className="w-24 h-24 rounded-3xl bg-dark-600 border border-brand-500/20 flex items-center justify-center shadow-2xl shadow-brand-500/10">
          <span className="text-5xl">🎫</span>
        </div>
        {/* Orbiting dots */}
        <div className="absolute -top-2 -right-2 w-4 h-4 bg-brand-400 rounded-full animate-bounce" />
        <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-brand-600 rounded-full animate-ping" />
      </div>

      <h2 className="font-display font-bold text-white text-3xl text-center mb-3">
        Connect Your Wallet
      </h2>

      <p className="text-slate-400 text-center max-w-md mb-8 leading-relaxed">
        Connect MetaMask to mint gasless event tickets on Base Sepolia.
        No ETH required — gas is paid in{" "}
        <span className="text-brand-400 font-medium">Mock USD</span> via the
        Universal Gas Framework.
      </p>

      {/* Feature pills */}
      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {[
          { icon: "⚡", label: "No ETH needed" },
          { icon: "🔐", label: "Non-custodial" },
          { icon: "🌐", label: "Base Sepolia" },
          { icon: "🛡️", label: "Powered by UGF" },
        ].map((f) => (
          <span
            key={f.label}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-dark-600 border border-dark-400 text-slate-300 text-sm font-body"
          >
            <span>{f.icon}</span>
            {f.label}
          </span>
        ))}
      </div>

      {/* Connect button */}
      {!isMetaMaskInstalled ? (
        <a
          href="https://metamask.io/download/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-display font-bold text-dark-900 bg-brand-500 hover:bg-brand-400 transition-all shadow-lg shadow-brand-500/30 text-lg"
        >
          <span>🦊</span>
          Install MetaMask
        </a>
      ) : (
        <button
          onClick={onConnect}
          disabled={connecting}
          className="flex items-center gap-3 px-6 py-3 rounded-xl font-display font-bold text-dark-900 bg-brand-500 hover:bg-brand-400 active:scale-95 transition-all shadow-lg shadow-brand-500/30 text-lg disabled:opacity-60"
        >
          {connecting ? (
            <>
              <span className="w-5 h-5 border-2 border-dark-900 border-t-transparent rounded-full animate-spin" />
              Connecting...
            </>
          ) : (
            <>
              <span>🦊</span>
              Connect MetaMask
            </>
          )}
        </button>
      )}

      {/* Error */}
      {error && (
        <p className="mt-4 font-mono text-sm text-red-400 text-center max-w-sm">
          ⚠ {error}
        </p>
      )}

      {/* UGF attribution */}
      <p className="mt-8 font-mono text-xs text-slate-600 text-center">
        Universal Gas Framework by TychiLabs · Base Sepolia Testnet
      </p>
    </div>
  );
}
