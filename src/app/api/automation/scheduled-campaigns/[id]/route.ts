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

    try {
      // Check if campaign exists and is pending
      const checkResult = await sql`
        SELECT status, scheduled_date 
        FROM scheduled_campaigns 
        WHERE id = ${id}
      `

      if (checkResult.length === 0) {
        return NextResponse.json(
          { error: 'Scheduled campaign not found' },
          { status: 404 }
        )
      }

      const campaign = checkResult[0]
      
      if (campaign.status !== 'pending') {
        return NextResponse.json(
          { error: `Cannot cancel campaign with status: ${campaign.status}` },
          { status: 400 }
        )
      }

      // Update status to cancelled (NO updated_at column - it doesn't exist)
      const result = await sql`
        UPDATE scheduled_campaigns 
        SET status = 'cancelled'
        WHERE id = ${id}
        RETURNING *
      `

      console.log(`Scheduled campaign ${id} cancelled by admin`)

      return NextResponse.json({
        success: true,
        message: 'Scheduled campaign cancelled successfully',
        campaign: result[0]
      })

    } catch (dbError) {
      // Log database error but don't crash the process
      console.error('Database error while cancelling scheduled campaign:', {
        id,
        error: dbError instanceof Error ? dbError.message : 'Unknown database error',
        stack: dbError instanceof Error ? dbError.stack : undefined
      })

      return NextResponse.json(
        { 
          error: 'Database error occurred while cancelling campaign',
          details: dbError instanceof Error ? dbError.message : 'Unknown error'
        },
        { status: 500 }
      )
    }

  } catch (error) {
    // Log general error but don't crash the process
    console.error('Failed to cancel scheduled campaign:', {
      id: params?.id,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    })

    return NextResponse.json(
      { 
        error: 'Failed to cancel scheduled campaign',
        details: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    )
  }
}

export async function PATCH(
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
    const body = await request.json()
    const { scheduled_date } = body

    if (!scheduled_date) {
      return NextResponse.json(
        { error: 'scheduled_date is required' },
        { status: 400 }
      )
    }

    // Validate that the new date is in the future
    const newDate = new Date(scheduled_date)
    if (newDate <= new Date()) {
      return NextResponse.json(
        { error: 'Scheduled date must be in the future' },
        { status: 400 }
      )
    }

    try {
      // Check if campaign exists and is pending
      const checkResult = await sql`
        SELECT status, scheduled_date 
        FROM scheduled_campaigns 
        WHERE id = ${id}
      `

      if (checkResult.length === 0) {
        return NextResponse.json(
          { error: 'Scheduled campaign not found' },
          { status: 404 }
        )
      }

      const campaign = checkResult[0]
      
      if (campaign.status !== 'pending') {
        return NextResponse.json(
          { error: `Cannot edit campaign with status: ${campaign.status}` },
          { status: 400 }
        )
      }

      // Update scheduled date (NO updated_at column - it doesn't exist)
      const result = await sql`
        UPDATE scheduled_campaigns 
        SET scheduled_date = ${scheduled_date}
        WHERE id = ${id}
        RETURNING *
      `

      console.log(`Scheduled campaign ${id} updated with new date: ${scheduled_date}`)

      return NextResponse.json({
        success: true,
        message: 'Scheduled campaign updated successfully',
        campaign: result[0]
      })

    } catch (dbError) {
      // Log database error but don't crash the process
      console.error('Database error while updating scheduled campaign:', {
        id,
        scheduled_date,
        error: dbError instanceof Error ? dbError.message : 'Unknown database error',
        stack: dbError instanceof Error ? dbError.stack : undefined
      })

      return NextResponse.json(
        { 
          error: 'Database error occurred while updating campaign',
          details: dbError instanceof Error ? dbError.message : 'Unknown error'
        },
        { status: 500 }
      )
    }

  } catch (error) {
    // Log general error but don't crash the process
    console.error('Failed to update scheduled campaign:', {
      id: params?.id,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    })

    return NextResponse.json(
      { 
        error: 'Failed to update scheduled campaign',
        details: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    )
  }
}