const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });

const User = require('../backend/src/models/User');
const Product = require('../backend/src/models/Product');
const Review = require('../backend/src/models/Review');
const Order = require('../backend/src/models/Order');
const AuditLog = require('../backend/src/models/AuditLog');
const Notification = require('../backend/src/models/Notification');
const VerificationRequest = require('../backend/src/models/VerificationRequest');
const AnalyticsEvent = require('../backend/src/models/AnalyticsEvent');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/marketplace';

const sellers = [
  {
    walletAddress: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266'.toLowerCase(), // Hardhat #0
    username: 'SatoshiDeals',
    email: 'satoshi@deals.io',
    profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    bio: 'Premium enterprise provider. Offering certified high-end hardware, collectibles, and software assets.',
    isVerified: true,
    roles: ['super-admin', 'admin', 'seller', 'user'],
    reputation: { score: 95, totalReviews: 12, averageRating: 4.85, positiveReviews: 11 }
  },
  {
    walletAddress: '0x70997970c51812dc3a010c7d01b50e0d17dc79c8'.toLowerCase(), // Hardhat #1
    username: 'DecentralizedArt',
    email: 'gallery@dapp.art',
    profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    bio: 'Curator of generative tokens, fine canvas arts, and physical print masterpieces.',
    isVerified: true,
    roles: ['seller', 'user'],
    reputation: { score: 90, totalReviews: 8, averageRating: 4.5, positiveReviews: 7 }
  },
  {
    walletAddress: '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc'.toLowerCase(), // Hardhat #2
    username: 'TechBroker',
    email: 'broker@tech.net',
    profileImage: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=300&q=80',
    bio: 'Authorized custom computing rigs, dev boards, and mechanical inputs vendor.',
    isVerified: true,
    roles: ['seller', 'user'],
    reputation: { score: 88, totalReviews: 6, averageRating: 4.4, positiveReviews: 5 }
  },
  {
    walletAddress: '0x90F79bf6EB2c4f870365E785982E1f101E93b906'.toLowerCase(), // Hardhat #3
    username: 'RetroGaming',
    email: 'retro@gaming.io',
    profileImage: 'https://images.unsplash.com/photo-1489980508314-941910ded1f4?auto=format&fit=crop&w=300&q=80',
    bio: 'Collector of hardware cartridges, gaming systems, romsets, and arcade cabinets.',
    isVerified: true,
    roles: ['seller', 'user'],
    reputation: { score: 100, totalReviews: 4, averageRating: 5.0, positiveReviews: 4 }
  },
  {
    walletAddress: '0x15d34AAf54a6b7d12aF890c49000452FcAfa416b'.toLowerCase(), // Hardhat #4
    username: 'NovelNest',
    email: 'nest@novel.org',
    profileImage: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
    bio: 'Independent publishing house specializing in science-fiction, cryptographic papers, and journals.',
    isVerified: false,
    roles: ['seller', 'user'],
    reputation: { score: 80, totalReviews: 5, averageRating: 4.0, positiveReviews: 4 }
  },
  {
    walletAddress: '0xcd3B766CCDd6882e2a23ecB34A547101E9302c1d'.toLowerCase(), // Hardhat #5
    username: 'PixelPulse',
    email: 'pixel@pulse.io',
    profileImage: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80',
    bio: 'Graphic assets, mockups, dynamic banners, and full frontend design assets.',
    isVerified: true,
    roles: ['seller', 'user'],
    reputation: { score: 92, totalReviews: 9, averageRating: 4.6, positiveReviews: 8 }
  },
  {
    walletAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F'.toLowerCase(), // Hardhat #6
    username: 'CodeCraft',
    email: 'craft@code.io',
    profileImage: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80',
    bio: 'Enterprise Solidity developer. Auditing, system configurations, and custom web contracts.',
    isVerified: true,
    roles: ['moderator', 'seller', 'user'],
    reputation: { score: 96, totalReviews: 10, averageRating: 4.8, positiveReviews: 10 }
  },
  {
    walletAddress: '0xF0c49397669d2D9a65F0992F2272dE9f3c7fa6e2'.toLowerCase(), // Hardhat #7
    username: 'WebWizards',
    email: 'wizards@web.net',
    profileImage: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
    bio: 'SaaS integrations, SEO optimization, and Next.js boilerplate developers.',
    isVerified: false,
    roles: ['seller', 'user'],
    reputation: { score: 75, totalReviews: 2, averageRating: 3.5, positiveReviews: 1 }
  },
  {
    walletAddress: '0xAA8B098defB751B7401B5f6d8976Fcd3B766CCDd6'.toLowerCase(), // Hardhat #8
    username: 'NFTFactory',
    email: 'factory@nfts.xyz',
    profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    bio: 'Collectibles design house launching curated 2.5D visual tokens.',
    isVerified: true,
    roles: ['seller', 'user'],
    reputation: { score: 94, totalReviews: 15, averageRating: 4.7, positiveReviews: 14 }
  },
  {
    walletAddress: '0xBB8B098defB751B7401B5f6d8976Fcd3B766CCDd7'.toLowerCase(), // Hardhat #9
    username: 'CyberStore',
    email: 'store@cyber.io',
    profileImage: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=300&q=80',
    bio: 'Providing secure hardware keys, security modules, and privacy tools.',
    isVerified: true,
    roles: ['seller', 'user'],
    reputation: { score: 98, totalReviews: 5, averageRating: 4.9, positiveReviews: 5 }
  }
];

