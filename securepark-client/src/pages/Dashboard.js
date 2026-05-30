import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../utils/axios';

function Dashboard() {
  const navigate  = useNavigate();
  const user      = JSON.parse(localStorage.getItem('user'));
  const [tab,     setTab]     = useState('overview');
  const [slots,   setSlots]   = useState(null);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error,   setError]   = useState('');
  const [timeLeft, setTimeLeft] = useState('');

  const fetchSlots = async () => {
    try {
      const res = await axios.get('/slots');
      setSlots(res.data);
    } catch (err) {
      console.error('Failed to fetch slots');
    }
  };

  const fetchBooking = async () => {
    try {
      const res = await axios.get('/booking/my');
      setBooking(res.data.booking);
    } catch (err) {
      setBooking(null);
    }
  };

  useEffect(() => {
    fetchSlots();
    fetchBooking();
    const interval = setInterval(() => {
      fetchSlots();
      fetchBooking();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const getTimeLeft = (expiresAt) => {
    const diff = new Date(expiresAt) - new Date();
    if (diff <= 0) return 'Expired';
    const mins = Math.floor(diff / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (!booking) return;
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft(booking.expiresAt));
    }, 1000);
    return () => clearInterval(timer);
  }, [booking]);

  const handleBook = async () => {
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await axios.post('/booking');
      setMessage(res.data.message);
      setTab('booking');
      fetchSlots();
      fetchBooking();
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    setError('');
    setMessage('');
    setLoading(true);
    try {
      await axios.put('/booking/cancel');
      setMessage('Booking cancelled');
      setBooking(null);
      fetchSlots();
    } catch (err) {
      setError(err.response?.data?.message || 'Cancel failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div style={styles.container}>

      {/* Navbar */}
      <div style={styles.navbar}>
        <span style={styles.navTitle}>SecurePark</span>
        <div style={styles.navRight}>
          <span style={styles.navUser}>{user?.name}</span>
          <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <div style={styles.content}>

        {/* Tabs */}
        <div style={styles.tabs}>
          <button
            style={{...styles.tab, ...(tab === 'overview' ? styles.tabActive : {})}}
            onClick={() => setTab('overview')}
          >
            Overview
          </button>
          <button
            style={{...styles.tab, ...(tab === 'booking' ? styles.tabActive : {})}}
            onClick={() => setTab('booking')}
          >
            My Booking
          </button>
        </div>

        {/* Messages */}
        {message && <div style={styles.success}>{message}</div>}
        {error   && <div style={styles.error}>{error}</div>}

        {/* ===== OVERVIEW TAB ===== */}
        {tab === 'overview' && (
          <>
            {slots && (
              <div style={styles.card}>
                <p style={styles.cardTitle}>Parking availability</p>

                <div style={{
                  ...styles.bigNumber,
                  color: slots.available === 0 ? '#A32D2D' :
                         slots.available <= 1  ? '#BA7517' : '#0F6E56'
                }}>
                  {slots.available}
                </div>
                <p style={styles.bigLabel}>slots available</p>

                <div style={styles.progressTrack}>
                  <div style={{
                    ...styles.progressFill,
                    width: `${((slots.total - slots.available) / slots.total) * 100}%`,
                    background: slots.available === 0 ? '#A32D2D' :
                                slots.available <= 1  ? '#BA7517' : '#0F6E56'
                  }}/>
                </div>

                <div style={styles.statsRow}>
                  <div style={styles.statBox}>
                    <span style={styles.statVal}>{slots.total}</span>
                    <span style={styles.statLbl}>Total</span>
                  </div>
                  <div style={styles.statBox}>
                    <span style={{...styles.statVal, color:'#A32D2D'}}>{slots.occupied}</span>
                    <span style={styles.statLbl}>Occupied</span>
                  </div>
                  <div style={styles.statBox}>
                    <span style={{...styles.statVal, color:'#BA7517'}}>{slots.reserved}</span>
                    <span style={styles.statLbl}>Reserved</span>
                  </div>
                </div>

                <div style={styles.slotGrid}>
                  {Array.from({ length: slots.total }).map((_, i) => {
                    let bg = '#E1F5EE'; let bc = '#5DCAA5';
                    if (i < slots.occupied)                          { bg='#FCEBEB'; bc='#E24B4A'; }
                    else if (i < slots.occupied + slots.reserved)    { bg='#FAEEDA'; bc='#EF9F27'; }
                    return <div key={i} style={{...styles.slotBlock, background:bg, borderColor:bc}}/>;
                  })}
                </div>

                <div style={styles.legend}>
                  <span style={styles.legItem}><span style={{...styles.dot, background:'#5DCAA5'}}/> Free</span>
                  <span style={styles.legItem}><span style={{...styles.dot, background:'#E24B4A'}}/> Occupied</span>
                  <span style={styles.legItem}><span style={{...styles.dot, background:'#EF9F27'}}/> Reserved</span>
                </div>
              </div>
            )}

            <button
              style={{
                ...styles.bookBtn,
                background: slots?.available === 0 || booking ? '#ccc' : '#0F6E56',
                cursor:     slots?.available === 0 || booking ? 'not-allowed' : 'pointer'
              }}
              onClick={handleBook}
              disabled={loading || slots?.available === 0 || !!booking}
            >
              {loading          ? 'Booking...' :
               booking          ? 'Already booked' :
               slots?.available === 0 ? 'No slots available' : 'Book Now'}
            </button>
          </>
        )}

        {/* ===== BOOKING TAB ===== */}
        {tab === 'booking' && (
          <div style={styles.bookingModule}>
            <div style={styles.moduleHeader}>
              <p style={styles.cardTitle}>My booking</p>
              <span style={{
                ...styles.badge,
                background: booking ? '#E1F5EE' : '#F1EFE8',
                color:      booking ? '#085041' : '#5F5E5A'
              }}>
                {booking ? 'Active' : 'No active booking'}
              </span>
            </div>

            {/* No booking state */}
            {!booking && (
              <div style={styles.noBooking}>
                <div style={styles.noBookingIcon}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                    stroke="#888" strokeWidth="1.5" strokeLinecap="round">
                    <rect x="3" y="4" width="18" height="18" rx="2"/>
                    <line x1="16" y1="2" x2="16" y2="6"/>
                    <line x1="8" y1="2" x2="8" y2="6"/>
                    <line x1="3" y1="10" x2="21" y2="10"/>
                  </svg>
                </div>
                <p style={styles.noBookingText}>No active booking</p>
                <p style={styles.noBookingSub}>Book a slot from the Overview tab</p>
                <button
                  style={{...styles.bookBtn, marginTop:'16px'}}
                  onClick={() => setTab('overview')}
                >
                  Go to Overview
                </button>
              </div>
            )}

            {/* Active booking state */}
            {booking && (
              <div style={styles.activeBooking}>
                <div style={styles.bookingRow}>
                  <span style={styles.bookingLabel}>Status</span>
                  <span style={styles.bookingValue}>Active</span>
                </div>
                <div style={styles.bookingRow}>
                  <span style={styles.bookingLabel}>Booked at</span>
                  <span style={styles.bookingValue}>
                    {new Date(booking.bookedAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                  </span>
                </div>
                <div style={{...styles.bookingRow, marginBottom:0}}>
                  <span style={styles.bookingLabel}>Expires in</span>
                  <span style={{...styles.bookingValue, color:'#BA7517'}}>{timeLeft}</span>
                </div>

                <div style={styles.actionRow}>
                  <button
                    style={styles.nearbyBtn}
                    onClick={() => navigate('/nearby')}
                  >
                    I'm Nearby
                  </button>
                  <button
                    style={styles.cancelBtn}
                    onClick={handleCancel}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

const styles = {
  container:     { minHeight:'100vh', background:'#001637' },
  navbar:        { display:'flex', justifyContent:'space-between', alignItems:'center', background:'#0F6E56', padding:'14px 20px' },
  navTitle:      { color:'#fff', fontSize:'18px', fontWeight:'500' },
  navRight:      { display:'flex', alignItems:'center', gap:'12px' },
  navUser:       { color:'#E1F5EE', fontSize:'13px' },
  logoutBtn:     { background:'transparent', border:'0.5px solid #E1F5EE', color:'#E1F5EE', padding:'5px 12px', borderRadius:'6px', fontSize:'12px', cursor:'pointer' },
  content:       { maxWidth:'480px', margin:'20px auto', padding:'0 16px' },
  tabs:          { display:'flex', gap:'2px', background:'#e0e0e0', borderRadius:'8px', padding:'3px', marginBottom:'14px' },
  tab:           { flex:1, padding:'7px', textAlign:'center', fontSize:'13px', borderRadius:'6px', cursor:'pointer', color:'#666', border:'none', background:'transparent' },
  tabActive:     { background:'#fff', color:'#333', fontWeight:'500', border:'0.5px solid #ddd' },
  card:          { background:'#fff', borderRadius:'12px', border:'0.5px solid #e0e0e0', padding:'20px', marginBottom:'14px' },
  cardTitle:     { fontSize:'14px', fontWeight:'500', color:'#333', marginBottom:'16px' },
  bigNumber:     { fontSize:'64px', fontWeight:'500', textAlign:'center', lineHeight:1 },
  bigLabel:      { textAlign:'center', color:'#888', fontSize:'13px', margin:'4px 0 14px' },
  progressTrack: { height:'7px', background:'#f0f0f0', borderRadius:'99px', overflow:'hidden', marginBottom:'14px' },
  progressFill:  { height:'100%', borderRadius:'99px', transition:'width 0.5s' },
  statsRow:      { display:'flex', justifyContent:'space-around', marginBottom:'14px' },
  statBox:       { display:'flex', flexDirection:'column', alignItems:'center', gap:'2px' },
  statVal:       { fontSize:'20px', fontWeight:'500', color:'#333' },
  statLbl:       { fontSize:'11px', color:'#aaa' },
  slotGrid:      { display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'8px', marginBottom:'10px' },
  slotBlock:     { height:'38px', borderRadius:'6px', border:'0.5px solid' },
  legend:        { display:'flex', gap:'14px', justifyContent:'center' },
  legItem:       { display:'flex', alignItems:'center', gap:'4px', fontSize:'11px', color:'#888' },
  dot:           { width:'9px', height:'9px', borderRadius:'2px', display:'inline-block' },
  bookBtn:       { width:'100%', padding:'13px', color:'#fff', border:'none', borderRadius:'8px', fontSize:'15px', marginBottom:'14px' },
  bookingModule: { background:'#fff', borderRadius:'12px', border:'0.5px solid #e0e0e0', padding:'20px', marginBottom:'14px' },
  moduleHeader:  { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'14px' },
  badge:         { fontSize:'11px', padding:'3px 10px', borderRadius:'99px', fontWeight:'500' },
  noBooking:     { display:'flex', flexDirection:'column', alignItems:'center', padding:'20px 0', gap:'8px' },
  noBookingIcon: { width:'44px', height:'44px', borderRadius:'50%', background:'#f0f0f0', display:'flex', alignItems:'center', justifyContent:'center' },
  noBookingText: { fontSize:'14px', fontWeight:'500', color:'#666' },
  noBookingSub:  { fontSize:'12px', color:'#aaa' },
  activeBooking: { border:'0.5px solid #5DCAA5', borderRadius:'8px', padding:'14px', background:'#E1F5EE' },
  bookingRow:    { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'8px' },
  bookingLabel:  { fontSize:'12px', color:'#085041' },
  bookingValue:  { fontSize:'13px', fontWeight:'500', color:'#085041' },
  actionRow:     { display:'flex', gap:'8px', marginTop:'12px' },
  nearbyBtn:     { flex:1, padding:'10px', background:'#0F6E56', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', cursor:'pointer' },
  cancelBtn:     { padding:'10px 16px', background:'transparent', color:'#A32D2D', border:'0.5px solid #A32D2D', borderRadius:'8px', fontSize:'13px', cursor:'pointer' },
  success:       { background:'#E1F5EE', color:'#085041', padding:'10px', borderRadius:'8px', marginBottom:'12px', fontSize:'13px' },
  error:         { background:'#FCEBEB', color:'#791F1F', padding:'10px', borderRadius:'8px', marginBottom:'12px', fontSize:'13px' }
};

export default Dashboard;