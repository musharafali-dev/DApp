import { useMemo } from 'react';
import { ethers } from 'ethers';
import { useWallet } from './useWallet';

import { CONTRACT_ADDRESSES, ABIS } from '../services/blockchain';

export function useContract(contractName) {
  const { provider, signer } = useWallet();

  const contract = useMemo(() => {
    const address = CONTRACT_ADDRESSES[contractName];
    const abi = ABIS[contractName];

    if (!address || !abi || (!provider && !signer)) {
      return null;
    }

    try {
      return new ethers.Contract(address, abi, signer || provider);
    } catch (error) {
      console.error(`Error initializing contract ${contractName}:`, error);
      return null;
    }
  }, [contractName, provider, signer]);

  return contract;
}