const categoryTemplates = {
  'Electronics': [
    { name: 'Quantum Key HODL Ledger Vault', price: 0.15, desc: 'Ultra-secure cryptographic hardware ledger containing key backups and seed phrases isolation.' },
    { name: 'RTX 5080 FE Graphics Card', price: 0.85, desc: 'Brand new graphic card, standard packaging, 3-year factory warranty. Fast logistics.' },
    { name: '100W GaN Cyber Charger', price: 0.02, desc: 'Multi-port high efficiency gallium nitride power supply with digital power meters output.' },
    { name: 'Keychron Q1 Max Custom Keyboard', price: 0.08, desc: 'Fully assembled custom keyboard with hot-swappable switches and gasket mount structure.' },
    { name: 'Web3 Node Raspberry Pi 5 Set', price: 0.05, desc: 'Full node setup with Raspberry Pi 5 8GB, 1TB NVMe expansion shield, and customized node setup OS.' }
  ],
  'Fashion': [
    { name: 'DMarket Cyberpunk Bomber Jacket', price: 0.05, desc: 'Limited edition glowing trim technical bomber jacket with windproof lining.' },
    { name: 'Okayama Selvedge Raw Denim Pants', price: 0.06, desc: '14.5oz raw Indigo-dyed selvedge jeans tailored in Japan. Premium details.' },
    { name: 'Solidity Code Print Hoodie', price: 0.025, desc: '100% heavy cotton black hoodie featuring an embroidered smart contract deployment code.' },
    { name: 'Technical Sling Crossbody Pack', price: 0.03, desc: 'Waterproof cordura fabric pack with magnetic fidlock buckles and quick adjust straps.' },
    { name: 'Web3 Eth Logo Silver Ring', price: 0.04, desc: 'Handcrafted solid 925 sterling silver ring stamped with an Ethereum symbol.' }
  ],
  'Gaming': [
    { name: 'ASUS ROG Ally X Gaming Handheld', price: 0.35, desc: '7-inch Windows gaming device powered by AMD Z1 Extreme chip, fully customized controls.' },
    { name: 'Custom Carbon Retro Game Controller', price: 0.04, desc: 'Zero latency 2.4GHz gamepad with hall-effect analog sticks for retro hardware emulation.' },
    { name: 'Holographic Cyberpunk Arcade Stick', price: 0.12, desc: 'Professional arcade control console featuring Sanwa buttons and customized laser prints.' },
    { name: 'Elgato Stream Deck Neo Pro', price: 0.06, desc: '12 customizable LCD hotkeys controller for content streamers and SaaS productivity workflows.' },
    { name: 'VR Headset Comfort Strap Assembly', price: 0.02, desc: 'Replacement comfort head harness for VR headsets with counterbalancing weight distributions.' }
  ],
  'Books': [
    { name: 'Mastering Ethereum (2nd Edition)', price: 0.015, desc: 'Comprehensive technical handbook for developers on Solidity contracts, EVM internals, and Web3 stacks.' },
    { name: 'The Sovereign Individual paper', price: 0.012, desc: 'Timeless literature analyzing the digital transition and decentralization paradigms.' },
    { name: 'Smart Contract Design Patterns Guide', price: 0.008, desc: 'Short practical cookbook outlining gas optimizations, proxy upgrades, and reentrancy protections.' },
    { name: 'Zero Knowledge Proofs Math Theory', price: 0.018, desc: 'Academic textbook focusing on cryptography, zk-SNARKs, and zero-knowledge rollup implementations.' },
    { name: 'Decentralized Finance (DeFi) Principles', price: 0.014, desc: 'Analysis of automated market makers, yield engines, and governance voting parameters.' }
  ],
  'Art': [
    { name: 'Neon Genesis Abstract Canvas', price: 0.25, desc: 'Physical acrylic painting, 36x36 inches, textured canvas, metallic glowing paint accents.' },
    { name: 'Cybernetic Skull Bronze Statue', price: 0.45, desc: 'Hand-sculpted physical bronze figurine of an integrated circuit skeletal head.' },
    { name: 'EVM Block visual Canvas Print', price: 0.08, desc: 'High resolution giclee print illustrating transaction graphs and gas burn matrices.' },
    { name: 'Ethereum Genesis Block Woodcut', price: 0.15, desc: 'Laser engraved physical wood plaque mapping the genesis transaction parameters.' },
    { name: 'Generative Algorithm Vector Plot', price: 0.06, desc: 'Physical plotter drawing on heavyweight archival paper, signed and numbered by the designer.' }
  ],
  'NFTs': [
    { name: 'Cyber Samurai Token #401', price: 0.18, desc: 'Pixel-art collection collectible representing a samurai with cybernetic updates. Includes metadata.' },
    { name: 'Genesis Landmark Space Parcel #90', price: 0.75, desc: 'Virtual estate parcel in the DMarket metaverse, situated next to the central developer plaza.' },
    { name: 'Solidity Wizard Guild Badge #12', price: 0.11, desc: 'SVG-generated dynamic on-chain membership badge with active voting power points.' },
    { name: 'Hypercar Render Collection #88', price: 0.22, desc: '3D model collector token depicting a futuristic electric hypercar with customized shaders.' },
    { name: 'Retro Console Hardware Token #04', price: 0.09, desc: 'Collectible token linking to a digital 3D model of an early retro platform console.' }
  ],
  'Software': [
    { name: 'Solidity Compiler Optimization Suite', price: 0.09, desc: 'Custom CLI developer utility analyzing and reducing bytecode compiler gas costs.' },
    { name: 'Next.js Web3 Starter Boilerplate', price: 0.03, desc: 'Production-ready starter dashboard with Tailwind CSS, Wagmi hooks, and JWT authorization.' },
    { name: 'Automated IPFS Pinning CLI script', price: 0.015, desc: 'CLI tool scanning directories, updating local databases, and pinning hashes dynamically.' },
    { name: 'Automated Trading Grid Bot Node', price: 0.12, desc: 'Pre-configured trading bot script executing grid strategies via decentralized API calls.' },
    { name: 'Redis Cache Sync Backend Plugin', price: 0.04, desc: 'Express middleware automating Redis read/write caches and event invalidations.' }
  ],
  'Services': [
    { name: 'Solidity Code Audit (Basic Package)', price: 0.50, desc: 'Manual code security review covering reentrancy, overflow, math precision, and validation errors.' },
    { name: 'DApp UI/UX Review & consulting', price: 0.20, desc: 'Professional design consultation providing visual mockups, Figma files, and UI layout recommendations.' },
    { name: 'Hardhat Local Environment Setup', price: 0.08, desc: 'One-on-one session configuring node connections, MetaMask providers, and script deployments.' },
    { name: 'Custom Discord Verification Bot', price: 0.05, desc: 'Installation and deployment of a custom membership bot verifying token ownership.' },
    { name: 'SEO Optimization Web Audit service', price: 0.10, desc: 'Comprehensive report on page load performance, semantic structure, and keyword optimizations.' }
  ],
  'Digital Products': [
    { name: 'Vibrant Synthwave Sample Pack', price: 0.018, desc: 'High quality WAV files, custom drum hits, bass loops, and synthesizer presets.' },
    { name: '3D Retro Game Asset Pack (Fbx)', price: 0.035, desc: 'Low-poly modular models of vehicles, buildings, and streets optimized for game engines.' },
    { name: 'Custom Cyberpunk Font Family', price: 0.012, desc: 'Unique display typeface (OTF/TTF format) including full latin sets and glyph indicators.' },
    { name: 'High-Res Cyber City Wallpapers', price: 0.005, desc: 'Pack of 10 high-resolution digital wallpapers created by digital generative painting tools.' },
    { name: 'Ultimate Web3 Icon Pack (SVG)', price: 0.01, desc: 'Set of 120 vector icons representing cryptocurrency tokens, validators, ledgers, and nodes.' }
  ]
};

