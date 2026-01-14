import { NextRequest, NextResponse } from 'next/server'
import { 
  sendDailyAdminSummary, 
  getAutomationStatus, 
  getTodaysCampaignActivity, 
  getLeadStatistics,
  type SummaryData 
} from '@/lib/daily-automation'

export const dynamic = "force-dynamic"

// Verify cron secret for security (using query param for Vercel cron)
function verifyCronSecret(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const cronSecret = searchParams.get('secret')
  return cronSecret === process.env.CRON_SECRET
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

    console.log('Daily admin summary automation started at:', new Date().toISOString())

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

    const summaryData: SummaryData = {
      date: today,
      totalLeads: leadStats.totalLeads,
      newLeadsToday: leadStats.newLeadsToday,
      leadStatusBreakdown: leadStats.leadStatusBreakdown,
      campaignActivity,
      automationStatus
    }

    // Send admin summary email (ONLY to admin)
    await sendDailyAdminSummary(summaryData)

    console.log('Daily admin summary completed:', {
      date: today,
      totalLeads: summaryData.totalLeads,
      newLeadsToday: summaryData.newLeadsToday,
      campaignActivityCount: summaryData.campaignActivity.length,
      automationStatus: summaryData.automationStatus,
      timestamp: new Date().toISOString()
    })

    return NextResponse.json({
      success: true,
      message: `Daily admin summary sent successfully for ${today}`,
      summary: {
        totalLeads: summaryData.totalLeads,
        newLeadsToday: summaryData.newLeadsToday,
        campaignActivity: summaryData.campaignActivity.length,
        automationStatus: summaryData.automationStatus,
        adminEmail: process.env.ADMIN_SUMMARY_EMAIL || 'suryakumar56394@gmail.com'
      },
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Daily admin summary error:', error)
    return NextResponse.json(
      { 
        error: 'Failed to send daily admin summary',
        details: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}

// GET endpoint for manual testing and status check
export async function GET(request: NextRequest) {
  try {
    // Verify cron secret
    if (!verifyCronSecret(request)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get current status
    const [leadStats, automationStatus] = await Promise.all([
      getLeadStatistics(),
      getAutomationStatus()
    ])

    return NextResponse.json({
      status: 'Daily admin summary automation is ready',
      schedule: 'Daily at 6:00 PM IST',
      adminEmail: process.env.ADMIN_SUMMARY_EMAIL || 'suryakumar56394@gmail.com',
      currentStats: {
        totalLeads: leadStats.totalLeads,
        newLeadsToday: leadStats.newLeadsToday,
        automationStatus
      },
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Daily summary status check error:', error)
    return NextResponse.json(
      { 
        error: 'Failed to check daily summary status',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}