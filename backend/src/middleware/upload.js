const multer = require('multer');

// Memory storage to keep files in memory before converting/uploading to IPFS
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter(req, file, cb) {
    if (!file.originalname.match(/\.(jpg|jpeg|png|webp)$/i)) {
      return cb(new Error('Please upload an image file (jpg, jpeg, png, webp)'));
    }
    cb(undefined, true);
  }
});

module.exports = upload;
