# Quick Start: Seeding Management Accounts

## Run This Now (5 minutes)

This will add Admin, Supervisor, and Staff accounts to your production MongoDB so the complaint system works.

### Step 1: Create `.env` file

Create a file named `.env` in the project root with your production credentials:

```env
CAMPUS_MODE=mongo
MONGODB_URI=mongodb+srv://harshanaidupushadapu_db_user:mIyDeLuTcNiclPCp@cluster0.8v5a1ly.mongodb.net/campusconnect
JWT_SECRET=0626fc6855ff5921ee2cf011fa11fa1df7b6807788d887e4226c007258c7bea588b69b68d57a926274859102fd00bb3c
FACULTY_INVITE=campusfaculty2025
```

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
