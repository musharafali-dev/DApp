// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "./interfaces/IMarketplace.sol";

/**
 * @title ReviewSystem
 * @notice On-chain review and reputation management
 * @dev Integrates with Marketplace to validate orders and sellers
 */
contract ReviewSystem is AccessControl, Pausable {
    
    bytes32 public constant MODERATOR_ROLE = keccak256("MODERATOR_ROLE");
    
    uint256 private _reviewIds;
    
    // Marketplace contract reference
    address public marketplace;
    
    // Review struct
    struct Review {
        uint256 id;
        uint256 orderId;
        address reviewer;
        address seller;
        uint8 rating;
        string comment;
        string ipfsHash;
        bool isFlagged;
        uint256 createdAt;
    }
    
    // Reputation struct
    struct Reputation {
        uint256 totalReviews;
        uint256 totalRating;
        uint256 positiveReviews;
        uint256 averageRating;
    }
    
    // Storage mappings
    mapping(uint256 => Review) public reviews;
    mapping(address => Reputation) public reputations;
    mapping(address => uint256[]) public sellerReviews;
    mapping(address => uint256[]) public userReviews;
    mapping(uint256 => bool) public orderReviewed;
    
    // Flag tracking
    mapping(uint256 => uint256) public reviewFlags;
    
    // Events
    event ReviewSubmitted(
        uint256 indexed reviewId,
        uint256 indexed orderId,
        address indexed reviewer,
        address seller,
        uint8 rating,
        uint256 timestamp
    );
    
    event ReviewFlagged(
        uint256 indexed reviewId,
        address moderator,
        string reason
    );
    
    event ReputationUpdated(
        address indexed seller,
        uint256 totalReviews,
        uint256 averageRating
    );
    
    constructor(address _marketplace) {
        require(_marketplace != address(0), "Invalid marketplace address");
        
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MODERATOR_ROLE, msg.sender);
        
        marketplace = _marketplace;
    }
    
    /**
     * @notice Submit a review for a completed order
     * @dev Can only be called by Marketplace contract
     * @param orderId The order ID being reviewed
     * @param seller The actual seller address (verified by Marketplace)
     * @param rating Rating from 1-5
     * @param comment Review comment
     * @param ipfsHash IPFS hash of detailed review
     * @return reviewId The ID of the created review
     */
    function submitReview(
        uint256 orderId,
        address seller,
        uint8 rating,
        string calldata comment,
        string calldata ipfsHash
    ) external whenNotPaused returns (uint256) {
        // Only marketplace can call this function
        require(msg.sender == marketplace, "Only marketplace can call");
        
        // Ensure order hasn't been reviewed
        require(!orderReviewed[orderId], "Order already reviewed");
        
        // Validate rating
        require(rating >= 1 && rating <= 5, "Rating must be 1-5");
        
        // Validate seller address
        require(seller != address(0), "Invalid seller address");
        
        // Get the reviewer from the marketplace
        address reviewer = IMarketplace(marketplace).getOrderBuyer(orderId);
        require(reviewer != address(0), "Invalid reviewer");
        require(reviewer != seller, "Cannot review own product");
        
        // Create review
        _reviewIds++;
        uint256 reviewId = _reviewIds;
        
        reviews[reviewId] = Review({
            id: reviewId,
            orderId: orderId,
            reviewer: reviewer,
            seller: seller,
            rating: rating,
            comment: comment,
            ipfsHash: ipfsHash,
            isFlagged: false,
            createdAt: block.timestamp
        });
        
        // Mark order as reviewed
        orderReviewed[orderId] = true;
        
        // Update seller's reviews
        sellerReviews[seller].push(reviewId);
        userReviews[reviewer].push(reviewId);
        
        // Update reputation
        Reputation storage rep = reputations[seller];
        rep.totalReviews++;
        rep.totalRating += rating;
        
        if (rating >= 4) {
            rep.positiveReviews++;
        }
        
        // Calculate average rating (with 2 decimal precision)
        rep.averageRating = (rep.totalRating * 100) / rep.totalReviews;
        
        emit ReviewSubmitted(reviewId, orderId, reviewer, seller, rating, block.timestamp);
        emit ReputationUpdated(seller, rep.totalReviews, rep.averageRating);
        
        return reviewId;
    }
    
    /**
     * @notice Flag a review for moderation
     */
    function flagReview(uint256 reviewId, string calldata reason) external {
        Review storage review = reviews[reviewId];
        require(review.createdAt != 0, "Review does not exist");
        require(!review.isFlagged, "Already flagged");
        require(
            msg.sender == review.reviewer || 
            msg.sender == review.seller ||
            hasRole(MODERATOR_ROLE, msg.sender),
            "Not authorized to flag"
        );
        
        review.isFlagged = true;
        reviewFlags[reviewId]++;
        
        emit ReviewFlagged(reviewId, msg.sender, reason);
    }
    
    /**
     * @notice Remove a flagged review (moderator only)
     */
    function removeReview(uint256 reviewId) external onlyRole(MODERATOR_ROLE) {
        Review storage review = reviews[reviewId];
        require(review.createdAt != 0, "Review does not exist");
        require(review.isFlagged, "Not flagged");
        
        // Clear the review data
        delete reviews[reviewId];
        
        // Note: This doesn't remove from arrays for gas efficiency
        // Frontend should handle filtering deleted reviews
    }
    
    /**
     * @notice Get seller reputation
     */
    function getSellerReputation(address seller) 
        external 
        view 
        returns (
            uint256 totalReviews,
            uint256 averageRating,
            uint256 positiveReviews
        ) 
    {
        Reputation storage rep = reputations[seller];
        return (rep.totalReviews, rep.averageRating, rep.positiveReviews);
    }
    
    /**
     * @notice Get review details
     */
    function getReview(uint256 reviewId) external view returns (Review memory) {
        require(reviews[reviewId].createdAt != 0, "Review does not exist");
        return reviews[reviewId];
    }
    
    /**
     * @notice Get seller's reviews with pagination
     */
    function getSellerReviews(address seller, uint256 page, uint256 pageSize)
        external
        view
        returns (Review[] memory, uint256 total)
    {
        uint256[] storage reviewIds = sellerReviews[seller];
        total = reviewIds.length;
        
        uint256 start = (page - 1) * pageSize;
        if (start >= total) {
            return (new Review[](0), total);
        }
        
        uint256 end = start + pageSize;
        if (end > total) {
            end = total;
        }
        
        uint256 resultSize = end - start;
        Review[] memory result = new Review[](resultSize);
        
        for (uint256 i = 0; i < resultSize; i++) {
            result[i] = reviews[reviewIds[start + i]];
        }
        
        return (result, total);
    }
    
    /**
     * @notice Pause the review system
     */
    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }
    
    /**
     * @notice Unpause the review system
     */
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }
}
