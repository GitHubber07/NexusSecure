import { useState, useEffect } from 'react';
import { ShieldCheck, MonitorSmartphone, Clock, DownloadCloud, Check, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const generateInvoicePDF = (orderId, amount, date) => {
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
  doc.text(`Order ID: ${orderId}`, 14, 45); // removed # as orderId already has 0x
  doc.text(`Date: ${date}`, 14, 52);
  doc.text(`Status: Encrypted & Paid`, 14, 59);

  autoTable(doc, {
    startY: 70,
    head: [['Description', 'Amount Paid']],
    body: [
      ['Premium Hardware Purchase', amount],
    ],
    theme: 'striped',
    headStyles: { fillColor: [59, 130, 246] },
    alternateRowStyles: { fillColor: [245, 247, 250] },
  });

  const finalY = doc.lastAutoTable.finalY + 15;
  doc.setFontSize(16);
  doc.setTextColor(16, 185, 129);
  doc.text(`Total Paid: ${amount}`, 140, finalY);

  doc.setFontSize(9);
  doc.setTextColor(150, 150, 150);
  doc.text(`Blockchain Transaction Hash: ${orderId}`, 14, 280);

  doc.save(`NexusStore_Invoice_${orderId}.pdf`);
};

const Profile = () => {
  const { user, token } = useAuth();
  
  const [biometricEnabled, setBiometricEnabled] = useState(true);
  
  const [devices, setDevices] = useState([
    { id: 1, name: 'MacBook Pro 16"', location: 'San Francisco, CA • IP: 192.168.1.1', status: 'active' },
    { id: 2, name: 'iPhone 15 Pro Max', location: 'San Francisco, CA • Last active: 2 hours ago', status: 'inactive' }
  ]);

  const [pastOrders, setPastOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [downloads, setDownloads] = useState({});

  useEffect(() => {
    const fetchOrders = async () => {
      if (!token) return;
      try {
        const res = await fetch('http://localhost:3001/api/orders/user', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setPastOrders(data);
        }
      } catch (e) {
        console.error('Failed to fetch orders:', e);
      } finally {
        setLoadingOrders(false);
      }
    };
    
    fetchOrders();
  }, [token]);

  const handleRevoke = (id) => {
    setDevices(prev => prev.filter(d => d.id !== id));
  };

  const handleDownload = (orderId, amount, date) => {
    setDownloads({...downloads, [orderId]: 'loading'});
    setTimeout(() => {
      generateInvoicePDF(orderId, amount, date);
      setDownloads(prev => ({...prev, [orderId]: 'downloaded'}));
    }, 1500);
  };

  if (!user) {
    return (
      <div className="glass-panel animate-fade-in" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <ShieldCheck size={48} color="var(--primary-color)" style={{ margin: '0 auto 1rem' }} />
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Authentication Required</h2>
        <p style={{ color: 'var(--text-secondary)' }}>You must log in to view your secure dashboard.</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '2rem' }}>Return to Store</Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome, {user.name}</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Manage your devices and view your authenticated transaction history.</p>
      </div>

      <div className="flex-responsive" style={{ alignItems: 'flex-start' }}>
        
        {/* Device Management */}
        <div className="flex-1" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="glass-panel">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MonitorSmartphone size={24} color="var(--primary-color)" /> Trusted Devices
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {devices.map(device => (
                <div key={device.id} className="animate-fade-in flex-responsive" style={{ padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-md)', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                  <div>
                    <p style={{ fontWeight: '600' }}>{device.name} {device.status === 'active' ? '(Current)' : ''}</p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{device.location}</p>
                  </div>
                  {device.status === 'active' ? (
                    <span className="badge" style={{ flexShrink: 0 }}>Active Now</span>
                  ) : (
                    <button className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem', flexShrink: 0 }} onClick={() => handleRevoke(device.id)}>
                      Revoke
                    </button>
                  )}
                </div>
              ))}
              {devices.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No devices connected.</p>}
            </div>
          </div>
          
          {/* Security Settings */}
          <div className="glass-panel">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck size={24} color="var(--success-color)" /> Security Protocols
            </h3>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
              <div>
                <p style={{ fontWeight: '600' }}>Two-Factor Authentication</p>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Hardware Key & Authenticator App</p>
              </div>
              <span className="badge" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-color)', flexShrink: 0 }}>Required</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
              <div>
                <p style={{ fontWeight: '600' }}>Biometric Payments</p>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Require FaceID for transactions</p>
              </div>
              <div 
                style={{ flexShrink: 0, width: '40px', height: '24px', background: biometricEnabled ? 'var(--success-color)' : 'rgba(255,255,255,0.2)', borderRadius: '12px', position: 'relative', cursor: 'pointer', transition: 'background 0.3s' }}
                onClick={() => setBiometricEnabled(!biometricEnabled)}
              >
                <div style={{ width: '20px', height: '20px', background: 'white', borderRadius: '50%', position: 'absolute', right: biometricEnabled ? '2px' : 'calc(100% - 22px)', top: '2px', transition: 'right 0.3s' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Transaction History fetched from DB */}
        <div className="glass-panel flex-1" style={{ flex: '1.5' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={24} color="var(--primary-color)" /> Database Order History
          </h3>
          
          <div style={{ overflowX: 'auto' }}>
            {loadingOrders ? (
               <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
                 <Loader2 className="animate-spin" size={32} color="var(--primary-color)" />
               </div>
            ) : pastOrders.length === 0 ? (
               <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No past encrypted transactions found locally.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '450px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                    <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Order ID</th>
                    <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Date</th>
                    <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Amount</th>
                    <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Status</th>
                    <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Invoice</th>
                  </tr>
                </thead>
                <tbody>
                  {pastOrders.map((order, index) => (
                    <tr key={order.id} style={{ borderBottom: index === pastOrders.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '1rem', fontWeight: '600', fontFamily: 'monospace' }}>{order.id}</td>
                      <td style={{ padding: '1rem', whiteSpace: 'nowrap' }}>{order.date}</td>
                      <td style={{ padding: '1rem' }}>{order.amount}</td>
                      <td style={{ padding: '1rem' }}><span className="badge">{order.status}</span></td>
                      <td style={{ padding: '1rem' }}>
                        <button 
                          className={`btn ${downloads[order.id] === 'downloaded' ? 'btn-primary' : 'btn-secondary'}`} 
                          style={{ padding: '0.25rem 0.5rem', whiteSpace: 'nowrap' }} 
                          onClick={() => handleDownload(order.id, order.amount, order.date)}
                          disabled={downloads[order.id] === 'loading' || downloads[order.id] === 'downloaded'}
                        >
                          {downloads[order.id] === 'loading' ? <span className="animate-spin" style={{ display: 'inline-block', lineHeight: 0 }}>⏳</span> : 
                          downloads[order.id] === 'downloaded' ? <Check size={16} /> : <DownloadCloud size={16}/>} 
                          {downloads[order.id] === 'downloaded' ? ' Saved' : ''}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;
