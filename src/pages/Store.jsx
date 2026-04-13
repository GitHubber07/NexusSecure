import { useState, useEffect } from 'react';
import { ShoppingCart, Filter, Search, Star, X, Check, ShieldCheck, Zap, ArrowDownUp, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

const categories = ['All', 'Laptops', 'Phones', 'Audio', 'Wearables'];

const Store = () => {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('featured'); 
  
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('http://localhost:3001/api/products');
        const data = await res.json();
        setProducts(data);
      } catch (err) {
        console.error("Failed to fetch API products:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p => {
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOrder === 'lowToHigh') return a.price - b.price;
    if (sortOrder === 'highToLow') return b.price - a.price;
    return 0;
  });

  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    addToCart(product);
    showToast(`Added ${product.name} to Secure Cart.`);
  };

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(''), 3000);
  };

  return (
    <div className="animate-fade-in relative">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="animate-slide-up" style={{ position: 'fixed', bottom: '2rem', right: '2rem', background: 'var(--success-color)', color: 'white', padding: '1rem 1.5rem', borderRadius: 'var(--radius-md)', zIndex: 1100, display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: 'var(--shadow-lg)' }}>
          <Check size={20} /> {toastMessage}
        </div>
      )}

      {/* Promotional Hero Banner */}
      <div className="glass-panel" style={{ marginBottom: '3rem', padding: '0', overflow: 'hidden', position: 'relative' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: 'url("https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&q=80")', backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.2, zIndex: 0 }}></div>
        <div style={{ position: 'relative', zIndex: 1, padding: '4rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', background: 'linear-gradient(90deg, var(--surface-color-solid) 0%, transparent 100%)' }}>
          <div className="elegant-tag" style={{ marginBottom: '1rem' }}>Spring Event</div>
          <h2 className="hero-title" style={{ fontSize: '3rem', marginBottom: '1rem', fontWeight: 'bold' }}>Next-Gen Tech is Here.</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '500px', fontSize: '1.125rem', marginBottom: '2rem' }}>
            Experience the future of personal computing with our new Quantum lineup. Secure, fast, and remarkably designed.
          </p>
          <button className="btn btn-primary" style={{ padding: '0.75rem 2rem', fontSize: '1.125rem' }} onClick={() => window.scrollTo(0, 500)}>Shop the Collection</button>
        </div>
      </div>

      <div className="flex-responsive">
        
        <div style={{ display: 'none' }} className="mobile-only-display">
           <button className="btn btn-secondary" style={{ width: '100%', marginBottom: '1rem' }} onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}>
             <Filter size={20} /> {isMobileFiltersOpen ? 'Close Filters' : 'Show Filters & Sorting'}
           </button>
        </div>

        {/* Sidebar */}
        <aside className={`glass-panel ${isMobileFiltersOpen ? '' : 'hide-on-mobile'}`} style={{ padding: '1.5rem', position: 'sticky', top: '100px', width: '250px', flexShrink: 0 }}>
          <h3 style={{ fontSize: '1.125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Filter size={18} /> Filters
          </h3>
          
          <div className="form-group">
            <div className="input-icon-wrapper" style={{ position: 'relative' }}>
              <Search style={{ position: 'absolute', left: '10px', top: '10px' }} size={16} color="var(--text-secondary)" />
              <input 
                type="text" 
                className="form-control" 
                placeholder="Search store..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ fontSize: '0.875rem', padding: '0.5rem 1rem 0.5rem 2.25rem' }}
              />
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.5rem 0' }} />

          <h4 style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1rem' }}>Categories</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {categories.map(cat => (
              <li key={cat}>
                <button 
                  onClick={() => {setActiveCategory(cat); setIsMobileFiltersOpen(false);}}
                  style={{ 
                    width: '100%', textAlign: 'left', padding: '0.5rem 0.75rem', borderRadius: '6px', 
                    background: activeCategory === cat ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                    color: activeCategory === cat ? 'var(--primary-color)' : 'var(--text-primary)',
                    border: 'none', cursor: 'pointer', transition: 'all 0.2s', fontWeight: activeCategory === cat ? '600' : '400'
                  }}
                >
                  {cat}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {/* Product Grid Area */}
        <div className="flex-1">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
             <div>
                <h2 style={{ fontSize: '1.5rem' }}>{activeCategory} Products</h2>
                {!isLoading && <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Showing {sortedProducts.length} results</span>}
             </div>
             
             {/* Sorter */}
             <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ArrowDownUp size={16} color="var(--text-secondary)" />
                <select className="form-control" style={{ width: 'auto', padding: '0.5rem 1rem' }} value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
                   <option value="featured">Featured Relevance</option>
                   <option value="lowToHigh">Price: Low to High</option>
                   <option value="highToLow">Price: High to Low</option>
                </select>
             </div>
          </div>
          
          {isLoading ? (
            <div style={{ width: '100%', padding: '4rem', display: 'flex', justifyContent: 'center' }}>
               <Loader2 className="animate-spin" size={48} color="var(--primary-color)" />
            </div>
          ) : (
            <div className="grid grid-cols-3">
              {sortedProducts.map(product => (
                <div key={product.id} className="product-card" onClick={() => setSelectedProduct(product)}>
                  <div style={{ position: 'relative' }}>
                    <img src={product.img} alt={product.name} className="product-img" />
                    <div style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', padding: '0.25rem 0.5rem', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: '#fbbf24', fontWeight: 'bold' }}>
                      <Star size={12} fill="#fbbf24" /> {product.rating}
                    </div>
                  </div>
                  <div className="product-info">
                    <span style={{ fontSize: '0.75rem', color: 'var(--primary-color)', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.25rem' }}>{product.category}</span>
                    <h3 className="product-title">{product.name}</h3>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{product.desc}</p>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '1.5rem' }}>
                      <span className="product-price">${product.price.toFixed(2)}</span>
                      <button 
                        className="btn btn-primary" 
                        style={{ padding: '0.5rem 1rem' }}
                        onClick={(e) => handleAddToCart(e, product)}
                      >
                        <ShoppingCart size={18} /> Add
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {sortedProducts.length === 0 && (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
                  No products found matching your search criteria.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-content animate-slide-up" style={{ maxWidth: '800px', display: 'flex', flexDirection: 'column' }} onClick={e => e.stopPropagation()}>
             <button onClick={() => setSelectedProduct(null)} style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 10, background: 'rgba(0,0,0,0.5)', border: 'none', color: 'white', borderRadius: '50%', padding: '0.5rem', cursor: 'pointer' }}>
                <X size={20} />
             </button>
             
             <div className="flex-responsive" style={{ gap: '0' }}>
               <div style={{ flex: '1', minHeight: '300px' }}>
                 <img src={selectedProduct.img} alt={selectedProduct.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
               </div>
               <div style={{ flex: '1.2', padding: '2rem' }}>
                 <span style={{ fontSize: '0.875rem', color: 'var(--primary-color)', fontWeight: 'bold', textTransform: 'uppercase' }}>{selectedProduct.category}</span>
                 <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{selectedProduct.name}</h2>
                 
                 <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#fbbf24', fontWeight: 'bold' }}>
                     <Star size={16} fill="#fbbf24" /> {selectedProduct.rating}
                   </div>
                   <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>({selectedProduct.reviews} verified reviews)</span>
                 </div>
                 
                 <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '1.125rem' }}>
                   {selectedProduct.desc}
                 </p>

                 <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem' }}>
                   <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><Zap size={18} color="var(--primary-color)" /> Hardware Specifications</h4>
                   <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                     {selectedProduct.specs.map(spec => (
                       <li key={spec} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.875rem' }}>
                         <Check size={16} color="var(--success-color)" style={{ marginTop: '2px', flexShrink: 0 }} /> {spec}
                       </li>
                     ))}
                   </ul>
                 </div>

                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>${selectedProduct.price.toFixed(2)}</div>
                    <button className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.125rem' }} onClick={(e) => {handleAddToCart(e, selectedProduct); setSelectedProduct(null);}}>
                       <ShoppingCart size={20} /> Add to Cart
                    </button>
                 </div>
                 <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                   <ShieldCheck size={14} /> 30-Day Money-Back Guarantee
                 </div>
               </div>
             </div>
          </div>
        </div>
      )}

      <style jsx="true">{`
        @media(max-width: 768px) {
          .hide-on-mobile { display: none !important; }
          .mobile-only-display { display: block !important; }
        }
      `}</style>
    </div>
  );
};

export default Store;
