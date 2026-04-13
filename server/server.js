import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import db from './db.js';

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = 'nexus_super_secret_key_2026';

// Temporary memory store for OTPs (In production, use Redis)
const otpStore = {}; 

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.sendStatus(401);
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  db.get("SELECT * FROM users WHERE email = ? AND password = ?", [email, password], (err, user) => {
    if (err) return res.status(500).json({ error: 'Database Error' });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    
    const accessToken = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '2h' });
    res.json({ token: accessToken, user: { id: user.id, name: user.name, email: user.email } });
  });
});

/* --- REAL OTP VERIFICATION SYSTEM --- */
app.post('/api/auth/send-otp', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  // Generate 6-digit numeric OTP
  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore[email] = { code: otpCode, expires: Date.now() + 10 * 60000 }; // 10 minutes expiry

  try {
    // Generate an Ethereal test account dynamically for this email
    let testAccount = await nodemailer.createTestAccount();
    let transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    let info = await transporter.sendMail({
      from: '"NexusSecure Verification" <security@nexusstore.com>',
      to: email,
      subject: "Your Bank Verification OTP",
      text: `Your transaction verification code is: ${otpCode}. This code will expire in 10 minutes.`,
      html: `
        <div style="font-family: Arial; text-align: center; padding: 2rem; background: #e2e8f0; border-radius: 8px;">
          <h2 style="color: #1e293b;">NexusSecure™ Security Alert</h2>
          <p>Please use the following OTP to authorize your ongoing transaction:</p>
          <div style="font-size: 2rem; font-weight: bold; margin: 1.5rem; letter-spacing: 4px; color: #3b82f6;">${otpCode}</div>
          <p style="color: #ef4444;">Do not share this code. It expires in 10 minutes.</p>
        </div>
      `,
    });

    console.log(`\n==============================================`);
    console.log(`🔐 OTP Sent for ${email}`);
    console.log(`📧 Preview Email Inbox URL: ${nodemailer.getTestMessageUrl(info)}`);
    console.log(`==============================================\n`);

    // We send back the preview URL just so the frontend can display it for testing convenience 
    res.json({ success: true, previewUrl: nodemailer.getTestMessageUrl(info) });
  } catch (error) {
    console.error("Error sending OTP email:", error);
    res.status(500).json({ error: 'Failed to send OTP email' });
  }
});

app.post('/api/auth/verify-otp', (req, res) => {
  const { email, code } = req.body;
  const storedOtp = otpStore[email];

  if (!storedOtp) return res.status(400).json({ error: 'No OTP requested for this email' });
  if (Date.now() > storedOtp.expires) {
    delete otpStore[email];
    return res.status(400).json({ error: 'OTP has expired' });
  }
  if (storedOtp.code !== code) {
    return res.status(400).json({ error: 'Invalid OTP code' });
  }

  // Verification successful
  delete otpStore[email];
  res.json({ success: true, message: 'Bank Verified' });
});


/* --- PRODUCT ROUTES --- */
app.get('/api/products', (req, res) => {
  db.all("SELECT * FROM products", (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database Error' });
    
    const mappedProducts = rows.map(r => ({
      ...r,
      specs: JSON.parse(r.specs || '[]')
    }));
    
    res.json(mappedProducts);
  });
});

/* --- ORDER ROUTES --- */
app.post('/api/orders', authenticateToken, (req, res) => {
  const { total, items } = req.body;
  const userId = req.user.id;
  const orderId = "0x" + Math.random().toString(16).substr(2, 8).toUpperCase();
  const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  const itemsStr = JSON.stringify(items);

  db.run("INSERT INTO orders (id, user_id, total, status, date, items_json) VALUES (?, ?, ?, ?, ?, ?)", 
    [orderId, userId, total, 'Completed', dateStr, itemsStr], 
    function(err) {
      if (err) return res.status(500).json({ error: 'Database Error while saving order' });
      res.status(201).json({ orderId, status: 'Completed', date: dateStr, total });
  });
});

app.get('/api/orders/user', authenticateToken, (req, res) => {
  const userId = req.user.id;
  
  db.all("SELECT id, total as amount, status, date FROM orders WHERE user_id = ? ORDER BY date DESC", [userId], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database Error' });
    
    const mappedOrders = rows.map(row => ({
      ...row,
      amount: `$${row.amount.toFixed(2)}`
    }));
    
    res.json(mappedOrders);
  });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`NexusStore Express API running robustly on port ${PORT}`);
});
