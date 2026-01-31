import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  shareId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Share',
    required: true
  },
  docId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true
  },
  action: {
    type: String,
    enum: ['VIEWED', 'DOWNLOADED'],
    required: true
  },
  accessedAt: {
    type: Date,
    default: Date.now
  },
  requesterIP: {
    type: String,
    required: true
  },
  userAgent: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

export default mongoose.model('AuditLog', auditLogSchema);

