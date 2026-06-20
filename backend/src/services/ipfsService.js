const { pinata, pinataConfig } = require('../config/ipfs');
const { Readable } = require('stream');
const sharp = require('sharp');
const logger = require('../utils/logger');

class IPFSService {
  async uploadImage(file) {
    try {
      // Compress and resize image
      const compressedBuffer = await sharp(file.buffer)
        .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 80 })
        .toBuffer();

      const stream = Readable.from(compressedBuffer);
      
      const options = {
        ...pinataConfig,
        pinataMetadata: {
          ...pinataConfig.pinataMetadata,
          name: `product-image-${Date.now()}-${file.originalname}`
        }
      };

      const result = await pinata.pinFileToIPFS(stream, options);
      return result.IpfsHash;
    } catch (error) {
      logger.error('IPFS image upload failed:', error);
      throw new Error('Failed to upload image to IPFS');
    }
  }

  async uploadJSON(metadata) {
    try {
      const options = {
        ...pinataConfig,
        pinataMetadata: {
          ...pinataConfig.pinataMetadata,
          name: `product-metadata-${Date.now()}`
        }
      };

      const result = await pinata.pinJSONToIPFS(metadata, options);
      return result.IpfsHash;
    } catch (error) {
      logger.error('IPFS JSON upload failed:', error);
      throw new Error('Failed to upload metadata to IPFS');
    }
  }
}
module.exports = new IPFSService();
