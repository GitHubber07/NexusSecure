import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Moon, Sun } from 'lucide-react';
import { useState, useEffect } from 'react';

const Layout = ({ children }) => {
  const location = useLocation();
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [darkMode]);

  return (
    <div className="app-wrapper">
      <header className="header">
        <div className="container">
          <Link to="/" className="logo">
            <h1>
              <ShoppingBag size={28} color="var(--primary-color)" />
              NexusStore
            </h1>
          </Link>
          
          <nav className="nav-links">
            <Link 
              to="/" 
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
            >
              Cart
            </Link>
            <Link 
              to="/checkout" 
              className={`nav-link ${location.pathname === '/checkout' ? 'active' : ''}`}
            >
              Checkout
            </Link>
            <button 
              onClick={() => setDarkMode(!darkMode)} 
              className="btn btn-secondary"
              style={{ padding: '0.5rem', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              title="Toggle Dark Mode"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </nav>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          {children}
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <p>© {new Date().getFullYear()} NexusStore Inc. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Layout;
