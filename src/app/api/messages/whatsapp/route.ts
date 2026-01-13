import { NextRequest, NextResponse } from 'next/server'
import NeonDB from '@/lib/neon'
import WhatsAppCloudAPI from '@/lib/whatsapp-cloud-api'
import jwt from 'jsonwebtoken'

export const dynamic = "force-dynamic"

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

export async function POST(request: NextRequest) {
  try {
    // Verify admin authentication
    if (!verifyAdmin(request)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { leadIds, campaignId, message, imageUrl } = await request.json()

    if (!leadIds || !Array.isArray(leadIds) || leadIds.length === 0) {
      return NextResponse.json(
        { error: 'Lead IDs are required' },
        { status: 400 }
      )
    }

    let campaign = null
    if (campaignId) {
      campaign = await NeonDB.getCampaignById(campaignId)
      if (!campaign) {
        return NextResponse.json(
          { error: 'Campaign not found' },
          { status: 404 }
        )
      }
    }

    // Get leads
    const leads = await NeonDB.getLeadsByIds(leadIds)
    if (leads.length === 0) {
      return NextResponse.json(
        { error: 'No valid leads found' },
        { status: 400 }
      )
    }

    // Filter leads with WhatsApp consent
    const whatsappLeads = leads.filter(lead => lead.whatsapp_consent)
    if (whatsappLeads.length === 0) {
      return NextResponse.json(
        { error: 'No leads have WhatsApp consent' },
        { status: 400 }
      )
    }

    const whatsappAPI = new WhatsAppCloudAPI()
    const results = {
      success: 0,
      failed: 0,
      errors: [] as string[]
    }

    // Send WhatsApp messages to each lead
    for (const lead of whatsappLeads) {
      try {
        if (campaign) {
          // Send campaign message
          await whatsappAPI.sendCampaignMessage(lead.phone, campaign)
          
          // Log WhatsApp send
          await NeonDB.logWhatsAppMessage({
            lead_id: lead.id,
            phone_number: lead.phone,
            message_text: campaign.message_text,
            message_type: 'campaign',
            status: 'sent',
            campaign_id: campaignId,
            image_url: campaign.image_url,
            caption: campaign.message_text
          })
        } else {
          // Send custom message
          const messageText = message || `Hi ${lead.name}, thank you for your interest in our real estate services. How can we help you today?`
          
          if (imageUrl) {
            await whatsappAPI.sendImageMessage(lead.phone, imageUrl, messageText)
          } else {
            await whatsappAPI.sendTextMessage(lead.phone, messageText)
          }
          
          // Log WhatsApp send
          await NeonDB.logWhatsAppMessage({
            lead_id: lead.id,
            phone_number: lead.phone,
            message_text: messageText,
            message_type: 'manual',
            status: 'sent',
            image_url: imageUrl,
            caption: imageUrl ? messageText : undefined
          })
        }
        
        results.success++
      } catch (error) {
        console.error(`WhatsApp failed for ${lead.phone}:`, error)
        results.failed++
        results.errors.push(`Failed to send to ${lead.name}: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    }

    return NextResponse.json({
      success: true,
      message: `WhatsApp sent to ${results.success} leads${results.failed > 0 ? `, ${results.failed} failed` : ''}`,
      results
    })

  } catch (error) {
    console.error('WhatsApp API error:', error)
    return NextResponse.json(
      { error: 'Failed to send WhatsApp messages' },
      { status: 500 }
    )
  }
}