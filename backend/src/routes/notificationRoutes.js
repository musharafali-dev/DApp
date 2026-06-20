const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const auth = require('../middleware/auth');

router.use(auth);

// GET /api/v1/notifications
router.get('/', notificationController.getNotifications);

// PUT /api/v1/notifications/:id/read
router.put('/:id/read', notificationController.markAsRead);

module.exports = router;
