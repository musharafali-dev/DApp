# DMarket Protocol - Comprehensive Project Architecture Report

This report provides a detailed, granular overview of the entire DMarket Decentralized Commerce Platform. It breaks down the smart contracts layer, the backend APIs and caching services, the real-time blockchain event synchronization listeners, the React client application design system, state stores, and the 25+ integrated pages.

---

## 1. High-Level Architecture

DMarket uses a hybrid Web3 design pattern to deliver real-time responsiveness alongside trustless blockchain security guarantees:

```mermaid
graph TD
    Client[React SPA Client] <-->|REST API / JWT| Backend[Express.js Server]
    Client <-->|Ethers.js / Wallet Signer| Blockchain[(Hardhat Local Node)]
    Backend <-->|Mongoose ODM| MongoDB[(MongoDB Database)]
    Backend <-->|Redis Cache Client| Redis[(Redis Cache Node)]
    BackendService[Blockchain Sync Listener] -->|Event Streaming| Blockchain
    BackendService -->|Invalidation & Sync| MongoDB
    BackendService -->|Invalidation| Redis
```

*   **Financial & Reputation Layer (On-Chain)**: All payments, escrow funds storage, shipment milestones, dispute mediation rulings, and seller feedback scores are managed directly by Ethereum smart contracts.
*   **Discovery & Search Layer (Off-Chain)**: The Node/Express server monitors blockchain events, indexing listings and orders in a MongoDB database. This allows fast queries, text searches, and categorization filters, backed by a Redis caching layer to minimize database load.

---

## 2. Smart Contract Suite (`/blockchain/contracts/`)

The on-chain protocol consists of five Solidity smart contracts compiled under compiler version `^0.8.19` and integrated with OpenZeppelin v5 libraries:

### 2.1 `MarketplaceToken.sol`
*   **Purpose**: The utility ERC20 token of the platform ($DMARKET).
*   **Key Logic**:
    *   Mints initial distribution pools for staking and governance voting power.
    *   Allows token owners to stake DMARKET inside the Governance system to earn yields and lower listing transaction fees.

### 2.2 `Marketplace.sol`
*   **Purpose**: The central directory registry for merchants and product listings.
*   **Key Logic**:
    *   `listProduct(...)`: Mints a unique blockchain listing. Stores stock quantities, price targets, category indicators, and IPFS hash pointers.
    *   `purchaseProduct(...)`: Confirms purchases, transfers payment value to the Escrow contract, and reduces product inventory counts.
    *   `submitReview(...)`: Restricts feedback submissions to buyers who have confirmed receipt of delivery. Avoids duplicate reviews, and delegates reviews updates to `ReviewSystem.sol`.
    *   `updatePlatformFee(...)`: Restricts fee setting functions to the default administrator wallet.

### 2.3 `Escrow.sol`
*   **Purpose**: Holds buyer payments in secure, state-locked escrow contracts.
*   **Key Logic**:
    *   `createEscrow(...)`: Triggered solely by the Marketplace contract upon purchase. Locks funds in the contract and computes a 7-day dispute timeout.
    *   `confirmReceipt(...)`: Triggered by the buyer to confirm satisfactory delivery, immediately transferring the locked funds to the merchant.
    *   `raiseDispute(...)`: Allows either buyer or seller to freeze escrow funds if a delivery issue occurs.
    *   `resolveDispute(...)`: Restricts settlement to wallets holding the `MODERATOR_ROLE`. Distributes defined percentage splits to buyer and seller.
    *   `autoResolve(...)`: Releases funds to the seller if the buyer fails to confirm delivery or raise a dispute within the 7-day timeout.

### 2.4 `ReviewSystem.sol`
*   **Purpose**: Stores and computes seller reputation scores immutably.
*   **Key Logic**:
    *   `submitReview(...)`: Computes and records seller rating updates. It pulls the merchant address dynamically from the Marketplace contract `getOrderSeller` method to ensure on-chain safety.

### 2.5 `Governance.sol`
*   **Purpose**: DAO voting portal to direct platform fees and smart contract controls.
*   **Key Logic**:
    *   `createProposal(...)`: Allows DMARKET token holders meeting a threshold to submit parameter updates.
    *   `castVote(...)`: Counts votes proportional to the user's staked token balance.

---

## 3. Backend REST API & Caching Layer (`/backend/`)

Built with Express.js and structured using a Model-View-Controller (MVC) architecture, the backend provides access to the indexed data:

