import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ArrowRight, Trash2, Plus, Minus, ShieldCheck, Tag } from 'lucide-react';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, subtotal } = useCart();

  if (cart.length === 0) {
    return (
      <div className="glass-panel animate-fade-in" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Your Secure Cart is Empty</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Browse our hardware and accessories to get started.</p>
        <Link to="/" className="btn btn-primary">Return to Store</Link>
      </div>
    );
  }

  const tax = subtotal * 0.06;
  const total = subtotal + tax;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '2rem' }}>Encrypted Cart</h2>
        <span style={{ color: 'var(--text-secondary)' }}>{cart.reduce((s,i) => s + i.qty, 0)} items</span>
      </div>

      <div className="flex-responsive" style={{ alignItems: 'flex-start' }}>
        
        {/* Cart Items List Minimalist */}
        <div className="glass-panel flex-1" style={{ flex: '2', padding: '1.5rem 2rem' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: '500' }}>
            <span style={{ flex: 2 }}>Product Details</span>
            <span style={{ flex: 1, textAlign: 'center' }}>Quantity</span>
            <span style={{ flex: 1, textAlign: 'right' }}>Total</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {cart.map(item => (
              <div key={item.id} className="animate-fade-in" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                 
                 {/* Product Info */}
                 <div style={{ flex: 2, minWidth: '200px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <Tag size={14} color="var(--primary-color)" />
                      <span style={{ fontSize: '0.75rem', color: 'var(--primary-color)', fontWeight: 'bold', textTransform: 'uppercase' }}>{item.category}</span>
                    </div>
                    <h3 style={{ fontSize: '1.125rem', marginBottom: '0.125rem', fontWeight: '600' }}>{item.name}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>${item.price.toFixed(2)} / unit</p>
                 </div>
                 
                 {/* Controls */}
                 <div style={{ flex: 1, display: 'flex', justifyContent: 'center', minWidth: '120px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(0,0,0,0.3)', padding: '0.35rem 0.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                      <button style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex' }} onClick={() => updateQuantity(item.id, -1)}><Minus size={16} /></button>
                      <span style={{ width: '20px', textAlign: 'center', fontSize: '1rem', fontWeight: 'bold' }}>{item.qty}</span>
                      <button style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex' }} onClick={() => updateQuantity(item.id, 1)}><Plus size={16} /></button>
                    </div>
                 </div>

                 {/* Price & Remove */}
                 <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center', minWidth: '100px' }}>
                    <span style={{ fontWeight: '600', fontSize: '1.25rem', marginBottom: '0.25rem' }}>${(item.price * item.qty).toFixed(2)}</span>
                    <button style={{ background: 'none', border: 'none', color: 'var(--error-color)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer', opacity: '0.8' }} onClick={() => removeFromCart(item.id)}>
                      <Trash2 size={12} /> Remove
                    </button>
                 </div>
                 
                 <div style={{ width: '100%', height: '1px', background: 'var(--border-color)', opacity: '0.5', marginTop: '0.5rem' }}></div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="glass-panel flex-1" style={{ flex: '1', position: 'sticky', top: '100px', borderTop: '4px solid var(--primary-color)' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>Order Summary</h3>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
              <span style={{ fontWeight: '500' }}>${subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Shipping</span>
              <span style={{ fontWeight: '500', color: 'var(--success-color)' }}>Free Premium</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Estimated Tax</span>
              <span style={{ fontWeight: '500' }}>${tax.toFixed(2)}</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)', fontSize: '1.5rem', fontWeight: 'bold' }}>
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            <Link to="/checkout" className="btn btn-primary" style={{ width: '100%', marginTop: '2rem', padding: '1rem', fontSize: '1.125rem' }}>
              Secure Checkout <ArrowRight size={20} />
            </Link>
            
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', justifyContent: 'center', marginTop: '1rem', color: 'var(--success-color)', fontSize: '0.875rem' }}>
              <ShieldCheck size={16} /> 256-bit Secure Transaction
            </div>
        </div>

      </div>
    </div>
  );
};

export default Cart;
