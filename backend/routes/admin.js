import express from 'express';
import { authenticate, isAdmin } from '../middleware/auth.js';
import AuditLog from '../models/AuditLog.js';
import Share from '../models/Share.js';
import Document from '../models/Document.js';

const router = express.Router();

// Get audit logs
router.get('/logs', authenticate, isAdmin, async (req, res) => {
  try {
    const { action, startDate, endDate, limit = 100 } = req.query;

    const query = {};

    if (action) {
      query.action = action;
    }

    if (startDate || endDate) {
      query.accessedAt = {};
      if (startDate) {
        query.accessedAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.accessedAt.$lte = new Date(endDate);
      }
    }

    const logs = await AuditLog.find(query)
      .populate('shareId', 'shareToken expiresAt')
      .populate('docId', 'title category')
      .sort({ accessedAt: -1 })
      .limit(parseInt(limit));

    res.json({ logs });
  } catch (error) {
    console.error('Get audit logs error:', error);
    res.status(500).json({ error: 'Error fetching audit logs' });
  }
});

export default router;

