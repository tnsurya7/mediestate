import { NextRequest, NextResponse } from 'next/server'
import NeonDB from '@/lib/neon'
import { sendCampaignEmail } from '@/lib/email-campaigns'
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

    const { leadIds, campaignId, subject, message } = await request.json()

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

    const results = {
      success: 0,
      failed: 0,
      errors: [] as string[]
    }

    // Send emails to each lead
    for (const lead of leads) {
      try {
        if (campaign) {
          // Send campaign email
          await sendCampaignEmail(lead, campaign)
        } else {
          // Send custom email
          await sendCustomEmail(lead, subject || 'Follow-up from Mediestate', message || 'Thank you for your interest in our services.')
        }
        
        results.success++
      } catch (error) {
        console.error(`Email failed for ${lead.email}:`, error)
        results.failed++
        results.errors.push(`Failed to send to ${lead.name}: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    }

    return NextResponse.json({
      success: true,
      message: `Email sent to ${results.success} leads${results.failed > 0 ? `, ${results.failed} failed` : ''}`,
      results
    })

  } catch (error) {
    console.error('Email API error:', error)
    return NextResponse.json(
      { error: 'Failed to send emails' },
      { status: 500 }
    )
  }
}

// Send custom email function
async function sendCustomEmail(lead: any, subject: string, message: string) {
  const nodemailer = require('nodemailer')
  
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  })

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${subject}</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background-color: #0369a1; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
        <h1 style="margin: 0; font-size: 24px;">🏡 MEDIESTATE</h1>
        <p style="margin: 5px 0 0 0;">Your Trusted Real Estate Partner</p>
      </div>
      
      <div style="background-color: white; padding: 30px; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px;">
        <h2 style="color: #0369a1; margin-top: 0;">Dear ${lead.name},</h2>
        
        <div style="margin: 20px 0; line-height: 1.8;">
          ${message.replace(/\n/g, '<br>')}
        </div>
        
        <div style="background-color: #0369a1; color: white; padding: 20px; border-radius: 8px; text-align: center; margin: 25px 0;">
          <h3 style="margin: 0 0 10px 0; color: white;">📞 Contact Information</h3>
          <p style="margin: 5px 0; color: white;"><strong>Phone:</strong> <span style="color: #fbbf24;">+919003252500</span></p>
          <p style="margin: 5px 0; color: white;"><strong>Email:</strong> <span style="color: #fbbf24;">info@mediestate.in</span></p>
          <p style="margin: 5px 0; color: white;"><strong>Address:</strong> <span style="color: #e5e7eb;">Coimbatore, Tamil Nadu</span></p>
        </div>
        
        <div style="text-align: center; margin: 25px 0;">
          <a href="https://wa.me/919003252500?text=Hi! I received your email about ${encodeURIComponent(subject)}. Please share more details." 
             style="display: inline-block; background-color: #25d366; color: white; padding: 12px 25px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 5px;">
            📱 WhatsApp Us
          </a>
          <a href="tel:+919003252500" 
             style="display: inline-block; background-color: #2563eb; color: white; padding: 12px 25px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 5px;">
            📞 Call Now
          </a>
        </div>
        
        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px;">
          <p>© 2025 Mediestate. All Rights Reserved.</p>
          <p>You received this email because you inquired about our real estate services.</p>
        </div>
      </div>
    </body>
    </html>
  `

  const mailOptions = {
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: lead.email,
    subject: subject,
    html: htmlContent
  }

  await transporter.sendMail(mailOptions)
}