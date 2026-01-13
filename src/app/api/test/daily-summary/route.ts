import { NextRequest, NextResponse } from 'next/server'
import { sendDailyAdminSummary, getLeadStatistics, getAutomationStatus, getTodaysCampaignActivity } from '@/lib/daily-automation'

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    // This is a test endpoint - in production, remove or secure it
    console.log('Testing daily summary...')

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

    // Test admin summary
    let emailResult
    try {
      await sendDailyAdminSummary(summaryData)
      emailResult = { success: true, message: 'Admin summary sent successfully' }
    } catch (error) {
      console.error('Email test error:', error)
      emailResult = { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }

    return NextResponse.json({
      success: true,
      message: 'Daily summary test completed',
      testData: {
        date: summaryData.date,
        totalLeads: summaryData.totalLeads,
        newLeadsToday: summaryData.newLeadsToday,
        automationStatus: summaryData.automationStatus
      },
      results: {
        adminSummary: emailResult
      }
    })

  } catch (error) {
    console.error('Daily summary test error:', error)
    return NextResponse.json(
      { error: 'Test failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}