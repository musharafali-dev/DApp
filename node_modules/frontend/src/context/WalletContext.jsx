import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { ethers } from 'ethers';

const WalletContext = createContext();

const initialState = {
  address: null,
  chainId: null,
  provider: null,
  signer: null,
  balance: '0',
  isConnecting: false,
  isConnected: false,
  error: null
};

function walletReducer(state, action) {
  switch (action.type) {
    case 'SET_CONNECTING':
      return { ...state, isConnecting: true, error: null };
    case 'SET_WALLET':
      return {
        ...state,
        ...action.payload,
        isConnecting: false,
        isConnected: true,
        error: null
      };
    case 'UPDATE_BALANCE':
      return { ...state, balance: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isConnecting: false };
    case 'DISCONNECT':
      return initialState;
    default:
      return state;
  }
}

export function WalletProvider({ children }) {
  const [state, dispatch] = useReducer(walletReducer, initialState);
  
  const connectWallet = useCallback(async (walletType = 'metamask') => {
    dispatch({ type: 'SET_CONNECTING' });
    
    try {
      if (walletType === 'metamask') {
        if (!window.ethereum) {
          throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
        }
        
        // Request account access
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts'
        });
        
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const network = await provider.getNetwork();
        const balance = await provider.getBalance(accounts[0]);
        
        // Check network
        const targetChainId = import.meta.env.VITE_CHAIN_ID || "31337";
        if (network.chainId.toString() !== targetChainId) {
          try {
            await window.ethereum.request({
              method: 'wallet_switchEthereumChain',
              params: [{ chainId: `0x${parseInt(targetChainId).toString(16)}` }]
            });
          } catch (switchError) {
            if (switchError.code === 4902) {
              throw new Error('Please add the required network to your wallet');
            }
            throw switchError;
          }
        }
        
        dispatch({
          type: 'SET_WALLET',
          payload: {
            address: accounts[0],
            chainId: network.chainId.toString(),
            provider,
            signer,
            balance: ethers.formatEther(balance)
          }
        });
      } else if (walletType === 'walletconnect') {
        // WalletConnect implementation
        throw new Error('WalletConnect support coming soon');
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      console.error('Wallet connection error:', error);
    }
  }, []);
  
  const disconnectWallet = useCallback(() => {
    dispatch({ type: 'DISCONNECT' });
  }, []);
  
  const updateBalance = useCallback(async () => {
    if (state.provider && state.address) {
      try {
        const balance = await state.provider.getBalance(state.address);
        dispatch({
          type: 'UPDATE_BALANCE',
          payload: ethers.formatEther(balance)
        });
      } catch (error) {
        console.error('Balance update error:', error);
      }
    }
  }, [state.provider, state.address]);
  
  // Listen for account changes
  React.useEffect(() => {
    if (window.ethereum) {
      const handleAccountsChanged = (accounts) => {
        if (accounts.length === 0) {
          disconnectWallet();
        } else {
          connectWallet('metamask');
        }
      };
      
      const handleChainChanged = () => {
        window.location.reload();
      };
      
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
      
      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, [connectWallet, disconnectWallet]);
  
  const value = {
    ...state,
    connectWallet,
    disconnectWallet,
    updateBalance
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}
