// ============================================================
// components/MyTickets.jsx
// Shows NFT tickets the connected user has minted
// ============================================================

import React, { useEffect, useState } from "react";
import { ethers }                      from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";

export default function MyTickets({ provider, account }) {
  const [tickets,  setTickets]  = useState([]);
  const [loading,  setLoading]  = useState(false);

  useEffect(() => {
    if (!provider || !account) return;

    const fetchTickets = async () => {
      setLoading(true);
      try {
        const contract = new ethers.Contract(
          CONTRACT_ADDRESS,
          CONTRACT_ABI,
          provider
        );

        // Get all token IDs owned by this user
        const tokenIds = await contract.getTicketsByUser(account);

        // For each token ID, fetch ticket metadata
        const ticketData = await Promise.all(
          tokenIds.map(async (id) => {
            const ticket = await contract.tickets(id);
            return {
              tokenId:   id.toString(),
              eventName: ticket.eventName,
              timestamp: new Date(Number(ticket.timestamp) * 1000).toLocaleDateString(),
            };
          })
        );

        setTickets(ticketData.reverse()); // newest first
      } catch (err) {
        console.error("Failed to fetch tickets:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, [provider, account]);

  if (!account) return null;
  if (loading) {
    return (
      <div className="text-center py-6">
        <span className="font-mono text-sm text-slate-500 animate-pulse">
          Loading your tickets...
        </span>
      </div>
    );
  }
  if (tickets.length === 0) return null;

  return (
    <section className="mt-16 animate-fade-in">
      <h2 className="font-display font-bold text-white text-2xl mb-6">
        Your Tickets
        <span className="ml-2 font-mono text-sm text-brand-400 font-normal">
          ({tickets.length})
        </span>
      </h2>

      <div className="flex flex-wrap gap-3">
        {tickets.map((t) => (
          <div
            key={t.tokenId}
            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-dark-700 border border-brand-500/20 hover:border-brand-500/40 transition-colors"
          >
            <span className="text-2xl">🎫</span>
            <div>
              <p className="font-display font-semibold text-white text-sm">
                {t.eventName}
              </p>
              <p className="font-mono text-xs text-slate-500">
                #{t.tokenId} · {t.timestamp}
              </p>
            </div>
            <a
              href={`https://sepolia.basescan.org/token/${CONTRACT_ADDRESS}?a=${t.tokenId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 text-brand-500 hover:text-brand-300 text-xs font-mono"
            >
              ↗
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
