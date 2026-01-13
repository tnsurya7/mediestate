import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import jwt from 'jsonwebtoken'

export const dynamic = "force-dynamic"

// Create pool connection (same as in neon.ts)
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

// Default automation settings
const DEFAULT_SETTINGS = {
  daily_campaigns_enabled: true,
  daily_campaigns_time: '18:00',
  daily_summary_enabled: true,
  daily_summary_time: '12:00',
  auto_follow_up_enabled: false,
  auto_follow_up_days: 3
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

    // Get settings from database or return defaults
    const client = await pool.connect()
    try {
      // Check if automation_settings table exists, create if not
      await client.query(`
        CREATE TABLE IF NOT EXISTS automation_settings (
          id SERIAL PRIMARY KEY,
          setting_key VARCHAR(255) UNIQUE NOT NULL,
          setting_value TEXT NOT NULL,
          updated_at TIMESTAMP DEFAULT NOW()
        )
      `)

      // Get all settings
      const result = await client.query('SELECT setting_key, setting_value FROM automation_settings')
      
      const settings = { ...DEFAULT_SETTINGS }
      result.rows.forEach(row => {
        const key = row.setting_key as keyof typeof DEFAULT_SETTINGS
        if (key in settings) {
          if (typeof settings[key] === 'boolean') {
            (settings as any)[key] = row.setting_value === 'true'
          } else if (typeof settings[key] === 'number') {
            (settings as any)[key] = parseInt(row.setting_value)
          } else {
            (settings as any)[key] = row.setting_value
          }
        }
      })

      return NextResponse.json({ settings })
    } finally {
      client.release()
    }

  } catch (error) {
    console.error('Failed to get automation settings:', error)
    return NextResponse.json(
      { error: 'Failed to get automation settings' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    // Verify admin authentication
    if (!verifyAdmin(request)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const updates = await request.json()

    const client = await pool.connect()
    try {
      // Ensure table exists
      await client.query(`
        CREATE TABLE IF NOT EXISTS automation_settings (
          id SERIAL PRIMARY KEY,
          setting_key VARCHAR(255) UNIQUE NOT NULL,
          setting_value TEXT NOT NULL,
          updated_at TIMESTAMP DEFAULT NOW()
        )
      `)

      // Update each setting
      for (const [key, value] of Object.entries(updates)) {
        if (key in DEFAULT_SETTINGS) {
          await client.query(`
            INSERT INTO automation_settings (setting_key, setting_value, updated_at)
            VALUES ($1, $2, NOW())
            ON CONFLICT (setting_key)
            DO UPDATE SET setting_value = $2, updated_at = NOW()
          `, [key, String(value)])
        }
      }

      console.log('Automation settings updated:', updates)

      return NextResponse.json({ 
        success: true,
        message: 'Automation settings updated successfully'
      })
    } finally {
      client.release()
    }

  } catch (error) {
    console.error('Failed to update automation settings:', error)
    return NextResponse.json(
      { error: 'Failed to update automation settings' },
      { status: 500 }
    )
  }
}