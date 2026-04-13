import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import Navigation from './components/Navigation';
import Store from './pages/Store';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Profile from './pages/Profile';
import { ShieldCheck, Mail } from 'lucide-react';

const Footer = () => (
  <footer className="footer">
    <div className="container">
      <div className="footer-grid">
        <div>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'white', marginBottom: '1.5rem', fontSize: '1.25rem' }}>
             <div style={{ background: 'var(--primary-color)', padding: '0.25rem', borderRadius: '6px', display: 'flex' }}>
              <ShieldCheck size={20} color="white" />
             </div>
             NexusSecure™
          </h4>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', maxWidth: '300px' }}>
            Military-grade encrypted transactions delivering premium hardware directly to your doorstep.
          </p>
          <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-secondary)' }}>
            <span>© 2026 NexusStore Inc.</span>
          </div>
        </div>

        <div>
          <h4>Shop</h4>
          <ul>
            <li><Link to="/">MacBooks</Link></li>
            <li><Link to="/">NexusPhones</Link></li>
            <li><Link to="/">Wearables</Link></li>
            <li><Link to="/">Accessories</Link></li>
          </ul>
        </div>

        <div>
          <h4>Support</h4>
          <ul>
            <li><Link to="/">Help Center</Link></li>
            <li><Link to="/">Order Tracking</Link></li>
            <li><Link to="/">Return Policy</Link></li>
            <li><Link to="/">Warranty Info</Link></li>
          </ul>
        </div>

        <div>
          <h4>Stay Secure</h4>
          <p style={{ fontSize: '0.875rem', marginBottom: '1rem' }}>Join our newsletter for exclusive premium hardware drops.</p>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
             <input type="email" placeholder="Email address" style={{ flex: 1, padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'transparent', color: 'white' }} />
             <button className="btn btn-primary" style={{ padding: '0.5rem' }}><Mail size={18} /></button>
          </div>
        </div>
      </div>
      
      <div style={{ padding: '1.5rem 0 0', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
        <div style={{ display: 'flex', gap: '1.5rem' }}>
           <Link to="/">Privacy Policy</Link>
           <Link to="/">Terms of Service</Link>
        </div>
        <div style={{ color: 'var(--success-color)' }}>All backend systems operational via API.</div>
      </div>
    </div>
  </footer>
);

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navigation />
            <main className="main-content container" style={{ flex: 1 }}>
              <Routes>
                <Route path="/" element={<Store />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/profile" element={<Profile />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
