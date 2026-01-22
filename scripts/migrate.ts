/**
 * Database migration script
 * Run this script to apply database migrations
 * 
 * Usage: npx tsx scripts/migrate.ts
 */

import { PrismaClient } from '@prisma/client'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)
const prisma = new PrismaClient()

async function main() {
  console.log('🔄 Starting database migration...')

  try {
    // Generate Prisma client
    console.log('📦 Generating Prisma client...')
    await execAsync('npx prisma generate')

    // Push schema to database
    console.log('🗄️  Pushing database schema...')
    await execAsync('npx prisma db push')

    // Verify connection
    console.log('🔍 Verifying database connection...')
    await prisma.$connect()
    console.log('✅ Database connection verified')

    // Check if PartyRating table exists (new model)
    const tableExists = await prisma.$queryRaw<Array<{ exists: boolean }>>`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'PartyRating'
      );
    `

    if (tableExists[0]?.exists) {
      console.log('✅ PartyRating table exists')
    } else {
      console.log('⚠️  PartyRating table does not exist - will be created')
    }

    console.log('✅ Migration completed successfully!')
  } catch (error) {
    console.error('❌ Migration failed:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

main()









