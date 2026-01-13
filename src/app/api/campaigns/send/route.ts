import { NextRequest, NextResponse } from 'next/server'
import NeonDB, { Lead } from '@/lib/neon'
import WhatsAppCloudAPI from '@/lib/whatsapp-cloud-api'
import { sendCampaignEmail } from '@/lib/email-campaigns'

export const dynamic = "force-dynamic"

interface SendCampaignRequest {
  campaignId: string
  targetType: 'all' | 'selected' | 'single'
  targetLeads?: string[] // Lead IDs for selected/single
  sendWhatsApp: boolean
  sendEmail: boolean
  scheduleDate?: string // ISO string for scheduled sending
}

export async function POST(request: NextRequest) {
  try {
    const body: SendCampaignRequest = await request.json()
    const {
      campaignId,
      targetType,
      targetLeads,
      sendWhatsApp,
      sendEmail,
      scheduleDate
    } = body

    // Validate required fields
    if (!campaignId || !targetType) {
      return NextResponse.json(
        { error: 'Campaign ID and target type are required' },
        { status: 400 }
      )
    }

    if (targetType === 'selected' && (!targetLeads || targetLeads.length === 0)) {
      return NextResponse.json(
        { error: 'Target leads are required for selected targeting' },
        { status: 400 }
      )
    }

    const isDemoMode = !process.env.NEON_DATABASE_URL || process.env.NEON_DATABASE_URL.includes('demo')

    if (isDemoMode) {
      // Demo mode: simulate successful sending
      return NextResponse.json({
        success: true,
        message: 'Demo mode: Campaign would be sent successfully',
        sent: {
          whatsapp: sendWhatsApp ? 2 : 0,
          email: sendEmail ? 2 : 0
        }
      })
    }

    // Production mode: Process campaign sending
    try {
      // Get campaign details
      const campaign = await NeonDB.getCampaignById(campaignId)
      if (!campaign) {
        return NextResponse.json(
          { error: 'Campaign not found' },
          { status: 404 }
        )
      }

      // Get target leads
      let leads: Lead[] = []
      if (targetType === 'all') {
        leads = await NeonDB.getLeads()
        // Filter only active leads (not closed or lost)
        leads = leads.filter((lead: Lead) => !['closed', 'lost'].includes(lead.status))
      } else if (targetType === 'selected' && targetLeads) {
        leads = await NeonDB.getLeadsByIds(targetLeads)
      }

      if (leads.length === 0) {
        return NextResponse.json(
          { error: 'No target leads found' },
          { status: 400 }
        )
      }

      // If scheduled, save to scheduled_campaigns table
      if (scheduleDate) {
        const scheduledCampaign = await NeonDB.createScheduledCampaign({
          campaign_id: campaignId,
          scheduled_date: scheduleDate,
          target_type: targetType,
          target_leads: targetType === 'selected' ? targetLeads : null,
          send_whatsapp: sendWhatsApp,
          send_email: sendEmail
        })

        return NextResponse.json({
          success: true,
          message: 'Campaign scheduled successfully',
          scheduledCampaignId: scheduledCampaign.id,
          scheduledFor: scheduleDate,
          targetCount: leads.length
        })
      }

      // Send immediately
      const whatsappAPI = new WhatsAppCloudAPI()
      let whatsappSent = 0
      let emailSent = 0
      const errors = []

      for (const lead of leads) {
        try {
          // Send WhatsApp if enabled and lead has WhatsApp consent
          if (sendWhatsApp && lead.whatsapp_consent) {
            try {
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
              
              whatsappSent++
            } catch (whatsappError) {
              console.error(`WhatsApp send failed for ${lead.phone}:`, whatsappError)
              errors.push(`WhatsApp failed for ${lead.name}: ${whatsappError instanceof Error ? whatsappError.message : 'Unknown error'}`)
            }
          }

          // Send Email if enabled
          if (sendEmail) {
            try {
              await sendCampaignEmail(lead, campaign)
              emailSent++
            } catch (emailError) {
              console.error(`Email send failed for ${lead.email}:`, emailError)
              errors.push(`Email failed for ${lead.name}: ${emailError instanceof Error ? emailError.message : 'Unknown error'}`)
            }
          }

          // Log campaign send
          await NeonDB.logCampaignSend({
            campaign_id: campaignId,
            lead_id: lead.id,
            send_type: sendWhatsApp && sendEmail ? 'both' : (sendWhatsApp ? 'whatsapp' : 'email'),
            status: 'sent'
          })

        } catch (leadError) {
          console.error(`Failed to send to lead ${lead.id}:`, leadError)
          errors.push(`Failed for ${lead.name}: ${leadError instanceof Error ? leadError.message : 'Unknown error'}`)
        }
      }

      return NextResponse.json({
        success: true,
        message: 'Campaign sent successfully',
        sent: {
          whatsapp: whatsappSent,
          email: emailSent,
          total: leads.length
        },
        errors: errors.length > 0 ? errors : undefined
      })

    } catch (dbError) {
      console.error('Campaign sending error:', dbError)
      return NextResponse.json(
        { error: 'Failed to send campaign' },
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