// MongoDB initialization script
db = db.getSiblingDB('marketplace');

// Create collections
db.createCollection('users');
db.createCollection('products');
db.createCollection('orders');
db.createCollection('reviews');
db.createCollection('transactions');

// Create indexes
db.users.createIndex({ walletAddress: 1 }, { unique: true });
db.users.createIndex({ username: 1 }, { unique: true, sparse: true });
db.users.createIndex({ 'reputation.score': -1 });

db.products.createIndex({ seller: 1, status: 1 });
db.products.createIndex({ category: 1, price: 1 });
db.products.createIndex({ name: 'text', description: 'text', tags: 'text' });
db.products.createIndex({ blockchainProductId: 1 }, { sparse: true });

db.orders.createIndex({ buyer: 1, status: 1 });
db.orders.createIndex({ seller: 1, createdAt: -1 });
db.orders.createIndex({ escrowId: 1 }, { sparse: true });
db.orders.createIndex({ blockchainOrderId: 1 }, { sparse: true });

db.reviews.createIndex({ seller: 1, createdAt: -1 });
db.reviews.createIndex({ reviewer: 1, seller: 1 }, { unique: true });
db.reviews.createIndex({ blockchainReviewId: 1 }, { sparse: true });

db.transactions.createIndex({ hash: 1 }, { unique: true });
db.transactions.createIndex({ from: 1, timestamp: -1 });
db.transactions.createIndex({ to: 1, timestamp: -1 });

print('MongoDB initialization completed successfully');
