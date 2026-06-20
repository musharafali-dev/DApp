const pinataSDK = require('@pinata/sdk');

const pinata = new pinataSDK(
  process.env.PINATA_API_KEY || 'dummy',
  process.env.PINATA_SECRET_KEY || 'dummy'
);

const pinataConfig = {
  pinataMetadata: {
    name: 'marketplace-upload',
    keyvalues: {
      app: 'decentralized-marketplace',
      environment: process.env.NODE_ENV || 'development'
    }
  },
  pinataOptions: {
    cidVersion: 1
  }
};

module.exports = { pinata, pinataConfig };