const imageLibrary = [
  'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80'
];

async function seedDatabase() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(MONGODB_URI);
    console.log('Database connected.');

    // 1. Clean existing records
    console.log('Clearing existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Review.deleteMany({}),
      Order.deleteMany({}),
      AuditLog.deleteMany({}),
      Notification.deleteMany({}),
      VerificationRequest.deleteMany({}),
      AnalyticsEvent.deleteMany({})
    ]);

    // 2. Seed Users
    console.log('Seeding 10 users...');
    await User.insertMany(sellers);

    // 3. Generate 108 Products (12 per category)
    console.log('Generating 108 products across 9 categories...');
    const productDocs = [];
    const categories = Object.keys(categoryTemplates);
    let blockchainProdId = 1;

    for (const category of categories) {
      const templates = categoryTemplates[category];
      for (let i = 0; i < 12; i++) {
        // Pick template cyclically, add variant number
        const template = templates[i % templates.length];
        const sellerObj = sellers[blockchainProdId % sellers.length];
        
        // Random lifecycle state distribution:
        // 80% approved/featured, 10% pending, 5% rejected, 5% archived/hidden
        let status = 'approved';
        const rand = Math.random();
        if (rand < 0.1) status = 'pending';
        else if (rand < 0.15) status = 'rejected';
        else if (rand < 0.2) status = 'archived';
        else if (rand < 0.35) status = 'featured';

        // Inventory: random between 1 and 10
        const quantity = Math.floor(Math.random() * 10) + 1;

        productDocs.push({
          seller: sellerObj.walletAddress,
          name: `${template.name} v${Math.floor(i / templates.length) + 1}`,
          description: `${template.desc} Fully verified listing. Built with the DMarket smart contract suite ensuring trustless payments.`,
          price: parseFloat((template.price * (0.8 + Math.random() * 0.4)).toFixed(3)),
          category,
          images: [
            {
              ipfsHash: `QmXoypizjW3WknFixtdKLh81NWOwbC4W${Math.floor(Math.random()*10000)}`,
              filename: `image_${i}.jpg`,
              order: 0
            },
            {
              ipfsHash: `QmXoypizjW3WknFixtdKLh81NWOwbC4W${Math.floor(Math.random()*10000)}`,
              filename: `gallery_${i}.jpg`,
              order: 1
            }
          ],
          ipfsMetadataHash: `QmMetadataHash_${Math.floor(Math.random()*100000)}`,
          quantity,
          status,
          blockchainProductId: blockchainProdId++,
          tags: [category.toLowerCase(), 'dmarket', 'web3', 'asset'],
          views: Math.floor(Math.random() * 200) + 10
        });
      }
    }

    const createdProducts = await Product.insertMany(productDocs);
    console.log(`Seeded ${createdProducts.length} products successfully.`);

    // 4. Generate 20 Orders (diverse status)
    console.log('Seeding 20 orders with different milestones...');
    const orderDocs = [];
    const statuses = ['pending', 'confirmed', 'shipped', 'delivered', 'disputed', 'resolved'];
    const buyers = [
      '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc'.toLowerCase(),
      '0x90F79bf6EB2c4f870365E785982E1f101E93b906'.toLowerCase(),
      '0x15d34AAf54a6b7d12aF890c49000452FcAfa416b'.toLowerCase()
    ];

    for (let j = 0; j < 20; j++) {
      const product = createdProducts[j % createdProducts.length];
      const buyer = buyers[j % buyers.length];
      const status = statuses[j % statuses.length];
      
      orderDocs.push({
        buyer,
        seller: product.seller,
        product: product._id,
        quantity: 1,
        totalPrice: product.price,
        escrowId: j + 10,
        blockchainOrderId: j + 1,
        status,
        shippingInfo: {
          address: '456 Crypto Lane, Zug, Switzerland',
          trackingNumber: status !== 'pending' && status !== 'confirmed' ? `TRK${100000 + j}` : '',
          carrier: status !== 'pending' && status !== 'confirmed' ? 'DHL Express' : ''
        },
        transactionHash: `0xhash${100000 + j}f98K7Wc86T${j}`,
        createdAt: new Date(Date.now() - (j * 2 * 24 * 60 * 60 * 1000)) // spreads dates over weeks
      });
    }

    const createdOrders = await Order.insertMany(orderDocs);
    console.log(`Seeded ${createdOrders.length} orders.`);

    // 5. Seed Reviews for delivered/resolved orders
    console.log('Seeding reviews...');
    const reviewDocs = [];
    const comments = [
      'Absolute beast of a product, packaging was stellar.',
      'Smooth transaction using smart contracts escrow.',
      'Slight shipping delay but product operates perfectly.',
      'Stellar support from this verified seller. Standard recommended.',
      'Incredible quality, exceeds my expectations.'
    ];

    let reviewId = 1;
    for (const order of createdOrders) {
      if (['delivered', 'resolved'].includes(order.status)) {
        reviewDocs.push({
          reviewer: order.buyer,
          seller: order.seller,
          product: order.product,
          order: order._id,
          rating: Math.floor(Math.random() * 2) + 4, // 4 or 5 stars
          comment: comments[reviewId % comments.length],
          ipfsMetadataHash: `QmReview_${Math.floor(Math.random()*10000)}`,
          blockchainReviewId: reviewId++,
          isFlagged: Math.random() < 0.15 // 15% flagged review rate
        });
      }
    }

    await Review.insertMany(reviewDocs);
    console.log(`Seeded reviews.`);

    // 6. Verification Requests Queue (Seller Applications)
    console.log('Seeding Seller Verification Requests...');
    const verificationDocs = [
      {
        user: '0x15d34AAf54a6b7d12aF890c49000452FcAfa416b'.toLowerCase(),
        documentUrls: ['https://ipfs.io/ipfs/QmDocHash1', 'https://ipfs.io/ipfs/QmDocHash2'],
        status: 'pending'
      },
      {
        user: '0xF0c49397669d2D9a65F0992F2272dE9f3c7fa6e2'.toLowerCase(),
        documentUrls: ['https://ipfs.io/ipfs/QmDocHash3'],
        status: 'pending'
      },
      {
        user: '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc'.toLowerCase(),
        documentUrls: ['https://ipfs.io/ipfs/QmDocHash4'],
        status: 'approved'
      }
    ];
    await VerificationRequest.insertMany(verificationDocs);

    // 7. System Audit Logs
    console.log('Seeding System Audit Logs...');
    const auditDocs = [
      { actor: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266', action: 'ROLE_UPDATE', target: '0xcd3B766CCDd6882e2a23ecB34A547101E9302c1d', metadata: { newRoles: ['seller'] } },
      { actor: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266', action: 'CONTRACT_PAUSED', target: 'Marketplace', metadata: { reason: 'System upgrade' } },
      { actor: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266', action: 'CONTRACT_UNPAUSED', target: 'Marketplace', metadata: {} },
      { actor: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266', action: 'DISPUTE_RESOLUTION', target: 'Order #3', metadata: { buyerRefund: 0.1, sellerPayment: 0.2 } },
      { actor: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266', action: 'SELLER_VERIFICATION', target: '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc', metadata: { approved: true } }
    ];
    await AuditLog.insertMany(auditDocs);

    // 8. Notifications
    console.log('Seeding Notifications...');
    const notifDocs = [
      { recipient: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266', title: 'New Seller Verification Request', message: 'User 0x15d34... applied for verified seller access.', type: 'info' },
      { recipient: '0x70997970c51812dc3a010c7d01b50e0d17dc79c8', title: 'Order Dispatched', message: 'Your order #1 has been shipped by the seller.', type: 'success' },
      { recipient: '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc', title: 'Payment Confirmed', message: 'Funds locked in escrow for order #2.', type: 'success' }
    ];
    await Notification.insertMany(notifDocs);

    // 9. Analytics Events
    console.log('Seeding Analytics Events...');
    const eventDocs = [];
    const eventTypes = ['view', 'click', 'cart_add', 'purchase'];
    for (let k = 0; k < 100; k++) {
      const product = createdProducts[k % createdProducts.length];
      eventDocs.push({
        eventType: eventTypes[k % eventTypes.length],
        productId: product._id,
        buyerAddress: buyers[k % buyers.length],
        sellerAddress: product.seller,
        price: product.price,
        timestamp: new Date(Date.now() - (Math.random() * 30 * 24 * 60 * 60 * 1000))
      });
    }
    await AnalyticsEvent.insertMany(eventDocs);

    console.log('--------------------------------------------------');
    console.log('Database seeding completed successfully!');
    console.log(`Seeded ${sellers.length} user accounts.`);
    console.log(`Seeded ${createdProducts.length} products.`);
    console.log(`Seeded ${createdOrders.length} orders.`);
    console.log('--------------------------------------------------');

    await mongoose.connection.close();
    console.log('Connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding database failed:', error);
    process.exit(1);
  }
}

seedDatabase();
