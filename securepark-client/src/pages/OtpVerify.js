import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../utils/axios';

function OtpVerify() {
  const navigate = useNavigate();
  const [code,    setCode]    = useState('');
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await axios.post('/otp/verify', { code });
      setSuccess(res.data.message);
      // redirect to dashboard after 3 seconds
      setTimeout(() => navigate('/dashboard'), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>

        <button style={styles.backBtn} onClick={() => navigate('/nearby')}>
          ← Back
        </button>

        <h2 style={styles.title}>Enter OTP</h2>
        <p style={styles.subtitle}>
          Enter the 6-digit OTP shown on your app at the parking kiosk.
        </p>

        {error   && <div style={styles.error}>{error}</div>}

        {success ? (
          <div style={styles.successCard}>
            <div style={styles.successIcon}>✓</div>
            <p style={styles.successText}>{success}</p>
            <p style={styles.successHint}>
              Gate is opening... Redirecting to dashboard.
            </p>
          </div>
        ) : (
          <form onSubmit={handleVerify}>
            <input
              style={styles.otpInput}
              type="text"
              placeholder="Enter 6-digit OTP"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              maxLength={6}
              required
            />
            <button
              style={styles.verifyBtn}
              type="submit"
              disabled={loading || code.length !== 6}
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
}

const styles = {
  container: {
    display:        'flex',
    justifyContent: 'center',
    alignItems:     'center',
    minHeight:      '100vh',
    background:     '#f0f2f5'
  },
  card: {
    background:   '#fff',
    padding:      '32px',
    borderRadius: '12px',
    boxShadow:    '0 2px 10px rgba(0,0,0,0.08)',
    width:        '360px'
  },
  backBtn: {
    background:   'transparent',
    border:       'none',
    color:        '#0F6E56',
    cursor:       'pointer',
    fontSize:     '14px',
    padding:      '0',
    marginBottom: '16px'
  },
  title: {
    color:        '#333',
    fontSize:     '22px',
    fontWeight:   '600',
    margin:       '0 0 8px'
  },
  subtitle: {
    color:        '#888',
    fontSize:     '13px',
    lineHeight:   '1.6',
    marginBottom: '24px'
  },
  otpInput: {
    width:        '100%',
    padding:      '14px',
    fontSize:     '24px',
    textAlign:    'center',
    letterSpacing:'8px',
    borderRadius: '8px',
    border:       '1px solid #ddd',
    marginBottom: '14px',
    boxSizing:    'border-box'
  },
  verifyBtn: {
    width:        '100%',
    padding:      '14px',
    background:   '#0F6E56',
    color:        '#fff',
    border:       'none',
    borderRadius: '8px',
    fontSize:     '15px',
    cursor:       'pointer'
  },
  error: {
    background:   '#fff0f0',
    color:        '#cc0000',
    padding:      '10px',
    borderRadius: '6px',
    marginBottom: '14px',
    fontSize:     '13px'
  },
  successCard: {
    textAlign:    'center',
    padding:      '24px'
  },
  successIcon: {
    width:        '60px',
    height:       '60px',
    background:   '#0F6E56',
    color:        '#fff',
    borderRadius: '50%',
    fontSize:     '28px',
    display:      'flex',
    alignItems:   'center',
    justifyContent:'center',
    margin:       '0 auto 16px'
  },
  successText: {
    color:        '#0F6E56',
    fontWeight:   '600',
    fontSize:     '16px',
    margin:       '0 0 8px'
  },
  successHint: {
    color:        '#888',
    fontSize:     '13px'
  }
};

export default OtpVerify;
