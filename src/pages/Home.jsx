// ============================================================
// pages/Home.jsx — Main page with events grid
// ============================================================

import React, { useState } from "react";
import EventCard            from "../components/EventCard";
import MyTickets            from "../components/MyTickets";
import { useMintTicket, STEPS } from "../hooks/useMintTicket";

const EVENTS = [
  {
    id:          "tech-fest",
    name:        "Tech Fest 2025",
    description: "Three days of talks, workshops, and networking for builders at the frontier of decentralized tech.",
    category:    "Conference",
    date:        "Dec 12-14, 2025",
    location:    "San Francisco, CA",
    icon:        "🚀",
    seats:       142,
    gradient:    "linear-gradient(135deg, #0a1628 0%, #0e2442 40%, #0a3d2e 100%)",
  },
  {
    id:          "workshop",
    name:        "Web3 Workshop",
    description: "Hands-on intro to Solidity, NFTs, and DeFi primitives. Laptops required. Absolute beginners welcome.",
    category:    "Workshop",
    date:        "Nov 5, 2025",
    location:    "Online - Zoom",
    icon:        "🛠️",
    seats:       30,
    gradient:    "linear-gradient(135deg, #1a0a28 0%, #2d1042 40%, #1a1a40 100%)",
  },
  {
    id:          "hackathon",
    name:        "Base Hackathon",
    description: "48-hour build-a-thon on Base with $50k+ in prizes. Ship fast, win big. UGF integration earns bonus points!",
    category:    "Hackathon",
    date:        "Jan 18-20, 2026",
    location:    "New York, NY",
    icon:        "⚡",
    seats:       200,
    gradient:    "linear-gradient(135deg, #1a1200 0%, #2d2200 40%, #1a2800 100%)",
  },
];

export default function Home({ signer, account, provider }) {
  const [activeEventId, setActiveEventId] = useState(null);

  const {
    step,
    quote,
    txHash,
    tokenId,
    error,
    progress,
    isLoading,
    mint,
    reset,
  } = useMintTicket();

  const handleMint = async (event) => {
    if (!signer || !account) return;
    if (isLoading) return;

    if (step === STEPS.FAILED || step === STEPS.SUCCESS) {
      reset();
    }

    setActiveEventId(event.id);

    await mint(signer, account, {
      name:        event.name,
      description: event.description,
      imageUrl:    null,
    });
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

      {/* Hero */}
      <section className="text-center mb-16 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/20 mb-6">
          <div className="w-2 h-2 bg-brand-400 rounded-full animate-pulse" />
          <span className="font-mono text-sm text-brand-300">
            No ETH Required · Gas Paid in Mock USD
          </span>
        </div>

        <h1 className="font-display font-extrabold text-5xl sm:text-6xl text-white mb-4 leading-tight">
          Mint Event Tickets
          <br />
          <span className="text-neon">Completely Gasless</span>
        </h1>

        <p className="text-slate-400 text-lg max-w-xl mx-auto mb-8 leading-relaxed">
          Get NFT tickets for real events — no ETH in your wallet needed.
          Gas fees are handled by the{" "}
          <span className="text-brand-400 font-medium">Universal Gas Framework</span>.
        </p>

        {/* UGF flow steps */}
        <div className="flex flex-wrap justify-center gap-2">
          {[
            { step: "1", label: "Quote gas in Mock USD"  },
            { step: "2", label: "Approve payment"        },
            { step: "3", label: "UGF relays tx on-chain" },
            { step: "4", label: "Ticket NFT confirmed"   },
          ].map(({ step: s, label }) => (
            <div
              key={s}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-dark-600 border border-dark-400 text-sm"
            >
              <span className="w-5 h-5 rounded-full bg-brand-500/20 border border-brand-500/30 flex items-center justify-center font-mono text-brand-400 text-xs font-bold">
                {s}
              </span>
              <span className="text-slate-400 font-body">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Events grid */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-display font-bold text-white text-2xl">
            Upcoming Events
          </h2>
          <span className="font-mono text-xs text-slate-500 px-3 py-1 rounded-full bg-dark-600 border border-dark-400">
            {EVENTS.length} events
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {EVENTS.map((event) => {
            const isThisCard    = activeEventId === event.id;
            const cardMintState = isThisCard
              ? { step, quote, txHash, tokenId, progress, error, isLoading }
              : null;

            return (
              <div key={event.id} className="animate-slide-up">
                <EventCard
                  event={event}
                  onMint={handleMint}
                  mintState={cardMintState}
                  walletConnected={Boolean(account)}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* User tickets */}
      <MyTickets provider={provider} account={account} />

      {/* Info cards */}
      <section className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            icon:  "🔗",
            title: "On-Chain Tickets",
            body:  "Every ticket is a real ERC-721 NFT on Base Sepolia. Permanent, verifiable, transferable.",
          },
          {
            icon:  "⛽",
            title: "Zero Gas Friction",
            body:  "UGF's relayer network sponsors gas in ETH. You only touch Mock USD.",
          },
          {
            icon:  "🛡️",
            title: "Non-Custodial",
            body:  "Your keys, your NFTs. Nothing is ever held by a third party. Smart contracts only.",
          },
        ].map((card) => (
          <div key={card.title} className="glass rounded-2xl p-5 border border-dark-400/30">
            <span className="text-3xl mb-3 block">{card.icon}</span>
            <h3 className="font-display font-bold text-white mb-2">{card.title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{card.body}</p>
          </div>
        ))}
      </section>
    </main>
  );
}