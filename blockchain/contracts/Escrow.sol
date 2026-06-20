// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./interfaces/IEscrow.sol";

contract Escrow is IEscrow, AccessControl, ReentrancyGuard {
    bytes32 public constant MODERATOR_ROLE = keccak256("MODERATOR_ROLE");
    address public marketplace;

    enum EscrowStatus {
        AWAITING_PAYMENT,
        FUNDS_HELD,
        BUYER_CONFIRMED,
        FUNDS_RELEASED,
        DISPUTED,
        RESOLVED,
        TIMEOUT
    }

    struct EscrowTransaction {
        uint256 orderId;
        address buyer;
        address seller;
        uint256 amount;
        EscrowStatus status;
        uint256 createdAt;
        uint256 disputeTimeout;
    }

    mapping(uint256 => EscrowTransaction) public escrows;
    uint256 private _escrowIds;
    uint256 public constant TIMEOUT_PERIOD = 7 days;

    event EscrowCreated(
        uint256 indexed escrowId,
        uint256 indexed orderId,
        address buyer,
        address seller,
        uint256 amount
    );
    event FundsReleased(uint256 indexed escrowId, address to, uint256 amount);
    event DisputeRaised(uint256 indexed escrowId, string reason);
    event DisputeResolved(uint256 indexed escrowId, uint256 buyerRefund, uint256 sellerPayment);
    event ReceiptConfirmed(uint256 indexed escrowId, address buyer);

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MODERATOR_ROLE, msg.sender);
    }

    modifier onlyMarketplace() {
        require(msg.sender == marketplace, "Only marketplace allowed");
        _;
    }

    modifier onlyBuyer(uint256 escrowId) {
        require(escrows[escrowId].buyer == msg.sender, "Only buyer allowed");
        _;
    }

    modifier onlyModerator() {
        require(hasRole(MODERATOR_ROLE, msg.sender), "Only moderator allowed");
        _;
    }

    function setMarketplace(address _marketplace) external onlyRole(DEFAULT_ADMIN_ROLE) {
        marketplace = _marketplace;
    }

    function createEscrow(
        uint256 orderId,
        address buyer,
        address seller,
        uint256 amount
    ) external payable onlyMarketplace returns (uint256) {
        require(msg.value == amount, "Must send exact amount");
        _escrowIds++;
        uint256 escrowId = _escrowIds;

        escrows[escrowId] = EscrowTransaction({
            orderId: orderId,
            buyer: buyer,
            seller: seller,
            amount: amount,
            status: EscrowStatus.FUNDS_HELD,
            createdAt: block.timestamp,
            disputeTimeout: block.timestamp + TIMEOUT_PERIOD
        });

        emit EscrowCreated(escrowId, orderId, buyer, seller, amount);
        return escrowId;
    }

    function releaseFunds(uint256 escrowId) external nonReentrant {
        EscrowTransaction storage transaction = escrows[escrowId];
        require(
            msg.sender == transaction.buyer || 
            msg.sender == marketplace || 
            hasRole(MODERATOR_ROLE, msg.sender),
            "Not authorized"
        );
        require(transaction.status == EscrowStatus.FUNDS_HELD || transaction.status == EscrowStatus.DISPUTED, "Invalid status");

        transaction.status = EscrowStatus.FUNDS_RELEASED;
        payable(transaction.seller).transfer(transaction.amount);

        emit FundsReleased(escrowId, transaction.seller, transaction.amount);
    }

    function confirmReceipt(uint256 escrowId) external onlyBuyer(escrowId) nonReentrant {
        EscrowTransaction storage transaction = escrows[escrowId];
        require(transaction.status == EscrowStatus.FUNDS_HELD, "Invalid status");

        transaction.status = EscrowStatus.BUYER_CONFIRMED;
        payable(transaction.seller).transfer(transaction.amount);

        emit ReceiptConfirmed(escrowId, msg.sender);
        emit FundsReleased(escrowId, transaction.seller, transaction.amount);
    }

    function raiseDispute(uint256 escrowId, string calldata reason) external {
        EscrowTransaction storage transaction = escrows[escrowId];
        require(msg.sender == transaction.buyer || msg.sender == transaction.seller, "Only party allowed");
        require(transaction.status == EscrowStatus.FUNDS_HELD, "Invalid status");

        transaction.status = EscrowStatus.DISPUTED;
        emit DisputeRaised(escrowId, reason);
    }

    function resolveDispute(
        uint256 escrowId,
        uint256 buyerAmount,
        uint256 sellerAmount
    ) external onlyModerator nonReentrant {
        EscrowTransaction storage transaction = escrows[escrowId];
        require(transaction.status == EscrowStatus.DISPUTED, "Not disputed");
        require(buyerAmount + sellerAmount == transaction.amount, "Sum must equal total");

        transaction.status = EscrowStatus.RESOLVED;

        if (buyerAmount > 0) {
            payable(transaction.buyer).transfer(buyerAmount);
        }
        if (sellerAmount > 0) {
            payable(transaction.seller).transfer(sellerAmount);
        }

        emit DisputeResolved(escrowId, buyerAmount, sellerAmount);
    }

    function autoResolve(uint256 escrowId) external nonReentrant {
        EscrowTransaction storage transaction = escrows[escrowId];
        require(transaction.status == EscrowStatus.FUNDS_HELD, "Invalid status");
        require(block.timestamp > transaction.disputeTimeout, "Timeout not reached");

        transaction.status = EscrowStatus.TIMEOUT;
        payable(transaction.seller).transfer(transaction.amount);

        emit FundsReleased(escrowId, transaction.seller, transaction.amount);
    }
}
