import { NextRequest, NextResponse } from 'next/server'
import NeonDB from '@/lib/neon'
import { sendCampaignEmail } from '@/lib/email-campaigns'
import { Pool } from 'pg'

export const dynamic = "force-dynamic"

// Create pool connection for automation settings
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

// Verify cron secret for security (using query param for Vercel cron)
function verifyCronSecret(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const cronSecret = searchParams.get('secret')
  return cronSecret === process.env.CRON_SECRET
}

// Get automation setting
async function getAutomationSetting(key: string): Promise<string | null> {
  const client = await pool.connect()
  try {
    const result = await client.query(
      'SELECT setting_value FROM automation_settings WHERE setting_key = $1',
      [key]
    )
    return result.rows.length > 0 ? result.rows[0].setting_value : null
  } catch {
    return null
  } finally {
    client.release()
  }
}

export async function POST(request: NextRequest) {
  try {
    // Verify cron secret
    if (!verifyCronSecret(request)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    console.log('Daily campaign automation started at:', new Date().toISOString())

    // Check if daily campaigns are enabled
    const isEnabled = await getAutomationSetting('daily_campaigns_enabled')
    if (isEnabled !== 'true') {
      console.log('Daily campaigns are disabled, skipping automation')
      return NextResponse.json({
        success: true,
        message: 'Daily campaigns are disabled',
        status: 'skipped',
        timestamp: new Date().toISOString()
      })
    }

    // Get all active campaigns
    const campaigns = await NeonDB.getCampaigns('active')
    if (campaigns.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No active campaigns to send',
        status: 'no_campaigns',
        timestamp: new Date().toISOString()
      })
    }

    // Get all active leads (not closed or lost)
    const allLeads = await NeonDB.getLeads()
    const activeLeads = allLeads.filter(lead => 
      !['closed', 'lost'].includes(lead.status)
    )

    if (activeLeads.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No active leads to send campaigns to',
        status: 'no_leads',
        timestamp: new Date().toISOString()
      })
    }

    // Use the first active campaign (or you can implement rotation logic)
    const campaign = campaigns[0]
    
    const results = {
      campaignName: campaign.name,
      totalLeads: activeLeads.length,
      emailsSent: 0,
      emailsFailed: 0,
      errors: [] as string[]
    }

    // Send emails to all active leads
    for (const lead of activeLeads) {
      try {
        await sendCampaignEmail(lead, campaign)
        results.emailsSent++
        
        // Log the campaign send
        await NeonDB.logCampaignSend({
          campaign_id: campaign.id,
          lead_id: lead.id,
          send_type: 'email',
          status: 'sent'
        })
        
        console.log(`Email sent to ${lead.email}`)
      } catch (error) {
        console.error(`Email failed for ${lead.email}:`, error)
        results.emailsFailed++
        results.errors.push(`Failed to send to ${lead.name}: ${error instanceof Error ? error.message : 'Unknown error'}`)
        
        // Log the failed send
        await NeonDB.logCampaignSend({
          campaign_id: campaign.id,
          lead_id: lead.id,
          send_type: 'email',
          status: 'failed',
          error_message: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    const message = `Daily campaign "${campaign.name}" completed. Sent to ${results.emailsSent} leads, ${results.emailsFailed} failed.`
    
    console.log('Daily campaign automation completed:', {
      ...results,
      timestamp: new Date().toISOString()
    })

    return NextResponse.json({
      success: true,
      message,
      results,
      status: 'completed',
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Daily campaign automation error:', error)
    return NextResponse.json(
      { 
        error: 'Failed to run daily campaign automation',
        details: error instanceof Error ? error.message : 'Unknown error',
        status: 'error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}

// GET endpoint for manual testing
export async function GET(request: NextRequest) {
  try {
    // Verify cron secret
    if (!verifyCronSecret(request)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check automation status
    const isEnabled = await getAutomationSetting('daily_campaigns_enabled')
    const scheduledTime = await getAutomationSetting('daily_campaigns_time') || '18:00'

    // Get campaign and lead counts for status
    const campaigns = await NeonDB.getCampaigns('active')
    const allLeads = await NeonDB.getLeads()
    const activeLeads = allLeads.filter(lead => 
      !['closed', 'lost'].includes(lead.status)
    )

    return NextResponse.json({
      status: 'Daily campaign automation status',
      enabled: isEnabled === 'true',
      scheduledTime: scheduledTime,
      activeCampaigns: campaigns.length,
      activeLeads: activeLeads.length,
      nextRun: `Daily at ${scheduledTime} IST`,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Daily campaign status check error:', error)
    return NextResponse.json(
      { 
        error: 'Failed to check daily campaign status',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}