import { useState, useCallback } from 'react';
import api from '../services/api';
import { useContract } from './useContract';
import { ethers } from 'ethers';

export function useOrders() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const marketplaceContract = useContract('marketplace');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/orders');
      setLoading(false);
      return response.data.orders;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      return [];
    }
  }, []);

  const fetchOrderDetail = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/orders/${id}`);
      setLoading(false);
      return response.data.order;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      return null;
    }
  }, []);

  const createOrder = async (productId, quantity, pricePerItem, shippingInfo) => {
    setLoading(true);
    setError(null);
    try {
      if (!marketplaceContract) {
        throw new Error('Marketplace contract not initialized');
      }

      // Convert total price to wei
      const totalAmountEth = parseFloat(pricePerItem) * parseInt(quantity);
      const totalAmountWei = ethers.parseEther(totalAmountEth.toString());

      // Get MongoDB product ID and retrieve the blockchain product ID
      const productResponse = await api.get(`/products/${productId}`);
      const blockchainProductId = productResponse.data.product.blockchainProductId;

      if (blockchainProductId === undefined || blockchainProductId === null) {
        throw new Error('This product is not listed on-chain yet');
      }

      // 1. Send purchaseProduct transaction
      const tx = await marketplaceContract.purchaseProduct(
        blockchainProductId,
        quantity,
        { value: totalAmountWei }
      );

      const receipt = await tx.wait();

      // 2. Register purchase on backend
      const response = await api.post('/orders', {
        productId,
        quantity,
        totalPrice: totalAmountEth,
        transactionHash: receipt.hash,
        shippingInfo
      });

      setLoading(false);
      return response.data.order;
    } catch (err) {
      setLoading(false);
      const errMsg = err.message;
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  const shipOrder = async (orderId, shippingInfo) => {
    setLoading(true);
    setError(null);
    try {
      if (!marketplaceContract) {
        throw new Error('Marketplace contract not initialized');
      }

      const orderResponse = await api.get(`/orders/${orderId}`);
      const blockchainOrderId = orderResponse.data.order.blockchainOrderId;

      if (!blockchainOrderId) {
        throw new Error('Order does not have a valid blockchain ID');
      }

      // 1. Mark as shipped on-chain
      const tx = await marketplaceContract.shipOrder(blockchainOrderId);
      await tx.wait();

      // 2. Mark as shipped on backend
      const response = await api.put(`/orders/${orderId}/status`, {
        status: 'shipped',
        shippingInfo
      });

      setLoading(false);
      return response.data.order;
    } catch (err) {
      setLoading(false);
      const errMsg = err.message;
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  const confirmReceipt = async (orderId) => {
    setLoading(true);
    setError(null);
    try {
      if (!marketplaceContract) {
        throw new Error('Marketplace contract not initialized');
      }

      const orderResponse = await api.get(`/orders/${orderId}`);
      const blockchainOrderId = orderResponse.data.order.blockchainOrderId;

      if (!blockchainOrderId) {
        throw new Error('Order does not have a valid blockchain ID');
      }

      // 1. Confirm receipt on-chain
      const tx = await marketplaceContract.confirmReceipt(blockchainOrderId);
      await tx.wait();

      // 2. Confirm receipt on backend
      const response = await api.put(`/orders/${orderId}/status`, {
        status: 'delivered'
      });

      setLoading(false);
      return response.data.order;
    } catch (err) {
      setLoading(false);
      const errMsg = err.message;
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  const raiseDispute = async (orderId, reason) => {
    setLoading(true);
    setError(null);
    try {
      if (!marketplaceContract) {
        throw new Error('Marketplace contract not initialized');
      }

      const orderResponse = await api.get(`/orders/${orderId}`);
      const blockchainOrderId = orderResponse.data.order.blockchainOrderId;

      if (!blockchainOrderId) {
        throw new Error('Order does not have a valid blockchain ID');
      }

      // 1. Raise dispute on-chain
      const tx = await marketplaceContract.raiseDispute(blockchainOrderId, reason);
      await tx.wait();

      // 2. Raise dispute on backend
      const response = await api.post(`/orders/${orderId}/dispute`, {
        reason
      });

      setLoading(false);
      return response.data.order;
    } catch (err) {
      setLoading(false);
      const errMsg = err.message;
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  return { fetchOrders, fetchOrderDetail, createOrder, shipOrder, confirmReceipt, raiseDispute, loading, error };
}
