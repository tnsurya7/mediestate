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

    try {
      // Get scheduled campaigns with campaign details
      const result = await sql`
        SELECT 
          sc.*,
          c.name as campaign_name
        FROM scheduled_campaigns sc
        LEFT JOIN campaigns c ON sc.campaign_id = c.id
        WHERE sc.status IN ('pending', 'sent', 'failed', 'cancelled')
        ORDER BY sc.scheduled_date DESC
        LIMIT 50
      `

      return NextResponse.json({ 
        campaigns: result,
        count: result.length
      })

    } catch (dbError) {
      // Log database error but don't crash the process
      console.error('Database error while fetching scheduled campaigns:', {
        error: dbError instanceof Error ? dbError.message : 'Unknown database error',
        stack: dbError instanceof Error ? dbError.stack : undefined
      })

      return NextResponse.json(
        { 
          error: 'Database error occurred while fetching campaigns',
          details: dbError instanceof Error ? dbError.message : 'Unknown error'
        },
        { status: 500 }
      )
    }

  } catch (error) {
    // Log general error but don't crash the process
    console.error('Failed to get scheduled campaigns:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    })

    return NextResponse.json(
      { 
        error: 'Failed to get scheduled campaigns',
        details: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    )
  }
}