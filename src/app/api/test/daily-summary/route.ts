import { NextRequest, NextResponse } from 'next/server'
import { sendDailyWhatsAppSummary, sendDailyEmailSummary } from '@/lib/daily-automation'

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    // This is a test endpoint - in production, remove or secure it
    console.log('Testing daily summary...')

    // Create test data
    const testData = {
      date: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }),
      todaysLeads: [
        {
          id: 'test-1',
          name: 'Dr. John Smith',
          phone: '+91 9876543210',
          email: 'john.smith@example.com',
          subject: 'DTCP Approved Plots',
          message: 'Interested in plots near Coimbatore for investment',
          created_at: new Date().toISOString()
        },
        {
          id: 'test-2',
          name: 'Dr. Sarah Johnson',
          phone: '+91 9876543211',
          email: 'sarah.johnson@example.com',
          subject: 'Group Investment',
          message: 'Looking for group investment opportunity with 5 doctors',
          created_at: new Date().toISOString()
        }
      ],
      totalActiveLeads: 18,
      followUpsDue: 4,
      isDemoMode: true
    }

    // Test WhatsApp summary
    let whatsappResult
    try {
      whatsappResult = await sendDailyWhatsAppSummary(testData)
    } catch (error) {
      console.error('WhatsApp test error:', error)
      whatsappResult = { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }

    // Test Email summary
    let emailResult
    try {
      emailResult = await sendDailyEmailSummary(testData)
    } catch (error) {
      console.error('Email test error:', error)
      emailResult = { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }

    return NextResponse.json({
      success: true,
      message: 'Daily summary test completed',
      testData: {
        date: testData.date,
        leadsCount: testData.todaysLeads.length,
        totalActive: testData.totalActiveLeads,
        followUps: testData.followUpsDue
      },
      results: {
        whatsapp: whatsappResult,
        email: emailResult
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