// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "./interfaces/IMarketplace.sol";
import "./interfaces/IEscrow.sol";
import "./interfaces/IReviewSystem.sol";

/**
 * @title Marketplace
 * @notice Core marketplace contract implementing IMarketplace interface
 * @dev Manages product listings, purchases, and review delegation
 */
contract Marketplace is IMarketplace, AccessControl, ReentrancyGuard, Pausable {
    
    // Role definitions
    bytes32 public constant MODERATOR_ROLE = keccak256("MODERATOR_ROLE");
    bytes32 public constant SELLER_ROLE = keccak256("SELLER_ROLE");
    
    // State variables
    uint256 private _productIds;
    uint256 private _orderIds;
    
    IEscrow public escrow;
    IReviewSystem public reviewSystem;
    
    uint256 public platformFee = 250; // 2.5% in basis points
    uint256 public constant MAX_FEE = 1000; // 10% maximum
    
    // Mappings for verified sellers
    mapping(address => bool) public verifiedSellers;
    
    // Enums
    enum OrderStatus {
        PENDING,
        CONFIRMED,
        SHIPPED,
        DELIVERED,
        DISPUTED,
        RESOLVED,
        CANCELLED,
        REFUNDED
    }
    
    // Structs
    struct Product {
        uint256 id;
        address seller;
        string name;
        string description;
        uint256 price;
        uint256 quantity;
        string ipfsHash;
        bool isActive;
        uint256 createdAt;
    }
    
    struct Order {
        uint256 id;
        uint256 productId;
        address buyer;
        address seller;
        uint256 quantity;
        uint256 totalPrice;
        uint256 escrowId;
        OrderStatus status;
        uint256 createdAt;
        bool reviewed;
    }
    
    // Storage mappings
    mapping(uint256 => Product) public products;
    mapping(uint256 => Order) public orders;
    mapping(address => uint256[]) public sellerProducts;
    mapping(address => uint256[]) public buyerOrders;
    
    // Events
    event ProductListed(
        uint256 indexed productId,
        address indexed seller,
        string name,
        uint256 price,
        uint256 timestamp
    );
    
    event ProductUpdated(
        uint256 indexed productId,
        address indexed seller
    );
    
    event ProductDelisted(uint256 indexed productId);
    
    event ProductPurchased(
        uint256 indexed productId,
        uint256 indexed orderId,
        address indexed buyer,
        uint256 quantity,
        uint256 totalPrice
    );
    
    event OrderStatusUpdated(
        uint256 indexed orderId,
        OrderStatus status
    );
    
    event PlatformFeeUpdated(uint256 newFee);
    
    event SellerVerified(address indexed seller);
    
    event ReviewSubmitted(
        uint256 indexed orderId,
        uint256 indexed reviewId,
        address indexed buyer,
        uint8 rating
    );
    
    constructor(
        address _escrow,
        address _reviewSystem
    ) {
        require(_escrow != address(0), "Invalid escrow address");
        require(_reviewSystem != address(0), "Invalid review system address");
        
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MODERATOR_ROLE, msg.sender);
        
        escrow = IEscrow(_escrow);
        reviewSystem = IReviewSystem(_reviewSystem);
    }
    
    // ============ IMarketplace Implementation ============
    
    /**
     * @inheritdoc IMarketplace
     */
    function getOrderSeller(uint256 orderId) external view override returns (address) {
        require(orders[orderId].createdAt != 0, "Order does not exist");
        return orders[orderId].seller;
    }
    
    /**
     * @inheritdoc IMarketplace
     */
    function getOrderBuyer(uint256 orderId) external view override returns (address) {
        require(orders[orderId].createdAt != 0, "Order does not exist");
        return orders[orderId].buyer;
    }
    
    /**
     * @inheritdoc IMarketplace
     */
    function getOrderProduct(uint256 orderId) external view override returns (uint256) {
        require(orders[orderId].createdAt != 0, "Order does not exist");
        return orders[orderId].productId;
    }
    
    /**
     * @inheritdoc IMarketplace
     * @notice Submit a review for a completed order
     * @dev Only the buyer can review, order must be DELIVERED, and not already reviewed
     */
    function submitReview(
        uint256 orderId,
        uint8 rating,
        string calldata comment,
        string calldata ipfsHash
    ) external override nonReentrant returns (uint256) {
        Order storage order = orders[orderId];
        
        // Validate order exists
        require(order.createdAt != 0, "Order does not exist");
        
        // Ensure caller is the buyer
        require(order.buyer == msg.sender, "Only buyer can review");
        
        // Ensure order is delivered
        require(order.status == OrderStatus.DELIVERED, "Order not delivered");
        
        // Prevent duplicate reviews
        require(!order.reviewed, "Already reviewed");
        
        // Validate rating
        require(rating >= 1 && rating <= 5, "Rating must be 1-5");
        
        // Get the actual seller address
        address seller = order.seller;
        
        // Delegate to review system with actual seller
        uint256 reviewId = reviewSystem.submitReview(
            orderId,
            seller,
            rating,
            comment,
            ipfsHash
        );
        
        // Mark as reviewed
        order.reviewed = true;
        
        emit ReviewSubmitted(orderId, reviewId, msg.sender, rating);
        
        return reviewId;
    }
    
    /**
     * @inheritdoc IMarketplace
     */
    function getProductCount() external view override returns (uint256) {
        return _productIds;
    }
    
    /**
     * @inheritdoc IMarketplace
     */
    function getOrderCount() external view override returns (uint256) {
        return _orderIds;
    }
    
    /**
     * @inheritdoc IMarketplace
     */
    function isVerifiedSeller(address seller) external view override returns (bool) {
        return verifiedSellers[seller];
    }
    
    // ============ Product Management ============
    
    /**
     * @notice List a new product on the marketplace
     */
    function listProduct(
        string calldata name,
        string calldata description,
        uint256 price,
        uint256 quantity,
        string calldata ipfsHash
    ) external whenNotPaused returns (uint256) {
        require(bytes(name).length > 0, "Name required");
        require(bytes(name).length <= 200, "Name too long");
        require(bytes(description).length <= 5000, "Description too long");
        require(price > 0, "Price must be greater than 0");
        require(quantity > 0, "Quantity must be greater than 0");
        require(bytes(ipfsHash).length > 0, "IPFS hash required");
        
        _productIds++;
        uint256 productId = _productIds;
        
        products[productId] = Product({
            id: productId,
            seller: msg.sender,
            name: name,
            description: description,
            price: price,
            quantity: quantity,
            ipfsHash: ipfsHash,
            isActive: true,
            createdAt: block.timestamp
        });
        
        sellerProducts[msg.sender].push(productId);
        
        emit ProductListed(productId, msg.sender, name, price, block.timestamp);
        
        return productId;
    }
    
    /**
     * @notice Update a product listing
     */
    function updateProduct(
        uint256 productId,
        string calldata name,
        string calldata description,
        uint256 price,
        uint256 quantity
    ) external {
        Product storage product = products[productId];
        require(product.seller == msg.sender, "Not product seller");
        require(product.isActive, "Product not active");
        
        if (bytes(name).length > 0) product.name = name;
        if (bytes(description).length > 0) product.description = description;
        if (price > 0) product.price = price;
        if (quantity > 0) product.quantity = quantity;
        
        emit ProductUpdated(productId, msg.sender);
    }
    
    /**
     * @notice Cancel a product listing
     */
    function cancelListing(uint256 productId) external {
        Product storage product = products[productId];
        require(product.seller == msg.sender, "Not product seller");
        require(product.isActive, "Already inactive");
        
        product.isActive = false;
        
        emit ProductDelisted(productId);
    }
    
    // ============ Purchase Management ============
    
    /**
     * @notice Purchase a product
     */
    function purchaseProduct(
        uint256 productId,
        uint256 quantity
    ) external payable nonReentrant whenNotPaused returns (uint256) {
        Product storage product = products[productId];
        
        require(product.isActive, "Product not active");
        require(product.quantity >= quantity, "Insufficient quantity");
        require(msg.sender != product.seller, "Cannot buy own product");
        require(quantity > 0, "Quantity must be greater than 0");
        
        uint256 totalPrice = product.price * quantity;
        require(msg.value >= totalPrice, "Insufficient payment");
        
        // Update product quantity
        product.quantity -= quantity;
        if (product.quantity == 0) {
            product.isActive = false;
        }
        
        // Calculate platform fee
        uint256 fee = (totalPrice * platformFee) / 10000;
        uint256 sellerAmount = totalPrice - fee;
        
        // Create escrow
        _orderIds++;
        uint256 orderId = _orderIds;
        
        uint256 escrowId = escrow.createEscrow{value: sellerAmount}(
            orderId,
            msg.sender,
            product.seller,
            sellerAmount
        );
        
        orders[orderId] = Order({
            id: orderId,
            productId: productId,
            buyer: msg.sender,
            seller: product.seller,
            quantity: quantity,
            totalPrice: totalPrice,
            escrowId: escrowId,
            status: OrderStatus.CONFIRMED,
            createdAt: block.timestamp,
            reviewed: false
        });
        
        buyerOrders[msg.sender].push(orderId);
        
        // Refund excess payment
        if (msg.value > totalPrice) {
            (bool refunded, ) = payable(msg.sender).call{value: msg.value - totalPrice}("");
            require(refunded, "Refund failed");
        }
        
        emit ProductPurchased(productId, orderId, msg.sender, quantity, totalPrice);
        emit OrderStatusUpdated(orderId, OrderStatus.CONFIRMED);
        
        return orderId;
    }
    
    /**
     * @notice Seller marks order as shipped
     */
    function shipOrder(uint256 orderId) external {
        Order storage order = orders[orderId];
        require(order.seller == msg.sender, "Not order seller");
        require(order.status == OrderStatus.CONFIRMED, "Order not confirmed");
        
        order.status = OrderStatus.SHIPPED;
        
        emit OrderStatusUpdated(orderId, OrderStatus.SHIPPED);
    }
    
    /**
     * @notice Buyer confirms receipt
     */
    function confirmReceipt(uint256 orderId) external {
        Order storage order = orders[orderId];
        require(order.buyer == msg.sender, "Not order buyer");
        require(order.status == OrderStatus.SHIPPED, "Order not shipped");
        
        order.status = OrderStatus.DELIVERED;
        escrow.releaseFunds(order.escrowId);
        
        emit OrderStatusUpdated(orderId, OrderStatus.DELIVERED);
    }
    
    /**
     * @notice Raise a dispute
     */
    function raiseDispute(uint256 orderId, string calldata reason) external {
        Order storage order = orders[orderId];
        require(
            order.buyer == msg.sender || order.seller == msg.sender,
            "Not order participant"
        );
        require(
            order.status == OrderStatus.CONFIRMED || 
            order.status == OrderStatus.SHIPPED,
            "Invalid status for dispute"
        );
        
        order.status = OrderStatus.DISPUTED;
        escrow.raiseDispute(order.escrowId, reason);
        
        emit OrderStatusUpdated(orderId, OrderStatus.DISPUTED);
    }
    
    // ============ Admin Functions ============
    
    /**
     * @notice Verify a seller
     */
    function verifySeller(address seller) external onlyRole(MODERATOR_ROLE) {
        verifiedSellers[seller] = true;
        _grantRole(SELLER_ROLE, seller);
        emit SellerVerified(seller);
    }
    
    /**
     * @notice Update platform fee
     */
    function updatePlatformFee(uint256 newFee) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(newFee <= MAX_FEE, "Fee exceeds maximum");
        platformFee = newFee;
        emit PlatformFeeUpdated(newFee);
    }
    
    /**
     * @notice Pause the marketplace
     */
    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }
    
    /**
     * @notice Unpause the marketplace
     */
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }
    
    // ============ View Functions ============
    
    /**
     * @notice Get product details
     */
    function getProduct(uint256 productId) external view returns (Product memory) {
        require(products[productId].createdAt != 0, "Product does not exist");
        return products[productId];
    }
    
    /**
     * @notice Get order details
     */
    function getOrder(uint256 orderId) external view returns (Order memory) {
        require(orders[orderId].createdAt != 0, "Order does not exist");
        return orders[orderId];
    }
    
    /**
     * @notice Get seller's products
     */
    function getSellerProducts(address seller) external view returns (uint256[] memory) {
        return sellerProducts[seller];
    }
    
    /**
     * @notice Get buyer's orders
     */
    function getBuyerOrders(address buyer) external view returns (uint256[] memory) {
        return buyerOrders[buyer];
    }
    
    // ============ Fallback ============
    
    receive() external payable {
        revert("Direct payments not accepted");
    }
}
