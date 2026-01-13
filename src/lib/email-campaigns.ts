import nodemailer from 'nodemailer'

interface Lead {
  id: string
  name: string
  email: string
  phone: string
}

interface Campaign {
  id: string
  name: string
  message_text: string
  image_url?: string
  price_text?: string
  location?: string
  cta_text?: string
  cta_phone?: string
}

// Create email transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  })
}

export async function sendCampaignEmail(lead: Lead, campaign: Campaign): Promise<boolean> {
  const transporter = createTransporter()

  // Create HTML email template
  const htmlContent = createCampaignEmailTemplate(lead, campaign)

  const mailOptions = {
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: lead.email,
    subject: `${campaign.name} - Exclusive Offer from Mediestate`,
    html: htmlContent
  }

  // Check if we're in demo mode
  const isDemoMode = !process.env.SMTP_USER || process.env.SMTP_USER.includes('demo')

  if (isDemoMode) {
    console.log('Demo mode: Email would be sent to:', lead.email)
    return true
  }

  try {
    const info = await transporter.sendMail(mailOptions)
    console.log('Campaign email sent:', info.messageId)
    return true
  } catch (error) {
    console.error('Campaign email error:', error)
    throw error
  }
}

function createCampaignEmailTemplate(lead: Lead, campaign: Campaign): string {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${campaign.name}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
          background-color: #f4f4f4;
        }
        .container {
          background-color: white;
          padding: 30px;
          border-radius: 10px;
          box-shadow: 0 0 10px rgba(0,0,0,0.1);
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        .logo {
          font-size: 24px;
          font-weight: bold;
          color: #0369a1;
          margin-bottom: 10px;
        }
        .campaign-image {
          width: 100%;
          max-width: 500px;
          height: auto;
          border-radius: 8px;
          margin: 20px 0;
        }
        .campaign-title {
          font-size: 28px;
          font-weight: bold;
          color: #0369a1;
          margin-bottom: 20px;
          text-align: center;
        }
        .greeting {
          font-size: 18px;
          margin-bottom: 20px;
          color: #2563eb;
        }
        .message {
          font-size: 16px;
          margin-bottom: 25px;
          line-height: 1.8;
        }
        .details {
          background-color: #f8fafc;
          padding: 20px;
          border-radius: 8px;
          margin: 25px 0;
        }
        .detail-item {
          display: flex;
          align-items: center;
          margin-bottom: 15px;
          font-size: 16px;
        }
        .detail-icon {
          width: 20px;
          height: 20px;
          margin-right: 10px;
          color: #059669;
        }
        .price {
          font-size: 24px;
          font-weight: bold;
          color: #dc2626;
          text-align: center;
          margin: 20px 0;
          padding: 15px;
          background-color: #fef2f2;
          border-radius: 8px;
        }
        .cta-button {
          display: inline-block;
          background-color: #059669;
          color: white;
          padding: 15px 30px;
          text-decoration: none;
          border-radius: 8px;
          font-weight: bold;
          font-size: 18px;
          text-align: center;
          margin: 20px 0;
        }
        .cta-section {
          text-align: center;
          margin: 30px 0;
        }
        .contact-info {
          background-color: #0369a1;
          color: white;
          padding: 20px;
          border-radius: 8px;
          text-align: center;
          margin: 25px 0;
        }
        .contact-info h3 {
          color: white;
          margin: 0 0 10px 0;
        }
        .contact-info p {
          color: white;
          margin: 5px 0;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          color: #6b7280;
          font-size: 14px;
        }
        .whatsapp-button {
          display: inline-block;
          background-color: #25d366;
          color: white;
          padding: 12px 25px;
          text-decoration: none;
          border-radius: 25px;
          font-weight: bold;
          margin: 10px;
        }
        .call-button {
          display: inline-block;
          background-color: #2563eb;
          color: white;
          padding: 12px 25px;
          text-decoration: none;
          border-radius: 25px;
          font-weight: bold;
          margin: 10px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">🏡 MEDIESTATE</div>
          <p>Your Trusted Real Estate Partner</p>
        </div>

        <h1 class="campaign-title">${campaign.name}</h1>

        <div class="greeting">
          Dear ${lead.name},
        </div>

        ${campaign.image_url ? `<img src="${campaign.image_url}" alt="${campaign.name}" class="campaign-image">` : ''}

        <div class="message">
          ${campaign.message_text}
        </div>

        <div class="details">
          ${campaign.location ? `
            <div class="detail-item">
              <span class="detail-icon">📍</span>
              <strong>Location:</strong> ${campaign.location}
            </div>
          ` : ''}
          
          <div class="detail-item">
            <span class="detail-icon">✅</span>
            <strong>DTCP Approved</strong>
          </div>
          
          <div class="detail-item">
            <span class="detail-icon">🏥</span>
            <strong>Perfect for Medical Professionals</strong>
          </div>
          
          <div class="detail-item">
            <span class="detail-icon">💼</span>
            <strong>Investment Opportunity</strong>
          </div>
        </div>

        ${campaign.price_text ? `
          <div class="price">
            💰 ${campaign.price_text}
          </div>
        ` : ''}

        <div class="cta-section">
          <p style="font-size: 18px; margin-bottom: 20px;">
            <strong>Interested? Contact us now!</strong>
          </p>
          
          ${campaign.cta_phone ? `
            <a href="https://wa.me/${campaign.cta_phone.replace(/[^0-9]/g, '')}?text=Hi! I'm interested in ${campaign.name}. Please share more details." class="whatsapp-button">
              📱 WhatsApp Us
            </a>
            
            <a href="tel:${campaign.cta_phone}" class="call-button">
              📞 Call Now
            </a>
          ` : ''}
        </div>

        <div class="contact-info">
          <h3>📞 Contact Information</h3>
          <p><strong>Phone:</strong> <span style="color: #fbbf24;">${campaign.cta_phone || '+919003252500'}</span></p>
          <p><strong>Email:</strong> <span style="color: #fbbf24;">info@mediestate.in</span></p>
          <p><strong>Address:</strong> <span style="color: #e5e7eb;">Coimbatore, Tamil Nadu</span></p>
        </div>

        <div class="footer">
          <p>© 2025 Mediestate. All Rights Reserved.</p>
          <p>You received this email because you inquired about our real estate services.</p>
          <p>If you no longer wish to receive these emails, please reply with "UNSUBSCRIBE".</p>
        </div>
      </div>
    </body>
    </html>
  `
}

// Send daily admin summary (separate from campaigns)
export async function sendDailyAdminSummary(summaryData: any): Promise<boolean> {
  const transporter = createTransporter()

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #0369a1;">📊 Mediestate – Daily CRM Summary</h2>
      <p><strong>Date:</strong> ${summaryData.date}</p>
      
      <h3 style="color: #0284c7;">📈 Summary Statistics</h3>
      <ul>
        <li>Total New Leads Today: <strong>${summaryData.todaysLeads.length}</strong></li>
        <li>Total Active Leads: <strong>${summaryData.totalActiveLeads}</strong></li>
        <li>Follow-ups Due Tomorrow: <strong>${summaryData.followUpsDue}</strong></li>
      </ul>

      ${summaryData.todaysLeads.length > 0 ? `
        <h3 style="color: #0284c7;">🆕 Today's New Leads</h3>
        <table border="1" cellpadding="10" cellspacing="0" width="100%" style="border-collapse: collapse;">
          <tr style="background-color: #f3f4f6;">
            <th>Name</th>
            <th>Phone</th>
            <th>Subject</th>
          </tr>
          ${summaryData.todaysLeads.map((lead: any) => `
            <tr>
              <td>${lead.name}</td>
              <td>${lead.phone}</td>
              <td>${lead.subject || 'General Inquiry'}</td>
            </tr>
          `).join('')}
        </table>
      ` : '<p>No new leads today.</p>'}
      
      <hr style="margin: 20px 0;" />
      <p style="color: #6b7280; font-size: 12px;">© Mediestate CRM - Admin Summary</p>
    </div>
  `

  const mailOptions = {
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: process.env.ADMIN_SUMMARY_EMAIL || 'suryakumar56394@gmail.com', // Use ADMIN_SUMMARY_EMAIL instead
    subject: `Mediestate – Daily CRM Summary | ${summaryData.date}`,
    html: htmlContent
  }

  const isDemoMode = !process.env.SMTP_USER || process.env.SMTP_USER.includes('demo')

  if (isDemoMode) {
    console.log('Demo mode: Admin summary email prepared')
    return true
  }

  try {
    const info = await transporter.sendMail(mailOptions)
    console.log('Daily admin summary sent:', info.messageId)
    return true
  } catch (error) {
    console.error('Admin summary email error:', error)
    throw error
  }
}