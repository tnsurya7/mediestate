import { NextRequest, NextResponse } from 'next/server'
import NeonDB from '@/lib/neon'
import { sendCampaignEmail } from '@/lib/email-campaigns'
import { sendDailyAdminSummary } from '@/lib/daily-automation'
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
        const leads = await NeonDB.getLeads()
        const campaigns = await NeonDB.getCampaigns()
        
        const summaryData = {
          date: new Date().toLocaleDateString('en-IN'),
          totalLeads: leads.length,
          newLeads: leads.filter(l => l.status === 'new').length,
          contactedLeads: leads.filter(l => l.status === 'contacted').length,
          scheduledVisits: leads.filter(l => l.status === 'visit_scheduled').length,
          closedDeals: leads.filter(l => l.status === 'closed').length,
          lostLeads: leads.filter(l => l.status === 'lost').length,
          activeCampaigns: campaigns.filter(c => c.status === 'active').length,
          recentLeads: leads.slice(0, 5).map(lead => ({
            name: lead.name,
            email: lead.email,
            phone: lead.phone,
            status: lead.status,
            created_at: lead.created_at
          }))
        }

        await sendDailyAdminSummary(summaryData)
        
        return NextResponse.json({
          success: true,
          message: 'Test daily summary sent to admin email successfully!',
          testResults: {
            summaryData,
            recipientEmail: process.env.ADMIN_EMAIL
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