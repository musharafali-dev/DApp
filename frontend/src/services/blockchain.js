import MarketplaceJSON from '../../../blockchain/artifacts/contracts/Marketplace.sol/Marketplace.json';
import EscrowJSON from '../../../blockchain/artifacts/contracts/Escrow.sol/Escrow.json';
import ReviewSystemJSON from '../../../blockchain/artifacts/contracts/ReviewSystem.sol/ReviewSystem.json';
import TokenJSON from '../../../blockchain/artifacts/contracts/MarketplaceToken.sol/MarketplaceToken.json';
import GovernanceJSON from '../../../blockchain/artifacts/contracts/Governance.sol/Governance.json';

export const CONTRACT_ADDRESSES = {
  marketplace: import.meta.env.VITE_MARKETPLACE_ADDRESS || '',
  escrow: import.meta.env.VITE_ESCROW_ADDRESS || '',
  reviewSystem: import.meta.env.VITE_REVIEW_SYSTEM_ADDRESS || '',
  token: import.meta.env.VITE_TOKEN_ADDRESS || '',
  governance: import.meta.env.VITE_GOVERNANCE_ADDRESS || ''
};

export const ABIS = {
  marketplace: MarketplaceJSON.abi,
  escrow: EscrowJSON.abi,
  reviewSystem: ReviewSystemJSON.abi,
  token: TokenJSON.abi,
  governance: GovernanceJSON.abi
};
