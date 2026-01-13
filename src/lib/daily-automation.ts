import { Pool } from 'pg'

// Create pool connection for database queries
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

export interface SummaryData {
  date: string
  totalLeads: number
  newLeadsToday: number
  leadStatusBreakdown: {
    new: number
    contacted: number
    visit_scheduled: number
    closed: number
    lost: number
  }
  campaignActivity: {
    campaignName: string
    leadsTargeted: number
    successfulSends: number
    failedSends: number
  }[]
  automationStatus: 'Active' | 'Paused'
}

// Admin contact details - FIXED EMAIL (ONLY THIS EMAIL GETS SUMMARIES)
const ADMIN_SUMMARY_EMAIL = process.env.ADMIN_SUMMARY_EMAIL || 'suryakumar56394@gmail.com'

export async function sendDailyAdminSummary(data: SummaryData) {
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
      <title>Mediestate CRM - Daily Summary | ${data.date}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px; }
        .header { background-color: #0369a1; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background-color: white; padding: 30px; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin: 20px 0; }
        .stat-card { background-color: #f8fafc; padding: 15px; border-radius: 8px; border-left: 4px solid #0369a1; }
        .stat-number { font-size: 24px; font-weight: bold; color: #0369a1; }
        .stat-label { font-size: 14px; color: #64748b; }
        .section { margin: 25px 0; }
        .section-title { color: #0369a1; font-size: 18px; font-weight: bold; margin-bottom: 15px; border-bottom: 2px solid #e5e7eb; padding-bottom: 5px; }
        .campaign-item { background-color: #f1f5f9; padding: 15px; margin: 10px 0; border-radius: 8px; }
        .status-active { color: #059669; font-weight: bold; }
        .status-paused { color: #dc2626; font-weight: bold; }
        .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1 style="margin: 0; font-size: 24px;">📊 MEDIESTATE CRM</h1>
        <p style="margin: 5px 0 0 0;">Daily Admin Summary | ${data.date}</p>
      </div>
      
      <div class="content">
        <div class="section">
          <h2 class="section-title">📈 Lead Statistics</h2>
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-number">${data.totalLeads}</div>
              <div class="stat-label">Total Leads</div>
            </div>
            <div class="stat-card">
              <div class="stat-number">${data.newLeadsToday}</div>
              <div class="stat-label">New Leads Today</div>
            </div>
          </div>
        </div>

        <div class="section">
          <h2 class="section-title">📋 Lead Status Breakdown</h2>
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-number">${data.leadStatusBreakdown.new}</div>
              <div class="stat-label">🆕 New</div>
            </div>
            <div class="stat-card">
              <div class="stat-number">${data.leadStatusBreakdown.contacted}</div>
              <div class="stat-label">📞 Contacted</div>
            </div>
            <div class="stat-card">
              <div class="stat-number">${data.leadStatusBreakdown.visit_scheduled}</div>
              <div class="stat-label">📅 Visit Scheduled</div>
            </div>
            <div class="stat-card">
              <div class="stat-number">${data.leadStatusBreakdown.closed}</div>
              <div class="stat-label">✅ Closed</div>
            </div>
            <div class="stat-card">
              <div class="stat-number">${data.leadStatusBreakdown.lost}</div>
              <div class="stat-label">❌ Lost</div>
            </div>
          </div>
        </div>

        <div class="section">
          <h2 class="section-title">📧 Campaign Activity Summary</h2>
          ${data.campaignActivity.length > 0 ? 
            data.campaignActivity.map(campaign => `
              <div class="campaign-item">
                <h4 style="margin: 0 0 10px 0; color: #0369a1;">${campaign.campaignName}</h4>
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px;">
                  <div>
                    <strong>Leads Targeted:</strong> ${campaign.leadsTargeted}
                  </div>
                  <div style="color: #059669;">
                    <strong>Successful Sends:</strong> ${campaign.successfulSends}
                  </div>
                  <div style="color: #dc2626;">
                    <strong>Failed Sends:</strong> ${campaign.failedSends}
                  </div>
                </div>
              </div>
            `).join('') : 
            '<p style="color: #64748b; font-style: italic;">No campaign activity today</p>'
          }
        </div>

        <div class="section">
          <h2 class="section-title">⚙️ Automation Status</h2>
          <div style="padding: 15px; background-color: ${data.automationStatus === 'Active' ? '#dcfce7' : '#fee2e2'}; border-radius: 8px;">
            <span class="${data.automationStatus === 'Active' ? 'status-active' : 'status-paused'}">
              ${data.automationStatus === 'Active' ? '▶️ AUTOMATION ACTIVE' : '⏸️ AUTOMATION PAUSED'}
            </span>
            <p style="margin: 5px 0 0 0; font-size: 14px; color: #64748b;">
              ${data.automationStatus === 'Active' ? 
                'Daily campaigns and automation are running normally.' : 
                'Automation is paused. No campaigns will be sent automatically.'
              }
            </p>
          </div>
        </div>

        <div class="footer">
          <p><strong>Mediestate CRM</strong> | Generated on ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
          <p>This summary is sent only to the admin email: ${ADMIN_SUMMARY_EMAIL}</p>
        </div>
      </div>
    </body>
    </html>
  `

  const mailOptions = {
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: ADMIN_SUMMARY_EMAIL, // ONLY send to admin
    subject: `Mediestate CRM – Daily Summary | ${data.date}`,
    html: htmlContent
  }

  await transporter.sendMail(mailOptions)
  console.log(`Daily admin summary sent to: ${ADMIN_SUMMARY_EMAIL}`)
}

// Get automation status from database
export async function getAutomationStatus(): Promise<'Active' | 'Paused'> {
  const client = await pool.connect()
  try {
    const result = await client.query(
      'SELECT setting_value FROM automation_settings WHERE setting_key = $1',
      ['daily_campaigns_enabled']
    )
    const isEnabled = result.rows.length > 0 ? result.rows[0].setting_value === 'true' : true
    return isEnabled ? 'Active' : 'Paused'
  } catch {
    return 'Active' // Default to active if can't determine
  } finally {
    client.release()
  }
}

// Get campaign activity for today
export async function getTodaysCampaignActivity(): Promise<SummaryData['campaignActivity']> {
  const client = await pool.connect()
  try {
    const today = new Date().toISOString().split('T')[0]
    
    const result = await client.query(`
      SELECT 
        c.name as campaign_name,
        COUNT(cs.id) as total_sends,
        COUNT(CASE WHEN cs.status = 'sent' THEN 1 END) as successful_sends,
        COUNT(CASE WHEN cs.status = 'failed' THEN 1 END) as failed_sends
      FROM campaigns c
      LEFT JOIN campaign_sends cs ON c.id = cs.campaign_id 
        AND DATE(cs.sent_at) = $1
      WHERE c.status = 'active'
      GROUP BY c.id, c.name
      ORDER BY total_sends DESC
    `, [today])

    return result.rows.map(row => ({
      campaignName: row.campaign_name,
      leadsTargeted: parseInt(row.total_sends) || 0,
      successfulSends: parseInt(row.successful_sends) || 0,
      failedSends: parseInt(row.failed_sends) || 0
    }))
  } catch (error) {
    console.error('Error getting campaign activity:', error)
    return []
  } finally {
    client.release()
  }
}

// Get lead statistics
export async function getLeadStatistics(): Promise<{
  totalLeads: number
  newLeadsToday: number
  leadStatusBreakdown: SummaryData['leadStatusBreakdown']
}> {
  const client = await pool.connect()
  try {
    const today = new Date().toISOString().split('T')[0]
    
    // Get total leads
    const totalResult = await client.query('SELECT COUNT(*) as total FROM leads')
    const totalLeads = parseInt(totalResult.rows[0].total) || 0
    
    // Get new leads today
    const newTodayResult = await client.query(
      'SELECT COUNT(*) as new_today FROM leads WHERE DATE(created_at) = $1',
      [today]
    )
    const newLeadsToday = parseInt(newTodayResult.rows[0].new_today) || 0
    
    // Get status breakdown
    const statusResult = await client.query(`
      SELECT 
        status,
        COUNT(*) as count
      FROM leads 
      GROUP BY status
    `)
    
    const leadStatusBreakdown = {
      new: 0,
      contacted: 0,
      visit_scheduled: 0,
      closed: 0,
      lost: 0
    }
    
    statusResult.rows.forEach(row => {
      const status = row.status as keyof typeof leadStatusBreakdown
      if (status in leadStatusBreakdown) {
        leadStatusBreakdown[status] = parseInt(row.count) || 0
      }
    })
    
    return {
      totalLeads,
      newLeadsToday,
      leadStatusBreakdown
    }
  } catch (error) {
    console.error('Error getting lead statistics:', error)
    return {
      totalLeads: 0,
      newLeadsToday: 0,
      leadStatusBreakdown: {
        new: 0,
        contacted: 0,
        visit_scheduled: 0,
        closed: 0,
        lost: 0
      }
    }
  } finally {
    client.release()
  }
}