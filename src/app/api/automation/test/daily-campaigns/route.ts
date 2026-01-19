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

    const body = await request.json()
    const { testEmail } = body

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
        error: 'No active campaigns found',
        sent: 0 
      }, { status: 400 })
    }

    const campaign = campaigns[0]

    // Determine test recipient
    const recipient = testEmail || process.env.ADMIN_SUMMARY_EMAIL

    // Get lead data for the test email (or use default)
    let leadData = { name: 'Test User', city: 'Test City' }
    if (testEmail) {
      const lead = await sql`
        SELECT name, city FROM leads WHERE email = ${testEmail} LIMIT 1
      `
      if (lead.length > 0) {
        leadData = {
          name: lead[0].name || 'Test User',
          city: lead[0].city || 'Test City'
        }
      }
    }

    try {
      // Replace dynamic variables in content
      let htmlContent = campaign.html_content || ''
      htmlContent = htmlContent.replace(/{{name}}/g, leadData.name || 'Valued Customer')
      htmlContent = htmlContent.replace(/{{city}}/g, leadData.city || '')
      htmlContent = htmlContent.replace(/{{campaign_title}}/g, campaign.title || '')
      
      if (campaign.image_url) {
        htmlContent = htmlContent.replace(/{{image_url}}/g, campaign.image_url)
      }

      // Add test banner to email
      const testBanner = `
        <div style="background: #ff6b6b; color: white; padding: 15px; text-align: center; margin-bottom: 20px; border-radius: 5px;">
          <strong>🧪 TEST EMAIL - This is a test of the daily campaign automation</strong>
        </div>
      `
      htmlContent = testBanner + htmlContent

      const mailOptions = {
        from: `"Medi Estate [TEST]" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
        to: recipient,
        subject: `[TEST] ${campaign.subject || campaign.title}`,
        html: htmlContent,
      }

      await transporter.sendMail(mailOptions)

      // Log test send (but don't change campaign status)
      await sql`
        INSERT INTO email_logs (type, recipient, status, created_at)
        VALUES ('campaign_test', ${recipient}, 'sent', NOW())
      `

      return NextResponse.json({
        message: 'Test campaign email sent successfully',
        campaign: campaign.title,
        recipient: recipient,
        sent: 1,
        note: 'This was a test - campaign status unchanged'
      })

    } catch (error) {
      console.error(`Failed to send test email to ${recipient}:`, error)

      // Log failed test send
      await sql`
        INSERT INTO email_logs (type, recipient, status, error, created_at)
        VALUES ('campaign_test', ${recipient}, 'failed', ${error instanceof Error ? error.message : 'Unknown error'}, NOW())
      `

      return NextResponse.json({
        error: 'Failed to send test email',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, { status: 500 })
    }

  } catch (error) {
    console.error('Test daily campaigns error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}