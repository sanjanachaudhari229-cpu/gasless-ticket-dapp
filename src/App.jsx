// ============================================================
// App.jsx — Root component
// Wires together wallet, navbar, pages, and footer
// ============================================================

import React from "react";
import Navbar       from "./components/Navbar";
import Footer       from "./components/Footer";
import Home         from "./pages/Home";
import WalletPrompt from "./components/WalletPrompt";
import { useWallet } from "./hooks/useWallet";

export default function App() {
  const {
    account,
    provider,
    signer,
    mockUsdBalance,
    connecting,
    error,
    isMetaMaskInstalled,
    isOnBaseSepolia,
    connect,
    disconnect,
    switchToBaseSepolia,
  } = useWallet();

  return (
    /* ── Background: dark base + grid pattern + radial hero glow ── */
    <div className="min-h-screen bg-dark-900 bg-grid-pattern bg-grid text-white relative overflow-x-hidden">

      {/* Ambient hero glow */}
      <div className="fixed inset-0 bg-hero-glow pointer-events-none" />

      {/* ── Navbar ────────────────────────────────────────── */}
      <Navbar
        account={account}
        mockUsdBalance={mockUsdBalance}
        connecting={connecting}
        onConnect={connect}
        onDisconnect={disconnect}
        isOnBaseSepolia={isOnBaseSepolia}
      />

      {/* ── Wrong network banner ──────────────────────────── */}
      {account && !isOnBaseSepolia && (
        <div className="bg-red-500/10 border-b border-red-500/20 px-4 py-2 text-center">
          <span className="font-mono text-sm text-red-400">
            ⚠ Please switch to Base Sepolia.{" "}
          </span>
          <button
            onClick={switchToBaseSepolia}
            className="font-mono text-sm text-red-300 underline hover:text-red-200 transition-colors"
          >
            Switch now
          </button>
        </div>
      )}

      {/* ── Ticker tape ──────────────────────────────────── */}
      <div className="overflow-hidden bg-dark-800 border-b border-dark-400/30 py-2">
        <div className="ticker-tape font-mono text-xs text-slate-600">
          {Array(4).fill(
            "  🎫 TicketChain · No ETH Required · UGF Powered · Base Sepolia · Gasless NFTs · Mock USD Gas · "
          ).join("")}
        </div>
      </div>

      {/* ── Main content ──────────────────────────────────── */}
      <div className="relative z-10">
        {!account ? (
          <WalletPrompt
            onConnect={connect}
            connecting={connecting}
            error={error}
            isMetaMaskInstalled={isMetaMaskInstalled}
          />
        ) : (
          <Home
            signer={signer}
            account={account}
            provider={provider}
          />
        )}
      </div>

      {/* ── Footer ───────────────────────────────────────── */}
      <Footer />
    </div>
  );
}
