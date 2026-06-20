// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title IMarketplace
 * @notice Interface for the Marketplace contract
 * @dev Used by ReviewSystem and Escrow to interact with Marketplace
 */
interface IMarketplace {
    /**
     * @notice Get the seller address for a specific order
     * @param orderId The order ID to query
     * @return address The seller's wallet address
     */
    function getOrderSeller(uint256 orderId) external view returns (address);
    
    /**
     * @notice Get the buyer address for a specific order
     * @param orderId The order ID to query
     * @return address The buyer's wallet address
     */
    function getOrderBuyer(uint256 orderId) external view returns (address);
    
    /**
     * @notice Get the product ID associated with an order
     * @param orderId The order ID to query
     * @return uint256 The product ID
     */
    function getOrderProduct(uint256 orderId) external view returns (uint256);
    
    /**
     * @notice Submit a review for a completed order
     * @param orderId The order ID to review
     * @param rating Rating from 1-5
     * @param comment Review comment text
     * @param ipfsHash IPFS hash of detailed review metadata
     * @return reviewId The ID of the created review
     */
    function submitReview(
        uint256 orderId,
        uint8 rating,
        string calldata comment,
        string calldata ipfsHash
    ) external returns (uint256);
    
    /**
     * @notice Get the total number of products listed
     */
    function getProductCount() external view returns (uint256);
    
    /**
     * @notice Get the total number of orders placed
     */
    function getOrderCount() external view returns (uint256);
    
    /**
     * @notice Check if an address is a verified seller
     * @param seller The address to check
     * @return bool Whether the address is a verified seller
     */
    function isVerifiedSeller(address seller) external view returns (bool);
}
