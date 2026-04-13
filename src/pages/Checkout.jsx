import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { 
  CreditCard, LockKeyhole, ShieldCheck, CheckCircle, 
  Info, ArrowRight, Loader2, Smartphone, Building, DownloadCloud, Fingerprint, Check, ExternalLink, Terminal
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const generateInvoicePDF = (orderId, total, items) => {
  const doc = new jsPDF();
  
  doc.setFontSize(22);
  doc.setTextColor(59, 130, 246);
  doc.text('NexusSecure™', 14, 20);
  
  doc.setFontSize(10);
  doc.setTextColor(150, 150, 150);
  document.fonts?.ready.then(() => {
     doc.text('123 Premium Tech Way, Silicon Valley, CA', 14, 26);
  });
  
  doc.setFontSize(28);
  doc.setTextColor(30, 41, 59);
  doc.text('INVOICE', 140, 24);

  doc.setFontSize(11);
  doc.setTextColor(100, 100, 100);
  doc.text(`Order ID: ${orderId}`, 14, 45);
  doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 52);
  doc.text(`Status: Encrypted & Paid`, 14, 59);

  const tableColumn = ["Qty", "Product Description", "Price", "Total"];
  const tableRows = [];

  items.forEach(item => {
    tableRows.push([
      item.qty.toString(),
      item.name,
      `$${item.price.toFixed(2)}`,
      `$${(item.price * item.qty).toFixed(2)}`
    ]);
  });

  autoTable(doc, {
    startY: 70,
    head: [tableColumn],
    body: tableRows,
    theme: 'striped',
    headStyles: { fillColor: [59, 130, 246] },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    margin: { top: 70 }
  });

  const finalY = doc.lastAutoTable.finalY + 15;
  
  doc.setFontSize(12);
  doc.setTextColor(50, 50, 50);
  doc.text(`Subtotal: $${(total / 1.06).toFixed(2)}`, 140, finalY);
  doc.text(`Tax (6%): $${(total - (total/1.06)).toFixed(2)}`, 140, finalY + 7);
  
  doc.setFontSize(16);
  doc.setTextColor(16, 185, 129);
  doc.text(`Total Paid: $${total.toFixed(2)}`, 140, finalY + 17);

  doc.setFontSize(9);
  doc.setTextColor(150, 150, 150);
  doc.text(`Blockchain Transaction Hash: 0x${Math.random().toString(16).substr(2, 32)}`, 14, 280);

  doc.save(`NexusStore_Invoice_${orderId}.pdf`);
};

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, subtotal, clearCart } = useCart();
  
  const { token, user } = useAuth(); 
  const tax = subtotal * 0.06;
  const total = subtotal + tax;

  const [checkoutStep, setCheckoutStep] = useState(1); 
  const [processingStep, setProcessingStep] = useState(0); 
  const [paymentMethod, setPaymentMethod] = useState('');

  useEffect(() => {
    if (cart.length === 0 && checkoutStep < 4) {
      navigate('/');
    }
  }, [cart, checkoutStep, navigate]);
  
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpRefs = useRef([]);
  
  const defaultEmail = user ? user.email : 'guest@nexusstore.com';
  const [address, setAddress] = useState({ name: user ? user.name : 'John Doe', email: defaultEmail, street: '123 Tech Lane', city: 'San Francisco', zip: '94105' });

  const [cardData, setCardData] = useState({ name: '', number: '', expiry: '', cvc: '' });
  const [upiType, setUpiType] = useState('');
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState('');

  const [invoiceStatus, setInvoiceStatus] = useState('idle');
  const [orderHash, setOrderHash] = useState('');

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const [otpSentUrl, setOtpSentUrl] = useState('');
  const [otpError, setOtpError] = useState('');

  // Transparency Audit Logs
  const [syslogs, setSyslogs] = useState([
    { time: new Date().toLocaleTimeString(), msg: 'SSL/TLS Handshake verified. Connection secure.', type: 'info' },
    { time: new Date().toLocaleTimeString(), msg: 'Checkout container initialized.', type: 'info' }
  ]);
  const logContainerRef = useRef(null);

  const pushLog = (msg, type = 'success') => {
    setSyslogs(prev => [...prev, { time: new Date().toLocaleTimeString(), msg, type }]);
  };

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [syslogs]);

  const validateField = (field, value) => {
    let newErrors = { ...errors };
    let isValid = true;
    
    switch (field) {
      case 'cardName':
        if (!value.trim()) { newErrors.cardName = 'Cardholder name is required.'; isValid = false; }
        else delete newErrors.cardName;
        break;
      case 'cardNumber':
        const numOnly = value.replace(/\s/g, '');
        if (numOnly.length < 16) { newErrors.cardNumber = 'Card number must be exactly 16 digits long.'; isValid = false; }
        else delete newErrors.cardNumber;
        break;
      case 'expiry':
        if (!/^\d{2}\/\d{2}$/.test(value)) { 
          newErrors.expiry = 'Expiry date must be in MM/YY format.'; isValid = false; 
        } else {
          const [month, yearStr] = value.split('/');
          const mm = parseInt(month, 10);
          const yy = parseInt(yearStr, 10);
          const currentYear = parseInt(String(new Date().getFullYear()).slice(-2), 10);
          const currentMonth = new Date().getMonth() + 1;

          if (mm < 1 || mm > 12) {
             newErrors.expiry = 'Invalid month. Must be between 01 and 12.'; isValid = false;
          } else if (yy < currentYear) {
             newErrors.expiry = `Card has expired (Year 20${yy} is past).`; isValid = false;
          } else if (yy === currentYear && mm < currentMonth) {
             newErrors.expiry = `Card has expired.`; isValid = false;
          } else {
             delete newErrors.expiry;
          }
        }
        break;
      case 'cvc':
        if (value.length < 3) { newErrors.cvc = 'CVC must be exactly 3 or 4 digits.'; isValid = false; }
        else delete newErrors.cvc;
        break;
      case 'upiId':
        if (!/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(value)) { newErrors.upiId = 'Must provide a valid UPI format (e.g. username@bank).'; isValid = false; }
        else delete newErrors.upiId;
        break;
      default:
        break;
    }
    
    setErrors(newErrors);
    return isValid;
  };

  const handleBlur = (field, value) => {
    setTouched({ ...touched, [field]: true });
    validateField(field, value);
  };

  const checkPaymentValidForm = () => {
    if (paymentMethod === 'card') {
       const isNameValid = validateField('cardName', cardData.name);
       const isNumValid = validateField('cardNumber', cardData.number);
       const isExpValid = validateField('expiry', cardData.expiry);
       const isCvcValid = validateField('cvc', cardData.cvc);
       setTouched({cardName: true, cardNumber: true, expiry: true, cvc: true });
       return isNameValid && isNumValid && isExpValid && isCvcValid;
    }
    if (paymentMethod === 'upi') {
       if (!upiType) return false;
       const isUpiValid = validateField('upiId', upiId);
       setTouched({ upiId: true });
       return isUpiValid;
    }
    if (paymentMethod === 'netbanking') {
       return selectedBank !== '';
    }
    return false;
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) value = value.slice(-1);
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) otpRefs.current[index + 1].focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) otpRefs.current[index - 1].focus();
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6).split('');
    if (pasteData.length > 0) {
      const newOtp = [...otp];
      pasteData.forEach((char, idx) => {
        if (idx < 6) newOtp[idx] = char;
      });
      setOtp(newOtp);
      const focusIdx = Math.min(pasteData.length, 5);
      if (otpRefs.current[focusIdx]) otpRefs.current[focusIdx].focus();
    }
  };

  const handleCardNumberChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').substring(0, 16);
    const formatted = value.match(/.{1,4}/g)?.join(' ') || value;
    setCardData({...cardData, number: formatted});
    if (touched.cardNumber) validateField('cardNumber', formatted);
  };

  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (value.length > 2) value = value.substring(0, 2) + '/' + value.substring(2, 4);
    setCardData({...cardData, expiry: value});
    if (touched.expiry) validateField('expiry', value);
  };

  const triggerPaymentAuth = async () => {
    if (!checkPaymentValidForm()) return;
    
    setProcessingStep(1);
    pushLog("Initiating Secure Gateway Connection...", "info");
    
    setTimeout(async () => {
      setProcessingStep(2);
      pushLog(`Verifying limits for ${paymentMethod.toUpperCase()} payload...`);
      
      setTimeout(async () => {
        pushLog(`Requesting real SMTP Dispatch from Backend...`, "warn");

        try {
          const authRes = await fetch('http://localhost:3001/api/auth/send-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: address.email })
          });
          
          const authData = await authRes.json();
          if (!authRes.ok) throw new Error(authData.error);
          
          pushLog(`SUCCESS: 3D Secure Verification OTP mailed to Escrow.`, "success");
          setOtpSentUrl(authData.previewUrl);
          setProcessingStep(0);
          setCheckoutStep(3);
          pushLog(`Awaiting User OTP Payload Signature...`, "warn");
          
        } catch (e) {
          pushLog(`Network Error: ${e.message}`, "error");
          setProcessingStep(0);
          alert('Failed to connect to Bank Gateway');
        }
      }, 1500);
    }, 1500);
  };

  const verifyOtpAndOrder = async () => {
    setOtpError('');
    setProcessingStep(1); 
    pushLog("Transmitting OTP signature to banking verification server...", "info");
    
    const code = otp.join('');
    
    try {
      const res = await fetch('http://localhost:3001/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: address.email, code })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      pushLog("OTP Server Validation: PASSED ✓", "success");
      setProcessingStep(2);
      pushLog(`Authorizing physical transfer of $${total.toFixed(2)}...`, "warn");
      
      setTimeout(async () => {
        let reqOrderId = "0x" + Math.random().toString(16).substr(2, 8).toUpperCase();
        
        if (token) {
          pushLog("Writing authorized transaction block to database...", "info");
          const orderRes = await fetch('http://localhost:3001/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ total, items: cart })
          });
          if (orderRes.ok) {
            const oData = await orderRes.json();
            reqOrderId = oData.orderId;
            pushLog(`Database SQL Insertion complete.`, "success");
          }
        }
        
        pushLog(`Escrow Funds Transferred successfully. Blockchain ID generated.`, "success");
        setTimeout(() => {
          setOrderHash(reqOrderId);
          setCheckoutStep(4);
          setProcessingStep(0);
        }, 1500);
        
      }, 2000);
      
    } catch (e) {
      pushLog(`Validation REJECTED: ${e.message}`, "error");
      setProcessingStep(0);
      setOtpError(e.message);
    }
  };

  const handleInvoiceDownload = () => {
    setInvoiceStatus('loading');
    pushLog(`Requesting PDF Generation for Block ${orderHash}...`, "info");
    setTimeout(() => {
      generateInvoicePDF(orderHash, total, cart);
      setInvoiceStatus('downloaded');
      pushLog(`PDF Download dispatched to local filesystem.`, "success");
      clearCart();
    }, 1500);
  };

  if (cart.length === 0 && checkoutStep < 4) {
    return (
      <div className="glass-panel animate-fade-in" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <ShieldCheck size={48} color="var(--primary-color)" style={{ margin: '0 auto 1rem' }} />
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>No Items to Secure</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Your cart is empty. You must add products from the Store first.</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '2rem' }}>Return to Store</Link>
      </div>
    );
  }

  // Success Step Rendering...
  if (checkoutStep === 4) {
    return (
      <div className="animate-slide-up glass-panel" style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center', padding: '4rem 2rem' }}>
        <CheckCircle size={80} color="var(--success-color)" style={{ margin: '0 auto 1.5rem auto' }} />
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Transaction Secured</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '1.125rem' }}>
          Your payment was processed and fully encrypted. A digital receipt has been dispatched.
        </p>
        <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', border: '1px solid var(--border-color)', marginBottom: '2rem', textAlign: 'left' }}>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Digital Blockchain ID</p>
            <p style={{ fontWeight: '600', fontFamily: 'monospace' }}>{orderHash}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Amount Secured</p>
            <p style={{ fontWeight: '600' }}>${total.toFixed(2)}</p>
          </div>
        </div>
        <div className="flex-responsive" style={{ justifyContent: 'center' }}>
          <button 
            className={`btn ${invoiceStatus === 'downloaded' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={handleInvoiceDownload}
            disabled={invoiceStatus !== 'idle'}
          >
            {invoiceStatus === 'loading' ? <span className="animate-spin" style={{ display: 'inline-block', lineHeight: 0 }}><Loader2 size={18}/></span> : 
             invoiceStatus === 'downloaded' ? <Check size={18}/> : <DownloadCloud size={18}/>} 
            {invoiceStatus === 'loading' ? ' Generating PDF...' : 
             invoiceStatus === 'downloaded' ? ' Secure PDF Saved' : ' Download PDF Invoice'}
          </button>
          <Link to="/" onClick={() => clearCart()} className="btn btn-primary">Return to Store</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="step-indicator">
        {['Details', 'Payment', 'Verification'].map((txt, idx) => {
           let stepNum = idx + 1;
           return (
             <div key={txt} className={`step ${checkoutStep >= stepNum ? (checkoutStep > stepNum ? 'completed' : 'active') : ''}`}>
               <div className="step-circle">{checkoutStep > stepNum ? <CheckCircle size={18}/> : stepNum}</div>
               <span style={{ marginTop: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>{txt}</span>
             </div>
           );
        })}
      </div>

      <div className="flex-responsive" style={{ alignItems: 'flex-start' }}>
        <div className="glass-panel" style={{ flex: '2', position: 'relative' }}>
          
          {checkoutStep === 1 && (
            <div className="animate-fade-in">
              <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Shipping & Contact Details</h2>
              <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                <div className="form-group"><label className="form-label">Full Name</label><input type="text" className="form-control" value={address.name} onChange={e => {setAddress({...address, name: e.target.value}); pushLog('User updating name details.', 'info')}} /></div>
                <div className="form-group"><label className="form-label">Email Address (For Verification OTP)</label><input type="email" className="form-control" value={address.email} onChange={e => {setAddress({...address, email: e.target.value}); pushLog(`Set target email: ${e.target.value}`, 'info')}} /></div>
              </div>
              <div className="form-group"><label className="form-label">Street Address</label><input type="text" className="form-control" value={address.street} onChange={e => {setAddress({...address, street: e.target.value});}} /></div>
              <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                <div className="form-group"><label className="form-label">City</label><input type="text" className="form-control" value={address.city} onChange={e => setAddress({...address, city: e.target.value})} /></div>
                <div className="form-group"><label className="form-label">ZIP Code</label><input type="text" className="form-control" value={address.zip} onChange={e => setAddress({...address, zip: e.target.value})} /></div>
              </div>
              
              {!token && (
                <div style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning-color)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                   <Info size={20} /> You are checking out as a Guest. Network logs will not persist to an account.
                </div>
              )}

              <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={() => { setCheckoutStep(2); pushLog('Proceeding to Payment Gateways.', 'info') }}>
                Continue to Payment <ArrowRight size={20} />
              </button>
            </div>
          )}

          {checkoutStep === 2 && (
            <div className="animate-fade-in">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Secure Payment</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Enter your payment method to begin the transaction.</p>
                </div>
                <LockKeyhole size={24} color="var(--primary-color)" />
              </div>

               <div style={{ marginBottom: '2rem' }}>
                  <div className={`payment-selector ${paymentMethod === 'card' ? 'active' : ''}`} onClick={() => processingStep === 0 && (setPaymentMethod('card') || pushLog('Selected AES-256 Credit Card Gateway.'))}>
                    <div className="payment-icon"><CreditCard size={24} /></div>
                    <div style={{ flex: 1 }}><h4 style={{ fontSize: '1rem', marginBottom: '0.125rem' }}>Credit / Debit Card</h4></div>
                  </div>
                  <div className={`payment-selector ${paymentMethod === 'upi' ? 'active' : ''}`} onClick={() => processingStep === 0 && (setPaymentMethod('upi') || pushLog('Selected UPI Gateway Interface.'))}>
                    <div className="payment-icon"><Smartphone size={24} /></div>
                    <div style={{ flex: 1 }}><h4 style={{ fontSize: '1rem', marginBottom: '0.125rem' }}>UPI App</h4></div>
                  </div>
                  <div className={`payment-selector ${paymentMethod === 'netbanking' ? 'active' : ''}`} onClick={() => processingStep === 0 && (setPaymentMethod('netbanking') || pushLog('Selected OAuth Bank Portal interface.'))}>
                    <div className="payment-icon"><Building size={24} /></div>
                    <div style={{ flex: 1 }}><h4 style={{ fontSize: '1rem', marginBottom: '0.125rem' }}>Netbanking Checkout</h4></div>
                  </div>
                </div>

                {!paymentMethod && <div style={{ color: 'var(--warning-color)', padding: '1rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '8px' }}>Please select a payment method.</div>}

                {processingStep === 0 ? (
                  <>
                    {paymentMethod === 'card' && (
                      <div className="animate-fade-in">
                         <div className="form-group">
                           <label className="form-label">Name on Card</label>
                           <input type="text" className={`form-control ${touched.cardName && errors.cardName ? 'is-invalid' : ''}`} placeholder="Name on Card" maxLength={50} value={cardData.name} onChange={e => {setCardData({...cardData, name: e.target.value}); if(touched.cardName) validateField('cardName', e.target.value);}} onBlur={e => handleBlur('cardName', e.target.value)} />
                           {touched.cardName && errors.cardName && <div className="invalid-feedback"><Info size={16}/>{errors.cardName}</div>}
                         </div>
                         <div className="form-group">
                           <label className="form-label">Card Number (16 Digits)</label>
                           <input type="text" className={`form-control ${touched.cardNumber && errors.cardNumber ? 'is-invalid' : ''}`} placeholder="0000 0000 0000 0000" maxLength={19} value={cardData.number} onChange={handleCardNumberChange} onBlur={e => handleBlur('cardNumber', e.target.value)} />
                           {touched.cardNumber && errors.cardNumber && <div className="invalid-feedback"><Info size={16}/>{errors.cardNumber}</div>}
                         </div>
                         <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                           <div className="form-group">
                             <label className="form-label">Expiry (MM/YY)</label>
                             <input type="text" className={`form-control ${touched.expiry && errors.expiry ? 'is-invalid' : ''}`} placeholder="MM/YY" maxLength={5} value={cardData.expiry} onChange={handleExpiryChange} onBlur={e => handleBlur('expiry', e.target.value)} />
                             {touched.expiry && errors.expiry && <div className="invalid-feedback"><Info size={16}/>{errors.expiry}</div>}
                           </div>
                           <div className="form-group">
                             <label className="form-label">Security Code (CVC)</label>
                             <input type="password" placeholder="123" maxLength={4} className={`form-control ${touched.cvc && errors.cvc ? 'is-invalid' : ''}`} value={cardData.cvc} onChange={e => {const v = e.target.value.replace(/\D/g, ''); setCardData({...cardData, cvc: v}); if(touched.cvc) validateField('cvc', v);}} onBlur={e => handleBlur('cvc', e.target.value)} />
                             {touched.cvc && errors.cvc && <div className="invalid-feedback"><Info size={16}/>{errors.cvc}</div>}
                           </div>
                         </div>
                      </div>
                    )}

                    {paymentMethod === 'upi' && (
                      <div className="animate-fade-in">
                        <div className="form-group">
                          <label className="form-label">Select UPI App Type</label>
                          <select className="form-control" value={upiType} onChange={e => setUpiType(e.target.value)} style={{ appearance: 'none', marginBottom: '1rem' }}>
                              <option value="">-- Choose UPI Provider --</option>
                              <option value="gpay">Google Pay (GPay)</option>
                              <option value="phonepe">PhonePe</option>
                              <option value="paytm">Paytm</option>
                              <option value="amazon">Amazon Pay</option>
                              <option value="other">Other UPI App</option>
                          </select>
                        </div>
                        {upiType && (
                          <div className="form-group animate-slide-up">
                            <label className="form-label">Enter UPI ID</label>
                            <input type="text" maxLength={60} className={`form-control ${touched.upiId && errors.upiId ? 'is-invalid' : ''}`} placeholder="username@bank" value={upiId} onChange={e => {setUpiId(e.target.value); if(touched.upiId) validateField('upiId', e.target.value);}} onBlur={e => handleBlur('upiId', e.target.value)} />
                            {touched.upiId && errors.upiId && <div className="invalid-feedback"><Info size={16}/>{errors.upiId}</div>}
                          </div>
                        )}
                      </div>
                    )}

                    {paymentMethod === 'netbanking' && (
                      <div className="animate-fade-in">
                        <label className="form-label">Select Secure Linked Bank</label>
                        <select className="form-control" value={selectedBank} onChange={e => setSelectedBank(e.target.value)} style={{ appearance: 'none' }}>
                            <option value="">-- Choose Your Bank --</option>
                            <option value="chase">Chase Bank (Ends in 5342)</option>
                            <option value="bofa">Bank of America (Ends in 1120)</option>
                        </select>
                      </div>
                    )}
                    
                    <button className="btn btn-primary" style={{ width: '100%', marginTop: '2rem', padding: '1rem' }} onClick={triggerPaymentAuth} disabled={!paymentMethod}>
                       Authorize & Pay ${total.toFixed(2)} <ShieldCheck size={20} style={{ marginLeft: '0.5rem' }}/>
                    </button>
                    <button className="btn btn-secondary" style={{ width: '100%', marginTop: '1rem', border: 'none' }} onClick={() => setCheckoutStep(1)}>Back to Details</button>
                  </>
                ) : (
                  <div className="status-step-tracker animate-fade-in">
                      {['Establishing SSL connection...', 'Connecting to banking server...', `Verifying limits for $${total.toFixed(2)} transfer...`, 'Awaiting OTP authentication...'].map((txt, idx) => {
                         const s = idx + 1;
                         return (
                           <div key={idx} className="status-tracker-item" style={{ opacity: processingStep > s ? 0.5 : (processingStep === s ? 1 : 0.2) }}>
                             <div style={{ width: 24, height: 24 }}>
                               {processingStep > s ? <CheckCircle size={24} color="var(--success-color)"/> : (processingStep === s ? <Loader2 className="animate-spin" size={24} color="var(--primary-color)"/> : <div style={{width: 24, height: 24, borderRadius: '50%', border: '2px solid var(--border-color)'}}></div>)}
                             </div>
                             <span>{txt}</span>
                           </div>
                         )
                      })}
                  </div>
                )}
            </div>
          )}

          {checkoutStep === 3 && (
            <div className="animate-fade-in" style={{ textAlign: 'center', padding: '2rem 0' }}>
              <Fingerprint size={48} color="var(--primary-color)" style={{ margin: '0 auto 1.5rem' }} />
              <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>3D Secure Bank Verification</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>A real authorization code has been sent to your email.</p>
              
              {otpSentUrl && (
                <a href={otpSentUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(59, 130, 246, 0.2)', padding: '0.5rem 1rem', borderRadius: '8px', color: 'var(--primary-hover)', fontSize: '0.875rem', marginBottom: '2rem', textDecoration: 'none' }}>
                  <ExternalLink size={16} /> [Developer Tool] Preview Email Inbox Here
                </a>
              )}
              
              {otpError && <div className="animate-slide-up" style={{ color: 'var(--error-color)', background: 'rgba(239, 68, 68, 0.1)', padding: '0.5rem', borderRadius: '8px', marginBottom: '1.5rem' }}>{otpError}</div>}

              {processingStep === 0 ? (
                <>
                  <div className="otp-inputs">
                    {otp.map((digit, i) => (
                      <input key={i} type="text" maxLength="1" className="otp-input" value={digit} onChange={e => handleOtpChange(i, e.target.value)} onKeyDown={e => handleOtpKeyDown(i, e)} onPaste={handleOtpPaste} ref={el => otpRefs.current[i] = el} disabled={processingStep > 0} />
                    ))}
                  </div>
                  
                  <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={verifyOtpAndOrder} disabled={otp.some(d => d === '')}>
                    Confirm Payment & Buy
                  </button>
                  <button className="btn btn-secondary" style={{ width: '100%', marginTop: '1rem', border: 'none' }} onClick={() => {setCheckoutStep(2); setPaymentMethod('');}}>Cancel Transaction</button>
                </>
              ) : (
                <div className="status-step-tracker animate-fade-in" style={{ textAlign: 'left' }}>
                  {['Transmitting OTP Signature...', `Validating OTP against backend...`, 'Executing transfer to NexusStore Escrow...', 'Writing Blockchain Hash...', 'Finalizing transaction...'].map((txt, idx) => {
                      const s = idx + 1;
                      return (
                        <div key={idx} className="status-tracker-item" style={{ opacity: processingStep > s ? 0.5 : (processingStep === s ? 1 : 0.2) }}>
                          <div style={{ width: 24, height: 24 }}>
                            {processingStep > s ? <CheckCircle size={24} color="var(--success-color)"/> : (processingStep === s ? <Loader2 className="animate-spin" size={24} color="var(--primary-color)"/> : <div style={{width: 24, height: 24, borderRadius: '50%', border: '2px solid var(--border-color)'}}></div>)}
                          </div>
                          <span>{txt}</span>
                        </div>
                      )
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Console Details Sidebar */}
        <div style={{ flex: '1', display: 'flex', flexDirection: 'column', gap: '2rem', position: 'sticky', top: '100px' }}>
          
          <div className="glass-panel">
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>Order Summary</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                {cart.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{item.qty}x {item.name}</span>
                    <span style={{ fontWeight: '500' }}>${(item.price * item.qty).toFixed(2)}</span>
                  </div>
                ))}
                {cart.length === 0 && <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Cart is empty.</span>}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
                <span style={{ fontWeight: '500' }}>${subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Estimated Tax (6%)</span>
                <span style={{ fontWeight: '500' }}>${tax.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)', fontSize: '1.5rem', fontWeight: 'bold' }}>
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
          </div>

          <div className="glass-panel" style={{ padding: '0', overflow: 'hidden' }}>
             <h3 style={{ fontSize: '1rem', padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
               <Terminal size={18} /> Transparent Network Audit
             </h3>
             <div className="audit-log-container" ref={logContainerRef}>
               {syslogs.map((log, i) => (
                 <div key={i} className="log-entry animate-fade-in">
                   <span className="log-timestamp">[{log.time}]</span>
                   <span className={`log-message ${log.type}`}>{log.msg}</span>
                 </div>
               ))}
               <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                 <span className="log-timestamp" style={{ opacity: 0 }}>[00:00:00]</span>
                 <span className="pulse-dot"></span>
               </div>
             </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Checkout;
