import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './DocumentDetails.css';

const DocumentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [shareForm, setShareForm] = useState({
    expiresInMinutes: 60,
    password: '',
    otpRequired: false
  });
  const [shareLink, setShareLink] = useState('');
  const [shareError, setShareError] = useState('');
  const [shareLoading, setShareLoading] = useState(false);

  useEffect(() => {
    fetchDocument();
  }, [id]);

  const fetchDocument = async () => {
    try {
      const response = await axios.get(`/api/docs/${id}`);
      setDocument(response.data.document);
      setError('');
    } catch (err) {
      setError('Failed to load document');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async (e) => {
    e.preventDefault();
    setShareError('');
    setShareLoading(true);

    try {
      const response = await axios.post('/api/share/create', {
        docId: id,
        expiresInMinutes: parseInt(shareForm.expiresInMinutes),
        password: shareForm.password || undefined,
        otpRequired: shareForm.otpRequired
      });

      const baseUrl = window.location.origin;
      const shareUrl = `${baseUrl}/shared/${response.data.shareToken}`;
      setShareLink(shareUrl);

      if (response.data.otp) {
        alert(`Share link created! OTP: ${response.data.otp}\n\nShare this OTP with the recipient.`);
      }
    } catch (err) {
      setShareError(err.response?.data?.error || 'Failed to create share link');
    } finally {
      setShareLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareLink);
    alert('Link copied to clipboard!');
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  if (loading) {
    return <div className="container"><div className="loading">Loading...</div></div>;
  }

  if (error || !document) {
    return <div className="container"><div className="error">{error || 'Document not found'}</div></div>;
  }

  return (
    <div className="container">
      <div className="document-details">
        <button onClick={() => navigate('/dashboard')} className="btn btn-secondary">
          ← Back to Dashboard
        </button>

        <div className="card document-info-card">
          <h2>{document.title}</h2>
          <div className="document-meta">
            <p><strong>Category:</strong> {document.category}</p>
            <p><strong>File Type:</strong> {document.fileType}</p>
            <p><strong>File Size:</strong> {formatFileSize(document.fileSize)}</p>
            <p><strong>Uploaded:</strong> {new Date(document.uploadedAt).toLocaleString()}</p>
          </div>
          <a href={document.fileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            View/Download Document
          </a>
        </div>

        <div className="card share-section">
          <h3>Share Document</h3>
          <form onSubmit={handleShare}>
            <div className="form-group">
              <label>Expires In (minutes)</label>
              <input
                type="number"
                min="1"
                value={shareForm.expiresInMinutes}
                onChange={(e) => setShareForm({ ...shareForm, expiresInMinutes: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Password (optional)</label>
              <input
                type="password"
                value={shareForm.password}
                onChange={(e) => setShareForm({ ...shareForm, password: e.target.value })}
                placeholder="Leave empty for no password"
              />
            </div>
            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  checked={shareForm.otpRequired}
                  onChange={(e) => setShareForm({ ...shareForm, otpRequired: e.target.checked })}
                />
                Require OTP verification
              </label>
            </div>
            {shareError && <div className="error">{shareError}</div>}
            <button type="submit" className="btn btn-primary" disabled={shareLoading}>
              {shareLoading ? 'Creating...' : 'Create Share Link'}
            </button>
          </form>

          {shareLink && (
            <div className="share-link-result">
              <h4>Share Link Created:</h4>
              <div className="share-link-box">
                <input type="text" value={shareLink} readOnly />
                <button onClick={copyToClipboard} className="btn btn-secondary">
                  Copy
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentDetails;

