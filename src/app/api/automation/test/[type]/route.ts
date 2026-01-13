import { NextRequest, NextResponse } from 'next/server'
import NeonDB from '@/lib/neon'
import { sendCampaignEmail } from '@/lib/email-campaigns'
import { sendDailyAdminSummary, getLeadStatistics, getAutomationStatus, getTodaysCampaignActivity } from '@/lib/daily-automation'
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

export async function POST(
  request: NextRequest,
  { params }: { params: { type: string } }
) {
  try {
    // Verify admin authentication
    if (!verifyAdmin(request)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { type } = params

    if (type === 'daily_campaigns') {
      // Test daily campaigns
      const campaigns = await NeonDB.getCampaigns('active')
      if (campaigns.length === 0) {
        return NextResponse.json({
          success: true,
          message: 'No active campaigns to test. Create an active campaign first.',
          testResults: {
            activeCampaigns: 0,
            testEmailSent: false
          }
        })
      }

      // Get admin as test lead
      const testLead = {
        id: 'test-admin',
        name: 'Admin Test',
        email: process.env.ADMIN_EMAIL!,
        phone: '+919003252500',
        status: 'new',
        whatsapp_consent: true
      }

      const campaign = campaigns[0]
      
      try {
        await sendCampaignEmail(testLead, campaign)
        
        return NextResponse.json({
          success: true,
          message: `Test campaign "${campaign.name}" sent to admin email successfully!`,
          testResults: {
            activeCampaigns: campaigns.length,
            campaignName: campaign.name,
            testEmailSent: true,
            recipientEmail: process.env.ADMIN_EMAIL
          }
        })
      } catch (emailError) {
        return NextResponse.json({
          success: false,
          message: `Test failed: ${emailError instanceof Error ? emailError.message : 'Unknown error'}`,
          testResults: {
            activeCampaigns: campaigns.length,
            campaignName: campaign.name,
            testEmailSent: false,
            error: emailError instanceof Error ? emailError.message : 'Unknown error'
          }
        })
      }

    } else if (type === 'daily_summary') {
      // Test daily summary
      try {
        // Get current date in IST
        const today = new Date().toLocaleDateString('en-IN', { 
          timeZone: 'Asia/Kolkata',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })

        // Gather all required data
        const [leadStats, campaignActivity, automationStatus] = await Promise.all([
          getLeadStatistics(),
          getTodaysCampaignActivity(),
          getAutomationStatus()
        ])

        const summaryData = {
          date: today,
          totalLeads: leadStats.totalLeads,
          newLeadsToday: leadStats.newLeadsToday,
          leadStatusBreakdown: leadStats.leadStatusBreakdown,
          campaignActivity,
          automationStatus
        }

        await sendDailyAdminSummary(summaryData)
        
        return NextResponse.json({
          success: true,
          message: 'Test daily summary sent to admin email successfully!',
          testResults: {
            summaryData,
            recipientEmail: process.env.ADMIN_SUMMARY_EMAIL || 'suryakumar56394@gmail.com'
          }
        })
      } catch (summaryError) {
        return NextResponse.json({
          success: false,
          message: `Test failed: ${summaryError instanceof Error ? summaryError.message : 'Unknown error'}`,
          testResults: {
            error: summaryError instanceof Error ? summaryError.message : 'Unknown error'
          }
        })
      }

    } else {
      return NextResponse.json(
        { error: 'Invalid test type. Use "daily_campaigns" or "daily_summary"' },
        { status: 400 }
      )
    }

  } catch (error) {
    console.error('Automation test failed:', error)
    return NextResponse.json(
      { error: 'Automation test failed' },
      { status: 500 }
    )
  }
}