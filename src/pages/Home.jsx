import { Link } from 'react-router-dom';
import { ShoppingCart, ArrowRight, Trash2 } from 'lucide-react';

const Home = () => {
  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '2rem' }}>Your Shopping Cart</h2>
        <span style={{ color: 'var(--text-secondary)' }}>2 items</span>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '2rem', alignItems: 'start' }}>
        
        {/* Cart Items */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          
          <div className="product-item">
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
              <div style={{ width: '80px', height: '80px', backgroundColor: 'var(--bg-color)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <img src="https://images.unsplash.com/photo-1610438235354-a6ae5528385c?w=150&q=80" alt="Headphones" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.125rem', marginBottom: '0.25rem' }}>Noise Cancelling Headphones V2</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Color: Matte Black</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
              <span style={{ fontWeight: '600', fontSize: '1.125rem' }}>$199.99</span>
              <button className="btn" style={{ padding: '0.5rem', color: 'var(--error-color)' }}><Trash2 size={20} /></button>
            </div>
          </div>

          <div className="product-item">
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
              <div style={{ width: '80px', height: '80px', backgroundColor: 'var(--bg-color)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <img src="https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=150&q=80" alt="Smart Watch" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.125rem', marginBottom: '0.25rem' }}>Active Smart Watch Pro</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Color: Silver</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
              <span style={{ fontWeight: '600', fontSize: '1.125rem' }}>$249.00</span>
              <button className="btn" style={{ padding: '0.5rem', color: 'var(--error-color)' }}><Trash2 size={20} /></button>
            </div>
          </div>

        </div>

        {/* Order Summary */}
        <div className="card" style={{ background: 'var(--surface-color)' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>Order Summary</h3>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
              <span style={{ fontWeight: '500' }}>$448.99</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Shipping</span>
              <span style={{ fontWeight: '500', color: 'var(--success-color)' }}>Free</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Estimated Tax</span>
              <span style={{ fontWeight: '500' }}>$26.94</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)', fontSize: '1.25rem', fontWeight: 'bold' }}>
              <span>Total</span>
              <span>$475.93</span>
            </div>

            <Link to="/checkout" className="btn btn-primary" style={{ width: '100%', marginTop: '2rem', padding: '1rem', fontSize: '1.125rem' }}>
              Proceed to Checkout <ArrowRight size={20} />
            </Link>
        </div>

      </div>
    </div>
  );
};

export default Home;
