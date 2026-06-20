const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Decentralized Marketplace DApp", function () {
  let Escrow, escrow;
  let ReviewSystem, reviewSystem;
  let Marketplace, marketplace;
  let deployer, seller, buyer, moderator;

  beforeEach(async function () {
    [deployer, seller, buyer, moderator] = await ethers.getSigners();

    // Get current nonce to pre-calculate addresses for circular dependency
    const nonce = await deployer.getNonce();

    const escrowAddress = ethers.getCreateAddress({
      from: deployer.address,
      nonce: nonce
    });

    const reviewSystemAddress = ethers.getCreateAddress({
      from: deployer.address,
      nonce: nonce + 1
    });

    const marketplaceAddress = ethers.getCreateAddress({
      from: deployer.address,
      nonce: nonce + 2
    });

    // 1. Deploy Escrow
    Escrow = await ethers.getContractFactory("Escrow");
    escrow = await Escrow.deploy();
    await escrow.waitForDeployment();

    // 2. Deploy ReviewSystem
    ReviewSystem = await ethers.getContractFactory("ReviewSystem");
    reviewSystem = await ReviewSystem.deploy(marketplaceAddress);
    await reviewSystem.waitForDeployment();

    // 3. Deploy Marketplace
    Marketplace = await ethers.getContractFactory("Marketplace");
    marketplace = await Marketplace.deploy(escrowAddress, reviewSystemAddress);
    await marketplace.waitForDeployment();

    // 4. Link Marketplace in Escrow
    await escrow.setMarketplace(marketplaceAddress);

    // 5. Grant moderator role to moderator signers
    const MODERATOR_ROLE = await marketplace.MODERATOR_ROLE();
    await marketplace.grantRole(MODERATOR_ROLE, moderator.address);
    await reviewSystem.grantRole(MODERATOR_ROLE, moderator.address);
  });

  describe("Deployment & Configuration", function () {
    it("Should link contracts correctly", async function () {
      expect(await escrow.marketplace()).to.equal(await marketplace.getAddress());
      expect(await reviewSystem.marketplace()).to.equal(await marketplace.getAddress());
      expect(await marketplace.escrow()).to.equal(await escrow.getAddress());
      expect(await marketplace.reviewSystem()).to.equal(await reviewSystem.getAddress());
    });
  });

  describe("Product Listings", function () {
    it("Should allow a seller to list a product", async function () {
      const tx = await marketplace.connect(seller).listProduct(
        "Mechanical Keyboard",
        "Custom 65% keyboard with tactile switches",
        ethers.parseEther("0.1"),
        5,
        "QmQ65keybHash"
      );

      const receipt = await tx.wait();
      expect(receipt.status).to.equal(1);

      const product = await marketplace.getProduct(1);
      expect(product.name).to.equal("Mechanical Keyboard");
      expect(product.price).to.equal(ethers.parseEther("0.1"));
      expect(product.quantity).to.equal(5n);
      expect(product.seller).to.equal(seller.address);
      expect(product.isActive).to.equal(true);
    });

    it("Should reject listing with zero price or zero quantity", async function () {
      try {
        await marketplace.connect(seller).listProduct("Zero Price", "Desc", 0, 5, "QmHash");
        expect.fail("Should have reverted on zero price");
      } catch (err) {
        expect(err.message).to.include("Price must be greater than 0");
      }

      try {
        await marketplace.connect(seller).listProduct("Zero Quantity", "Desc", ethers.parseEther("0.1"), 0, "QmHash");
        expect.fail("Should have reverted on zero quantity");
      } catch (err) {
        expect(err.message).to.include("Quantity must be greater than 0");
      }
    });
  });

  describe("Purchase Flow & Escrow", function () {
    beforeEach(async function () {
      await marketplace.connect(seller).listProduct(
        "Art Frame",
        "Unique generative art frame",
        ethers.parseEther("0.5"),
        1,
        "QmArtHash"
      );
    });

    it("Should handle purchasing and lock funds in escrow", async function () {
      const sellerBalanceBefore = await ethers.provider.getBalance(seller.address);

      // Buy the product
      const tx = await marketplace.connect(buyer).purchaseProduct(1, 1, {
        value: ethers.parseEther("0.5")
      });

      const receipt = await tx.wait();
      expect(receipt.status).to.equal(1);

      const order = await marketplace.getOrder(1);
      expect(order.buyer).to.equal(buyer.address);
      expect(order.seller).to.equal(seller.address);
      expect(order.quantity).to.equal(1n);
      expect(order.status).to.equal(1n); // OrderStatus.CONFIRMED (bigint)

      // Check that the product status became inactive (quantity is 0)
      const product = await marketplace.getProduct(1);
      expect(product.isActive).to.equal(false);
      expect(product.quantity).to.equal(0n);

      // Escrow holds funds (price minus platform fee)
      // Platform fee = 2.5% = 0.5 * 0.025 = 0.0125 ETH
      // Escrow amount = 0.5 - 0.0125 = 0.4875 ETH
      const escrowId = order.escrowId;
      const escrowTx = await escrow.escrows(escrowId);
      expect(escrowTx.amount).to.equal(ethers.parseEther("0.4875"));
      expect(escrowTx.status).to.equal(1n); // EscrowStatus.FUNDS_HELD (bigint)

      // Seller should not receive funds yet
      const sellerBalanceAfter = await ethers.provider.getBalance(seller.address);
      expect(sellerBalanceAfter).to.equal(sellerBalanceBefore);
    });
  });

  describe("Shipping, Receipt, & Reviews", function () {
    beforeEach(async function () {
      await marketplace.connect(seller).listProduct(
        "Vintage Bag",
        "Leather travel bag",
        ethers.parseEther("0.2"),
        1,
        "QmBagHash"
      );

      // Purchase product
      await marketplace.connect(buyer).purchaseProduct(1, 1, {
        value: ethers.parseEther("0.2")
      });
    });

    it("Should complete the shipping and delivery receipt confirmation", async function () {
      // 1. Ship order
      const shipTx = await marketplace.connect(seller).shipOrder(1);
      const shipReceipt = await shipTx.wait();
      expect(shipReceipt.status).to.equal(1);

      let order = await marketplace.getOrder(1);
      expect(order.status).to.equal(2n); // OrderStatus.SHIPPED (bigint)

      // 2. Buyer confirms receipt
      const sellerBalanceBefore = await ethers.provider.getBalance(seller.address);
      
      const confirmTx = await marketplace.connect(buyer).confirmReceipt(1);
      const confirmReceipt = await confirmTx.wait();
      expect(confirmReceipt.status).to.equal(1);

      order = await marketplace.getOrder(1);
      expect(order.status).to.equal(3n); // OrderStatus.DELIVERED (bigint)

      // Escrow funds released to seller (0.2 * 97.5% = 0.195 ETH)
      const sellerBalanceAfter = await ethers.provider.getBalance(seller.address);
      expect(sellerBalanceAfter - sellerBalanceBefore).to.equal(ethers.parseEther("0.195"));
    });

    it("Should allow buyer to leave a review and update seller reputation", async function () {
      // Ship and deliver
      await marketplace.connect(seller).shipOrder(1);
      await marketplace.connect(buyer).confirmReceipt(1);

      // Submit review
      const reviewTx = await marketplace.connect(buyer).submitReview(
        1,
        5,
        "Amazing quality and quick delivery!",
        "QmReviewHash"
      );

      const reviewReceipt = await reviewTx.wait();
      expect(reviewReceipt.status).to.equal(1);

      // Review details
      const review = await reviewSystem.getReview(1);
      expect(review.reviewer).to.equal(buyer.address);
      expect(review.seller).to.equal(seller.address);
      expect(review.rating).to.equal(5n); // uint8 is returned as bigint in ethers v6
      expect(review.comment).to.equal("Amazing quality and quick delivery!");

      // Seller reputation
      const rep = await reviewSystem.reputations(seller.address);
      expect(rep.totalReviews).to.equal(1n);
      expect(rep.averageRating).to.equal(500n); // 5.00 avg rating (multiplied by 100)
    });

    it("Should enforce only buyer of the delivered order can review", async function () {
      // Not shipped yet
      try {
        await marketplace.connect(buyer).submitReview(1, 5, "Nice", "QmHash");
        expect.fail("Should have reverted when order is not delivered");
      } catch (err) {
        expect(err.message).to.include("Order not delivered");
      }

      await marketplace.connect(seller).shipOrder(1);
      await marketplace.connect(buyer).confirmReceipt(1);

      // Random user reviews
      try {
        await marketplace.connect(deployer).submitReview(1, 5, "Fake", "QmHash");
        expect.fail("Should have reverted on non-buyer review");
      } catch (err) {
        expect(err.message).to.include("Only buyer can review");
      }
    });
  });
});
