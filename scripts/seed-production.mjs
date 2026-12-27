import {settings} from '../server/config.mjs'
import {connect} from '../server/database.mjs'
import {id,now} from '../server/core.mjs'
import bcrypt from 'bcrypt'

// Seeds production MongoDB with initial management accounts
// Usage: node scripts/seed-production.mjs

console.log('🌱 Production Database Seed Script')
console.log('=' .repeat(50))

if(process.env.CAMPUS_MODE !== 'mongo'){
  console.error('❌ Error: Set CAMPUS_MODE=mongo to seed production database')
  process.exit(1)
}

if(process.env.NODE_ENV === 'production'){
  console.error('❌ Error: Do not run this script in production environment')
  console.error('   Run it locally with production MongoDB credentials')
  process.exit(1)
}

const config = settings()
const db = await connect(config)

console.log('✓ Connected to MongoDB')
console.log('')

// Default password for all seeded accounts (user should change after first login)
const defaultPassword = 'Campus@2025'
const hash = await bcrypt.hash(defaultPassword, 12)

const accounts = [
  // Admin
  {
    id: id(),
    email: 'admin@mru.edu.in',
    role: 'admin',
    name: 'System Administrator',
    department: 'ADM',
    office: 'Admin Block, Room 101',
    hours: 'Mon-Fri 9:00 AM - 5:00 PM',
    hash,
    session: 0,
    updated: now()
  },
  // Supervisors
  {
    id: id(),
    email: 'supervisor@mru.edu.in',
    role: 'supervisor',
    name: 'Maintenance Supervisor',
    department: 'OPS',
    office: 'Operations Office',
    hours: 'Mon-Sat 8:00 AM - 6:00 PM',
    hash,
    session: 0,
    updated: now()
  },
  {
    id: id(),
    email: 'facilities.head@mru.edu.in',
    role: 'supervisor',
    name: 'Head of Facilities',
    department: 'OPS',
    office: 'Facilities Management',
    hours: 'Mon-Fri 9:00 AM - 5:00 PM',
    hash,
    session: 0,
    updated: now()
  },
  // Staff members
  {
    id: id(),
    email: 'electrician@mru.edu.in',
    role: 'staff',
    name: 'Rajesh Kumar',
    department: 'OPS',
    office: 'Maintenance Workshop',
    hours: 'Mon-Sat 8:00 AM - 4:00 PM',
    hash,
    session: 0,
    updated: now()
  },
  {
    id: id(),
    email: 'plumber@mru.edu.in',
    role: 'staff',
    name: 'Suresh Sharma',
    department: 'OPS',
    office: 'Maintenance Workshop',
    hours: 'Mon-Sat 8:00 AM - 4:00 PM',
    hash,
    session: 0,
    updated: now()
  },
  {
    id: id(),
    email: 'carpenter@mru.edu.in',
    role: 'staff',
    name: 'Amit Singh',
    department: 'OPS',
    office: 'Maintenance Workshop',
    hours: 'Mon-Sat 8:00 AM - 4:00 PM',
    hash,
    session: 0,
    updated: now()
  },
  {
    id: id(),
    email: 'hvac.tech@mru.edu.in',
    role: 'staff',
    name: 'Prakash Verma',
    department: 'OPS',
    office: 'Maintenance Workshop',
    hours: 'Mon-Sat 8:00 AM - 4:00 PM',
    hash,
    session: 0,
    updated: now()
  },
  {
    id: id(),
    email: 'it.support@mru.edu.in',
    role: 'staff',
    name: 'Vikram Patel',
    department: 'OPS',
    office: 'IT Help Desk',
    hours: 'Mon-Sat 9:00 AM - 6:00 PM',
    hash,
    session: 0,
    updated: now()
  }
]

console.log('Creating accounts:')
console.log('')

for(const account of accounts){
  try {
    // Check if account already exists
    const existing = await db.all('users', {email: account.email})
    if(existing.length > 0){
      console.log(`⚠️  ${account.role.padEnd(10)} ${account.email.padEnd(30)} (already exists)`)
      continue
    }
    
    await db.insert('users', account)
    console.log(`✓  ${account.role.padEnd(10)} ${account.email.padEnd(30)} ${account.name}`)
  } catch(error) {
    console.error(`❌ Failed to create ${account.email}:`, error.message)
  }
}

console.log('')
console.log('=' .repeat(50))
console.log('✅ Seed completed!')
console.log('')
console.log('📧 Default credentials for all accounts:')
console.log(`   Password: ${defaultPassword}`)
console.log('')
console.log('⚠️  IMPORTANT: Change passwords after first login!')
console.log('')
console.log('Account Summary:')
console.log(`   • 1 Admin (can manage users, view audit logs)`)
console.log(`   • 2 Supervisors (can assign complaints, approve work)`)
console.log(`   • 5 Staff members (electrician, plumber, carpenter, HVAC, IT)`)
console.log('')
console.log('Next steps:')
console.log('   1. Visit your deployed app')
console.log('   2. Sign in with any of the accounts above')
console.log('   3. Change the default password')
console.log('   4. Test the complaint workflow')
console.log('')

await db.close()
