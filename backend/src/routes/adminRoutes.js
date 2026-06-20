const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');
const { checkRole } = auth;

router.use(auth);

// --- MODERATOR + ADMIN + SUPER-ADMIN ENVELOPE ---
const canModerate = checkRole(['moderator', 'admin', 'super-admin']);
const canAdmin = checkRole(['admin', 'super-admin']);
const canSuperAdmin = checkRole(['super-admin']);

// Disputes
router.get('/disputes', canModerate, adminController.getDisputes);
router.post('/disputes/:id/resolve', canModerate, adminController.resolveDispute);

// Flagged Reviews
router.get('/flagged-reviews', canModerate, adminController.getFlaggedReviews);
router.put('/flagged-reviews/:id', canModerate, adminController.handleFlaggedReview);

// Products Moderation
router.put('/products/:id/status', canModerate, adminController.updateProductStatus);

// Verification Queue (Apply + Review)
router.get('/verification-requests', canAdmin, adminController.getVerificationRequests);
router.put('/verification-requests/:id', canAdmin, adminController.handleVerificationRequest);
router.post('/verify-seller', canAdmin, adminController.verifySeller);

// Users Management
router.get('/users', canAdmin, adminController.getUsers);
router.put('/users/:id/status', canAdmin, adminController.updateUserStatus);

// System Settings, Statistics & Health
router.get('/stats', canModerate, adminController.getStats);
router.get('/system-health', canModerate, adminController.getSystemHealth);
router.get('/escrow-metrics', canModerate, adminController.getEscrowMetrics);

// --- SUPER-ADMIN ONLY ---
router.put('/users/:id/role', canSuperAdmin, adminController.updateUserRole);
router.put('/settings', canSuperAdmin, adminController.updateSettings);
router.get('/audit-logs', canSuperAdmin, adminController.getAuditLogs);

module.exports = router;
