// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

interface IEscrow {
    function createEscrow(
        uint256 orderId,
        address buyer,
        address seller,
        uint256 amount
    ) external payable returns (uint256 escrowId);

    function releaseFunds(uint256 escrowId) external;

    function raiseDispute(uint256 escrowId, string calldata reason) external;
}
