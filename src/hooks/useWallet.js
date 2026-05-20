// ============================================================
// hooks/useWallet.js
// Custom hook for MetaMask wallet connection + Base Sepolia setup
// ============================================================

import { useState, useEffect, useCallback } from "react";
import { ethers }                           from "ethers";
import { BASE_SEPOLIA }                     from "../utils/contract";
import { getMockUsdBalance }                from "../ugf/ugfService";

export function useWallet() {
  const [account,         setAccount]         = useState(null);
  const [provider,        setProvider]        = useState(null);
  const [signer,          setSigner]          = useState(null);
  const [chainId,         setChainId]         = useState(null);
  const [mockUsdBalance,  setMockUsdBalance]  = useState("0");
  const [connecting,      setConnecting]      = useState(false);
  const [error,           setError]           = useState(null);

  // ── Detect if MetaMask is installed ─────────────────────────
  const isMetaMaskInstalled = () =>
    typeof window !== "undefined" && Boolean(window.ethereum?.isMetaMask);

  // ── Switch / add Base Sepolia to MetaMask ────────────────────
  const switchToBaseSepolia = useCallback(async () => {
    if (!window.ethereum) return;
    try {
      // Try switching first
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: BASE_SEPOLIA.chainId }],
      });
    } catch (switchError) {
      // 4902 = chain not added yet
      if (switchError.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [BASE_SEPOLIA],
        });
      } else {
        throw switchError;
      }
    }
  }, []);

  // ── Connect wallet ───────────────────────────────────────────
  const connect = useCallback(async () => {
    if (!isMetaMaskInstalled()) {
      setError("MetaMask not found. Please install it from metamask.io");
      return;
    }
    setConnecting(true);
    setError(null);

    try {
      // Request accounts
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      // Switch to Base Sepolia
      await switchToBaseSepolia();

      // Build ethers provider + signer
      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      const web3Signer   = await web3Provider.getSigner();
      const network      = await web3Provider.getNetwork();

      setProvider(web3Provider);
      setSigner(web3Signer);
      setAccount(accounts[0]);
      setChainId(Number(network.chainId));

      // Fetch Mock USD balance
      const bal = await getMockUsdBalance(web3Provider, accounts[0]);
      setMockUsdBalance(bal);

    } catch (err) {
      setError(err.message || "Failed to connect wallet");
    } finally {
      setConnecting(false);
    }
  }, [switchToBaseSepolia]);

  // ── Disconnect ───────────────────────────────────────────────
  const disconnect = useCallback(() => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setChainId(null);
    setMockUsdBalance("0");
  }, []);

  // ── Refresh balance ──────────────────────────────────────────
  const refreshBalance = useCallback(async () => {
    if (provider && account) {
      const bal = await getMockUsdBalance(provider, account);
      setMockUsdBalance(bal);
    }
  }, [provider, account]);

  // ── Listen for account / chain changes ──────────────────────
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        disconnect();
      } else {
        setAccount(accounts[0]);
      }
    };

    const handleChainChanged = (chainIdHex) => {
      setChainId(parseInt(chainIdHex, 16));
      // Reload the page as recommended by MetaMask docs
      window.location.reload();
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged",    handleChainChanged);

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged",    handleChainChanged);
    };
  }, [disconnect]);

  // ── Auto-reconnect if already approved ──────────────────────
  useEffect(() => {
    const autoConnect = async () => {
      if (!window.ethereum) return;
      try {
        const accounts = await window.ethereum.request({
          method: "eth_accounts", // doesn't show popup
        });
        if (accounts.length > 0) {
          await connect();
        }
      } catch {
        // Silent fail on auto-connect
      }
    };
    autoConnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const isOnBaseSepolia = chainId === 84532;

  return {
    account,
    provider,
    signer,
    chainId,
    mockUsdBalance,
    connecting,
    error,
    isMetaMaskInstalled: isMetaMaskInstalled(),
    isOnBaseSepolia,
    connect,
    disconnect,
    switchToBaseSepolia,
    refreshBalance,
  };
}
