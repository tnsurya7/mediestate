import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import jwt from 'jsonwebtoken'

export const dynamic = "force-dynamic"

// Create pool connection
const pool = new Pool({
  connectionString: process.env.NEON_DATABASE_URL,
  ssl: true,
  max: 20,
  min: 2,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  keepAlive: true,
  keepAliveInitialDelayMillis: 10000,
})

// Verify admin authentication
function verifyAdmin(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value
    if (!token) return false
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any
    return decoded.email === process.env.ADMIN_EMAIL
  } catch {
    return false
  }
}

export async function GET(request: NextRequest) {
  try {
    // Verify admin authentication
    if (!verifyAdmin(request)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const client = await pool.connect()
    try {
      // Get scheduled campaigns with campaign details
      const result = await client.query(`
        SELECT 
          sc.*,
          c.name as campaign_name
        FROM scheduled_campaigns sc
        LEFT JOIN campaigns c ON sc.campaign_id = c.id
        WHERE sc.status IN ('pending', 'sent', 'failed', 'cancelled')
        ORDER BY sc.scheduled_date DESC
        LIMIT 50
      `)

      return NextResponse.json({ 
        campaigns: result.rows,
        count: result.rows.length
      })
    } finally {
      client.release()
    }

  } catch (error) {
    console.error('Failed to get scheduled campaigns:', error)
    return NextResponse.json(
      { error: 'Failed to get scheduled campaigns' },
      { status: 500 }
    )
  }
}