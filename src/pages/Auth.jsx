import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';

export default function Auth() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // Add this
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();

  // Auto-clear password when switching between login/signup
  useEffect(() => {
    setEmail('');
    setPassword('');
    setError('');

     

  }, [isLogin]);

  // Clear password when component unmounts or user navigates away
  useEffect(() => {
    return () => {
      setPassword('');
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
        // Clear password after successful login
        setPassword('');
        navigate('/dashboard');
      } else {
        await register(email, password);
        // Clear password after successful registration
        setPassword('');
        setIsLogin(true);
        setError('Account created! Please log in with your credentials.');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred. Please try again.');
      // Clear password on error too (security)
      setPassword('');
    } finally {
      setLoading(false);
    }
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.brand}>
          <span style={styles.logoIcon}>❖</span>
          <span style={styles.logoText}>Lisso Notes</span>
        </div>

        <div style={styles.toggleContainer}>
          <button
            type="button"
            style={{ ...styles.toggleBtn, ...(isLogin ? styles.activeToggle : {}) }}
            onClick={() => { setIsLogin(true); setError(''); }}
          >
            Log In
          </button>
          <button
            type="button"
            style={{ ...styles.toggleBtn, ...(!isLogin ? styles.activeToggle : {}) }}
            onClick={() => { setIsLogin(false); setError(''); }}
          >
            Sign Up
          </button>
        </div>

        <h2 style={styles.title}>{isLogin ? 'Welcome back!' : 'Get started'}</h2>
        <p style={styles.subtitle}>
          {isLogin ? 'Enter your details to access your workspace' : 'Create an account to manage your notes'}
        </p>

        {error && <div style={styles.alert}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Email address</label>
            <input
              type="email"
              required
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <div style={styles.passwordContainer}>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.passwordInput}
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                style={styles.eyeButton}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading ? 'Processing...' : isLogin ? 'Sign In →' : 'Create Account →'}
          </button>
        </form>
      </div>
    </div>
  );
}

// Updated styles with password container
const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EBE7E1',
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
    padding: '20px',
  },
  card: {
    backgroundColor: '#F5F3EF',
    borderRadius: '28px',
    padding: '40px',
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.02)',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '28px',
  },
  logoIcon: {
    fontSize: '22px',
    fontWeight: 'bold',
  },
  logoText: {
    fontSize: '20px',
    fontWeight: '700',
    letterSpacing: '-0.5px',
    color: '#111',
  },
  toggleContainer: {
    display: 'flex',
    backgroundColor: '#E2DFD8',
    borderRadius: '999px',
    padding: '4px',
    marginBottom: '28px',
  },
  toggleBtn: {
    flex: 1,
    padding: '10px 16px',
    border: 'none',
    borderRadius: '999px',
    backgroundColor: 'transparent',
    fontWeight: '600',
    fontSize: '14px',
    color: '#666',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  activeToggle: {
    backgroundColor: '#111111',
    color: '#FFFFFF',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  },
  title: {
    fontSize: '26px',
    fontWeight: '700',
    margin: '0 0 6px 0',
    color: '#111',
    letterSpacing: '-0.5px',
  },
  subtitle: {
    fontSize: '14px',
    color: '#777',
    margin: '0 0 24px 0',
  },
  alert: {
    padding: '12px 16px',
    borderRadius: '16px',
    backgroundColor: '#FFF0ED',
    color: '#D9381E',
    fontSize: '13px',
    fontWeight: '500',
    marginBottom: '20px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#444',
  },
  input: {
    padding: '14px 18px',
    borderRadius: '16px',
    border: '1px solid #E0DDD7',
    backgroundColor: '#FFFFFF',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.2s ease',
  },
  // New password container styles
  passwordContainer: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    padding: '14px 18px',
    paddingRight: '48px', // Make room for the eye button
    borderRadius: '16px',
    border: '1px solid #E0DDD7',
    backgroundColor: '#FFFFFF',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.2s ease',
  },
  eyeButton: {
    position: 'absolute',
    right: '14px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '18px',
    padding: '4px',
    color: '#666',
    opacity: 0.7,
    transition: 'opacity 0.2s ease',
    ':hover': {
      opacity: 1,
    },
  },
  submitBtn: {
    marginTop: '10px',
    padding: '16px',
    borderRadius: '999px',
    border: 'none',
    backgroundColor: '#111111',
    color: '#FFFFFF',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  },
};