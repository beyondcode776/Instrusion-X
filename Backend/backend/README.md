# 🛡️ Automated Vulnerability Monitoring Tool — Backend

## Project Structure

```
vuln-monitor/
├── config/
│   ├── db.js              ← MongoDB connection logic
│   └── logger.js          ← Winston logging setup
├── models/
│   ├── Vulnerability.js   ← CVE data schema
│   └── ScrapeLog.js       ← Scrape run history schema
├── routes/
│   ├── vulnerabilities.js ← CRUD + search API
│   └── scraper.js         ← Trigger/log scraper
├── scrapers/
│   └── nvdScraper.js      ← NVD API scraper
├── services/
│   └── scraperRunner.js   ← Cron scheduler + orchestrator
├── middleware/
│   └── auth.js            ← API key protection
├── logs/                  ← Auto-created log files
├── .env                   ← Your environment config
├── server.js              ← Main entry point
└── package.json
```

---

## ⚡ Quick Start

### Step 1 — Install Dependencies
```bash
npm install
```

### Step 2 — Configure Environment
Edit the `.env` file:
```bash
# For local MongoDB:
MONGO_URI=mongodb://localhost:27017/vuln_monitor

# For MongoDB Atlas (Cloud):
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/vuln_monitor

PORT=5000
API_KEY=your_secret_key_here
SCRAPE_INTERVAL_HOURS=6
MAX_VULNS_PER_SCRAPE=100
```

### Step 3 — Start Server
```bash
# Development (auto-restart on changes)
npm run dev

# Production
npm start
```

---

## 🍃 MongoDB Setup Commands

### Option A: Local MongoDB (Install & Run)

#### Install MongoDB on Ubuntu/Debian:
```bash
# Import MongoDB public key
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor

# Add repository
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Install
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB service
sudo systemctl start mongod
sudo systemctl enable mongod   # Auto-start on reboot

# Verify it's running
sudo systemctl status mongod
```

#### Install MongoDB on macOS (Homebrew):
```bash
brew tap mongodb/brew
brew update
brew install mongodb-community@7.0

# Start MongoDB
brew services start mongodb-community@7.0
```

#### Install MongoDB on Windows:
1. Download installer from https://www.mongodb.com/try/download/community
2. Run the `.msi` installer
3. MongoDB runs as a Windows Service automatically

---

### Option B: MongoDB Atlas (Free Cloud — Recommended for Production)

1. Go to https://cloud.mongodb.com and create a free account
2. Create a new **Free Tier Cluster** (M0)
3. Add your IP address to the **Network Access** allowlist
4. Create a **Database User** with username + password
5. Click **Connect → Drivers** and copy the connection string
6. Paste it in `.env`:
   ```
   MONGO_URI=mongodb+srv://myuser:mypassword@cluster0.abc123.mongodb.net/vuln_monitor?retryWrites=true&w=majority
   ```

---

### Connect to MongoDB Shell (for manual inspection)

```bash
# Local connection
mongosh mongodb://localhost:27017/vuln_monitor

# Atlas connection
mongosh "mongodb+srv://cluster0.xxxxx.mongodb.net/vuln_monitor" --username <your-username>
```

### Useful MongoDB Shell Commands
```js
// Show all databases
show dbs

// Use the vulnerability database
use vuln_monitor

// Show all collections
show collections

// Count total vulnerabilities
db.vulnerabilities.countDocuments()

// Find all CRITICAL vulnerabilities
db.vulnerabilities.find({ severity: "CRITICAL" }).pretty()

// Find by CVE ID
db.vulnerabilities.findOne({ cveId: "CVE-2024-12345" })

// See severity breakdown
db.vulnerabilities.aggregate([
  { $group: { _id: "$severity", count: { $sum: 1 } } }
])

// View recent scrape logs
db.scrapelogs.find().sort({ createdAt: -1 }).limit(5).pretty()

// Delete all vulnerabilities (reset)
db.vulnerabilities.deleteMany({})
```

---

## 📡 API Endpoints

### Vulnerabilities
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/vulnerabilities` | List with filters & pagination |
| GET | `/api/vulnerabilities/stats` | Stats by severity |
| GET | `/api/vulnerabilities/:cveId` | Get one by CVE ID |
| POST | `/api/vulnerabilities` | Add manually (requires API key) |
| PATCH | `/api/vulnerabilities/:cveId` | Update (requires API key) |
| DELETE | `/api/vulnerabilities/:cveId` | Delete (requires API key) |

### Scraper
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/scraper/run` | Trigger manual scrape (requires API key) |
| GET | `/api/scraper/logs` | View scrape history |

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Check server + DB status |

---

### Query Parameters (GET /api/vulnerabilities)
```
?severity=CRITICAL          Filter by severity
?source=NVD                 Filter by source
?vendor=microsoft           Filter by vendor name
?patchAvailable=true        Only patched vulnerabilities
?search=apache              Full-text search (CVE ID, title, description)
?page=1&limit=20            Pagination
?sortBy=cvssScore&order=desc Sort results
```

### Example API Call with API Key (curl)
```bash
# Trigger a scrape
curl -X POST http://localhost:5000/api/scraper/run \
  -H "x-api-key: your_secret_key_here"

# Get CRITICAL vulnerabilities
curl "http://localhost:5000/api/vulnerabilities?severity=CRITICAL&limit=10"

# Search for Apache CVEs
curl "http://localhost:5000/api/vulnerabilities?search=apache"
```

---

## 🔒 Security Notes
- All POST, PATCH, DELETE routes require `x-api-key` header
- Rate limiting: 200 requests per 15 minutes per IP
- Helmet.js adds security headers automatically
- Never commit your `.env` file to git (it's in `.gitignore`)
