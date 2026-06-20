import { useState, useCallback } from 'react';
import api from '../services/api';
import { useContract } from './useContract';
import { ethers } from 'ethers';

export function useProducts() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const marketplaceContract = useContract('marketplace');

  const fetchProducts = useCallback(async (filters = {}, page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page,
        category: filters.category && filters.category !== 'all' ? filters.category : undefined,
        minPrice: filters.minPrice || undefined,
        maxPrice: filters.maxPrice || undefined,
        search: filters.search || undefined,
        sortBy: filters.sortBy || 'newest'
      };

      const response = await api.get('/products', { params });
      setLoading(false);
      return response.data;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      return { products: [], pages: 1 };
    }
  }, []);

  const fetchProduct = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/products/${id}`);
      setLoading(false);
      return response.data.product;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      return null;
    }
  }, []);

  const createProduct = async (productData, images) => {
    setLoading(true);
    setError(null);
    try {
      if (!marketplaceContract) {
        throw new Error('Marketplace contract not initialized. Connect wallet first.');
      }

      // 1. Convert price to wei
      const priceInWei = ethers.parseEther(productData.price.toString());

      // 2. Upload metadata object or use the first image's IPFS hash as reference
      const ipfsHash = images[0]?.ipfsHash || 'QmDefaultPlaceholderHash';

      // 3. Send transaction on-chain
      const tx = await marketplaceContract.listProduct(
        productData.name,
        productData.description,
        priceInWei,
        productData.quantity,
        ipfsHash
      );

      // Wait for block confirmation
      const receipt = await tx.wait();
      
      // 4. Register in MongoDB via backend
      const response = await api.post('/products', {
        name: productData.name,
        description: productData.description,
        price: parseFloat(productData.price),
        category: productData.category,
        quantity: parseInt(productData.quantity),
        images,
        transactionHash: receipt.hash,
        ipfsHash
      });

      setLoading(false);
      return response.data.product;
    } catch (err) {
      setLoading(false);
      const errMsg = err.message;
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  const updateProduct = async (id, productData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.put(`/products/${id}`, productData);
      setLoading(false);
      return response.data.product;
    } catch (err) {
      setLoading(false);
      const errMsg = err.message;
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  return { fetchProducts, fetchProduct, createProduct, updateProduct, loading, error };
}
