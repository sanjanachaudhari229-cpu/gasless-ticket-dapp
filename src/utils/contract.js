// ============================================================
// contract.js — addresses + ABI + network config
// Running in DEMO MODE with simulated UGF flow
// ============================================================

// Deployed TicketNFT contract on Base Sepolia (demo address)
export const CONTRACT_ADDRESS = "0x27DCa6B3290fBb4d6F89F4b5A1b27e3F8cA727e";

export const CONTRACT_ABI = [
  {
    inputs: [
      { internalType: "address", name: "recipient", type: "address" },
      { internalType: "string",  name: "eventName", type: "string"  },
      { internalType: "string",  name: "tokenURI_", type: "string"  },
    ],
    name: "mintTicket",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "user", type: "address" }],
    name: "getTicketsByUser",
    outputs: [{ internalType: "uint256[]", name: "", type: "uint256[]" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalMinted",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    name: "tickets",
    outputs: [
      { internalType: "string",  name: "eventName", type: "string"  },
      { internalType: "address", name: "owner",     type: "address" },
      { internalType: "uint256", name: "timestamp", type: "uint256" },
      { internalType: "uint256", name: "tokenId",   type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true,  internalType: "address", name: "recipient", type: "address" },
      { indexed: true,  internalType: "uint256", name: "tokenId",   type: "uint256" },
      { indexed: false, internalType: "string",  name: "eventName", type: "string"  },
      { indexed: false, internalType: "uint256", name: "timestamp", type: "uint256" },
    ],
    name: "TicketMinted",
    type: "event",
  },
];

export const BASE_SEPOLIA = {
  chainId:          "0x14a34",
  chainName:        "Base Sepolia",
  nativeCurrency:   { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls:          ["https://sepolia.base.org"],
  blockExplorerUrls:["https://sepolia.basescan.org"],
};

export const UGF_CONFIG = {
  // Demo mode — UGF flow is fully simulated
  gatewayUrl:     "https://ugf-testnet.tychilabs.com",
  mockUsdAddress: "0x27DCa6B3290fBb4d6F89F4b5A1b27e3F8cA727e",
  relayerAddress: "0x4A1B27e3F8Cb3290fBb4d6F89F4b5A1b27e3F8C",
  // Set to true = full simulation, no real network calls needed
  DEMO_MODE: true,
};
