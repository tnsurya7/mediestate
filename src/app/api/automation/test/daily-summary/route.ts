import { NextRequest, NextResponse } from 'next/server'
import { neon } from '@neondatabase/serverless'
import nodemailer from 'nodemailer'
import jwt from 'jsonwebtoken'

const sql = neon(process.env.NEON_DATABASE_URL!)

// Create SMTP transporter
const transporter = nodemailer.createTransport({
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
    // Verify admin authentication
    const token = request.cookies.get('auth-token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any
      if (decoded.email !== process.env.ADMIN_EMAIL) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
    } catch {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    // Get total leads count
    const totalLeads = await sql`
      SELECT COUNT(*) as count FROM leads
    `

    // Get new leads today
    const newLeadsToday = await sql`
      SELECT COUNT(*) as count 
      FROM leads 
      WHERE DATE(created_at) = CURRENT_DATE
    `

    // Get status distribution
    const statusDistribution = await sql`
      SELECT status, COUNT(*) as count 
      FROM leads 
      GROUP BY status
      ORDER BY count DESC
    `

    // Get campaigns sent today
    const campaignsSentToday = await sql`
      SELECT COUNT(*) as count 
      FROM email_logs 
      WHERE type = 'campaign' 
      AND DATE(created_at) = CURRENT_DATE
      AND status = 'sent'
    `

    // Get failed emails today
    const failedEmailsToday = await sql`
      SELECT COUNT(*) as count 
      FROM email_logs 
      WHERE DATE(created_at) = CURRENT_DATE
      AND status = 'failed'
    `

    // Get scheduled campaigns pending
    const scheduledCampaignsPending = await sql`
      SELECT COUNT(*) as count 
      FROM scheduled_campaigns 
      WHERE status = 'pending'
      AND scheduled_date > NOW()
    `

    // Build HTML email content
    const currentDate = new Date().toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })

    const currentTime = new Date().toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit'
    })

    const statusRows = statusDistribution.map(row => 
      `<tr><td style="padding: 8px; border: 1px solid #ddd;">${row.status}</td><td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${row.count}</td></tr>`
    ).join('')

    const testBanner = `
      <div style="background: #ff6b6b; color: white; padding: 15px; text-align: center; margin-bottom: 20px; border-radius: 5px;">
        <strong>🧪 TEST EMAIL - This is a test of the daily admin summary automation</strong>
      </div>
    `

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Daily CRM Summary [TEST]</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        ${testBanner}
        
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="margin: 0; font-size: 28px;">🏡 MEDI ESTATE</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Daily CRM Summary [TEST]</p>
        </div>
        
        <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
          <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h2 style="color: #667eea; margin-top: 0;">📊 Daily Summary - ${currentDate}</h2>
            <p style="color: #666; margin-bottom: 20px;">Generated at ${currentTime} IST</p>
            
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
              <tr style="background: #f1f3f4;">
                <td style="padding: 12px; border: 1px solid #ddd; font-weight: bold;">Metric</td>
                <td style="padding: 12px; border: 1px solid #ddd; font-weight: bold; text-align: center;">Count</td>
              </tr>
              <tr>
                <td style="padding: 8px; border: 1px solid #ddd;">Total Leads</td>
                <td style="padding: 8px; border: 1px solid #ddd; text-align: center; font-weight: bold; color: #667eea;">${totalLeads[0].count}</td>
              </tr>
              <tr>
                <td style="padding: 8px; border: 1px solid #ddd;">New Leads Today</td>
                <td style="padding: 8px; border: 1px solid #ddd; text-align: center; font-weight: bold; color: #28a745;">${newLeadsToday[0].count}</td>
              </tr>
              <tr>
                <td style="padding: 8px; border: 1px solid #ddd;">Campaigns Sent Today</td>
                <td style="padding: 8px; border: 1px solid #ddd; text-align: center; font-weight: bold; color: #17a2b8;">${campaignsSentToday[0].count}</td>
              </tr>
              <tr>
                <td style="padding: 8px; border: 1px solid #ddd;">Failed Emails Today</td>
                <td style="padding: 8px; border: 1px solid #ddd; text-align: center; font-weight: bold; color: #dc3545;">${failedEmailsToday[0].count}</td>
              </tr>
              <tr>
                <td style="padding: 8px; border: 1px solid #ddd;">Scheduled Campaigns Pending</td>
                <td style="padding: 8px; border: 1px solid #ddd; text-align: center; font-weight: bold; color: #ffc107;">${scheduledCampaignsPending[0].count}</td>
              </tr>
            </table>
            
            <h3 style="color: #667eea; margin-bottom: 10px;">📈 Lead Status Distribution</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr style="background: #f1f3f4;">
                <td style="padding: 12px; border: 1px solid #ddd; font-weight: bold;">Status</td>
                <td style="padding: 12px; border: 1px solid #ddd; font-weight: bold; text-align: center;">Count</td>
              </tr>
              ${statusRows}
            </table>
          </div>
          
          <div style="text-align: center; color: #666; font-size: 14px;">
            <p>This is a TEST of the automated daily summary from your Medi Estate CRM system.</p>
            <p style="color: #ffc107;">📧 Contact: <a href="mailto:info@mediestate.in" style="color: #ffc107;">info@mediestate.in</a></p>
          </div>
        </div>
      </body>
      </html>
    `

    // Send test admin summary email
    const mailOptions = {
      from: `"Medi Estate CRM [TEST]" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
      to: process.env.ADMIN_SUMMARY_EMAIL,
      subject: `[TEST] 📊 Daily CRM Summary - ${currentDate}`,
      html: htmlContent,
    }

    await transporter.sendMail(mailOptions)

    // Log the test admin summary send
    await sql`
      INSERT INTO email_logs (type, recipient, status, created_at)
      VALUES ('admin_test', ${process.env.ADMIN_SUMMARY_EMAIL}, 'sent', NOW())
    `

    return NextResponse.json({
      message: 'Test admin summary sent successfully',
      recipient: process.env.ADMIN_SUMMARY_EMAIL,
      timestamp: new Date().toISOString(),
      note: 'This was a test - no real data affected',
      metrics: {
        total_leads: totalLeads[0].count,
        new_leads_today: newLeadsToday[0].count,
        campaigns_sent_today: campaignsSentToday[0].count,
        failed_emails_today: failedEmailsToday[0].count,
        scheduled_campaigns_pending: scheduledCampaignsPending[0].count
      }
    })

  } catch (error) {
    console.error('Test daily summary error:', error)
    
    // Log failed test admin summary
    try {
      await sql`
        INSERT INTO email_logs (type, recipient, status, error, created_at)
        VALUES ('admin_test', ${process.env.ADMIN_SUMMARY_EMAIL}, 'failed', ${error instanceof Error ? error.message : 'Unknown error'}, NOW())
      `
    } catch (logError) {
      console.error('Failed to log error:', logError)
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}