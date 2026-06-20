# DMarket Protocol — Decentralized Commerce Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node version](https://img.shields.io/badge/node-%3E%3D18.0.0-blue.svg)](https://nodejs.org)
[![Solidity Version](https://img.shields.io/badge/solidity-%5E0.8.19-lightgrey.svg)](https://soliditylang.org/)
[![Database](https://img.shields.io/badge/database-MongoDB-green.svg)](https://www.mongodb.com/)
[![Cache](https://img.shields.io/badge/cache-Redis-red.svg)](https://redis.io/)

DMarket is a production-ready, hybrid Web3 Decentralized Commerce (dCommerce) Platform. It combines the security and trustlessness of Ethereum smart contracts (for financial escrows, dispute resolution, merchant reputations, and voting) with the high-performance indexing and caching capabilities of a modern Node.js/Express backend (backed by MongoDB and Redis).

---

## 📖 Table of Contents

1. [High-Level Architecture](#-high-level-architecture)
2. [Technology Stack](#-technology-stack)
3. [Project Directory Layout](#-project-directory-layout)
4. [Prerequisites](#-prerequisites)
5. [Getting Started & Installation](#-getting-started--installation)
    - [1. Workspace Installation](#1-workspace-installation)
    - [2. Spin up Services (Docker)](#2-spin-up-services-docker)
    - [3. Configure Environment Variables](#3-configure-environment-variables)
    - [4. Smart Contract Setup](#4-smart-contract-setup)
    - [5. Seed the Database](#5-seed-the-database)
    - [6. Launch Development Environments](#6-launch-development-environments)
6. [Smart Contract Suite](#-smart-contract-suite)
7. [Backend API & Event Synchronizer](#-backend-api--event-synchronizer)
8. [Frontend Client Application](#-frontend-client-application)
9. [Available NPM Commands](#-available-npm-commands)
10. [Testing & Quality Assurance](#-testing--quality-assurance)

---

## 🏗️ High-Level Architecture

DMarket utilizes a hybrid Web3 pattern where the user's financial assets and trust metrics remain on-chain, while item discoverability, indexing, text search, and notification features are handled off-chain for speed and UX.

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

*   **Financial & Reputation Layer (On-Chain)**: All payments, escrow funds, delivery milestones, dispute resolution percentages, and review structures are stored and governed directly via Solidity contracts on-chain.
*   **Discovery & Search Layer (Off-Chain)**: An Express.js synchronization backend listens for blockchain-emitted events to dynamically update a MongoDB database. Database reads are optimized using a Redis cache layer to deliver milliseconds-range search results.

---

## 🛠️ Technology Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Smart Contracts** | Solidity (`^0.8.19`), OpenZeppelin (v5), Hardhat | Smart contract testing, deployment, and execution suite |
| **Backend REST API** | Express.js, Node.js, JWT, Mongoose | API controllers, JWT authentication, and database modeling |
| **Blockchain Sync** | Ethers.js | Listening for live events on contract addresses and streaming updates to MongoDB |
| **Caching Layer** | Redis | Caches search criteria, settings, and product listings |
| **Database** | MongoDB | Storing listings metadata, tracking indexes, users, orders, and system logs |
| **Frontend UI** | React, Vite, Tailwind CSS, Zustand | Glassmorphic OLED dark-mode responsive client with interactive dashboards |
| **Data Visuals** | Recharts | Earnings growth, sales velocity, and volume metrics rendering |

---

## 📂 Project Directory Layout

```
DApp/
├── backend/            # Express REST API, Event Synchronizer, & MongoDB models
│   ├── src/
│   │   ├── controllers/# Business logic and route handlers
│   │   ├── models/     # MongoDB schemas (User, Product, Order, Review, etc.)
│   │   ├── routes/     # Route endpoints definitions
│   │   └── services/   # Redis cache, emailer, and blockchain sync listeners
│   └── server.js       # Backend entrypoint
├── blockchain/         # Hardhat compilation, contract files, and deployment scripts
│   ├── contracts/      # Solidity contracts (Marketplace, Escrow, Governance, etc.)
│   ├── scripts/        # Deploy and testing utility files
│   └── test/           # Unit tests checking contract execution guarantees
├── frontend/           # React + Vite application
│   ├── src/
│   │   ├── components/ # Reusable layout assets (cards, buttons, widgets)
│   │   ├── context/    # Context stores (Auth, Wallet connections)
│   │   ├── hooks/      # Custom React hooks wrapping api calls and contract signers
│   │   └── pages/      # 30+ interface views (Marketplace, Admin suite, Wishlist, etc.)
│   └── index.html      # Vite SPA entry point
├── scripts/            # Database initialization and seeding utilities
├── docker-compose.yml  # Docker specifications for MongoDB and Redis containers
├── package.json        # NPM workspace orchestrations
└── project_report.md   # Architectural breakdown documentation
```

---

## 📋 Prerequisites

Before proceeding with installation, ensure you have the following installed on your machine:
- [Node.js](https://nodejs.org/) (Version `>=18.0.0`)
- [npm](https://www.npmjs.com/) (Version `>=9.0.0`)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (For MongoDB and Redis)
- [MetaMask Wallet Extension](https://metamask.io/) installed in your browser of choice.

---

## 🚀 Getting Started & Installation

Follow these steps sequentially to configure and run the entire ecosystem locally:

### 1. Workspace Installation
Install all dependencies for the workspaces (root, frontend, backend, and blockchain) in one go:
```bash
npm run install:all
```

### 2. Spin up Services (Docker)
Launch MongoDB, Redis, and their administrative GUIs in the background:
```bash
npm run docker:up
```
This deploys the following services:
- **MongoDB**: Port `27017`
- **Redis**: Port `6379`
- **Mongo Express (MongoDB GUI)**: `http://localhost:8081` (Credentials: `admin`/`marketplace123`)
- **Redis Commander (Redis GUI)**: `http://localhost:8082` (Credentials: `admin`/`marketplace123`)

### 3. Configure Environment Variables
You must configure the `.env` files for each component:

*   **Blockchain (`/blockchain/.env`)**: Copy `blockchain/.env.example` to `blockchain/.env` and update your private keys or remote provider URLs if deploying outside the local testnet.
*   **Backend (`/backend/.env`)**: Copy `backend/.env.example` to `backend/.env` and enter secrets.
*   **Frontend (`/frontend/.env`)**: Copy `frontend/.env.example` to `frontend/.env` to link Vite to the local blockchain RPC URL and deployed addresses.

### 4. Smart Contract Setup
Compile and run the local Hardhat blockchain node:
```bash
# Terminal 1: Spin up local blockchain network
cd blockchain
npx hardhat node
```
Keep this terminal running. It hosts the node on `http://127.0.0.1:8545` and provides 20 test accounts pre-funded with 10,000 test ETH each.

In a **second terminal**, deploy the smart contracts onto the active local network:
```bash
# Terminal 2: Deploy smart contracts
cd blockchain
npx hardhat run scripts/deploy.js --network localhost
```
*Note: The deploy script will automatically write the newly deployed contract addresses to your `/backend/.env` and `/frontend/.env` configurations.*

### 5. Seed the Database
Populate your MongoDB database with pre-configured users (matching Hardhat private keys), verified merchants, listings, orders, and reviews:
```bash
# Seed script (run from the workspace root)
node scripts/seed-db.js
```

### 6. Launch Development Environments
Once your database is seeded and contracts are deployed, start the client and backend environments in parallel:
```bash
# Run from root workspace
npm run dev
```
- **Backend API**: Running at `http://localhost:5000`
- **Frontend App**: Running at `http://localhost:5173`

Open `http://localhost:5173` in your browser. Configure your MetaMask extension to connect to the **Localhost 8545** network (Chain ID: `31337`). Import some of the Hardhat accounts into MetaMask using their private keys to perform test checkout operations!

---

## 🔐 Smart Contract Suite

The core contracts in `blockchain/contracts/` provide the platform trust layer:
*   **`MarketplaceToken.sol` ($DMARKET)**: Standard ERC20 token featuring staking utilities. Staked tokens afford voting power and discounts on listing creation fees.
*   **`Marketplace.sol`**: Central repository. Stores listings, monitors stock, processes checkout orders, and coordinates with other modules.
*   **`Escrow.sol`**: Secure transaction vault. Holds payments in escrow state locks, administers a 7-day automatic release timeout, allows disputes, and processes release payouts to sellers.
*   **`ReviewSystem.sol`**: Stores review scores on-chain. Requires verified purchase history and calculates reputation ratings.
*   **`Governance.sol`**: Voting engine. Proposes fee structures and platform settings changes using staked token balances.

---

## 🎛️ Backend API & Event Synchronizer

The backend MVC stack indices records for client consumption:
*   **Event Synchronizer (`backend/src/services/blockchainService.js`)**: Subscribes to live blockchain events (`ProductListed`, `ProductPurchased`, `OrderStatusUpdated`, `DisputeRaised`, `ReviewSubmitted`). It automatically pushes database updates to MongoDB and invalidates corresponding cache structures in Redis.
*   **JWT Nonce Authentication (`backend/src/controllers/authController.js`)**: Cryptographic signature validation. Users login securely using a random challenge signed via MetaMask, avoiding standard passwords.
*   **API Cache Management (`backend/src/services/cacheService.js`)**: High-speed lookup structures utilizing Redis, maintaining swift response rates.

---

## 🎨 Frontend Client Application

Built as a dark-mode glassmorphic single page app:
*   **Zustand Store (`frontend/src/services/store.js`)**: In-memory management of user wishlists, notifications, and comparison queues.
*   **Hooks Suite (`frontend/src/hooks/`)**: Wraps MetaMask events (`useWallet.js`), transaction requests (`useContract.js`), and JWT management (`useAuth.js`).
*   **Admin Dashboard Pages**:
    *   `Dashboard.jsx` (Merchant stats tracker)
    *   `AdminDashboard.jsx` (Seller verification queues, dispute mediation)
    *   `SuperAdminDashboard.jsx` (Protocol fee configuration, pausing and unpausing contracts)

---

## ⌨️ Available NPM Commands

Run these commands from the root directory to manage the application workspaces:

| Command | Action |
| :--- | :--- |
| `npm run install:all` | Installs dependencies across all workspaces |
| `npm run dev` | Runs both backend API and Vite client concurrently |
| `npm run test` | Runs contract test cases, backend tests, and frontend test suites |
| `npm run lint` | Lints files in the entire project workspace |
| `npm run clean` | Deletes all `node_modules` folders for fresh installs |
| `npm run docker:up` | Spins up MongoDB, Redis, Mongo Express, and Redis Commander |
| `npm run docker:down` | Gracefully shuts down Docker containers and networks |
| `npm run blockchain:compile` | Compiles Solidity contracts via Hardhat compiler |
| `npm run blockchain:deploy` | Deploys compiled contracts to localhost network |

---

## 🧪 Testing & Quality Assurance

To execute tests across the smart contracts suite:
```bash
npm run blockchain:test
```
You can also run validation checks across the entire workspace (contracts, backend, and frontend) using:
```bash
npm run test
```

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
