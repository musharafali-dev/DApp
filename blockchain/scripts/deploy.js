const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // Get current nonce
  const nonce = await deployer.getNonce();
  console.log("Current nonce:", nonce);

  // Deterministically calculate contract addresses
  // Nonce N   -> Escrow
  // Nonce N+1 -> ReviewSystem (needs Marketplace address at Nonce N+2)
  // Nonce N+2 -> Marketplace (needs Escrow and ReviewSystem)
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

  console.log("Deterministic Addresses:");
  console.log(" - Escrow Address:", escrowAddress);
  console.log(" - ReviewSystem Address:", reviewSystemAddress);
  console.log(" - Marketplace Address:", marketplaceAddress);

  // 1. Deploy Escrow
  console.log("Deploying Escrow...");
  const Escrow = await ethers.getContractFactory("Escrow");
  const escrow = await Escrow.deploy();
  await escrow.waitForDeployment();
  const actualEscrowAddress = await escrow.getAddress();
  console.log("Escrow deployed to:", actualEscrowAddress);

  if (actualEscrowAddress.toLowerCase() !== escrowAddress.toLowerCase()) {
    throw new Error(`Escrow address mismatch! Expected ${escrowAddress}, got ${actualEscrowAddress}`);
  }

  // 2. Deploy ReviewSystem
  console.log("Deploying ReviewSystem...");
  const ReviewSystem = await ethers.getContractFactory("ReviewSystem");
  const reviewSystem = await ReviewSystem.deploy(marketplaceAddress);
  await reviewSystem.waitForDeployment();
  const actualReviewSystemAddress = await reviewSystem.getAddress();
  console.log("ReviewSystem deployed to:", actualReviewSystemAddress);

  if (actualReviewSystemAddress.toLowerCase() !== reviewSystemAddress.toLowerCase()) {
    throw new Error(`ReviewSystem address mismatch! Expected ${reviewSystemAddress}, got ${actualReviewSystemAddress}`);
  }

  // 3. Deploy Marketplace
  console.log("Deploying Marketplace...");
  const Marketplace = await ethers.getContractFactory("Marketplace");
  const marketplace = await Marketplace.deploy(escrowAddress, reviewSystemAddress);
  await marketplace.waitForDeployment();
  const actualMarketplaceAddress = await marketplace.getAddress();
  console.log("Marketplace deployed to:", actualMarketplaceAddress);

  if (actualMarketplaceAddress.toLowerCase() !== marketplaceAddress.toLowerCase()) {
    throw new Error(`Marketplace address mismatch! Expected ${marketplaceAddress}, got ${actualMarketplaceAddress}`);
  }

  // 4. Link Marketplace in Escrow
  console.log("Setting marketplace address in Escrow...");
  const tx = await escrow.setMarketplace(marketplaceAddress);
  await tx.wait();
  console.log("Marketplace linked in Escrow successfully.");

  console.log("Deployment fully completed!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
