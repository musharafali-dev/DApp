// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

interface IReviewSystem {
    function submitReview(
        uint256 orderId,
        address seller,
        uint8 rating,
        string calldata comment,
        string calldata ipfsHash
    ) external returns (uint256 reviewId);
}
