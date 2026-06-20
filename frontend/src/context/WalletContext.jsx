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
        
        let provider = new ethers.BrowserProvider(window.ethereum);
        let signer = await provider.getSigner();
        let network = await provider.getNetwork();
        let balance = await provider.getBalance(accounts[0]);
        
        // Check network
        const targetChainId = import.meta.env.VITE_CHAIN_ID || "31337";
        if (network.chainId.toString() !== targetChainId) {
          try {
            await window.ethereum.request({
              method: 'wallet_switchEthereumChain',
              params: [{ chainId: `0x${parseInt(targetChainId).toString(16)}` }]
            });
            // Re-fetch parameters on successful switch!
            provider = new ethers.BrowserProvider(window.ethereum);
            signer = await provider.getSigner();
            network = await provider.getNetwork();
            balance = await provider.getBalance(accounts[0]);
          } catch (switchError) {
            // Code 4902 indicates that the network has not been added to MetaMask.
            if (switchError.code === 4902) {
              try {
                await window.ethereum.request({
                  method: 'wallet_addEthereumChain',
                  params: [
                    {
                      chainId: `0x${parseInt(targetChainId).toString(16)}`,
                      chainName: 'Hardhat Localhost',
                      rpcUrls: [import.meta.env.VITE_RPC_URL || 'http://localhost:8545'],
                      nativeCurrency: {
                        name: 'Ether',
                        symbol: 'ETH',
                        decimals: 18
                      }
                    }
                  ]
                });
                provider = new ethers.BrowserProvider(window.ethereum);
                signer = await provider.getSigner();
                network = await provider.getNetwork();
                balance = await provider.getBalance(accounts[0]);
              } catch (addError) {
                throw new Error('Please add the required network (Localhost 8545) to your wallet.');
              }
            } else {
              throw switchError;
            }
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
  
  // Auto-connect if already authorized
  React.useEffect(() => {
    const checkAutoConnect = async () => {
      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            connectWallet('metamask');
          }
        } catch (error) {
          console.error('Auto-connect check failed:', error);
        }
      }
    };
    checkAutoConnect();
  }, [connectWallet]);
  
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
