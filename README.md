# FraudXAI Dashboard
### Explainable AI for Credit Card Fraud Detection — IIT Kanpur 2025

---

## Project Structure

```
fraudxai/
├── config/
│   └── db.js               # MongoDB connection
├── middleware/
│   └── auth.js             # Session protection middleware
├── models/
│   └── User.js             # Mongoose User schema + bcrypt
├── public/
│   ├── css/
│   │   ├── base.css        # Shared styles, buttons, forms
│   │   ├── auth.css        # Login & register page styles
│   │   └── dashboard.css   # Dashboard layout & components
│   ├── js/
│   │   └── dashboard.js    # Charts, navigation, logout
│   └── pages/
│       ├── login.html      # Login page
│       ├── register.html   # Register page
│       ├── dashboard.html  # Protected dashboard
│       └── 404.html        # Not found page
├── routes/
│   ├── auth.js             # Login / register / logout APIs
│   └── dashboard.js        # Dashboard page route
├── .env                    # Environment variables
├── package.json
└── server.js               # Express entry point
```

---

## Step-by-Step Setup

### Step 1 — Prerequisites
Make sure you have installed:
- **Node.js** v18+ → https://nodejs.org
- **MongoDB** v6+ (Community) → https://www.mongodb.com/try/download/community
- **npm** (comes with Node.js)

### Step 2 — Install MongoDB & Start It
```bash
# macOS (Homebrew)
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# Ubuntu / Debian
sudo apt install mongodb
sudo systemctl start mongodb

# Windows — use MongoDB Compass installer
# Then start MongoDB from Services or run: mongod
```

Verify MongoDB is running:
```bash
mongosh
# Should show: connecting to: mongodb://127.0.0.1:27017
```

### Step 3 — Clone / Copy Project
```bash
# If cloning from repo:
git clone <repo-url> fraudxai
cd fraudxai

# Or just navigate to your project folder:
cd fraudxai
```

### Step 4 — Install Dependencies
```bash
npm install
```

This installs:
- `express` — web server
- `mongoose` — MongoDB ODM
- `bcryptjs` — password hashing
- `express-session` — session management
- `connect-mongo` — store sessions in MongoDB
- `dotenv` — environment variables
- `nodemon` (dev) — auto-restart on file change

### Step 5 — Configure Environment Variables
Edit `.env` file (already created):
```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/fraudxai
SESSION_SECRET=fraudxai_super_secret_key_2025
NODE_ENV=development
```
> Change `SESSION_SECRET` to a long random string in production.

### Step 6 — Run the Server

**Development (auto-restart):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

You should see:
```
✅  MongoDB connected: localhost
🚀  FraudXAI server running at http://localhost:3000
```

### Step 7 — Create Your First Account
1. Open http://localhost:3000
2. You'll be redirected to `/login`
3. Click **"Create one"** to go to `/register`
4. Fill in your name, email, password and role
5. You'll be redirected to `/dashboard` on success

### Step 8 — Demo Account (Optional)
To create a demo user, open MongoDB shell:
```bash
mongosh
use fraudxai

# The demo user is created automatically on first register.
# Or use the app register form with:
# Email:    demo@fraudxai.com
# Password: demo1234
# Role:     analyst
```

---

## API Endpoints

| Method | Route                  | Description              | Auth required |
|--------|------------------------|--------------------------|---------------|
| GET    | `/`                    | Redirect to dashboard/login | No          |
| GET    | `/login`               | Login page               | No            |
| GET    | `/register`            | Register page            | No            |
| GET    | `/dashboard`           | Dashboard page           | ✅ Yes        |
| POST   | `/api/auth/register`   | Create account           | No            |
| POST   | `/api/auth/login`      | Login                    | No            |
| POST   | `/api/auth/logout`     | Logout + clear session   | No            |
| GET    | `/api/auth/me`         | Get current user         | ✅ Yes        |

---

## How Authentication Works

```
User fills login form
        ↓
POST /api/auth/login
        ↓
Find user in MongoDB by email
        ↓
bcrypt.compare(password, hash)
        ↓
Store userId / name / role in express-session
        ↓
Session saved to MongoDB (connect-mongo)
        ↓
Redirect to /dashboard
        ↓
requireAuth middleware checks session on every protected route
        ↓
GET /api/auth/me returns user info to dashboard JS
```

---

## Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | HTML5, CSS3, Vanilla JavaScript   |
| Charts     | Chart.js 4.4                      |
| Backend    | Node.js + Express 4               |
| Database   | MongoDB + Mongoose                |
| Auth       | express-session + connect-mongo   |
| Passwords  | bcryptjs (10 salt rounds)         |
| Sessions   | MongoDB-backed, httpOnly cookies  |

---

## Production Checklist
- [ ] Set `NODE_ENV=production` in `.env`
- [ ] Use a strong random `SESSION_SECRET`
- [ ] Set `secure: true` on cookies (requires HTTPS)
- [ ] Use MongoDB Atlas for cloud database
- [ ] Add rate limiting (`express-rate-limit`)
- [ ] Add CSRF protection (`csurf`)
- [ ] Use `helmet` for security headers
