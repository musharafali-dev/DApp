const Notification = require('../models/Notification');
const logger = require('../utils/logger');

class NotificationController {
  /**
   * Get all notifications for the authenticated user
   */
  async getNotifications(req, res, next) {
    try {
      const recipientAddr = req.user.walletAddress.toLowerCase();
      
      const notifications = await Notification.find({
        $or: [
          { recipient: recipientAddr },
          { recipient: 'all' }
        ]
      }).sort({ createdAt: -1 });

      res.json({
        success: true,
        notifications
      });
    } catch (error) {
      logger.error('Get notifications error:', error);
      next(error);
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(req, res, next) {
    try {
      const { id } = req.params;
      const recipientAddr = req.user.walletAddress.toLowerCase();

      if (id === 'all') {
        await Notification.updateMany(
          { recipient: recipientAddr, read: false },
          { read: true }
        );
        return res.json({ success: true, message: 'All notifications marked as read' });
      }

      const notif = await Notification.findOne({ _id: id, recipient: recipientAddr });
      if (!notif) {
        return res.status(404).json({ error: 'Notification not found' });
      }

      notif.read = true;
      await notif.save();

      res.json({
        success: true,
        message: 'Notification marked as read',
        notification: notif
      });
    } catch (error) {
      logger.error('Mark notification read error:', error);
      next(error);
    }
  }
}

module.exports = new NotificationController();
