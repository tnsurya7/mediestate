import { NextRequest, NextResponse } from 'next/server'
import NeonDB from '@/lib/neon'
import { sendWhatsAppMessage, createFollowUpMessage } from '@/lib/whatsapp'

export const dynamic = "force-dynamic"

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { status, assignedAgent, notes, followUpDate } = body

    // Check if we're in demo mode
    const isDemoMode = !process.env.NEON_DATABASE_URL || process.env.NEON_DATABASE_URL.includes('demo')

    if (isDemoMode) {
      // In demo mode, simulate successful update
      console.log('Demo mode: Lead update received:', {
        id: params.id,
        status,
        assignedAgent,
        notes,
        followUpDate
      })

      const demoLead = {
        id: params.id,
        name: 'Demo Lead',
        email: 'demo@example.com',
        phone: '+91 9876543210',
        status,
        assigned_agent: assignedAgent,
        notes,
        follow_up_date: followUpDate,
        updated_at: new Date().toISOString()
      }

      return NextResponse.json({ success: true, lead: demoLead })
    }

    // Production mode: Update in Neon database
    try {
      const lead = await NeonDB.updateLead(params.id, {
        status,
        assigned_agent: assignedAgent,
        notes,
        follow_up_date: followUpDate
      })

      if (!lead) {
        return NextResponse.json(
          { error: 'Lead not found' },
          { status: 404 }
        )
      }

      // Send follow-up WhatsApp message if status changed to contacted
      if (status === 'contacted' && lead.whatsapp_consent && lead.phone) {
        try {
          const whatsappMessage = createFollowUpMessage(lead.name, lead.phone)
          const messageSent = await sendWhatsAppMessage(whatsappMessage)
          
          await NeonDB.logWhatsAppMessage({
            lead_id: lead.id,
            phone_number: lead.phone,
            message_text: JSON.stringify(whatsappMessage),
            message_type: 'follow_up',
            status: messageSent ? 'sent' : 'failed'
          })
        } catch (whatsappError) {
          console.error('WhatsApp error:', whatsappError)
        }
      }

      return NextResponse.json({ success: true, lead })
    } catch (dbError) {
      console.error('Neon database error:', dbError)
      return NextResponse.json(
        { error: 'Failed to update lead in database' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check if we're in demo mode
    const isDemoMode = !process.env.NEON_DATABASE_URL || process.env.NEON_DATABASE_URL.includes('demo')

    if (isDemoMode) {
      console.log('Demo mode: Lead deletion received:', params.id)
      return NextResponse.json({ success: true })
    }

    // Production mode: Delete from Neon database
    try {
      // For now, we'll just mark as deleted rather than actually deleting
      await NeonDB.updateLead(params.id, { status: 'lost' })
      return NextResponse.json({ success: true })
    } catch (dbError) {
      console.error('Neon database error:', dbError)
      return NextResponse.json(
        { error: 'Failed to delete lead from database' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}