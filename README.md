# NexusSecure E-Commerce Platform

NexusSecure is a full-stack, production-grade e-commerce application designed entirely around **Human-Computer Interaction (HCI) methodologies** to maximize user trust, security translucence, and cognitive ease.

Built with React, Express, and SQLite, this application features a genuine, end-to-end 3D-Secure payment flow that actually dispatches temporary OTP codes via SMTP network bridging to verify purchases. 

## 🚀 Key Features

*   **Trust-Driven Checkout Architecture**: The checkout timeline has been strictly ordered to replicate high-end banking logic (Shipping &rarr; Payment Authorization &rarr; SMS/Email OTP Verification).
*   **Live Network Audits**: Checkout processes feature a dynamic "syslog terminal" that provides deep transparency into background network logic, actively showing users when SSL handshakes, escrow transfers, and blockchain hashes are verified to build immense mechanical trust.
*   **Real Network Server Verification**: Implements real backend Node authorization. Payment progression *physically requires* a 6-digit OTP code emailed dynamically via Nodemailer/Ethereal SMTP.
*   **Light & Dark Theme Engine**: Built from the ground up with custom dynamic CSS properties enabling a fluid switch between ultra-modern dark glassmorphism and pristine light-mode layouts. 
*   **Automated PDF Invoicing**: Automatically compiles and downloads high-fidelity secure PDF transaction receipts upon checkout validation utilizing `jspdf-autotable`.

## 🛠️ Technology Stack

- **Frontend**: React.js, Vite, React Router DOM, strict Vanilla CSS (`index.css`)
- **Backend API**: Node.js, Express.js, JSON Web Tokens (Session Auth)
- **Database**: SQLite3 (Persistent disk DB `ecommerce.db`)
- **Email Bridge**: Nodemailer (Ethereal testing SMTP)
- **Icons & Graphics**: Lucide React, Unsplash APIs

## 📦 Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/GitHubber07/NexusSecure.git
   cd NexusSecure
   ```

2. **Install Dependencies**
   The project requires packages for both the client portal and the backend server.
   ```bash
   npm install
   ```

3. **Database Initialization**
   The SQL ledger will automatically construct table schemas (`users`, `products`, `orders`) upon first boot and physically trace secure transactions.

4. **Launch the Servers**
   To run both the Vite frontend client and the Express backend simultaneously, use the Concurrently start script:
   ```bash
   npm run dev
   ```

Your backend will mount to `http://localhost:3001` and your frontend client will bind locally for immediate development/testing.

## 🔒 Testing the 3D-Secure Email OTP

To prevent spam blockades while testing the application locally, the app uses **Ethereal Mail** simulated SMTP networking. 
1. Add an item to your cart and navigate to checkout.
2. Complete Step 1 and Step 2.
3. Upon arriving at Step 3 (Verification), look for the blue `[Developer Tool] Preview Email` link that appears on-screen. 
4. Clicking this link will securely navigate you to the live Ethereal inbox intercept where you can read your 6-digit verification code.

## 🎨 UI/UX Design

NexusSecure implements modern design heuristics such as layout elevation, contextual drop-shadows, strict typography kerning, and reactive hover-states to elevate the user's perception of value. Security ribbons, verifiable step-counters, and transparent logging establish an undeniable sense of safety on the platform.

---
*Developed for advanced Human-Computer Interaction (HCI) research and implementation.*
