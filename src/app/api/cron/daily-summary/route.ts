import { NextRequest, NextResponse } from 'next/server'
import NeonDB from '@/lib/neon'
import { sendDailyWhatsAppSummary, sendDailyEmailSummary } from '@/lib/daily-automation'

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    // Verify this is a legitimate cron request
    const authHeader = request.headers.get('authorization')
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get today's date in IST
    const today = new Date()
    const istOffset = 5.5 * 60 * 60 * 1000 // IST is UTC+5:30
    const istDate = new Date(today.getTime() + istOffset)
    const todayIST = istDate.toISOString().split('T')[0]

    console.log(`Running daily summary for ${todayIST}`)

    // Check if we're in demo mode
    const isDemoMode = !process.env.NEON_DATABASE_URL || process.env.NEON_DATABASE_URL.includes('demo')

    let todaysLeads = []
    let totalActiveLeads = 0
    let followUpsDue = 0

    if (isDemoMode) {
      // Demo data
      todaysLeads = [
        {
          id: 'demo-1',
          name: 'Dr. John Smith',
          phone: '+91 9876543210',
          email: 'john.smith@example.com',
          subject: 'DTCP Approved Plots',
          message: 'Interested in plots near Coimbatore',
          created_at: new Date().toISOString()
        },
        {
          id: 'demo-2',
          name: 'Dr. Sarah Johnson',
          phone: '+91 9876543211',
          email: 'sarah.johnson@example.com',
          subject: 'Group Investment',
          message: 'Looking for group investment with 5 doctors',
          created_at: new Date().toISOString()
        }
      ]
      totalActiveLeads = 18
      followUpsDue = 4
    } else {
      // Production mode: Fetch from Neon database
      try {
        // Get today's leads
        const allLeads = await NeonDB.getLeads()
        todaysLeads = allLeads.filter(lead => {
          const leadDate = new Date(lead.created_at).toISOString().split('T')[0]
          return leadDate === todayIST
        })

        // Get total active leads (not closed or lost)
        totalActiveLeads = allLeads.filter(lead => 
          !['closed', 'lost'].includes(lead.status)
        ).length

        // Get follow-ups due tomorrow
        const tomorrow = new Date(istDate)
        tomorrow.setDate(tomorrow.getDate() + 1)
        const tomorrowIST = tomorrow.toISOString().split('T')[0]
        
        followUpsDue = allLeads.filter(lead => {
          if (!lead.follow_up_date) return false
          const followUpDate = new Date(lead.follow_up_date).toISOString().split('T')[0]
          return followUpDate === tomorrowIST
        }).length

      } catch (dbError) {
        console.error('Database error in cron job:', dbError)
        return NextResponse.json({ error: 'Database error' }, { status: 500 })
      }
    }

    // Prepare summary data
    const summaryData = {
      date: istDate.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }),
      todaysLeads,
      totalActiveLeads,
      followUpsDue,
      isDemoMode
    }

    // Send WhatsApp summary
    let whatsappSent = false
    try {
      await sendDailyWhatsAppSummary(summaryData)
      whatsappSent = true
    } catch (whatsappError) {
      console.error('WhatsApp summary error:', whatsappError)
    }

    // Send Email summary
    let emailSent = false
    try {
      await sendDailyEmailSummary(summaryData)
      emailSent = true
    } catch (emailError) {
      console.error('Email summary error:', emailError)
    }

    return NextResponse.json({
      success: true,
      date: summaryData.date,
      todaysLeadsCount: todaysLeads.length,
      totalActiveLeads,
      followUpsDue,
      whatsappSent,
      emailSent,
      isDemoMode
    })

  } catch (error) {
    console.error('Daily summary cron error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}