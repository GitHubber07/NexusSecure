import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, ShoppingCart, ShieldCheck, X, Loader2, Sun, Moon } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';

const Navigation = () => {
  const location = useLocation();
  const { cart } = useCart();
  const { user, login } = useAuth();
  
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const [timeLeft, setTimeLeft] = useState(15 * 60);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [email, setEmail] = useState('guest@nexusstore.com');
  const [password, setPassword] = useState('guest123');
  
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    // Load theme from localStorage or default to dark
    const savedTheme = localStorage.getItem('nexus_theme') || 'dark';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('nexus_theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  useEffect(() => {
    const interval = setInterval(() => setTimeLeft(t => t > 0 ? t - 1 : 0), 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setIsLoggingIn(true);
    
    const res = await login(email, password);
    setIsLoggingIn(false);
    
    if (res.success) {
      setShowAuthModal(false);
    } else {
      setAuthError(res.error);
    }
  };

  return (
    <>
      <div className="security-ribbon">
        <ShieldCheck size={16} /> 256-Bit SSL Encrypted Session. Connection secures in {formatTime(timeLeft)}
      </div>
      <header className="header">
        <div className="container header-container">
          <Link to="/" className="logo">
             <div style={{ background: 'var(--primary-color)', padding: '0.4rem', borderRadius: '8px', display: 'flex' }}>
              <ShoppingBag size={24} color="white" />
             </div>
             NexusSecure™
          </Link>
          
          <nav className="nav-links">
            <button 
              onClick={toggleTheme} 
              className="btn btn-secondary" 
              style={{ padding: '0.5rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            
            <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Store</Link>
            <Link to="/cart" className={`nav-link ${location.pathname === '/cart' ? 'active' : ''}`} style={{ position: 'relative' }}>
              <ShoppingCart size={20} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>
            
            {user ? (
              <Link to="/profile" className={`nav-link ${location.pathname === '/profile' ? 'active' : ''}`} title={`Profile: ${user.name}`}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-color), var(--success-color))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
                  {user.name.split(' ').map(n=>n[0]).join('').toUpperCase().substring(0,2)}
                </div>
              </Link>
            ) : (
              <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }} onClick={() => setShowAuthModal(true)}>
                Sign In
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="modal-overlay" onClick={() => setShowAuthModal(false)}>
          <div className="modal-content animate-slide-up" style={{ maxWidth: '400px', padding: '2rem' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.5rem' }}>Secure Login</h2>
              <button 
                onClick={() => setShowAuthModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleLogin}>
              {authError && <div style={{ color: 'var(--error-color)', background: 'rgba(239, 68, 68, 0.1)', padding: '0.5rem', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.875rem' }}>{authError}</div>}
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input type="password" className="form-control" value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem' }} disabled={isLoggingIn}>
                {isLoggingIn ? <Loader2 className="animate-spin" size={20} /> : <>Sign In <ShieldCheck size={20} style={{ marginLeft: '0.5rem' }}/></>}
              </button>
              
              <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                Don't have an account? <a href="#">Create one securely</a>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Navigation;
