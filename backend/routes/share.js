import express from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { body, validationResult } from 'express-validator';
import { authenticate } from '../middleware/auth.js';
import Document from '../models/Document.js';
import Share from '../models/Share.js';
import AuditLog from '../models/AuditLog.js';
import { generateOTP, hashOTP, verifyOTP } from '../utils/otp.js';

const router = express.Router();

// Create share link
router.post('/create', authenticate, [
  body('docId').notEmpty().withMessage('Document ID is required'),
  body('expiresInMinutes').isInt({ min: 1 }).withMessage('Expires in minutes must be a positive integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { docId, expiresInMinutes, password, otpRequired } = req.body;

    const document = await Document.findOne({
      _id: docId,
      userId: req.user._id,
      isDeleted: false
    });

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const shareToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000);

    let passwordHash = null;
    if (password) {
      passwordHash = await bcrypt.hash(password, 10);
    }

    let otpHash = null;
    let otpExpiresAt = null;
    if (otpRequired) {
      const otp = generateOTP();
      otpHash = await hashOTP(otp);
      otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // OTP expires in 10 minutes
      
      // Store OTP temporarily (in production, send via email/SMS)
      const share = new Share({
        docId,
        sharedBy: req.user._id,
        shareToken,
        expiresAt,
        passwordHash,
        otpHash,
        otpExpiresAt
      });
      await share.save();

      return res.status(201).json({
        message: 'Share link created successfully',
        shareToken,
        expiresAt,
        otp: otp // Return OTP only once
      });
    }

    const share = new Share({
      docId,
      sharedBy: req.user._id,
      shareToken,
      expiresAt,
      passwordHash
    });

    await share.save();

    res.status(201).json({
      message: 'Share link created successfully',
      shareToken,
      expiresAt
    });
  } catch (error) {
    console.error('Create share error:', error);
    res.status(500).json({ error: 'Error creating share link' });
  }
});

// Verify password/OTP for share
router.post('/:token/verify', [
  body('password').optional().notEmpty(),
  body('otp').optional().notEmpty()
], async (req, res) => {
  try {
    const { token } = req.params;
    const { password, otp } = req.body;

    const share = await Share.findOne({ shareToken: token, isActive: true });

    if (!share) {
      return res.status(404).json({ error: 'Share link not found or inactive' });
    }

    if (new Date() > share.expiresAt) {
      return res.status(400).json({ error: 'Share link has expired' });
    }

    if (share.passwordHash) {
      if (!password) {
        return res.status(400).json({ error: 'Password is required' });
      }
      const isPasswordValid = await bcrypt.compare(password, share.passwordHash);
      if (!isPasswordValid) {
        return res.status(401).json({ error: 'Invalid password' });
      }
    }

    if (share.otpHash) {
      if (!otp) {
        return res.status(400).json({ error: 'OTP is required' });
      }
      if (new Date() > share.otpExpiresAt) {
        return res.status(400).json({ error: 'OTP has expired' });
      }
      const isOTPValid = await verifyOTP(otp, share.otpHash);
      if (!isOTPValid) {
        return res.status(401).json({ error: 'Invalid OTP' });
      }
    }

    res.json({ message: 'Verification successful', verified: true });
  } catch (error) {
    console.error('Verify share error:', error);
    res.status(500).json({ error: 'Error verifying share' });
  }
});

// Get share info
router.get('/:token', async (req, res) => {
  try {
    const { token } = req.params;

    const share = await Share.findOne({ shareToken: token, isActive: true })
      .populate('docId', 'title category fileType fileSize uploadedAt');

    if (!share) {
      return res.status(404).json({ error: 'Share link not found or inactive' });
    }

    if (new Date() > share.expiresAt) {
      return res.status(400).json({ error: 'Share link has expired' });
    }

    const document = await Document.findById(share.docId);
    if (!document || document.isDeleted) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Log view
    const auditLog = new AuditLog({
      shareId: share._id,
      docId: share.docId,
      action: 'VIEWED',
      requesterIP: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'] || 'Unknown'
    });
    await auditLog.save();

    res.json({
      share: {
        token: share.shareToken,
        expiresAt: share.expiresAt,
        requiresPassword: !!share.passwordHash,
        requiresOTP: !!share.otpHash
      },
      document: {
        title: document.title,
        category: document.category,
        fileType: document.fileType,
        fileSize: document.fileSize,
        uploadedAt: document.uploadedAt
      }
    });
  } catch (error) {
    console.error('Get share error:', error);
    res.status(500).json({ error: 'Error fetching share info' });
  }
});

// Download shared document
router.get('/:token/download', async (req, res) => {
  try {
    const { token } = req.params;

    const share = await Share.findOne({ shareToken: token, isActive: true });

    if (!share) {
      return res.status(404).json({ error: 'Share link not found or inactive' });
    }

    if (new Date() > share.expiresAt) {
      return res.status(400).json({ error: 'Share link has expired' });
    }

    const document = await Document.findById(share.docId);
    if (!document || document.isDeleted) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Check if password/OTP is required
    if (share.passwordHash || share.otpHash) {
      return res.status(403).json({ 
        error: 'Password or OTP verification required',
        requiresVerification: true
      });
    }

    // Log download
    const auditLog = new AuditLog({
      shareId: share._id,
      docId: share.docId,
      action: 'DOWNLOADED',
      requesterIP: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'] || 'Unknown'
    });
    await auditLog.save();

    // Redirect to file URL
    res.json({ downloadUrl: document.fileUrl });
  } catch (error) {
    console.error('Download share error:', error);
    res.status(500).json({ error: 'Error downloading document' });
  }
});

// Download after verification
router.post('/:token/download', [
  body('password').optional().notEmpty(),
  body('otp').optional().notEmpty()
], async (req, res) => {
  try {
    const { token } = req.params;
    const { password, otp } = req.body;

    const share = await Share.findOne({ shareToken: token, isActive: true });

    if (!share) {
      return res.status(404).json({ error: 'Share link not found or inactive' });
    }

    if (new Date() > share.expiresAt) {
      return res.status(400).json({ error: 'Share link has expired' });
    }

    if (share.passwordHash) {
      if (!password) {
        return res.status(400).json({ error: 'Password is required' });
      }
      const isPasswordValid = await bcrypt.compare(password, share.passwordHash);
      if (!isPasswordValid) {
        return res.status(401).json({ error: 'Invalid password' });
      }
    }

    if (share.otpHash) {
      if (!otp) {
        return res.status(400).json({ error: 'OTP is required' });
      }
      if (new Date() > share.otpExpiresAt) {
        return res.status(400).json({ error: 'OTP has expired' });
      }
      const isOTPValid = await verifyOTP(otp, share.otpHash);
      if (!isOTPValid) {
        return res.status(401).json({ error: 'Invalid OTP' });
      }
    }

    const document = await Document.findById(share.docId);
    if (!document || document.isDeleted) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Log download
    const auditLog = new AuditLog({
      shareId: share._id,
      docId: share.docId,
      action: 'DOWNLOADED',
      requesterIP: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'] || 'Unknown'
    });
    await auditLog.save();

    res.json({ downloadUrl: document.fileUrl });
  } catch (error) {
    console.error('Download share error:', error);
    res.status(500).json({ error: 'Error downloading document' });
  }
});

export default router;

