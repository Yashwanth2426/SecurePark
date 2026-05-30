import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from '../utils/axios';

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', password: '', rollNo: '', phone: ''
  });
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await axios.post('/auth/register', form);
      setSuccess('Account created! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>SecurePark</h2>
        <p style={styles.subtitle}>Create your account</p>

        {error   && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}

        <form onSubmit={handleSubmit}>
          <input
            style={styles.input}
            type="text"
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
            required
          />
          <input
            style={styles.input}
            type="email"
            name="email"
            placeholder="College Email"
            value={form.email}
            onChange={handleChange}
            required
          />
          <input
            style={styles.input}
            type="text"
            name="rollNo"
            placeholder="Roll Number"
            value={form.rollNo}
            onChange={handleChange}
            required
          />
          <input
            style={styles.input}
            type="tel"
            name="phone"
            placeholder="Phone Number"
            value={form.phone}
            onChange={handleChange}
            required
          />
          <input
            style={styles.input}
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
          />
          <button
            style={styles.button}
            type="submit"
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p style={styles.link}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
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
    padding:      '40px',
    borderRadius: '12px',
    boxShadow:    '0 2px 10px rgba(0,0,0,0.1)',
    width:        '360px'
  },
  title: {
    textAlign:  'center',
    color:      '#0F6E56',
    fontSize:   '28px',
    fontWeight: '600',
    margin:     '0 0 6px'
  },
  subtitle: {
    textAlign:    'center',
    color:        '#888',
    marginBottom: '24px',
    fontSize:     '14px'
  },
  input: {
    width:        '100%',
    padding:      '12px',
    marginBottom: '14px',
    borderRadius: '8px',
    border:       '1px solid #ddd',
    fontSize:     '14px',
    boxSizing:    'border-box'
  },
  button: {
    width:        '100%',
    padding:      '12px',
    background:   '#0F6E56',
    color:        '#fff',
    border:       'none',
    borderRadius: '8px',
    fontSize:     '15px',
    cursor:       'pointer',
    marginTop:    '4px'
  },
  error: {
    background:   '#fff0f0',
    color:        '#cc0000',
    padding:      '10px',
    borderRadius: '6px',
    marginBottom: '14px',
    fontSize:     '13px'
  },
  success: {
    background:   '#f0fff4',
    color:        '#0F6E56',
    padding:      '10px',
    borderRadius: '6px',
    marginBottom: '14px',
    fontSize:     '13px'
  },
  link: {
    textAlign:  'center',
    marginTop:  '16px',
    fontSize:   '13px',
    color:      '#666'
  }
};

export default Register;