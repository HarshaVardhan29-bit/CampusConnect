# Quick Start: Seeding Management Accounts

## Run This Now (5 minutes)

This will add Admin, Supervisor, and Staff accounts to your production MongoDB so the complaint system works.

### Step 1: Set environment variables

**Option A: Create `.env` file** (recommended for local use)

Create `.env` in project root:
```env
CAMPUS_MODE=mongo
MONGODB_URI=your-mongodb-uri-from-render-dashboard
JWT_SECRET=your-jwt-secret-from-render-dashboard
FACULTY_INVITE=your-faculty-code-from-render-dashboard
```

**Option B: Export in terminal** (for one-time use)
```bash
# Windows PowerShell
$env:CAMPUS_MODE="mongo"
$env:MONGODB_URI="your-mongodb-uri"
$env:JWT_SECRET="your-jwt-secret"
$env:FACULTY_INVITE="your-faculty-code"

# macOS/Linux
export CAMPUS_MODE=mongo
export MONGODB_URI="your-mongodb-uri"
export JWT_SECRET="your-jwt-secret"
export FACULTY_INVITE="your-faculty-code"
```

**⚠️ Get values from Render Dashboard:**
- Go to your service → Environment
- Copy the values you set there

### Step 2: Run the seed script

```bash
node scripts/seed-production.mjs
```

### Step 3: Sign in and test

**Admin Account:**
- Email: `admin@mru.edu.in`
- Password: `Campus@2025`

**Supervisor Account:**
- Email: `supervisor@mru.edu.in`
- Password: `Campus@2025`

**Staff Account (Electrician):**
- Email: `electrician@mru.edu.in`
- Password: `Campus@2025`

## What You Get

✅ **1 Admin** - Full system access  
✅ **2 Supervisors** - Can assign & approve complaints  
✅ **5 Staff Members** - Can work on assigned complaints  
  - Electrician
  - Plumber
  - Carpenter
  - HVAC Technician
  - IT Support

## Test the Workflow

1. **As a Student** (register new account):
   - Create a complaint: "Broken light in Room 301"

2. **As Supervisor** (`supervisor@mru.edu.in`):
   - View the new complaint
   - Assign it to Electrician

3. **As Staff** (`electrician@mru.edu.in`):
   - Accept the complaint
   - Mark as "In Progress"
   - Complete the work

4. **As Supervisor** (again):
   - Approve the completed work
   - Complaint marked as "Resolved"

## ⚠️ Important

**Change the default password** (`Campus@2025`) immediately after first login!

## Need Help?

See detailed documentation in `scripts/README.md`
