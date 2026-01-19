import { NextRequest, NextResponse } from 'next/server'
import { neon } from '@neondatabase/serverless'
import nodemailer from 'nodemailer'

const sql = neon(process.env.NEON_DATABASE_URL!)

// Create SMTP transporter
const transporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

export async function POST(request: NextRequest) {
  try {
    // Verify cron secret
    const { searchParams } = new URL(request.url)
    const secret = searchParams.get('secret')
    
    if (secret !== process.env.CRON_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if automation is enabled
    const settings = await sql`
      SELECT daily_campaigns_enabled 
      FROM automation_settings 
      LIMIT 1
    `
    
    if (!settings[0]?.daily_campaigns_enabled) {
      return NextResponse.json({ 
        message: 'Daily campaigns automation is disabled',
        sent: 0 
      })
    }

    // Get latest active campaign
    const campaigns = await sql`
      SELECT id, title, subject, html_content, image_url
      FROM campaigns 
      WHERE status = 'active'
      ORDER BY created_at DESC
      LIMIT 1
    `

    if (campaigns.length === 0) {
      return NextResponse.json({ 
        message: 'No active campaigns found',
        sent: 0 
      })
    }

    const campaign = campaigns[0]

    // Get all leads (excluding closed/lost)
    const leads = await sql`
      SELECT id, name, email, city
      FROM leads 
      WHERE status NOT IN ('closed', 'lost')
      AND email IS NOT NULL
      AND email != ''
    `

    let sentCount = 0
    let failedCount = 0

    // Send emails to all leads
    for (const lead of leads) {
      try {
        // Replace dynamic variables in content
        let htmlContent = campaign.html_content || ''
        htmlContent = htmlContent.replace(/{{name}}/g, lead.name || 'Valued Customer')
        htmlContent = htmlContent.replace(/{{city}}/g, lead.city || '')
        htmlContent = htmlContent.replace(/{{campaign_title}}/g, campaign.title || '')
        
        if (campaign.image_url) {
          htmlContent = htmlContent.replace(/{{image_url}}/g, campaign.image_url)
        }

        const mailOptions = {
          from: `"Medi Estate" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
          to: lead.email,
          subject: campaign.subject || campaign.title,
          html: htmlContent,
        }

        await transporter.sendMail(mailOptions)
        sentCount++

        // Log successful send
        await sql`
          INSERT INTO email_logs (type, recipient, status, created_at)
          VALUES ('campaign', ${lead.email}, 'sent', NOW())
        `

      } catch (error) {
        failedCount++
        console.error(`Failed to send to ${lead.email}:`, error)

        // Log failed send
        await sql`
          INSERT INTO email_logs (type, recipient, status, error, created_at)
          VALUES ('campaign', ${lead.email}, 'failed', ${error instanceof Error ? error.message : 'Unknown error'}, NOW())
        `
      }
    }

    // Update campaign status to sent
    await sql`
      UPDATE campaigns 
      SET status = 'sent'
      WHERE id = ${campaign.id}
    `

    return NextResponse.json({
      message: 'Daily campaign automation completed',
      campaign: campaign.title,
      sent: sentCount,
      failed: failedCount,
      total_leads: leads.length
    })

  } catch (error) {
    console.error('Daily campaigns automation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}