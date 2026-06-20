import { useState, useCallback } from 'react';
import api from '../services/api';
import { useContract } from './useContract';

export function useReviews() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const marketplaceContract = useContract('marketplace');

  const fetchProductReviews = useCallback(async (productId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/reviews/product/${productId}`);
      setLoading(false);
      return response.data.reviews;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      return [];
    }
  }, []);

  const fetchSellerReviews = useCallback(async (sellerAddress) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/reviews/seller/${sellerAddress}`);
      setLoading(false);
      return response.data.reviews;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      return [];
    }
  }, []);

  const submitReview = async (orderId, rating, comment, ipfsMetadataHash = 'On-Chain') => {
    setLoading(true);
    setError(null);
    try {
      if (!marketplaceContract) {
        throw new Error('Marketplace contract not initialized');
      }

      // Fetch order details to get blockchainOrderId
      const orderResponse = await api.get(`/orders/${orderId}`);
      const blockchainOrderId = orderResponse.data.order.blockchainOrderId;

      if (!blockchainOrderId) {
        throw new Error('Order does not have a valid blockchain ID');
      }

      // 1. Submit review on-chain
      const tx = await marketplaceContract.submitReview(
        blockchainOrderId,
        rating,
        comment,
        ipfsMetadataHash
      );
      await tx.wait();

      // 2. Submit review to backend
      const response = await api.post('/reviews', {
        orderId,
        rating,
        comment,
        ipfsMetadataHash
      });

      setLoading(false);
      return response.data.review;
    } catch (err) {
      setLoading(false);
      const errMsg = err.message;
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  const flagReview = async (reviewId, reason) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.put(`/reviews/${reviewId}/flag`, {
        reason
      });
      setLoading(false);
      return response.data;
    } catch (err) {
      setLoading(false);
      const errMsg = err.message;
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  return { fetchProductReviews, fetchSellerReviews, submitReview, flagReview, loading, error };
}