### 3.1 MongoDB Data Models (`/backend/src/models/`)
*   **`User.js`**: Stores wallet address (index, unique), username, email, biography, avatar URL, verification status, role categories (`user`, `seller`, `moderator`, `admin`), and reputation summaries.
*   **`Product.js`**: Tracks blockchain listing IDs, merchant wallet, title, description, category type, price (ETH), stock levels, IPFS hash arrays, status (`active`, `inactive`, `sold`), and average rating metrics.
*   **`Order.js`**: Matches orders to blockchain escrow contract IDs, buyer/seller addresses, product pointers, quantities, pricing, shipment carrier logs, tracking IDs, reviewed states, and status flags.
*   **`Review.js`**: Registers on-chain review transaction details, reviewer address, target seller, star rating (1-5), comments, and flagged indicators.

### 3.2 Key REST Controller Layers (`/backend/src/controllers/`)
*   **`authController.js`**: Implements random nonce authentication. Generates a unique nonce for the wallet, verifies the client's cryptographic signature, and issues a JWT token.
*   **`productController.js`**: Handles listing detail retrievals, database additions, and image uploads proxying to IPFS.
*   **`orderController.js`**: Manages order state transitions (confirmed, shipped, delivered, disputed) and writes shipment tracking codes.
*   **`adminController.js`**: Exposes statistics aggregates, user suspensions, seller verifications, and system health status checks.

### 3.3 Services Layer (`/backend/src/services/`)
*   **`cacheService.js`**: Wraps Redis calls to cache product listings and configurations. Automatically invalidates caches when new listings are minted or updated.
*   **`emailService.js`**: Employs Nodemailer to send emails when transactions change state (confirmed, shipped, disputed). Falls back to terminal logging.

---

## 4. Real-Time Blockchain Sync Listener (`/backend/src/services/blockchainService.js`)

On startup, the backend spins up a background listener using Ethers.js to subscribe to smart contract events:

```
Contract Event Emitted -> blockchainService Intercepts -> MongoDB Updated -> Redis Cache Invalidated
```

*   **`ProductListed`**: Inserts listing data into MongoDB and flushes the Redis products catalog cache.
*   **`ProductPurchased`**: Creates a new database order record, updates product inventory, and sends transaction emails.
*   **`OrderStatusUpdated` / `EscrowCreated`**: Updates order state tracking in MongoDB.
*   **`DisputeRaised` / `DisputeResolved`**: Updates the dispute state, notifies participants, and triggers email alerts.
*   **`ReviewSubmitted` / `ReputationUpdated`**: Creates a review record in MongoDB and recalculates the merchant's average rating.

---

## 5. Frontend Client Application (`/frontend/`)

Built as a React SPA with Vite, the frontend features a dark glassmorphic design system:

### 5.1 Design System & Color Tokens (`/frontend/src/styles/global.css` & `tailwind.config.js`)
*   **Background**: Deep slate OLED `#020617` overlayed with a dynamic mesh grid pattern.
*   **Borders & Cards**: Slate-905 panels featuring indigo and purple glassmorphic glows and borders.
*   **Typography**: *Plus Jakarta Sans* for readable copy, *Orbitron* for headings, and *JetBrains Mono* for blockchain transactions.
*   **Tailwind Config**: Maps the standard `primary` color token to Indigo, and `accent` to Violet/Purple, ensuring styling consistency.

### 5.2 Centralized Services (`/frontend/src/services/`)
*   **`api.js`**: Main Axios instance configured with baseURL `/api/v1`. Automatically attaches the JWT token from `sessionStorage` in the headers.
*   **`auth.js`**: Handles signature nonce requests and login calls.
*   **`admin.js`**: Communicates with backend endpoints for stats, disputes, user statuses, and node monitoring.
*   **`blockchain.js`**: Houses Solidity ABIs and deployed contract addresses.
*   **`store.js`**: Zustand state manager. Stores the user's wishlist, notification alerts list, and comparative metrics overlay.

### 5.3 Custom Hooks (`/frontend/src/hooks/`)
*   **`useWallet.js`**: Wraps MetaMask interactions, monitors address changes, and polls eth balances.
*   **`useAuth.js`**: Signs nonces with MetaMask to acquire JWT auth tokens.
*   **`useContract.js`**: Instantiates ethers contracts with active MetaMask signers.
*   **`useProducts.js` / `useOrders.js` / `useReviews.js`**: Hooks wrapping Axios requests.

---

## 6. Frontend Pages Index (30+ Views)

The page directory is structured as follows:

