// ============================================================
// components/Navbar.jsx
// Top navigation bar with wallet connect button
// ============================================================

import React from "react";

export default function Navbar({
  account,
  mockUsdBalance,
  connecting,
  onConnect,
  onDisconnect,
  isOnBaseSepolia,
}) {
  // Shorten address for display: 0x1234...abcd
  const shortAddr = account
    ? `${account.slice(0, 6)}...${account.slice(-4)}`
    : null;

  return (
    <nav className="sticky top-0 z-50 glass border-b border-brand-500/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* ── Logo ─────────────────────────────────────────── */}
          <div className="flex items-center gap-3">
            {/* Animated ticket icon */}
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center animate-glow">
                <span className="text-lg">🎫</span>
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-brand-400 rounded-full animate-pulse-slow" />
            </div>
            <div>
              <h1 className="font-display font-bold text-white text-lg leading-none">
                TicketChain
              </h1>
              <p className="font-mono text-brand-400 text-[10px] leading-none mt-0.5">
                Base Sepolia
              </p>
            </div>
          </div>

          {/* ── UGF badge ────────────────────────────────────── */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-dark-600 border border-brand-500/20">
            <div className="w-2 h-2 bg-brand-400 rounded-full animate-pulse" />
            <span className="font-mono text-xs text-brand-300">
              Powered by UGF
            </span>
          </div>

          {/* ── Wallet section ───────────────────────────────── */}
          <div className="flex items-center gap-3">
            {account ? (
              <>
                {/* Mock USD balance */}
                <div className="hidden sm:flex flex-col items-end">
                  <span className="font-mono text-xs text-slate-400">
                    Mock USD
                  </span>
                  <span className="font-mono text-sm font-medium text-brand-300">
                    ${parseFloat(mockUsdBalance).toFixed(2)}
                  </span>
                </div>

                {/* Network warning */}
                {!isOnBaseSepolia && (
                  <span className="text-xs text-red-400 font-mono bg-red-500/10 border border-red-500/20 px-2 py-1 rounded-lg">
                    Wrong Network
                  </span>
                )}

                {/* Address pill */}
                <button
                  onClick={onDisconnect}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-dark-600 border border-brand-500/20 hover:border-brand-500/50 transition-all group"
                  title="Click to disconnect"
                >
                  {/* Green dot */}
                  <div className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
                  <span className="font-mono text-sm text-slate-300 group-hover:text-white transition-colors">
                    {shortAddr}
                  </span>
                </button>
              </>
            ) : (
              <button
                onClick={onConnect}
                disabled={connecting}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-xl font-display font-semibold text-sm
                  bg-brand-500 text-dark-900 hover:bg-brand-400 active:scale-95
                  transition-all duration-150 shadow-lg shadow-brand-500/25
                  disabled:opacity-60 disabled:cursor-not-allowed
                `}
              >
                {connecting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-dark-900 border-t-transparent rounded-full animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <span>🦊</span>
                    Connect Wallet
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
