import sqlite3Pkg from 'sqlite3';
const sqlite3 = sqlite3Pkg.verbose();
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, 'ecommerce.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error('Database connection error:', err.message);
  else console.log('Connected to SQLite Database.');
});

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT,
    name TEXT,
    price REAL,
    img TEXT,
    desc TEXT,
    rating REAL,
    reviews INTEGER,
    specs TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    user_id INTEGER,
    total REAL,
    status TEXT,
    date TEXT,
    items_json TEXT
  )`);

  db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
    if (row && row.count === 0) {
      console.log('Seeding products database...');
      const stmt = db.prepare("INSERT INTO products (category, name, price, img, desc, rating, reviews, specs) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
      
      const products = [
        { category: 'Laptops', name: 'NexusBook Pro 16"', price: 2499.00, img: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80', desc: 'M3 Max Chip, 32GB Unified Memory, 1TB SSD.', rating: 4.9, reviews: 128, specs: JSON.stringify(['Liquid Retina XDR display', '1080p FaceTime HD camera', 'Six-speaker sound system with Spatial Audio']) },
        { category: 'Phones', name: 'NexusPhone 15 Ultra', price: 1199.00, img: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&q=80', desc: 'Titanium chassis, A17 Bionic, 512GB Storage.', rating: 4.8, reviews: 345, specs: JSON.stringify(['Always-On display with ProMotion', '48MP Main camera', 'Action button']) },
        { category: 'Audio', name: 'Quantum Noise-Cancelling Pods', price: 249.99, img: 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=800&q=80', desc: 'Spatial audio, 24hr battery life, sleek design.', rating: 4.7, reviews: 89, specs: JSON.stringify(['Active Noise Cancellation', 'Transparency mode', 'Sweat and water resistant']) },
        { category: 'Wearables', name: 'NexusWatch Series 9', price: 399.00, img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80', desc: 'Always-on display, advanced health tracking.', rating: 4.8, reviews: 210, specs: JSON.stringify(['Blood Oxygen app', 'ECG app', 'Crash Detection']) },
        { category: 'Laptops', name: 'NexusBook Air 13"', price: 1099.00, img: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&q=80', desc: 'Super thin, M2 Chip, 18hr battery.', rating: 4.9, reviews: 45, specs: JSON.stringify(['Fanless design', 'MagSafe 3 charging port', 'Four-speaker sound system']) },
        { category: 'Audio', name: 'Studio Pro Headphones', price: 349.00, img: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800&q=80', desc: 'Over-ear high fidelity audio, lossless wireless.', rating: 4.6, reviews: 67, specs: JSON.stringify(['Up to 40 hours of battery life', 'Fast Fuel: 10 mins = 3 hours playback', 'Class 1 Bluetooth']) },
      ];

      products.forEach(p => {
        stmt.run(p.category, p.name, p.price, p.img, p.desc, p.rating, p.reviews, p.specs);
      });
      stmt.finalize();

      db.run(`INSERT INTO users (email, password, name) VALUES ('guest@nexusstore.com', 'guest123', 'Guest User')`);
    }
  });
});

export default db;
