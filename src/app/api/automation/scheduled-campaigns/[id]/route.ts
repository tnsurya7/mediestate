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

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verify admin authentication
    if (!verifyAdmin(request)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { id } = params

    const client = await pool.connect()
    try {
      // Check if campaign exists and is pending
      const checkResult = await client.query(
        'SELECT status, scheduled_date FROM scheduled_campaigns WHERE id = $1',
        [id]
      )

      if (checkResult.rows.length === 0) {
        return NextResponse.json(
          { error: 'Scheduled campaign not found' },
          { status: 404 }
        )
      }

      const campaign = checkResult.rows[0]
      
      if (campaign.status !== 'pending') {
        return NextResponse.json(
          { error: `Cannot cancel campaign with status: ${campaign.status}` },
          { status: 400 }
        )
      }

      // Update status to cancelled
      const result = await client.query(
        'UPDATE scheduled_campaigns SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
        ['cancelled', id]
      )

      console.log(`Scheduled campaign ${id} cancelled by admin`)

      return NextResponse.json({
        success: true,
        message: 'Scheduled campaign cancelled successfully',
        campaign: result.rows[0]
      })
    } finally {
      client.release()
    }

  } catch (error) {
    console.error('Failed to cancel scheduled campaign:', error)
    return NextResponse.json(
      { error: 'Failed to cancel scheduled campaign' },
      { status: 500 }
    )
  }
}