### 6.1 Core Pages
*   **`Home.jsx`**: Platform landing page. Displays live stats (total volume, transactions) and core values.
*   **`Marketplace.jsx`**: Product directory with filter sidebars, category buttons, ratings, and wishlist/compare widgets.
*   **`ProductPage.jsx`**: Listing details, escrow duration metadata, wallet checkout inputs, and star ratings reviews list.
*   **`CreateProduct.jsx`**: Uploads images to IPFS and mints listings on-chain.
*   **`EditProduct.jsx`**: Lets sellers update listing details or delist items.
*   **`Dashboard.jsx`**: Merchant dashboard with Recharts graphics showing earnings growth, staking metrics, and shipment tools.
*   **`Orders.jsx`**: Lists buyer transactions with custom milestones tracking.
*   **`OrderDetail.jsx`**: Detailed shipment info, on-chain dispute transaction triggers, and star review submission fields.
*   **`Profile.jsx`**: Profile details, verification checks, and reputation star scores.
*   **`Governance.jsx`**: Shows DAO parameters, listing fees, and administrator controls.

### 6.2 Administration suite
*   **`AdminDashboard.jsx`**: Manage accounts, verify sellers, handle disputes, and moderate flagged reviews.
*   **`SuperAdminDashboard.jsx`**: Configure fees, inspect contract addresses, and pause/resume contract transactions.

### 6.3 Public Pages (`/pages/public/`)
*   **`AboutUs.jsx`**: Platform mission statement and core metrics.
*   **`ContactUs.jsx`**: Support form and links to discord/help channels.
*   **`Careers.jsx`**: Open developer and designer position lists.
*   **`FAQ.jsx`**: Collapsible FAQ regarding escrow, fees, and voting.
*   **`Documentation.jsx`**: Developer SDK code snippets and contract interfaces.
*   **`Whitepaper.jsx`**: Academic overview of dispute resolution game theory.
*   **`GovernanceOverview.jsx`**: DAO treasury status and active DIP votes.
*   **`Roadmap.jsx`**: Vertical development timeline.
*   **`Blog.jsx`**: Protocol news feed.
*   **`PressKit.jsx`**: Boilerplates and download assets.

### 6.4 Marketplace Pages (`/pages/marketplace/`)
*   **`FeaturedCollections.jsx`**: Curated items (smart contracts, templates).
*   **`TrendingProducts.jsx`**: Listings sorted by transaction velocity.
*   **`SellerDirectory.jsx`**: Merchant directories with on-chain trust scores.
*   **`ProductComparison.jsx`**: Side-by-side spec grid for up to 3 listings.
*   **`CategoryExplorer.jsx`**: Directory navigation for product categories.

### 6.5 User Pages (`/pages/user/`)
*   **`Wishlist.jsx`**: Lists saved items.
*   **`SavedProducts.jsx`**: Monitors pricing drops and lets users configure alerts.
*   **`NotificationsPage.jsx`**: Live notifications list.
*   **`ActivityFeed.jsx`**: Wallet transaction logs timeline.
*   **`ReferralProgram.jsx`**: Referral link generator and rewards summary.
*   **`RewardsCenter.jsx`**: Staking status, claimable rewards, and yields pools.

### 6.6 Support Pages (`/pages/support/`)
*   **`SupportCenter.jsx`**: Central hub linking to help channels.
*   **`TicketSystem.jsx`**: Ticket history lists and new dispute form fields.
*   **`KnowledgeBase.jsx`**: Troubleshooting guides for checkout, wallet, and fees.
*   **`CommunityForum.jsx`**: Community discussion threads board.

---

## 7. Build, Seed, & Execution Manual

To spin up the entire ecosystem, follow these execution commands:

### 7.1 Database & Cache Services (Docker)
Ensure Docker is active, then launch services:
```bash
docker-compose up -d
```
*This launches MongoDB on port `27017` and Redis on port `6379`.*

### 7.2 Smart Contracts compilation & Node
Compile Solidity contracts and launch the local blockchain node:
```bash
cd blockchain
npm install
npx hardhat node
```
*Spins up a local JSON-RPC server listening at `http://127.0.0.1:8545`.*

### 7.3 Contract Deployment
In a separate terminal, deploy the smart contracts to the active Hardhat local network:
```bash
cd blockchain
npx hardhat run scripts/deploy.js --network localhost
```
*Writes contract addresses to `.env` files.*

### 7.4 Seeding the Database
Seed MongoDB with default merchant accounts, verified profiles, and listings:
```bash
node scripts/seed-db.js
```

### 7.5 Start Backend Server
```bash
cd backend
npm install
npm run dev
```
*Launches API on `http://localhost:5000` and starts contract event listeners.*

### 7.6 Start Frontend App
```bash
cd frontend
npm install
npm run dev
```
*Launches Vite on `http://localhost:5173`.*
