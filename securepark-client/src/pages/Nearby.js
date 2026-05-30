import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../utils/axios';

function Nearby() {
  const navigate = useNavigate();
  const [status,  setStatus]  = useState('');
  const [error,   setError]   = useState('');
  const [sent,    setSent]    = useState(false);   // ← replaces otp state
  const [loading, setLoading] = useState(false);

  const handleNearby = () => {
    setError('');
    setStatus('');
    setLoading(true);

    if (!navigator.geolocation) {
      setError('GPS not supported on this device');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        try {
          const res = await axios.post('/nearby', { lat, lng });
          setStatus(res.data.message);
          setSent(true);          // ← just mark as sent, no otp stored
        } catch (err) {
          setError(err.response?.data?.message || 'Failed to verify location');
        } finally {
          setLoading(false);
        }
      },
      () => {
        setError('Could not get your location. Please allow GPS access.');
        setLoading(false);
      }
    );
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <button style={styles.backBtn} onClick={() => navigate('/dashboard')}>
          ← Back
        </button>

        <h2 style={styles.title}>Are you nearby?</h2>
        <p style={styles.subtitle}>
          Press the button when you are near the campus parking entrance.
          Your location will be verified.
        </p>

        {!sent && (
          <button style={styles.nearbyBtn} onClick={handleNearby} disabled={loading}>
            {loading ? 'Verifying location...' : "📍 I'm Nearby"}
          </button>
        )}

        {error && <div style={styles.error}>{error}</div>}

        {/* ✅ No OTP shown here — user checks their phone */}
        {sent && (
          <div style={styles.otpCard}>
            <div style={styles.smsIcon}>📱</div>
            <p style={styles.otpLabel}>OTP Sent!</p>
            <p style={styles.otpHint}>
              A 6-digit OTP has been sent to your registered mobile number.
              Enter it at the kiosk. Valid for 5 minutes.
            </p>
            <button style={styles.kioskBtn} onClick={() => navigate('/otp')}>
              Enter OTP →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { display:'flex', justifyContent:'center', alignItems:'center', minHeight:'100vh', background:'#f0f2f5' },
  card:      { background:'#fff', padding:'32px', borderRadius:'12px', boxShadow:'0 2px 10px rgba(0,0,0,0.08)', width:'360px' },
  backBtn:   { background:'transparent', border:'none', color:'#0F6E56', cursor:'pointer', fontSize:'14px', padding:'0', marginBottom:'16px' },
  title:     { color:'#333', fontSize:'22px', fontWeight:'600', margin:'0 0 8px' },
  subtitle:  { color:'#888', fontSize:'13px', lineHeight:'1.6', marginBottom:'24px' },
  nearbyBtn: { width:'100%', padding:'14px', background:'#0F6E56', color:'#fff', border:'none', borderRadius:'10px', fontSize:'16px', cursor:'pointer' },
  error:     { background:'#fff0f0', color:'#cc0000', padding:'10px', borderRadius:'6px', marginTop:'14px', fontSize:'13px' },
  otpCard:   { background:'#f0fff4', border:'1px solid #5DCAA5', borderRadius:'10px', padding:'24px', textAlign:'center', marginTop:'16px' },
  smsIcon:   { fontSize:'40px', marginBottom:'12px' },
  otpLabel:  { color:'#0F6E56', fontSize:'16px', fontWeight:'600', margin:'0 0 8px' },
  otpHint:   { color:'#666', fontSize:'13px', lineHeight:'1.6', marginBottom:'16px' },
  kioskBtn:  { width:'100%', padding:'12px', background:'#0F6E56', color:'#fff', border:'none', borderRadius:'8px', fontSize:'14px', cursor:'pointer' }
};

export default Nearby;