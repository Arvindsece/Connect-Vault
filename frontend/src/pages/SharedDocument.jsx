import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import './SharedDocument.css';

const SharedDocument = () => {
  const { token } = useParams();
  const [shareInfo, setShareInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [verification, setVerification] = useState({
    password: '',
    otp: ''
  });
  const [verified, setVerified] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    fetchShareInfo();
  }, [token]);

  const fetchShareInfo = async () => {
    try {
      const response = await axios.get(`/api/share/${token}`);
      setShareInfo(response.data);
      
      // If no password/OTP required, allow direct download
      if (!response.data.share.requiresPassword && !response.data.share.requiresOTP) {
        setVerified(true);
        fetchDownloadUrl();
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load shared document');
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async (e) => {
    e.preventDefault();
    setVerifying(true);

    try {
      await axios.post(`/api/share/${token}/verify`, {
        password: verification.password || undefined,
        otp: verification.otp || undefined
      });

      setVerified(true);
      fetchDownloadUrl();
    } catch (err) {
      setError(err.response?.data?.error || 'Verification failed');
    } finally {
      setVerifying(false);
    }
  };

  const fetchDownloadUrl = async () => {
    try {
      // Use GET if no password/OTP, POST if verification is needed
      if (shareInfo && !shareInfo.share.requiresPassword && !shareInfo.share.requiresOTP) {
        const response = await axios.get(`/api/share/${token}/download`);
        setDownloadUrl(response.data.downloadUrl);
      } else {
        const response = await axios.post(`/api/share/${token}/download`, {
          password: verification.password || undefined,
          otp: verification.otp || undefined
        });
        setDownloadUrl(response.data.downloadUrl);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to get download URL');
    }
  };

  if (loading) {
    return <div className="container"><div className="loading">Loading...</div></div>;
  }

  if (error && !shareInfo) {
    return (
      <div className="container">
        <div className="error-card">
          <h2>Error</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="shared-document">
        <div className="card">
          <h2>Shared Document</h2>
          
          {shareInfo && (
            <div className="document-preview">
              <h3>{shareInfo.document.title}</h3>
              <p><strong>Category:</strong> {shareInfo.document.category}</p>
              <p><strong>File Type:</strong> {shareInfo.document.fileType}</p>
              <p><strong>File Size:</strong> {shareInfo.document.fileSize} bytes</p>
              <p><strong>Expires:</strong> {new Date(shareInfo.share.expiresAt).toLocaleString()}</p>
            </div>
          )}

          {!verified && (shareInfo?.share.requiresPassword || shareInfo?.share.requiresOTP) && (
            <div className="verification-form">
              <h3>Verification Required</h3>
              <form onSubmit={handleVerification}>
                {shareInfo?.share.requiresPassword && (
                  <div className="form-group">
                    <label>Password</label>
                    <input
                      type="password"
                      value={verification.password}
                      onChange={(e) => setVerification({ ...verification, password: e.target.value })}
                      required={shareInfo.share.requiresPassword}
                    />
                  </div>
                )}
                {shareInfo?.share.requiresOTP && (
                  <div className="form-group">
                    <label>OTP</label>
                    <input
                      type="text"
                      value={verification.otp}
                      onChange={(e) => setVerification({ ...verification, otp: e.target.value })}
                      required={shareInfo.share.requiresOTP}
                      placeholder="Enter 6-digit OTP"
                    />
                  </div>
                )}
                {error && <div className="error">{error}</div>}
                <button type="submit" className="btn btn-primary" disabled={verifying}>
                  {verifying ? 'Verifying...' : 'Verify & Download'}
                </button>
              </form>
            </div>
          )}

          {verified && downloadUrl && (
            <div className="download-section">
              <a href={downloadUrl} target="_blank" rel="noopener noreferrer" className="btn btn-success">
                Download Document
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SharedDocument;

