# Production Database Seeding

## Overview

This script seeds your production MongoDB database with initial management accounts needed to run the CampusConnect complaint system.

## What Gets Created

### 1 Admin Account
- **Email:** `admin@mru.edu.in`
- **Role:** Admin
- **Permissions:** Full system access, user management, audit logs

### 2 Supervisor Accounts
- **Email:** `supervisor@mru.edu.in` - Maintenance Supervisor
- **Email:** `facilities.head@mru.edu.in` - Head of Facilities
- **Role:** Supervisor
- **Permissions:** View all complaints, assign to staff, approve resolutions

### 5 Staff Accounts
- **Email:** `electrician@mru.edu.in` - Rajesh Kumar (Electrician)
- **Email:** `plumber@mru.edu.in` - Suresh Sharma (Plumber)
- **Email:** `carpenter@mru.edu.in` - Amit Singh (Carpenter)
- **Email:** `hvac.tech@mru.edu.in` - Prakash Verma (HVAC Technician)
- **Email:** `it.support@mru.edu.in` - Vikram Patel (IT Support)
- **Role:** Staff
- **Permissions:** View assigned complaints, update work status, complete work

## Default Password

All accounts use the same default password:

```
Campus@2025
```

**⚠️ IMPORTANT:** Change this password immediately after first login!

## How to Run

### Prerequisites

1. Have production MongoDB credentials ready
2. Run from your local machine (NOT on production server)

### Steps

1. **Set environment variables** (create a `.env` file or export):

   ```bash
   CAMPUS_MODE=mongo
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/campusconnect
   JWT_SECRET=your-secret-key-here
   FACULTY_INVITE=campusfaculty2025
   ```

2. **Run the seed script**:

   ```bash
   node scripts/seed-production.mjs
   ```

3. **Verify output** - you should see:

   ```
   ✓ Connected to MongoDB
   
   Creating accounts:
   
   ✓  admin      admin@mru.edu.in              System Administrator
   ✓  supervisor supervisor@mru.edu.in         Maintenance Supervisor
   ...
   
   ✅ Seed completed!
   ```

## Testing the System

After seeding:

1. **Sign in as Admin**
   - Email: `admin@mru.edu.in`
   - Password: `Campus@2025`
   - Change password immediately

2. **Create a test complaint as a student**
   - Register a student account
   - Go to Complaints → Create New
   - Submit a maintenance request

3. **Assign complaint as Supervisor**
   - Sign in as `supervisor@mru.edu.in`
   - View the complaint
   - Assign to a staff member (e.g., electrician)

4. **Complete work as Staff**
   - Sign in as `electrician@mru.edu.in`
   - Accept the assigned complaint
   - Update status to "In Progress"
   - Complete the work

5. **Approve resolution as Supervisor**
   - Sign in as supervisor
   - Review the completed work
   - Approve to mark as "Resolved"

## Safety Features

- Script checks for `CAMPUS_MODE=mongo` before running
- Prevents running in production environment (`NODE_ENV=production`)
- Skips accounts that already exist (safe to re-run)
- Uses secure password hashing (bcrypt with cost factor 12)

## Troubleshooting

**"Error: Set CAMPUS_MODE=mongo"**
- Set the environment variable: `CAMPUS_MODE=mongo`

**"Error: Do not run this script in production"**
- Remove `NODE_ENV=production` from your environment
- This script should only run locally with production DB credentials

**"Already exists" warnings**
- Accounts were previously created
- This is safe - existing accounts are not modified

**Connection errors**
- Verify `MONGODB_URI` is correct
- Check network access (IP whitelist on MongoDB Atlas)
- Confirm database user has write permissions

## Security Notes

1. **Change default passwords immediately** after first login
2. The default password `Campus@2025` is intentionally simple for initial setup
3. Never commit `.env` files with real credentials
4. Consider using different passwords for each account type
5. Enable 2FA if your identity provider supports it

## Next Steps

After seeding and testing:

1. Update passwords for all seeded accounts
2. Create additional staff accounts as needed
3. Set up departments in the system
4. Configure building/room locations
5. Train supervisors and staff on the workflow

## Cleanup

If you need to remove test accounts and start fresh:

```bash
# Connect to MongoDB and delete users
# (Be careful - this deletes ALL users!)
db.users.deleteMany({email: {$in: [
  'admin@mru.edu.in',
  'supervisor@mru.edu.in',
  'facilities.head@mru.edu.in',
  'electrician@mru.edu.in',
  'plumber@mru.edu.in',
  'carpenter@mru.edu.in',
  'hvac.tech@mru.edu.in',
  'it.support@mru.edu.in'
]}})
```

Then re-run the seed script.
