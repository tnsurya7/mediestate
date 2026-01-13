import { NextRequest, NextResponse } from 'next/server'
import NeonDB from '@/lib/neon'
import { sendWhatsAppMessage, createWelcomeMessage } from '@/lib/whatsapp'

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      name,
      email,
      phone,
      subject,
      message,
      whatsappConsent,
      propertyId
    } = body

    // Validate required fields
    if (!name || !email || !phone) {
      return NextResponse.json(
        { error: 'Name, email, and phone are required' },
        { status: 400 }
      )
    }

    // Check if we're in demo mode (no Neon database URL)
    const isDemoMode = !process.env.NEON_DATABASE_URL || process.env.NEON_DATABASE_URL.includes('demo')

    if (isDemoMode) {
      // In demo mode, simulate successful submission without actually saving to database
      console.log('Demo mode: Contact form submission received:', {
        name,
        email,
        phone,
        subject,
        message,
        whatsappConsent
      })

      // Simulate a delay like a real API call
      await new Promise(resolve => setTimeout(resolve, 1000))

      return NextResponse.json({ 
        success: true, 
        leadId: 'demo-' + Date.now(),
        message: 'Demo mode: Form submitted successfully! In production, this would be saved to Neon database.'
      })
    }

    // Production mode: Save to Neon database
    try {
      const lead = await NeonDB.createLead({
        name,
        email,
        phone,
        subject: subject || '',
        message: message || '',
        whatsapp_consent: whatsappConsent || true,
        status: 'new',
        source: 'website'
      })

      // Log WhatsApp message if consent is given
      if (whatsappConsent && phone) {
        try {
          await NeonDB.logWhatsAppMessage({
            lead_id: lead.id,
            phone_number: phone,
            message_text: `WhatsApp inquiry from ${name}: ${message || 'Property inquiry'}`,
            message_type: 'website_form',
            status: 'pending'
          })
        } catch (whatsappError) {
          console.error('WhatsApp logging error:', whatsappError)
          // Don't fail the entire request if WhatsApp logging fails
        }
      }

      return NextResponse.json({ success: true, leadId: lead.id })
    } catch (dbError) {
      console.error('Neon database error:', dbError)
      return NextResponse.json(
        { error: 'Failed to save lead to database' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    
    // Check if we're in demo mode
    const isDemoMode = !process.env.NEON_DATABASE_URL || process.env.NEON_DATABASE_URL.includes('demo')

    if (isDemoMode) {
      // Return demo data
      const demoLeads = [
        {
          id: 'demo-1',
          name: 'Dr. John Smith',
          email: 'john.smith@example.com',
          phone: '+91 9876543210',
          subject: 'Property Investment Inquiry',
          message: 'Interested in residential properties near hospitals',
          whatsapp_consent: true,
          status: 'new',
          created_at: new Date().toISOString()
        },
        {
          id: 'demo-2',
          name: 'Dr. Sarah Johnson',
          email: 'sarah.johnson@example.com',
          phone: '+91 9876543211',
          subject: 'Clinic Space',
          message: 'Looking for clinic space in prime location',
          whatsapp_consent: true,
          status: 'contacted',
          created_at: new Date(Date.now() - 86400000).toISOString()
        }
      ]

      return NextResponse.json({ 
        success: true,
        leads: demoLeads,
        count: demoLeads.length
      })
    }

    // Production mode: Fetch from Neon database with optimizations
    try {
      // Add timeout to prevent hanging requests
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Database query timeout')), 15000)
      )
      
      const leadsPromise = NeonDB.getLeads(status || undefined)
      
      const leads = await Promise.race([leadsPromise, timeoutPromise]) as any[]
      
      return NextResponse.json({ 
        success: true,
        leads,
        count: leads.length
      })
    } catch (dbError) {
      console.error('Neon database error:', dbError)
      
      // Return more specific error information
      const errorMessage = dbError instanceof Error ? dbError.message : 'Unknown database error'
      
      return NextResponse.json(
        { 
          error: 'Failed to fetch leads from database',
          details: errorMessage,
          timestamp: new Date().toISOString()
        },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}