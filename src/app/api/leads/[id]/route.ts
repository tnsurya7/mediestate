import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { sendWhatsAppMessage, createFollowUpMessage } from '@/lib/whatsapp'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { status, assignedAgent, notes, followUpDate } = body

    const { data: lead, error } = await supabaseAdmin
      .from('leads')
      .update({
        status,
        assigned_agent: assignedAgent,
        notes,
        follow_up_date: followUpDate,
        updated_at: new Date().toISOString()
      })
      .eq('id', params.id)
      .select()
      .single()

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { error: 'Failed to update lead' },
        { status: 500 }
      )
    }

    // Send follow-up WhatsApp message if status changed to contacted
    if (status === 'contacted' && lead.whatsapp_consent && lead.phone) {
      try {
        const whatsappMessage = createFollowUpMessage(lead.name, lead.phone)
        const messageSent = await sendWhatsAppMessage(whatsappMessage)
        
        await supabaseAdmin
          .from('whatsapp_logs')
          .insert({
            lead_id: lead.id,
            message_type: 'follow_up',
            message_content: JSON.stringify(whatsappMessage),
            status: messageSent ? 'sent' : 'failed'
          })
      } catch (whatsappError) {
        console.error('WhatsApp error:', whatsappError)
      }
    }

    return NextResponse.json({ success: true, lead })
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
    const { error } = await supabaseAdmin
      .from('leads')
      .delete()
      .eq('id', params.id)

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { error: 'Failed to delete lead' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}