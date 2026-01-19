import { NextRequest, NextResponse } from 'next/server'
import { neon } from '@neondatabase/serverless'
import jwt from 'jsonwebtoken'

export const dynamic = "force-dynamic"

const sql = neon(process.env.NEON_DATABASE_URL!)

// Verify admin authentication
function verifyAdmin(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) return false
    
    const token = authHeader.substring(7)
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

    // Get settings from database
    const result = await sql`
      SELECT daily_campaigns_enabled, daily_summary_enabled 
      FROM automation_settings 
      LIMIT 1
    `

    const settings = result[0] || {
      daily_campaigns_enabled: true,
      daily_summary_enabled: true
    }

    return NextResponse.json({ settings })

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

    // Update settings in database
    await sql`
      UPDATE automation_settings 
      SET 
        daily_campaigns_enabled = ${updates.daily_campaigns_enabled ?? true},
        daily_summary_enabled = ${updates.daily_summary_enabled ?? true},
        updated_at = NOW()
    `

    // Get updated settings
    const result = await sql`
      SELECT daily_campaigns_enabled, daily_summary_enabled 
      FROM automation_settings 
      LIMIT 1
    `

    const settings = result[0] || {
      daily_campaigns_enabled: true,
      daily_summary_enabled: true
    }

    return NextResponse.json({ 
      success: true,
      message: 'Automation settings updated successfully',
      settings
    })

  } catch (error) {
    console.error('Failed to update automation settings:', error)
    return NextResponse.json(
      { error: 'Failed to update automation settings' },
      { status: 500 }
    )
  }
}