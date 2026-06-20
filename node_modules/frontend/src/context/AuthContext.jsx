import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useWallet } from './WalletContext';
import { authService } from '../services/auth';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const { address, signer } = useWallet();
  const [token, setToken] = useState(sessionStorage.getItem('token') || null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Sync token to session storage
  useEffect(() => {
    if (token) {
      sessionStorage.setItem('token', token);
    } else {
      sessionStorage.removeItem('token');
      setUser(null);
    }
  }, [token]);

  // Fetch current user from /auth/me when token changes or address changes
  const fetchMe = useCallback(async (authToken) => {
    if (!authToken || !address) return;
    setLoading(true);
    try {
      const response = await authService.getMe();
      if (response.success && response.user.walletAddress.toLowerCase() === address.toLowerCase()) {
        setUser(response.user);
      } else {
        // Mismatch, logout
        setToken(null);
      }
    } catch (err) {
      console.error('Fetch me failed:', err);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, [address]);

  // Auto-fetch profile when token/address are available
  useEffect(() => {
    if (token && address) {
      if (!user || user.walletAddress.toLowerCase() !== address.toLowerCase()) {
        fetchMe(token);
      }
    }
  }, [token, address, fetchMe, user]);

  // Log out if wallet disconnects or changes
  useEffect(() => {
    if (!address) {
      setToken(null);
      setUser(null);
    } else if (user && user.walletAddress.toLowerCase() !== address.toLowerCase()) {
      setToken(null);
      setUser(null);
    }
  }, [address, user]);

  const login = async () => {
    if (!address || !signer) {
      throw new Error('Please connect your wallet first');
    }
    
    setLoading(true);
    setError(null);
    try {
      // 1. Get nonce
      const nonceRes = await authService.getNonce(address);
      const { nonce, message } = nonceRes;
      
      // 2. Sign message
      const signature = await signer.signMessage(message);
      
      // 3. Authenticate signature with backend
      const loginRes = await authService.login(address, signature);
      
      if (loginRes.success) {
        setToken(loginRes.token);
        setUser(loginRes.user);
        return loginRes.user;
      } else {
        throw new Error('Authentication failed');
      }
    } catch (err) {
      const errMsg = err.message || 'Login failed';
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    if (!token) throw new Error('Not authenticated');
    setLoading(true);
    try {
      const response = await authService.updateProfile(profileData);
      if (response.success) {
        setUser(response.user);
        return response.user;
      }
    } catch (err) {
      const errMsg = err.message || 'Profile update failed';
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    token,
    user,
    loading,
    error,
    login,
    logout,
    updateProfile,
    refetchUser: () => fetchMe(token)
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
