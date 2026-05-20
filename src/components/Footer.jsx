// ============================================================
// components/Footer.jsx
// ============================================================

import React from "react";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-dark-400/50 py-8 px-4">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">🎫</span>
          <span className="font-display font-semibold text-slate-400">
            TicketChain
          </span>
          <span className="font-mono text-xs text-slate-600">
            — Gasless NFT Tickets
          </span>
        </div>

        <div className="flex items-center gap-6 font-mono text-xs text-slate-600">
          <a
            href="https://sepolia.basescan.org"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-brand-400 transition-colors"
          >
            BaseScan ↗
          </a>
          <a
            href="https://docs.tychilabs.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-brand-400 transition-colors"
          >
            UGF Docs ↗
          </a>
          <span>Base Sepolia Testnet</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-brand-400 rounded-full animate-pulse" />
          <span className="font-mono text-xs text-slate-600">
            Powered by Universal Gas Framework
          </span>
        </div>
      </div>
    </footer>
  );
}
