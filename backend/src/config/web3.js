const { ethers } = require('ethers');
const logger = require('../utils/logger');

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL || 'http://localhost:8545');

let marketplaceABI = [];
let escrowABI = [];

try {
  marketplaceABI = require('../../blockchain/artifacts/contracts/Marketplace.sol/Marketplace.json').abi;
} catch (e) {
  logger.warn('Marketplace contract JSON artifact not found. Please compile smart contracts.');
}

try {
  escrowABI = require('../../blockchain/artifacts/contracts/Escrow.sol/Escrow.json').abi;
} catch (e) {
  logger.warn('Escrow contract JSON artifact not found. Please compile smart contracts.');
}

const contractConfig = {
  marketplace: {
    address: process.env.MARKETPLACE_ADDRESS,
    getContract: (signer) => new ethers.Contract(
      process.env.MARKETPLACE_ADDRESS || ethers.ZeroAddress,
      marketplaceABI,
      signer || provider
    )
  },
  escrow: {
    address: process.env.ESCROW_ADDRESS,
    getContract: (signer) => new ethers.Contract(
      process.env.ESCROW_ADDRESS || ethers.ZeroAddress,
      escrowABI,
      signer || provider
    )
  }
};

module.exports = { provider, contractConfig };
